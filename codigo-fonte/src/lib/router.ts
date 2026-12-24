import { useSyncExternalStore } from 'react';
const read = () => decodeURIComponent(location.hash.replace(/^#\/?/, '')) || 'inicio';
let cur = read(); const ls = new Set<() => void>();
addEventListener('hashchange', () => { cur = read(); ls.forEach((l) => l()); scrollTo(0, 0); });
export const go = (r: string) => { location.hash = '/' + r; };
export function useRoute(): string[] { return useSyncExternalStore((l) => { ls.add(l); return () => ls.delete(l); }, () => cur).split('/'); }
