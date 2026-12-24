/** Regras partilhadas pela aplicação (no navegador), pela rotina semanal e pelas Cloud Functions. Sem dependências. */
export interface RawItem { sourceId: string; title: string; url: string; date: string; updated: string; text: string; categories: string[] }
export const isOfficial = (u: string) => { try { const x = new URL(u); return x.protocol === 'https:' && (/(^|\.)googleblog\.com$/.test(x.hostname) || x.hostname === 'blog.google' || /(^|\.)google\.com$/.test(x.hostname)); } catch { return false; } };
/** Endereço canónico: https, sem parâmetros nem âncora. Serve para detetar duplicados. */
export function canonical(u: string) { const x = new URL(u.replace(/^http:/, 'https:')); x.search = ''; x.hash = ''; return x.toString(); }
export const strip = (h: string) => h.replace(/<(script|style|nav|footer|header)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;|&rsquo;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
export function lisbonDate(d: Date) { const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Lisbon', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(d); const g = (t: string) => p.find((x) => x.type === t)!.value; return `${g('year')}-${g('month')}-${g('day')}`; }
export const withinDays = (date: string, days: number, now = new Date()) => { const d = (Date.parse(lisbonDate(now)) - Date.parse(date)) / 864e5; return d >= 0 && d <= days; };
/** Identificador curto e estável a partir do endereço (FNV-1a, 53 bits), igual no navegador e no servidor. */
export function urlId(url: string) { let a = 0xdeadbeef, b = 0x41c6ce57; for (const ch of canonical(url)) { const c = ch.charCodeAt(0); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return 'n' + (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); }

const TOOLS: [string, RegExp][] = [['notebook', /gemini notebook|notebooklm/i], ['studio', /workspace studio/i], ['classroom', /classroom/i], ['vids', /google vids|\bvids\b/i], ['forms', /google forms/i], ['meet', /google meet|\bmeet\b/i], ['calendar', /google calendar/i], ['slides', /google slides/i], ['sheets', /google sheets|\bsheets\b/i], ['docs', /google docs/i], ['sites', /google sites/i], ['drive', /google drive/i], ['arts', /arts (&|and) culture/i], ['earth', /google earth/i], ['chromebooks', /chromebook/i], ['chromeos', /chromeos/i], ['chrome', /google chrome\b|chrome browser/i], ['aistudio', /\bai studio/i], ['acessibilidade', /accessib/i], ['seguranca', /safer internet|online safety|family link/i], ['gemini', /gemini/i]];
export const guessTool = (i: Pick<RawItem, 'title' | 'categories' | 'text'>, deep = false) => TOOLS.find(([, r]) => r.test(i.title))?.[0] ?? TOOLS.find(([, r]) => i.categories.some((c) => r.test(c)))?.[0] ?? (deep ? TOOLS.find(([, r]) => r.test(i.text))?.[0] : undefined);
const EDU = /educat|teacher|student|classroom|school|universit|learn|instructor|faculty|curricul|literacy|accessib/i;
// Assuntos de administração de sistemas ou de programação, sem utilidade direta para professores.
const SKIP_CAT = /weekly recap|hardware|admin console|security and compliance|^api$|developer|vault|mdm|saml|sso/i;
const SKIP_TITLE = /weekly recap|bigquery|\bmcp\b|\bcli\b|\bsdk\b|\bapis?\b|cloud logging|log events|admin console|antigravity|meeting rooms?|room hardware|data loss prevention|client-side encrypt|\bvault\b|business plans/i;
export function isRelevant(i: RawItem) {
  if (SKIP_TITLE.test(i.title) || i.categories.some((c) => SKIP_CAT.test(c))) return false;
  if (i.sourceId === 'keyword-education') return true; if (i.sourceId === 'workspace-updates') return Boolean(guessTool(i));
  return Boolean(guessTool(i, true)) && (EDU.test(i.title) || (i.text.match(new RegExp(EDU, 'gi')) ?? []).length >= 2);
}
export function dedupe<X extends { title: string; url: string }>(items: X[]) { const seen = new Set<string>(); return items.filter((i) => { const t = i.title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); if (seen.has(i.url) || seen.has(t)) return false; seen.add(i.url); seen.add(t); return true; }); }

/** Lê o formato JSON do Blogger. Valida cada campo: o que não tiver a forma esperada é ignorado. */
export function parseBlogger(json: unknown, sourceId: string): RawItem[] {
  const o = (x: unknown): Record<string, unknown> => (x && typeof x === 'object' ? (x as Record<string, unknown>) : {}); const v = (x: unknown) => { const s = o(x).$t; return typeof s === 'string' ? s : ''; }; const list = (x: unknown): unknown[] => (Array.isArray(x) ? x : []);
  return list(o(o(json).feed).entry).flatMap((e) => { const x = o(e); const url = String(o(list(x.link).find((l) => o(l).rel === 'alternate')).href ?? '').replace(/^http:/, 'https:'); const d = new Date(v(x.published)), u = new Date(v(x.updated) || v(x.published)); const title = strip(v(x.title)).slice(0, 300);
    return title && isOfficial(url) && !Number.isNaN(+d) && !Number.isNaN(+u) ? [{ sourceId, title, url: canonical(url), date: lisbonDate(d), updated: lisbonDate(u), text: strip(v(x.content) || v(x.summary)).slice(0, 14000), categories: list(x.category).map((c) => String(o(c).term ?? '')) }] : []; });
}
