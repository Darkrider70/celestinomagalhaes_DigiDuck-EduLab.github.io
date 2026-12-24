/** Relógio da aplicação. A data muda à meia-noite, ou quando a pessoa volta ao separador, sem recarregar a página. */
import { useSyncExternalStore } from 'react';
import type { Lang } from './types';
import { todayISO } from './util';
import { locale } from './i18n';
let day = todayISO(); const ls = new Set<() => void>();
function tick() { const d = todayISO(); if (d !== day) { day = d; ls.forEach((l) => l()); } }
setInterval(tick, 20000); for (const e of ['focus', 'pageshow', 'online']) addEventListener(e, tick); document.addEventListener('visibilitychange', tick);
/** Data local de hoje (AAAA-MM-DD). Quem a usa volta a desenhar quando o dia muda. */
export const useToday = () => useSyncExternalStore((l) => { ls.add(l); return () => { ls.delete(l); }; }, () => day);

const at = (iso: string) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d, 12); };
export function addDays(iso: string, n: number) { const d = at(iso); d.setDate(d.getDate() + n); return todayISO(d); }
/** Segunda-feira e domingo da semana de uma data. */
export function weekOf(iso: string) { const w = (at(iso).getDay() + 6) % 7; const from = addDays(iso, -w); return { from, to: addDays(from, 6) }; }
/** Número da semana segundo a norma ISO 8601. */
export function isoWeek(iso: string) { const thu = at(addDays(weekOf(iso).from, 3)); const first = new Date(thu.getFullYear(), 0, 1, 12); return 1 + Math.floor(Math.round((+thu - +first) / 864e5) / 7); }
export function fmtRange(from: string, to: string, lang: Lang, year = false) {
  const a = at(from), b = at(to); const l = locale(lang); const same = a.getMonth() === b.getMonth(); const f = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString(l, o);
  const end = f(b, { day: 'numeric', month: 'long', ...(year ? { year: 'numeric' } : {}) }); return `${same ? a.getDate() : f(a, { day: 'numeric', month: 'long' })} ${lang === 'pt' ? 'a' : 'to'} ${end}`;
}
export function fmtToday(iso: string, lang: Lang) { return at(iso).toLocaleDateString(locale(lang), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); }
