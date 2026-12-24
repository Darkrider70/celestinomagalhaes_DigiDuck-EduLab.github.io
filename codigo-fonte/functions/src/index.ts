import { initializeApp } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { onRequest, type Request } from 'firebase-functions/v2/https';
import { defineSecret, defineString, defineInt } from 'firebase-functions/params';
import { logger } from 'firebase-functions/v2';
import { readSources, get, isRelevant, dedupe, withinDays, guessTool, urlId, strip, sourceName } from './feeds.js';
import { makeAi } from './ai.js';

initializeApp(); const db = getFirestore(); db.settings({ ignoreUndefinedProperties: true });
const KEY = defineSecret('GEMINI_API_KEY'); const MODEL = defineString('GEMINI_MODEL', { default: 'gemini-flash-latest' }); const DAILY = defineInt('ASK_DAILY_LIMIT', { default: 500 }); const AUTO = defineString('AUTO_PUBLISH', { default: 'true' }); const MAX_DRAFTS = 8;
const region = 'europe-west1'; const day = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Lisbon' }).format(new Date());
const ai = () => { const k = KEY.value(); return k && k !== 'unset' ? makeAi(k, MODEL.value()) : null; };
const empty = () => ({ title: '', summary: '', rollout: '', licenceText: '', whatsNew: [], why: '', objectives: [], audience: '', prior: '', resources: [], steps: [], example: '', prompt: '', scenario: { title: '', phases: [] }, inclusion: [], assessment: [], ethics: [], limits: [], challenge: '', questions: [] });

/** Recolhe, filtra e elimina duplicados. Com AUTO_PUBLISH=true publica os guiões completos gerados por IA, identificados como não revistos. Sem texto completo, fica sempre rascunho. */
export async function collectAll() {
  const { status, all } = await readSources(); for (const x of status) if (!x.ok) logger.error('Fonte falhou', x);
  const fresh = dedupe(all.filter((i) => withinDays(i.date, 14) && isRelevant(i))).sort((a, b) => b.date.localeCompare(a.date));
  const known = new Set((await db.collection('news').select('sourceUrl').get()).docs.map((d) => String(d.get('sourceUrl')).replace(/^http:/, 'https:')));
  let created = 0; const g = ai();
  for (const i of fresh) {
    if (created >= MAX_DRAFTS) break; if (known.has(i.url)) continue; const ref = db.doc(`news/${urlId(i.url)}`); if ((await ref.get()).exists) continue;
    let page = ''; try { page = strip(await get(i.url)).slice(0, 24000); } catch (e) { logger.warn('Página não lida', { url: i.url, error: String(e) }); }
    let extra: Record<string, unknown> = { pt: { ...empty(), title: i.title }, en: { ...empty(), title: i.title }, needsReview: ['Rascunho sem texto: a API Gemini não está configurada ou falhou. Escreve o guião a partir da fonte.'] };
    let full = false; if (g) try { extra = await g.draft(i, page); full = true; } catch (e) { logger.error('Rascunho por IA falhou', { url: i.url, error: String(e) }); }
    await ref.create({ ai: false, age18: false, difficulty: 1, minutes: 30, licence: 'any', availability: 'gradual', levels: [], areas: [], strategies: [], digcomp: [], ...extra, needsReview: [...((extra.needsReview as string[]) ?? []), ...(page ? [] : ['A página original não pôde ser lida: confirma tudo na fonte.'])], id: ref.id, tool: guessTool(i, true) ?? 'workspace', announced: i.date, verified: new Date().toISOString().slice(0, 10), status: full && AUTO.value() === 'true' ? 'published' : 'draft', auto: true, tryUrl: 'https://edu.google.com/', helpUrl: 'https://support.google.com/', sourceUrl: i.url, sourceName: sourceName(i.sourceId), createdAt: new Date().toISOString() });
    created++;
  }
  const now = new Date().toISOString(); const ok = status.some((s) => s.ok); await db.doc('meta/sync').set({ lastRun: now, ...(ok ? { lastSuccess: now } : {}), sources: status, created }, { merge: true });
  logger.info('Recolha terminada', { created, status }); return { created, sources: status };
}
export const collectNews = onSchedule({ schedule: '0 8 * * *', timeZone: 'Europe/Lisbon', region, timeoutSeconds: 540, memory: '512MiB', secrets: [KEY], retryCount: 1 }, async () => { await collectAll(); });

