/** Fontes com recolha automática e leitura de RSS/Atom. Sem dependências do Firebase, para se poder testar isoladamente. */
import { XMLParser } from 'fast-xml-parser';
import { canonical, isOfficial, lisbonDate, parseBlogger, strip, type RawItem } from './relevance.js';
export * from './relevance.js';
export interface Source { id: string; name: string; feed: string }
// Se um endereço mudar, corrige-o aqui. As restantes fontes do projeto não publicam datas em RSS e são consultadas à mão.
export const SOURCES: Source[] = [
  { id: 'workspace-updates', name: 'Google Workspace Updates', feed: 'https://workspaceupdates.googleblog.com/feeds/posts/summary?alt=json&max-results=40' },
  { id: 'keyword-education', name: 'Google Blog: Learning & Education', feed: 'https://blog.google/products-and-platforms/products/education/rss/' },
  { id: 'keyword-ai', name: 'Google Blog: AI', feed: 'https://blog.google/technology/ai/rss/' },
];
export const sourceName = (id: string) => SOURCES.find((s) => s.id === id)?.name ?? 'Google';
const arr = <X>(x: X | X[] | undefined): X[] => (x === undefined ? [] : Array.isArray(x) ? x : [x]);
const str = (x: unknown): string => (typeof x === 'string' ? x : x && typeof x === 'object' && '#text' in x ? String((x as Record<string, unknown>)['#text']) : x == null ? '' : String(x));
export function parseFeed(body: string, source: Source): RawItem[] {
  if (/^\s*\{/.test(body)) return parseBlogger(JSON.parse(body), source.id);
  const j = new XMLParser({ ignoreAttributes: false, processEntities: true }).parse(body) as Record<string, any>;
  const rss = arr<any>(j.rss?.channel?.item).map((i) => ({ title: str(i.title), url: str(i.link), date: str(i.pubDate), updated: '', text: str(i['content:encoded'] ?? i.description), categories: arr<any>(i.category).map(str) }));
  const atom = arr<any>(j.feed?.entry).map((e) => ({ title: str(e.title), url: str(arr<any>(e.link).find((l) => !l['@_rel'] || l['@_rel'] === 'alternate')?.['@_href']), date: str(e.published ?? e.updated), updated: str(e.updated), text: str(e.content ?? e.summary), categories: arr<any>(e.category).map((c) => str(c['@_term'])) }));
  return [...rss, ...atom].flatMap((i) => { const d = new Date(i.date), u = new Date(i.updated || i.date); return i.title && isOfficial(i.url.replace(/^http:/, 'https:')) && !Number.isNaN(+d) ? [{ sourceId: source.id, title: strip(i.title), url: canonical(i.url), date: lisbonDate(d), updated: lisbonDate(Number.isNaN(+u) ? d : u), text: strip(i.text).slice(0, 14000), categories: i.categories }] : []; });
}
export async function get(url: string) { const r = await fetch(url, { signal: AbortSignal.timeout(20000), headers: { 'User-Agent': 'DigiDuckEduLab/1.1 (GEG Portugal; curadoria educativa)' } }); if (!r.ok) throw new Error(`HTTP ${r.status}`); if (!isOfficial(r.url)) throw new Error('Redirecionado para fora de um domínio oficial'); return r.text(); }
export interface SourceStatus { id: string; ok: boolean; found: number; error?: string }
/** Lê todas as fontes. Uma falha não impede as restantes. */
export async function readSources(getter = get) { const status: SourceStatus[] = []; const all: RawItem[] = []; await Promise.all(SOURCES.map(async (s) => { try { const items = parseFeed(await getter(s.feed), s); if (!items.length) throw new Error('Feed sem entradas legíveis'); all.push(...items); status.push({ id: s.id, ok: true, found: items.length }); } catch (e) { status.push({ id: s.id, ok: false, found: 0, error: String(e).slice(0, 200) }); } })); return { status, all }; }
