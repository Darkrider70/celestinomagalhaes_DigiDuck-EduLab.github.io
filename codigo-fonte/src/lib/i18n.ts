import pt from '../i18n/pt-PT.json';
import en from '../i18n/en-GB.json';
import tax from '../content/taxonomy.json';
import { useStore, getState } from './store';
import type { Lang } from './types';

const dict: Record<Lang, Record<string, string>> = { pt, en };
export type T = (key: string, vars?: Record<string, string | number>) => string;
export function translate(lang: Lang, key: string, vars?: Record<string, string | number>): string {
  let s = dict[lang][key] ?? dict.pt[key];
  if (s === undefined) { console.warn('i18n key missing:', key); return key; }
  if (vars) for (const k in vars) s = s.replaceAll(`{${k}}`, String(vars[k]));
  return s;
}
export const useLang = () => useStore((s) => s.lang);
export function useT(): T { const lang = useLang(); return (k, v) => translate(lang, k, v); }
export const locale = (l: Lang) => (l === 'pt' ? 'pt-PT' : 'en-GB');

type Tax = Record<string, Record<string, string[]>>;
export const taxonomy = tax as unknown as Tax;
export const label = (group: string, id: string, lang: Lang = getState().lang) => taxonomy[group]?.[id]?.[lang === 'pt' ? 0 : 1] ?? id;

export function fmtDate(iso: string, lang: Lang, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }) {
  const d = iso.length === 10 ? new Date(`${iso}T12:00:00`) : new Date(iso);
  return Number.isNaN(+d) ? iso : d.toLocaleDateString(locale(lang), opts);
}
export function fmtDateTime(iso: string, lang: Lang) {
  return new Date(iso).toLocaleString(locale(lang), { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Lisbon' });
}