const hits = new Map<string, number[]>();
function limited(req: Request, name: string, max: number) { const k = `${name}:${req.ip}`; const now = Date.now(); const a = (hits.get(k) ?? []).filter((t) => now - t < 60000); a.push(now); hits.set(k, a); if (hits.size > 5000) hits.clear(); return a.length > max; }
async function isEditor(req: Request) { const m = /^Bearer (.+)$/.exec(req.get('authorization') ?? ''); if (!m) return false; try { return (await getAuth().verifyIdToken(m[1], true)).editor === true; } catch { return false; } }
const words = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2);
let cache: { at: number; docs: Record<string, any>[] } = { at: 0, docs: [] };
async function published() { if (Date.now() - cache.at > 600000) cache = { at: Date.now(), docs: (await db.collection('news').where('status', '==', 'published').get()).docs.map((d) => ({ ...d.data(), id: d.id })) }; return cache.docs; }
const EVENTS = ['guide_open', 'guide_tried', 'prompt_copy', 'pdf', 'ask', 'challenge_done'];

export const api = onRequest({ region, secrets: [KEY], memory: '512MiB', timeoutSeconds: 300, maxInstances: 5 }, async (req, res) => {
  const path = req.path.replace(/^\/api\//, '').replace(/^\/|\/$/g, ''); const b = (req.body ?? {}) as Record<string, unknown>; const fail = (c: number, error: string) => { res.status(c).json({ error }); };
  try {
    if (req.method !== 'POST') return fail(405, 'method');
    if (path === 'track') { const e = String(b.event); if (!EVENTS.includes(e) || limited(req, 'track', 60)) return fail(400, 'event'); await db.doc(`metrics/${day()}`).set({ [e]: FieldValue.increment(1) }, { merge: true }); res.json({ ok: true }); return; }
    if (path === 'share') { const { title, text, name } = b; if (typeof title !== 'string' || typeof text !== 'string' || !title.trim() || !text.trim() || title.length > 200 || text.length > 6000 || (name !== undefined && (typeof name !== 'string' || name.length > 200))) return fail(400, 'fields'); if (limited(req, 'share', 3)) return fail(429, 'limit'); await db.collection('shares').add({ title: title.trim(), text: text.trim(), name: name ?? '', date: new Date().toISOString(), status: 'pending' }); res.json({ ok: true }); return; }
    if (path === 'ask') {
      const q = typeof b.question === 'string' ? b.question.trim() : ''; const lang = b.lang === 'en' ? 'en' : 'pt'; if (!q || q.length > 1200) return fail(400, 'question'); if (limited(req, 'ask', 10)) return fail(429, 'limit'); const g = ai(); if (!g) return fail(503, 'ai');
      const lim = db.doc(`limits/ask-${day()}`); const over = await db.runTransaction(async (t) => { const n = Number((await t.get(lim)).get('n') ?? 0); if (n >= DAILY.value()) return true; t.set(lim, { n: n + 1 }); return false; }); if (over) return fail(429, 'daily');
      const qs = new Set(words(q)); const docs = await published(); const best = docs.map((d) => { const x = d[lang]; const ti = words(`${x.title} ${d.tool}`); const bo = words([x.summary, x.why, ...(x.whatsNew ?? []), ...(x.steps ?? [])].join(' ')); return { d, s: ti.filter((w) => qs.has(w)).length * 5 + bo.filter((w) => qs.has(w)).length }; }).sort((a, z) => z.s - a.s || String(z.d.announced).localeCompare(String(a.d.announced))).slice(0, 5);
      const context = best.map(({ d }) => { const x = d[lang]; return JSON.stringify({ titulo: x.title, anunciado: d.announced, resumo: x.summary, novo: x.whatsNew, disponibilidade: x.rollout, licenca: x.licenceText, so_maiores_18: d.age18, passos: x.steps, limites: x.limits, etica: x.ethics, fonte: d.sourceUrl }); }).join('\n'); const answer = await g.ask(q, lang, context);
      res.json({ answer, sources: best.filter((x) => x.s > 0).slice(0, 3).map(({ d }) => ({ id: d.id, title: d[lang].title, url: d.sourceUrl })) }); return;
    }
    if (!['collect', 'translate', 'metrics'].includes(path)) return fail(404, 'route'); if (!(await isEditor(req))) return fail(403, 'editor');
    if (path === 'collect') { res.json(await collectAll()); return; }
    if (path === 'metrics') { const s = await db.collection('metrics').orderBy('__name__', 'desc').limit(30).get(); res.json({ days: Object.fromEntries(s.docs.map((d) => [d.id, d.data()])) }); return; }
    const g = ai(); if (!g) return fail(503, 'ai'); if (JSON.stringify(b.text ?? '').length > 60000) return fail(400, 'size'); res.json({ text: await g.translate(b.from === 'en' ? 'en' : 'pt', b.text) });
  } catch (e) { logger.error('Erro na API', { path, error: String(e) }); fail(500, 'server'); }
});
