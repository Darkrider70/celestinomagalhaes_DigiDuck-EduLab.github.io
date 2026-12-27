import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import * as I from 'lucide-react';
import radar from '../assets/duck-radar.webp'; import ai from '../assets/duck-ai.webp'; import lab from '../assets/duck-lab.webp'; import detective from '../assets/duck-detective.webp';
import academy from '../assets/duck-academy.webp'; import explorer from '../assets/duck-explorer.webp'; import champion from '../assets/duck-champion.webp'; import safe from '../assets/duck-safe.webp';
import presenter from '../assets/duck-presenter.webp'; import duck from '../assets/duck.webp'; import icon from '../assets/icon.png'; import geg from '../assets/geg.png';
import { useT } from '../lib/i18n'; import { useStore, toggleFav } from '../lib/store'; import { copyText, safeUrl } from '../lib/util';

const ducks = { presenter, radar, ai, lab, detective, academy, explorer, champion, safe, base: duck };
export type DuckKind = keyof typeof ducks; export const duckIcon = icon; export const gegLogo = geg;
export function Duck({ kind = 'base', className = '', decorative = false }: { kind?: DuckKind; className?: string; decorative?: boolean }) { const t = useT(); return <img src={ducks[kind]} alt={decorative ? '' : t(`alt.duck.${kind}`)} className={className} draggable={false} />; }
export function Geg({ className = '' }: { className?: string }) { const t = useT(); return <img src={geg} alt={t('alt.geg')} className={`bg-white rounded-lg p-1 object-contain ${className}`} />; }

const map: Record<string, I.LucideIcon> = { School: I.School, Sparkles: I.Sparkles, NotebookPen: I.NotebookPen, FlaskConical: I.FlaskConical, Building2: I.Building2, Clapperboard: I.Clapperboard, Timer: I.Timer, FileText: I.FileText, Presentation: I.Presentation, Table2: I.Table2, ListChecks: I.ListChecks, Video: I.Video, FolderOpen: I.FolderOpen, PanelsTopLeft: I.PanelsTopLeft, CalendarDays: I.CalendarDays, Palette: I.Palette, Globe: I.Globe, Compass: I.Compass, MonitorCog: I.MonitorCog, Laptop: I.Laptop, Workflow: I.Workflow, Search: I.Search, Accessibility: I.Accessibility, ShieldCheck: I.ShieldCheck, Users: I.Users, Boxes: I.Boxes, ToyBrick: I.ToyBrick, GraduationCap: I.GraduationCap, Flag: I.Flag, HeartHandshake: I.HeartHandshake, WandSparkles: I.WandSparkles, Hexagon: I.Hexagon };
export function Icon({ name, size = 22, className = '' }: { name: string; size?: number; className?: string }) { const C = map[name] ?? I.ToyBrick; return <C size={size} aria-hidden className={`shrink-0 ${className}`} />; }
export const groupColor: Record<string, string> = { ensino: '#34A853', ia: '#2563EB', criacao: '#EA4335', dados: '#FBBC04', comunicacao: '#4285F4', explorar: '#34A853', dispositivos: '#FBBC04', cidadania: '#EA4335' };

export function PageHead({ duck: k, title, intro, children }: { duck: DuckKind; title: string; intro: string; children?: ReactNode }) {
  return <header className="flex items-end justify-between gap-6 border-b border-line mb-7">
    <div className="pb-6 min-w-0"><h1 className="text-3xl md:text-4xl">{title}</h1><p className="mt-2 text-mute text-lg prose-w">{intro}</p>{children}</div>
    <Duck kind={k} className="hidden sm:block w-32 md:w-40 shrink-0 self-end" /></header>;
}
export function Section({ title, action, children, className = '' }: { title: string; action?: ReactNode; children: ReactNode; className?: string }) { return <section className={`mt-10 ${className}`}><div className="flex flex-wrap items-center justify-between gap-3 mb-4"><h2 className="text-2xl">{title}</h2>{action}</div>{children}</section>; }
export function Ext({ href, children, className = 'lnk' }: { href: string; children: ReactNode; className?: string }) { const t = useT(); return <a href={safeUrl(href)} target="_blank" rel="noopener noreferrer" className={className}>{children}<I.ExternalLink size={15} className="inline shrink-0 ml-1" aria-hidden /><span className="sr-only"> ({t('ui.newTab')})</span></a>; }
export function Empty({ duck: k = 'detective', text, children }: { duck?: DuckKind; text: string; children?: ReactNode }) { return <div className="panel p-7 flex flex-col sm:flex-row items-center gap-5"><Duck kind={k} className="w-24" decorative /><div className="text-center sm:text-left"><p className="text-lg">{text}</p>{children && <div className="mt-3 flex flex-wrap gap-2 justify-center sm:justify-start">{children}</div>}</div></div>; }

