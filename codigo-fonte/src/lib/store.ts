import { useSyncExternalStore } from 'react';
import type { AppState, Activity, RadarFilters, LiveState } from './types';

export const emptyFilters: RadarFilters = { q: '', period: 'all', month: '', tool: '', level: '', area: '', strategy: '', difficulty: '', time: '', licence: '', availability: '', digcomp: '' };
const emptyLive: LiveState = { items: [], news: [], episodes: [], edits: {}, sources: [], failed: false, busy: false };
export const initialState: AppState = {
  lang: 'pt', theme: 'system', motion: 'system', text: 'normal', metrics: false, name: '',
  favs: [], activities: [], reflections: [], myPrompts: [], radar: emptyFilters, live: emptyLive, admin: { news: {}, events: {}, challenges: {}, episodes: {}, checks: {}, impact: {} }, myScript: {},
};

const DB = 'digiduck-edulab', KV = 'kv', KEY = 'state-v1';
let state: AppState = initialState;
const listeners = new Set<() => void>();
export let storageKind: 'indexeddb' | 'localstorage' | 'memory' = 'memory';

function open(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(KV);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
    r.onblocked = () => rej(new Error('blocked'));
    setTimeout(() => rej(new Error('timeout')), 2500);
  });
}
async function idbGet(): Promise<unknown> {
  const db = await open();
  return new Promise((res, rej) => { const q = db.transaction(KV).objectStore(KV).get(KEY); q.onsuccess = () => { db.close(); res(q.result); }; q.onerror = () => rej(q.error); });
}
async function idbSet(v: AppState): Promise<void> {
  const db = await open();
  return new Promise((res, rej) => { const tx = db.transaction(KV, 'readwrite'); tx.objectStore(KV).put(v, KEY); tx.oncomplete = () => { db.close(); res(); }; tx.onerror = () => rej(tx.error); });
}

function merge(saved: Partial<AppState>): AppState {
  return { ...initialState, ...saved, radar: { ...emptyFilters, ...saved.radar }, live: { ...emptyLive, ...saved.live, busy: false }, admin: { ...initialState.admin, ...saved.admin } };
}

export async function hydrate(): Promise<void> {
  try {
    const s = await idbGet();
    storageKind = 'indexeddb';
    if (s) state = merge(s as Partial<AppState>);
  } catch {
    try { const s = localStorage.getItem(KEY); storageKind = 'localstorage'; if (s) state = merge(JSON.parse(s)); } catch { storageKind = 'memory'; }
  }
}
let timer: ReturnType<typeof setTimeout> | undefined;
async function flush() {
  timer = undefined;
  try {
    if (storageKind === 'indexeddb') await idbSet(state);
    else if (storageKind === 'localstorage') localStorage.setItem(KEY, JSON.stringify(state));
  } catch { /* armazenamento indisponível: a sessão continua em memória */ }
}
export function setState(patch: Partial<AppState> | ((s: AppState) => Partial<AppState>)) {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) };
  listeners.forEach((l) => l());
  if (timer) clearTimeout(timer);
  timer = setTimeout(flush, 120);
}
addEventListener('pagehide', () => { if (timer) { clearTimeout(timer); void flush(); } });
export const getState = () => state;
export function useStore<T>(sel: (s: AppState) => T): T {
  return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => sel(state));
}
export function resetState() { const { lang, theme, live } = state; state = { ...initialState, lang, theme, live }; setState({}); }
export function restoreState(json: unknown): boolean {
  if (!json || typeof json !== 'object' || !('favs' in json) || !Array.isArray((json as AppState).favs) || !Array.isArray((json as AppState).activities)) return false;
  state = merge(json as Partial<AppState>); setState({}); return true;
}

export const toggleFav = (id: string) => setState((s) => ({ favs: s.favs.includes(id) ? s.favs.filter((f) => f !== id) : [id, ...s.favs] }));
export function addActivity(a: Omit<Activity, 'id' | 'date'>) {
  const id = `${a.type}:${a.ref}`;
  setState((s) => s.activities.some((x) => x.id === id) ? {} : { activities: [{ ...a, id, date: new Date().toISOString() }, ...s.activities] });
}
export const removeActivity = (id: string) => setState((s) => ({ activities: s.activities.filter((a) => a.id !== id) }));
