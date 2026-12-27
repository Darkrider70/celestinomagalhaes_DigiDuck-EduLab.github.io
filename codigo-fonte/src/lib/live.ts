/**
 * Atualização autónoma no navegador de cada visitante. Duas origens, ambas opcionais e independentes:
 * 1. O blogue oficial Google Workspace Updates, lido diretamente. Funciona em qualquer alojamento e no ficheiro HTML.
 * 2. data/updates.json, que a rotina semanal do repositório renova com as outras fontes e os guiões automáticos.
 * O código do blogue corre numa moldura isolada (sandbox, sem acesso à página) e só devolve texto, validado campo a campo.
 */
import { getState, setState } from './store'; import { isHosted } from './util'; import type { Episode, News, Update } from './types';
import { parseBlogger, isRelevant, isOfficial, guessTool, canonical, withinDays } from '../../functions/src/relevance';
export const FEED = 'https://workspaceupdates.googleblog.com/feeds/posts/summary?alt=json-in-script&callback=dd&max-results=50';
const SIX_HOURS = 216e5;
/** Este texto está autorizado por hash na política de segurança de firebase.json. Se o mudares, corre npm test para obteres o novo valor. */
export const FRAME_SCRIPT = 'function dd(d){parent.postMessage({ddFeed:JSON.stringify(d)},"*")}';
function readFeed(): Promise<unknown> {
  return new Promise((res, rej) => {
    const f = document.createElement('iframe'); f.setAttribute('sandbox', 'allow-scripts'); f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1; f.title = ''; f.style.cssText = 'position:absolute;width:0;height:0;border:0;visibility:hidden';
    const end = (fn: () => void) => { clearTimeout(t); removeEventListener('message', on); f.remove(); fn(); };
    const on = (e: MessageEvent) => { if (e.source !== f.contentWindow || typeof e.data?.ddFeed !== 'string') return; const s = e.data.ddFeed as string; end(() => { try { if (s.length > 3e6) throw new Error('grande'); res(JSON.parse(s)); } catch (x) { rej(x); } }); };
    const t = setTimeout(() => end(() => rej(new Error('Sem resposta do blogue'))), 15000); addEventListener('message', on);
    f.srcdoc = `<script>${FRAME_SCRIPT}</script><script src="${FEED.replace(/&/g, '&amp;')}"></script>`; document.body.append(f);
  });
}
const s = (x: unknown, n: number) => (typeof x === 'string' ? x.slice(0, n) : undefined); const isDate = (x: unknown): x is string => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x);
function cleanItem(x: any): Update[] { return x && isOfficial(x.url) && typeof x.title === 'string' && isDate(x.date) && typeof x.tool === 'string' ? [{ url: canonical(x.url), title: x.title.slice(0, 300), titlePt: s(x.titlePt, 300), date: x.date, updated: isDate(x.updated) ? x.updated : x.date, tool: x.tool, sourceId: s(x.sourceId, 40) ?? '', pt: s(x.pt, 500), en: s(x.en, 500), excerpt: s(x.excerpt, 200) }] : []; }
const cleanNews = (n: any): News[] => (n && typeof n.id === 'string' && isOfficial(n.sourceUrl) && isDate(n.announced) && isDate(n.verified) && Array.isArray(n.digcomp) && Array.isArray(n.levels) && Array.isArray(n.pt?.steps) && Array.isArray(n.en?.steps) && Array.isArray(n.pt?.scenario?.phases) && Array.isArray(n.en?.scenario?.phases) ? [{ ...n, auto: true, status: 'published', areas: n.areas ?? [], strategies: n.strategies ?? [] } as News] : []);
/** Junta anúncios pelo endereço. Os dados novos prevalecem, sem perder uma tradução ainda válida. */
export function mergeItems(...lists: Update[][]) { const m = new Map<string, Update>(); for (const l of lists) for (const i of l) { const p = m.get(i.url); const keep = p && !i.titlePt ? { titlePt: p.titlePt, pt: p.pt, en: p.en } : {}; m.set(i.url, { ...p, ...i, ...keep }); } return [...m.values()].sort((a, b) => b.date.localeCompare(a.date)); }

