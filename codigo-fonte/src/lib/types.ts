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
export interface SiteConfig { registeredMark: boolean; siteUrl: string; communityLinks: { label: string; url: string }[]; lastVerified: string }
/** Anúncio oficial recolhido automaticamente, ainda sem guião escrito. */
export interface Update { url: string; title: string; titlePt?: string; date: string; updated: string; tool: string; sourceId: string; pt?: string; en?: string; excerpt?: string }
export interface LiveState { items: Update[]; news: News[]; edits: Record<string, string>; sources: { id: string; ok: boolean; found: number }[]; weekly?: string; checked?: string; ok?: string; failed: boolean; busy: boolean }
export interface SyncStatus { lastRun?: string; lastSuccess?: string; sources?: { id: string; ok: boolean; found: number; error?: string }[] }
export type ActivityType = 'guide' | 'module' | 'challenge' | 'reflection' | 'prompt' | 'share';
export interface Activity { id: string; type: ActivityType; ref: string; area: number; date: string; title: { pt: string; en: string } }
export interface Reflection { id: string; date: string; area: number; text: string }
export interface MyPrompt { id: string; title: string; text: string; date: string }
export interface AdminOverrides { news: Record<string, News>; events: Record<string, EventItem>; challenges: Record<string, Challenge>; config?: Partial<SiteConfig> }
export interface RadarFilters { q: string; period: string; month: string; tool: string; level: string; area: string; strategy: string; difficulty: string; time: string; licence: string; availability: string; digcomp: string }
export interface AppState {
  lang: Lang; theme: 'system' | 'light' | 'dark'; motion: 'system' | 'reduced'; text: 'normal' | 'large'; metrics: boolean; name: string;
  favs: string[]; activities: Activity[]; reflections: Reflection[]; myPrompts: MyPrompt[]; radar: RadarFilters; live: LiveState; admin: AdminOverrides;
}