let pushToast: (s: string) => void = () => {};
export const toast = (s: string) => pushToast(s);
export function Toaster() {
  const [m, setM] = useState<{ s: string; k: number } | null>(null);
  useEffect(() => { pushToast = (s) => setM({ s, k: Date.now() }); }, []);
  useEffect(() => { if (!m) return; const id = setTimeout(() => setM(null), 3600); return () => clearTimeout(id); }, [m]);
  return <div role="status" aria-live="polite" className="no-print fixed bottom-24 lg:bottom-8 left-1/2 -translate-x-1/2 z-[70] pointer-events-none px-4 w-full max-w-md">{m && <div key={m.k} className="snap mx-auto w-fit bg-navy text-white border border-white/20 rounded-xl px-5 py-3 font-medium shadow-xl">{m.s}</div>}</div>;
}
export function CopyBtn({ text, label, className = 'btn', onDone }: { text: string; label: string; className?: string; onDone?: () => void }) { const t = useT(); return <button className={className} onClick={async () => { const ok = await copyText(text); toast(ok ? t('ui.copied') : t('ui.copyFail')); if (ok) onDone?.(); }}><I.Copy size={18} aria-hidden />{label}</button>; }
export function FavBtn({ id, withText = false, name }: { id: string; withText?: boolean; name: string }) {
  const t = useT(); const on = useStore((s) => s.favs.includes(id));
  return <button className={`btn ${withText ? '' : 'btn-icon'}`} aria-pressed={on} aria-label={withText ? undefined : `${t(on ? 'fav.remove' : 'fav.add')}: ${name}`} title={t(on ? 'fav.remove' : 'fav.add')} onClick={() => { toggleFav(id); toast(t(on ? 'fav.removed' : 'fav.added')); }}><I.Star size={19} fill={on ? '#FBBC04' : 'none'} aria-hidden />{withText && t(on ? 'fav.remove' : 'fav.add')}</button>;
}
export function Select({ label, value, onChange, options, all }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][]; all?: string }) { const id = useId(); return <div className="min-w-0"><label className="lbl" htmlFor={id}>{label}</label><select id={id} className="field" value={value} onChange={(e) => onChange(e.target.value)}>{all !== undefined && <option value="">{all}</option>}{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>; }
export function Text({ label, value, onChange, area, rows = 3, hint, type = 'text', required, max }: { label: string; value: string; onChange: (v: string) => void; area?: boolean; rows?: number; hint?: string; type?: string; required?: boolean; max?: number }) { const id = useId(); const p = { id, className: 'field', value, required, maxLength: max, 'aria-describedby': hint ? `${id}h` : undefined, onChange: (e: { target: { value: string } }) => onChange(e.target.value) }; return <div className="min-w-0"><label className="lbl" htmlFor={id}>{label}</label>{area ? <textarea rows={rows} {...p} /> : <input type={type} {...p} />}{hint && <p id={`${id}h`} className="text-sm text-mute mt-1">{hint}</p>}</div>; }
export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null); const t = useT(); const id = useId();
  useEffect(() => { const d = ref.current!; d.showModal(); return () => d.close(); }, []);
  return <dialog ref={ref} aria-labelledby={id} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === ref.current) onClose(); }} className={`m-auto w-[calc(100%-2rem)] ${wide ? 'max-w-4xl' : 'max-w-lg'} rounded-2xl bg-card text-ink border border-line p-0 backdrop:bg-navy/70 max-h-[90dvh]`}><div className="p-5 sm:p-6"><div className="flex items-start justify-between gap-3 mb-4"><h2 id={id} className="text-xl">{title}</h2><button className="btn btn-icon btn-sm" aria-label={t('ui.close')} onClick={onClose}><I.X size={18} aria-hidden /></button></div>{children}</div></dialog>;
}
export function Confirm({ text, yes, onYes, onClose }: { text: string; yes: string; onYes: () => void; onClose: () => void }) { const t = useT(); return <Modal title={t('ui.confirm')} onClose={onClose}><p>{text}</p><div className="mt-5 flex flex-wrap gap-3 justify-end"><button className="btn" onClick={onClose}>{t('ui.cancel')}</button><button className="btn btn-pri" onClick={() => { onYes(); onClose(); }}>{yes}</button></div></Modal>; }
export function Bar({ value, label }: { value: number; label: string }) { return <div role="progressbar" aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100} className="h-3.5 rounded-md bg-soft overflow-hidden"><div className="h-full rounded-md bg-[#34A853] transition-[width] duration-500" style={{ width: `${value}%` }} /></div>; }
export { I };
