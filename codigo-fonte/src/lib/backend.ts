/** Ligação ao Firebase. Só é carregada na versão alojada e quando existem variáveis VITE_FIREBASE_*. */
import type { News, EventItem, Challenge, Episode, SiteConfig, SyncStatus, Lang } from './types';
import { setRemote } from './content';
const env = import.meta.env;
const cfg = { apiKey: env.VITE_FIREBASE_API_KEY, authDomain: env.VITE_FIREBASE_AUTH_DOMAIN, projectId: env.VITE_FIREBASE_PROJECT_ID, appId: env.VITE_FIREBASE_APP_ID };
export const backendConfigured = !__STANDALONE__ && Boolean(cfg.apiKey && cfg.projectId);
export const aiConfigured = backendConfigured && env.VITE_AI_ENABLED === 'true';
export type Coll = 'news' | 'events' | 'challenges' | 'episodes';

async function app() { const { initializeApp, getApps } = await import('firebase/app'); return getApps()[0] ?? initializeApp(cfg); }
async function lite() { const m = await import('firebase/firestore/lite'); return { m, db: m.getFirestore(await app()) }; }
async function auth() { const m = await import('firebase/auth'); return { m, a: m.getAuth(await app()) }; }
const rows = <X,>(s: { docs: { id: string; data(): unknown }[] }) => s.docs.map((d) => ({ ...(d.data() as object), id: d.id }) as X);

export async function loadPublic() {
  if (!backendConfigured) return;
  try {
    const { m, db } = await lite();
    const pub = (c: string) => m.getDocs(m.query(m.collection(db, c), m.where('status', '==', 'published')));
    const [n, e, c, ep, conf, sync] = await Promise.all([pub('news'), pub('events'), pub('challenges'), pub('episodes'), m.getDoc(m.doc(db, 'meta/config')), m.getDoc(m.doc(db, 'meta/sync'))]);
    setRemote({ loaded: true, error: false, news: rows<News>(n), events: rows<EventItem>(e), challenges: rows<Challenge>(c), episodes: rows<Episode>(ep), config: conf.data() as Partial<SiteConfig> | undefined, sync: sync.data() as SyncStatus | undefined });
  } catch (err) { console.warn('Firestore indisponível', err); setRemote({ loaded: true, error: true }); }
}
export interface Editor { name: string; email: string; isEditor: boolean }
export async function watchUser(cb: (u: Editor | null) => void) {
  const { m, a } = await auth();
  return m.onAuthStateChanged(a, async (u) => { if (!u) return cb(null); const t = await u.getIdTokenResult(true); cb({ name: u.displayName ?? '', email: u.email ?? '', isEditor: t.claims.editor === true }); });
}
export async function signIn() { const { m, a } = await auth(); await m.signInWithPopup(a, new m.GoogleAuthProvider()); }
export async function signOutEditor() { const { m, a } = await auth(); await m.signOut(a); }
async function token() { const { a } = await auth(); return a.currentUser?.getIdToken(); }

export async function loadAll() {
  const { m, db } = await lite();
  const [n, e, c, ep, conf] = await Promise.all((['news', 'events', 'challenges', 'episodes'] as Coll[]).map((x) => m.getDocs(m.collection(db, x))).concat(m.getDoc(m.doc(db, 'meta/config')) as never));
  setRemote({ news: rows<News>(n), events: rows<EventItem>(e), challenges: rows<Challenge>(c), episodes: rows<Episode>(ep), config: (conf as unknown as { data(): Partial<SiteConfig> | undefined }).data() });
}
export async function saveDoc(c: Coll, x: { id: string }) { const { m, db } = await lite(); await m.setDoc(m.doc(db, c, x.id), JSON.parse(JSON.stringify(x))); }
export async function saveConfig(x: Partial<SiteConfig>) { const { m, db } = await lite(); await m.setDoc(m.doc(db, 'meta/config'), x, { merge: true }); }
export async function loadShares(): Promise<{ id: string; title: string; text: string; name: string; date: string }[]> { const { m, db } = await lite(); return rows(await m.getDocs(m.collection(db, 'shares'))); }

async function api<R>(path: string, body: unknown, authed = false): Promise<R> {
  const h: Record<string, string> = { 'Content-Type': 'application/json' }; if (authed) h.Authorization = `Bearer ${await token()}`;
  const r = await fetch(`/api/${path}`, { method: 'POST', headers: h, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`${path} ${r.status}`); return r.json() as Promise<R>;
}
export const askRemote = (question: string, lang: Lang) => api<{ answer: string; sources: { id: string; title: string; url: string }[] }>('ask', { question, lang });
export const translateRemote = (from: Lang, text: unknown) => api<{ text: unknown }>('translate', { from, text }, true);
export const runCollector = () => api<{ created: number; sources: SyncStatus['sources'] }>('collect', {}, true);
export const submitShare = (x: { title: string; text: string; name: string }) => api<{ ok: true }>('share', x);
export const loadMetrics = () => api<{ days: Record<string, Record<string, number>> }>('metrics', {}, true);
let opted = false; export const setMetrics = (v: boolean) => { opted = v; };
/** Contagem anónima e agregada: envia só o nome do evento, e apenas com consentimento. */
export function track(event: 'guide_open' | 'guide_tried' | 'prompt_copy' | 'pdf' | 'ask' | 'challenge_done') { if (opted && backendConfigured) void api('track', { event }).catch(() => {}); }
