// Rotina semanal: lê as fontes oficiais e atualiza public/data/updates.json, que a aplicação publicada consulta.
// Uso: npm --prefix functions run build && node scripts/update-news.mjs   (GEMINI_API_KEY é opcional)
import { readFileSync, writeFileSync } from 'node:fs'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
import { readSources, isRelevant, dedupe, withinDays, guessTool, urlId, get, strip, sourceName } from '../functions/lib/feeds.js';
import { makeAi } from '../functions/lib/ai.js';
const FILE = process.env.UPDATES_FILE ? pathToFileURL(resolve(process.env.UPDATES_FILE)) : new URL('../public/data/updates.json', import.meta.url); const MAX_GUIDES = Number(process.env.MAX_GUIDES ?? 4);
const old = JSON.parse(readFileSync(FILE)); const curated = JSON.parse(readFileSync(new URL('../src/content/news.json', import.meta.url)));
const fake = process.env.DIGIDUCK_TEST_FEED; const { status, all } = await readSources(fake ? async (u) => { if (!u.includes('googleblog')) throw new Error('teste'); return readFileSync(fake, 'utf8'); } : undefined);
for (const s of status) console.log(s.ok ? 'OK   ' : 'FALHA', s.id, s.ok ? `${s.found} entradas` : s.error);
if (!status.some((s) => s.ok)) { console.error('Nenhuma fonte respondeu. O ficheiro anterior mantém-se.'); process.exit(1); }
const today = new Date().toISOString().slice(0, 10); const items = new Map(old.items.map((i) => [i.url, i])); const news = new Map(old.news.map((n) => [n.sourceUrl, n])); const hand = new Set(curated.map((n) => n.sourceUrl));
const fresh = dedupe(all.filter((i) => withinDays(i.date, 45) && isRelevant(i))).sort((a, b) => b.date.localeCompare(a.date)); const raw = new Map(fresh.map((i) => [i.url, i]));
for (const i of fresh) { const p = items.get(i.url); items.set(i.url, { url: i.url, title: i.title, date: i.date, updated: i.updated, tool: guessTool(i, true) ?? 'workspace', sourceId: i.sourceId, ...(p?.updated === i.updated ? { titlePt: p.titlePt, pt: p.pt, en: p.en } : {}) }); }
const key = process.env.GEMINI_API_KEY; let made = 0;
if (key) {
  const ai = makeAi(key, process.env.GEMINI_MODEL || 'gemini-flash-latest');
  // Cria guiões para as novidades recentes e refaz os que a Google alterou depois da última verificação.
  for (const i of fresh.filter((i) => !hand.has(i.url) && withinDays(i.date, 21) && (!news.has(i.url) || news.get(i.url).verified < i.updated))) {
    if (made >= MAX_GUIDES) break;
    try { const page = strip(await get(i.url)).slice(0, 24000); const g = await ai.draft(i, page); news.set(i.url, { ...g, id: urlId(i.url), auto: true, status: 'published', tool: guessTool(i, true) ?? 'workspace', announced: i.date, verified: today, tryUrl: 'https://edu.google.com/', helpUrl: 'https://support.google.com/', sourceUrl: i.url, sourceName: sourceName(i.sourceId) }); made++; console.log('Guião:', i.title); } catch (e) { console.error('Guião falhou:', i.title, String(e).slice(0, 200)); }
  }
  const todo = [...items.values()].filter((i) => !i.titlePt && raw.has(i.url)).slice(0, 25).map((i) => ({ id: urlId(i.url), title: i.title, text: raw.get(i.url).text }));
  if (todo.length) try { for (const h of await ai.headlines(todo)) for (const i of items.values()) if (urlId(i.url) === h.id && h.titlePt) Object.assign(i, { titlePt: h.titlePt, pt: h.pt, en: h.en }); } catch (e) { console.error('Tradução dos títulos falhou:', String(e).slice(0, 200)); }
} else console.log('Sem GEMINI_API_KEY: os anúncios novos ficam com o título original e a ligação oficial.');
const byDate = (k) => (a, b) => b[k].localeCompare(a[k]);
writeFileSync(FILE, JSON.stringify({ generated: new Date().toISOString(), sources: status, items: [...items.values()].sort(byDate('date')).slice(0, 200), news: [...news.values()].sort(byDate('announced')).slice(0, 60) }, null, 1) + '\n');
console.log(`${items.size} anúncios, ${news.size} guiões automáticos (${made} nesta execução)`);
