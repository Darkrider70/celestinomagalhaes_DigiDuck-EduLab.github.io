import { useMemo, useSyncExternalStore } from 'react';
import newsJ from '../content/news.json'; import promptsJ from '../content/prompts.json'; import toolsJ from '../content/tools.json';
import challengesJ from '../content/challenges.json'; import pathsJ from '../content/paths.json'; import videosJ from '../content/videos.json';
import eventsJ from '../content/events.json'; import updatesJ from '../content/updates.json'; import tipsJ from '../content/tips.json'; import configJ from '../content/config.json'; import sourcesJ from '../content/sources.json';
import episodesJ from '../content/episodes.json';
import { isPublic } from './episode';
import type { Episode, News, Prompt, Tool, Challenge, Path, VideoItem, EventItem, SiteConfig, SyncStatus, Lang, AppState, Update, LiveState } from './types';
import { useStore } from './store';
import { daysAgo, todayISO, weekIndex } from './util';
import { label, translate } from './i18n';
import { mergeItems } from './live'; import { urlId } from '../../functions/src/relevance';
import type { Doc } from './search';

export const prompts = promptsJ as Prompt[]; export const tools = toolsJ as Tool[]; export const paths = pathsJ as unknown as Path[];
export const videos = videosJ as VideoItem[]; export const tips = tipsJ; export const sources = sourcesJ; export const baseConfig = configJ as SiteConfig;
export const modules = paths.flatMap((p) => p.modules.map((m) => ({ ...m, path: p })));
export const toolById = (id: string) => tools.find((t) => t.id === id) ?? tools[0];
export const toolName = (id: string, lang: Lang) => toolById(id)[lang][0];

export interface Remote { news?: News[]; events?: EventItem[]; challenges?: Challenge[]; episodes?: Episode[]; config?: Partial<SiteConfig>; sync?: SyncStatus; loaded: boolean; error?: boolean }
let remote: Remote = { loaded: false }; const ls = new Set<() => void>();
export function setRemote(r: Partial<Remote>) { remote = { ...remote, ...r }; ls.forEach((l) => l()); }
export const useRemote = () => useSyncExternalStore((l) => { ls.add(l); return () => ls.delete(l); }, () => remote);

/** Ordem de precedência: conteúdos incluídos na aplicação, depois Firestore, depois edições locais deste navegador. */
function overlay<X extends { id: string }>(base: X[], over?: X[], local?: Record<string, X>): X[] {
  const m = new Map(base.map((x) => [x.id, x])); over?.forEach((x) => m.set(x.id, x)); if (local) Object.values(local).forEach((x) => m.set(x.id, x));
  return [...m.values()];
}
export type LiveUpdate = Update & { id: string };
export const sourceNameOf = (id: string) => sourcesJ.find((s) => s.id === id)?.name ?? 'Google';
/** Precedência: conteúdos incluídos, guiões automáticos da rotina semanal, Firestore e edições locais. */
export function buildContent(r: Remote, admin: AppState['admin'], live: LiveState) {
  const handUrls = new Set((newsJ as News[]).map((n) => n.sourceUrl)); const auto = live.news.filter((n) => !handUrls.has(n.sourceUrl)).map((n) => ({ ...n, auto: true }));
  const allNews = overlay([...(newsJ as News[]), ...auto], r.news, admin.news).map((n) => { const e = live.edits[n.sourceUrl]; return e && e > n.verified ? { ...n, sourceChanged: e } : n; }).sort((a, b) => b.announced.localeCompare(a.announced));
  const allEvents = overlay(eventsJ as EventItem[], r.events, admin.events).sort((a, b) => a.start.localeCompare(b.start));
  const allChallenges = overlay(challengesJ as Challenge[], r.challenges, admin.challenges);
  const allEpisodes = overlay(overlay(episodesJ as unknown as Episode[], live.episodes), r.episodes, admin.episodes).sort((a, b) => b.season - a.season || b.number - a.number); const episodes = allEpisodes.filter(isPublic);
  const news = allNews.filter((n) => n.status === 'published');
  const config: SiteConfig = { ...baseConfig, ...r.config, ...admin.config };
  const lastVerified = news.reduce((m, n) => (n.verified > m ? n.verified : m), '') || config.lastVerified;
  const used = new Set(allNews.map((n) => n.sourceUrl)); const updates: LiveUpdate[] = mergeItems(updatesJ.items as Update[], live.items).filter((u) => !used.has(u.url)).map((u) => ({ ...u, id: urlId(u.url) }));
  const entries: Entry[] = [...news.map((n) => ({ kind: 'guide' as const, date: n.announced, n })), ...updates.map((u) => ({ kind: 'update' as const, date: u.date, u }))].sort((a, b) => b.date.localeCompare(a.date) || (a.kind === b.kind ? 0 : a.kind === 'guide' ? -1 : 1));
  return { allEpisodes, episodes, updates, entries, allNews, allEvents, allChallenges, news, config, lastVerified, events: allEvents.filter((e) => e.status === 'published'), challenges: allChallenges.filter((c) => (c.status ?? 'published') === 'published') };
}
export type Entry = { kind: 'guide'; date: string; n: News } | { kind: 'update'; date: string; u: LiveUpdate };
export function useContent() {
  const r = useRemote(); const admin = useStore((s) => s.admin); const live = useStore((s) => s.live);
  return useMemo(() => buildContent(r, admin, live), [r, admin, live.items, live.news, live.edits, live.episodes]);
}
export type Content = ReturnType<typeof buildContent>;

