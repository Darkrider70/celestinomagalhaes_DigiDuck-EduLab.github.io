export type Lang = 'pt' | 'en';
export type Status = 'draft' | 'published' | 'rejected' | 'archived';
export interface GuideText {
  title: string; summary: string; rollout: string; licenceText: string; whatsNew: string[]; why: string; objectives: string[];
  audience: string; prior: string; resources: string[]; steps: string[]; example: string; prompt: string;
  scenario: { title: string; phases: string[] }; inclusion: string[]; assessment: string[]; ethics: string[]; limits: string[]; challenge: string; questions: string[];
}
export interface News {
  id: string; tool: string; announced: string; verified: string; status: Status; ai: boolean; age18: boolean; difficulty: number; minutes: number;
  licence: string; availability: string; levels: string[]; areas: string[]; strategies: string[]; digcomp: string[];
  tryUrl: string; sourceUrl: string; sourceName: string; helpUrl: string; image?: string; auto?: boolean; sourceChanged?: string; needsReview?: string[]; pt: GuideText; en: GuideText;
}
export interface Prompt { id: string; cat: string; tool: string; pt: string[]; en: string[] }
export interface Tool { id: string; url: string; icon: string; group: string; ai?: boolean; pt: string[]; en: string[] }
export interface Challenge { id: string; area: number; minutes: number; tool: string; status?: Status; pt: string[]; en: string[] }
export type ModuleText = [string, string, string, string, string[], number, string];
export interface Module { id: string; min: number; pt: ModuleText; en: ModuleText }
export interface Path { id: string; area: number; icon: string; pt: string[]; en: string[]; modules: Module[] }
export interface VideoItem { id: string; title: string; lang: string; tool: string; pt: string; en: string }
export interface EventItem { id: string; start: string; end: string; url: string; own: boolean; status: Status; verified: string; pt: string[]; en: string[] }
export interface SiteConfig { registeredMark: boolean; siteUrl: string; communityLinks: { label: string; url: string }[]; lastVerified: string; contactEmail?: string }
/** Anúncio oficial recolhido automaticamente, ainda sem guião escrito. */
export interface Update { url: string; title: string; titlePt?: string; date: string; updated: string; tool: string; sourceId: string; pt?: string; en?: string; excerpt?: string }
export interface LiveState { items: Update[]; news: News[]; edits: Record<string, string>; episodes: Episode[]; sources: { id: string; ok: boolean; found: number }[]; weekly?: string; checked?: string; ok?: string; failed: boolean; busy: boolean }
export interface SyncStatus { lastRun?: string; lastSuccess?: string; sources?: { id: string; ok: boolean; found: number; error?: string }[] }
export type ActivityType = 'guide' | 'module' | 'challenge' | 'reflection' | 'prompt' | 'share';
export interface Activity { id: string; type: ActivityType; ref: string; area: number; date: string; title: { pt: string; en: string } }
export interface Reflection { id: string; date: string; area: number; text: string }
export interface MyPrompt { id: string; title: string; text: string; date: string }
/** Rubrica «5 minutos a falar de...». Um episódio guarda só o que muda de semana para semana; os 18 materiais são calculados a partir daqui. */
export type EpState = 'proposto' | 'convidado' | 'confirmado' | 'preparacao' | 'gravado' | 'edicao' | 'validado' | 'agendado' | 'publicado';
export type SegKey = 'opening' | 'guest' | 'challenge' | 'demo' | 'application' | 'duckChallenge' | 'relay' | 'closing';
export interface SceneText { say: string; image: string; shot: string; screen: string; gfx: string; duck: string; text: string; trans: string; sfx: string }
export interface Scene { seg: SegKey; from: number; to: number; who: 'teacher' | 'duck'; pt: SceneText; en: SceneText }
export interface Facts { launch: string; geo: string; licence: string; limits: string; tech: string; age: string; lang: string }
export interface EpText { title: string; topic: string; short: string; hook: string; description: string; why: string; question: string; thumbs: string[]; facts: Facts; objectives: string[]; audience: string; resources: string[]; steps: string[]; result: string; example: string; value: string; prompt: string; differentiation: string[]; inclusion: string[]; assessment: string[]; ethics: string[]; challenge: string; reflection: string }
export interface Proposal { tool: string; url: string; scores: number[]; pick?: boolean; pt: string[]; en: string[] }
export interface Episode {
  id: string; season: number; number: number; date: string; recordBy: string; state: EpState; tool: string; toolUrl: string; category: string; minutes: number; videoUrl: string; verified: string;
  levels: string[]; areas: string[]; digcomp: string[]; guest: { name: string; institution: string; area: string; areaEn?: string; authName: boolean; authInstitution: boolean; authImage: boolean }; next: { name: string; confirmed: boolean };
  tags: string[]; sources: { name: string; url: string }[]; proposals: Proposal[]; scenes: Scene[]; pt: EpText; en: EpText;
}
export type Impact = Record<string, string>;
export interface AdminOverrides { news: Record<string, News>; events: Record<string, EventItem>; challenges: Record<string, Challenge>; episodes: Record<string, Episode>; checks: Record<string, string[]>; impact: Record<string, Impact>; config?: Partial<SiteConfig> }
export interface RadarFilters { q: string; period: string; month: string; tool: string; level: string; area: string; strategy: string; difficulty: string; time: string; licence: string; availability: string; digcomp: string }
export interface AppState {
  lang: Lang; theme: 'system' | 'light' | 'dark'; motion: 'system' | 'reduced'; text: 'normal' | 'large'; metrics: boolean; name: string;
  favs: string[]; activities: Activity[]; reflections: Reflection[]; myPrompts: MyPrompt[]; radar: RadarFilters; live: LiveState; admin: AdminOverrides; myScript: Partial<Record<SegKey, string>>;
}
