import { useEffect, useRef, useState, type FormEvent } from 'react';
import { I, Duck, Geg, duckIcon, Toaster } from './ui';
import { useT, useLang } from '../lib/i18n'; import { setState, useStore } from '../lib/store'; import { go, useRoute } from '../lib/router'; import { signature } from '../lib/util'; import { useContent } from '../lib/content'; import { DateBar } from './datebar';
export const NAV: [string, I.LucideIcon][] = [['inicio', I.House], ['radar', I.Radar], ['ai', I.BrainCircuit], ['lab', I.FlaskConical], ['academy', I.GraduationCap], ['challenge', I.Flag], ['toolbox', I.Wrench], ['prompts', I.WandSparkles], ['tv', I.Clapperboard], ['5min', I.Timer], ['weekly', I.Newspaper], ['passport', I.IdCard], ['connect', I.Users], ['ask', I.MessagesSquare], ['favoritos', I.Star], ['sobre', I.Info]];
function NavList({ onGo }: { onGo?: () => void }) {
  const t = useT(); const [r] = useRoute();
  return <ul className="grid gap-0.5">{NAV.map(([id, C]) => { const on = r === id || (id === 'radar' && (r === 'guia' || r === 'novidade')) || (id === '5min' && r === 'estudio'); return <li key={id}><a href={`#/${id}`} onClick={onGo} aria-current={on ? 'page' : undefined} className={`flex items-center gap-3 min-h-[42px] px-3 rounded-xl font-medium text-[.95rem] ${on ? 'bg-pri text-white' : 'hover:bg-soft'}`}><C size={20} aria-hidden />{t(`nav.${id}`)}</a></li>; })}</ul>;
}
export function LangSwitch() {
  const t = useT(); const lang = useLang();
  return <div role="group" aria-label={t('ui.language')} className="flex rounded-xl border border-line overflow-hidden shrink-0">{(['pt', 'en'] as const).map((l) => <button key={l} lang={l === 'pt' ? 'pt-PT' : 'en-GB'} aria-pressed={lang === l} aria-label={l === 'pt' ? 'Português de Portugal' : 'English (United Kingdom)'} onClick={() => setState({ lang: l })} className={`min-w-10 min-h-11 px-2 font-semibold text-sm cursor-pointer ${lang === l ? 'bg-pri text-white' : 'bg-card hover:bg-soft'}`}>{l.toUpperCase()}</button>)}</div>;
}
export function ThemeBtn() {
  const t = useT(); const theme = useStore((s) => s.theme); const dark = theme === 'dark' || (theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  return <button className="btn btn-icon" aria-label={t(dark ? 'ui.light' : 'ui.dark')} title={t(dark ? 'ui.light' : 'ui.dark')} onClick={() => setState({ theme: dark ? 'light' : 'dark' })}>{dark ? <I.Sun size={20} aria-hidden /> : <I.Moon size={20} aria-hidden />}</button>;
}
function SearchForm({ onDone, id }: { onDone?: () => void; id: string }) {
  const t = useT(); const [q, setQ] = useState('');
  return <form role="search" className="relative w-full" onSubmit={(e: FormEvent) => { e.preventDefault(); if (q.trim()) { go(`pesquisa/${encodeURIComponent(q.trim())}`); onDone?.(); } }}><label className="sr-only" htmlFor={id}>{t('ui.search')}</label><input id={id} type="search" className="field pr-12" placeholder={t('ui.search')} value={q} onChange={(e) => setQ(e.target.value)} /><button className="absolute right-1 top-1/2 -translate-y-1/2 size-10 grid place-items-center rounded-lg cursor-pointer hover:bg-soft" aria-label={t('ui.doSearch')}><I.Search size={20} aria-hidden /></button></form>;
}
export function Footer() {
  const t = useT(); const lang = useLang(); const { config } = useContent(); const sig = signature(config.registeredMark, lang);
  return <footer className="mt-16 no-print"><div className="plate" aria-hidden /><div className="bg-navy text-white"><div className="max-w-6xl mx-auto px-5 py-9 grid gap-8 md:grid-cols-[auto_1fr_auto] items-start"><Geg className="w-32" /><div><p className="font-display font-bold text-lg">{sig[0]}</p><p>{sig[1]}</p><p>{sig[2]}</p><p>{sig[3]}</p><p className="mt-4 text-sm text-[#C3D3EC] prose-w">{t('disclaimer.short')}</p></div><ul className="grid gap-1.5 text-[#D7E4FA]">{['sobre', 'definicoes', 'admin', 'estudio'].map((r) => <li key={r}><a className="inline-flex items-center min-h-8 underline underline-offset-4 hover:text-white" href={`#/${r}`}>{t(`nav.${r}`)}</a></li>)}<li><a className="inline-flex items-center min-h-8 underline underline-offset-4 hover:text-white" href="https://orcid.org/0000-0001-8933-2594" target="_blank" rel="noopener noreferrer">ORCID</a></li></ul></div></div><div className="h-20 lg:h-0 bg-navy" /></footer>;
}
export function Layout({ children }: { children: React.ReactNode }) {
  const t = useT(); const [r] = useRoute(); const [open, setOpen] = useState(false); const dlg = useRef<HTMLDialogElement>(null); const [online, setOnline] = useState(navigator.onLine); const { config } = useContent(); const lang = useLang();
  useEffect(() => { const d = dlg.current!; if (open) d.showModal(); else if (d.open) d.close(); }, [open]);
  useEffect(() => { const f = () => setOnline(navigator.onLine); addEventListener('online', f); addEventListener('offline', f); return () => { removeEventListener('online', f); removeEventListener('offline', f); }; }, []);
  const mob: [string, I.LucideIcon][] = [['inicio', I.House], ['radar', I.Radar], ['lab', I.FlaskConical], ['passport', I.IdCard]];
  return <>
    <a href="#conteudo" onClick={(e) => { e.preventDefault(); document.getElementById('conteudo')?.focus(); }} className="sr-only focus:not-sr-only focus:fixed focus:z-[80] focus:top-2 focus:left-2 btn btn-yel">{t('ui.skip')}</a>
    <header className="no-print sticky top-0 z-40 bg-card border-b border-line"><div className="px-3 sm:px-5 h-[72px] flex items-center gap-2 sm:gap-4">
      <a href="#/inicio" className="flex items-center gap-2.5 min-w-0 shrink" aria-label="DigiDuck EduLab, GEG Portugal"><img src={duckIcon} alt="" className="size-10 sm:size-11 shrink-0" /><span className="leading-tight font-display min-w-0"><span className="block font-bold text-[.95rem] sm:text-lg whitespace-nowrap">DigiDuck<span className="hidden min-[430px]:inline"> EduLab</span></span><span className="block text-xs sm:text-sm text-mute whitespace-nowrap">GEG Portugal</span></span></a>
      <span className="w-px h-10 bg-line hidden sm:block" /><Geg className="h-[66px] w-auto max-sm:h-14 shrink-0" />
      <div className="hidden md:block flex-1 max-w-md mx-auto"><SearchForm id="q-top" /></div><div className="flex-1 md:hidden" />
      <LangSwitch /><span className="hidden sm:block"><ThemeBtn /></span><button className="btn btn-icon lg:hidden" aria-label={t('ui.menu')} aria-expanded={open} onClick={() => setOpen(true)}><I.Menu size={21} aria-hidden /></button>
    </div><DateBar /></header>
    {!online && <p role="status" className="no-print bg-warnbg chip-warn text-center py-2 px-4 font-medium">{t('ui.offline')}</p>}
    <dialog ref={dlg} aria-label={t('ui.menu')} onCancel={(e) => { e.preventDefault(); setOpen(false); }} onClick={(e) => { if (e.target === dlg.current) setOpen(false); }} className="m-0 ml-auto h-dvh max-h-none w-[min(340px,92vw)] bg-card text-ink p-4 backdrop:bg-navy/60 overflow-y-auto">{open && <><div className="flex gap-2 justify-between mb-3"><ThemeBtn /><button className="btn btn-icon" aria-label={t('ui.close')} onClick={() => setOpen(false)}><I.X size={20} aria-hidden /></button></div><SearchForm id="q-menu" onDone={() => setOpen(false)} /><nav className="mt-3" aria-label={t('ui.mainNav')}><NavList onGo={() => setOpen(false)} /></nav><a className="lnk block mt-4 px-3" href="#/definicoes" onClick={() => setOpen(false)}>{t('nav.definicoes')}</a></>}</dialog>
    <div className="lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="no-print hidden lg:block border-r border-line bg-card"><div className="sticky top-[109px] h-[calc(100dvh-109px)] overflow-y-auto p-3 flex flex-col"><nav aria-label={t('ui.mainNav')}><NavList /></nav><hr className="my-2 border-line" /><a href="#/definicoes" className="flex items-center gap-3 min-h-[42px] px-3 py-1 rounded-xl font-medium text-[.95rem] leading-snug hover:bg-soft"><I.Settings2 size={20} aria-hidden />{t('nav.definicoes')}</a></div></aside>
      <div className="min-w-0"><main id="conteudo" tabIndex={-1} className="outline-none">{children}</main><Footer /></div>
    </div>
    <nav aria-label={t('ui.quickNav')} className="no-print lg:hidden fixed bottom-0 inset-x-0 z-40 bg-card border-t border-line grid grid-cols-5 pb-[env(safe-area-inset-bottom)]">{mob.map(([id, C]) => <a key={id} href={`#/${id}`} aria-current={r === id ? 'page' : undefined} className={`grid place-items-center gap-0.5 py-2 text-xs font-medium ${r === id ? 'text-link' : 'text-mute'}`}><C size={22} aria-hidden />{t(`nav.short.${id}`)}</a>)}<button onClick={() => setOpen(true)} className="grid place-items-center gap-0.5 py-2 text-xs font-medium text-mute cursor-pointer"><I.Menu size={22} aria-hidden />{t('ui.menu')}</button></nav>
    {r !== 'ask' && r !== 'inicio' && <a href="#/ask" className="no-print fixed right-4 bottom-20 lg:bottom-6 z-30 size-14 rounded-2xl bg-pri grid place-items-center shadow-lg border-2 border-white hover:-translate-y-0.5 transition-transform" aria-label={t('nav.ask')} title={t('nav.ask')}><img src={duckIcon} alt="" className="size-11" /></a>}
    <p className="print-only text-sm mt-8 border-t pt-2">{signature(config.registeredMark, lang).join(' | ')}</p><Toaster />
  </>;
}