export const recent = (news: News[], days: number) => news.filter((n) => { const d = daysAgo(n.announced); return d >= 0 && d <= days; });
export const upcoming = (ev: EventItem[]) => ev.filter((e) => e.end >= todayISO());
export const weekTool = () => tools[weekIndex() % tools.length];
export const weekChallenge = (c: Challenge[]) => c[weekIndex() % c.length];
export const weekPrompt = () => prompts[(weekIndex() * 7) % prompts.length];
export const weekTip = () => tips[weekIndex() % tips.length];
export const guideArea = (n: News) => Number((n.digcomp[0] ?? '3').charAt(0));

export type Found = { kind: 'news'; x: News } | { kind: 'update'; x: LiveUpdate } | { kind: 'prompt'; x: Prompt } | { kind: 'tool'; x: Tool } | { kind: 'challenge'; x: Challenge } | { kind: 'module'; x: (typeof modules)[number] } | { kind: 'video'; x: VideoItem } | { kind: 'episode'; x: Episode | null };
export const newsDoc = (n: News, lang: Lang): Doc<News> => {
  const g = n[lang];
  return { id: n.id, title: g.title, tags: [toolName(n.tool, lang), ...n.strategies.map((s) => label('strategies', s, lang)), ...n.areas.map((a) => label('areas', a, lang)), ...n.levels.map((l) => label('levels', l, lang)), n.ai ? 'IA AI' : ''].join(' '), text: [g.summary, g.why, ...g.whatsNew, g.example, ...g.steps, ...g.limits, g.licenceText].join(' '), item: n };
};
export const updateDoc = (u: LiveUpdate, lang: Lang): Doc<LiveUpdate> => ({ id: u.id, title: `${u.titlePt ?? ''} ${u.title}`, tags: toolName(u.tool, lang), text: [u.pt, u.en, u.excerpt].filter(Boolean).join(' '), item: u });
export function indexAll(c: Content, lang: Lang): Doc<Found>[] {
  return [
    ...c.news.map((x) => ({ ...newsDoc(x, lang), item: { kind: 'news', x } as Found })),
    ...c.updates.map((x) => ({ ...updateDoc(x, lang), item: { kind: 'update', x } as Found })),
    ...prompts.map((x) => ({ id: x.id, title: x[lang][0], text: x[lang][1], tags: label('promptCats', x.cat, lang) + ' prompt', item: { kind: 'prompt', x } as Found })),
    ...tools.map((x) => ({ id: x.id, title: x[lang][0], text: x[lang].slice(1).join(' '), tags: label('toolGroups', x.group, lang), item: { kind: 'tool', x } as Found })),
    ...c.challenges.map((x) => ({ id: x.id, title: x[lang][0], text: x[lang].slice(1).join(' '), tags: label('digAreas', String(x.area), lang), item: { kind: 'challenge', x } as Found })),
    ...modules.map((x) => ({ id: x.id, title: x[lang][0], text: x[lang][1], tags: x.path[lang][0], item: { kind: 'module', x } as Found })),
    { id: '5min', title: lang === 'pt' ? '5 minutos a falar de...' : '5 Minutes Talking About...', text: translate(lang, 's5.intro'), tags: '#Segunda5min DigiDuck TV', item: { kind: 'episode', x: null } as Found },
    ...c.episodes.map((x) => ({ id: x.id, title: x[lang].title, text: [x[lang].description, x[lang].hook, ...x[lang].steps].join(' '), tags: `${toolName(x.tool, lang)} #Segunda5min video`, item: { kind: 'episode', x } as Found })),
    ...videos.map((x) => ({ id: x.id, title: x.title, text: x[lang], tags: toolName(x.tool, lang) + ' video', item: { kind: 'video', x } as Found })),
  ];
}