/** data/episodes.json: episódios da rubrica «5 minutos a falar de...» que o coordenador publica no repositório, sem nova compilação. */
async function readEpisodes(): Promise<Episode[] | undefined> { if (!isHosted()) return; try { const r = await fetch('./data/episodes.json', { cache: 'no-cache' }); if (!r.ok) return; const j = await r.json(); const { cleanEpisode, isPublic } = await import('./episode'); return (Array.isArray(j) ? j : []).flatMap((x) => { const c = cleanEpisode(x); return c.ep && !c.errors.length && isPublic(c.ep) ? [c.ep] : []; }); } catch { return; } }
let running: Promise<void> | null = null;
export function refreshLive(force = false): Promise<void> {
  if (running) return running; const { live } = getState(); if (navigator.onLine === false || (!force && live.ok && Date.now() - Date.parse(live.ok) < SIX_HOURS)) return Promise.resolve();
  setState((x) => ({ live: { ...x.live, busy: true } }));
  running = (async () => {
    const [feed, file] = await Promise.allSettled([readFeed(), isHosted() ? fetch('./data/updates.json', { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }) : Promise.reject(new Error('local'))]);
    const now = new Date().toISOString(); let fresh: Update[] = []; let edits: Record<string, string> = {}; let ok = false; let news: News[] | undefined; let weekly: string | undefined; let sources = getState().live.sources;
    if (file.status === 'fulfilled' && file.value && Array.isArray(file.value.items)) { fresh = file.value.items.flatMap(cleanItem); news = Array.isArray(file.value.news) ? file.value.news.flatMap(cleanNews) : []; weekly = s(file.value.generated, 40); sources = Array.isArray(file.value.sources) ? file.value.sources.filter((q: any) => q && typeof q.id === 'string').map((q: any) => ({ id: q.id, ok: q.ok === true, found: Number(q.found) || 0 })) : sources; }
    if (feed.status === 'fulfilled') { const raw = parseBlogger(feed.value, 'workspace-updates'); if (raw.length) { ok = true; edits = Object.fromEntries(raw.filter((i) => i.updated > i.date).map((i) => [i.url, i.updated])); const good = raw.filter((i) => withinDays(i.date, 60) && isRelevant(i)); fresh = mergeItems(fresh, good.map((i) => ({ url: i.url, title: i.title, date: i.date, updated: i.updated, tool: guessTool(i)!, sourceId: i.sourceId, excerpt: i.text.length > 170 ? i.text.slice(0, 170).replace(/\s+\S*$/, '') + '…' : i.text }))); } }
    setState((x) => ({ live: { episodes: x.live.episodes, items: mergeItems(x.live.items, fresh).slice(0, 200), news: news ?? x.live.news, edits: { ...x.live.edits, ...edits }, sources, weekly: weekly ?? x.live.weekly, checked: now, ok: ok ? now : x.live.ok, failed: !ok, busy: false } }));
  })().catch((e) => { console.warn('Atualização falhou', e); setState((x) => ({ live: { ...x.live, checked: new Date().toISOString(), failed: true, busy: false } })); }).finally(() => { running = null; });
  return running;
}
/** Verifica ao abrir, ao voltar ao separador, ao recuperar a ligação e de hora a hora enquanto a página estiver aberta. */
export function startLive() { void readEpisodes().then((e) => { if (e) setState((x) => ({ live: { ...x.live, episodes: e } })); }); void refreshLive(); setInterval(() => void refreshLive(), 36e5); addEventListener('online', () => void refreshLive()); document.addEventListener('visibilitychange', () => { if (!document.hidden) void refreshLive(); }); }
