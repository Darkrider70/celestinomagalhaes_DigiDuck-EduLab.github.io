import type { News, Prompt, Tool, Challenge } from '../lib/types';
import { useT, useLang, label, fmtDate } from '../lib/i18n'; import { toolById, type Found, type Entry, type LiveUpdate } from '../lib/content';
import { Icon, I, FavBtn, Ext, CopyBtn, groupColor } from './ui'; import { safeUrl, translateUrl } from '../lib/util'; import { track } from '../lib/backend'; import { useStore } from '../lib/store';
export const availChip: Record<string, string> = { live: 'chip-ok', gradual: 'chip-info', beta: 'chip-warn', soon: 'chip-warn' };
export function NewsCard({ n, big = false }: { n: News; big?: boolean }) {
  const t = useT(); const lang = useLang(); const tool = toolById(n.tool); const g = n[lang]; const done = useStore((s) => s.activities.some((a) => a.id === `guide:${n.id}`));
  return <article className="brick p-5 pt-6 flex flex-col" style={{ ['--brick' as string]: groupColor[tool.group] }}>
    {n.image && <img src={/^data:image\/|^https:/.test(n.image) ? n.image : ''} alt="" className="w-full aspect-[16/9] object-cover rounded-xl mb-4" />}
    <div className="flex items-start justify-between gap-3"><p className="flex items-center gap-2 font-semibold text-sm min-w-0"><span className="grid place-items-center size-10 rounded-xl bg-soft text-link shrink-0"><Icon name={tool.icon} /></span>{tool[lang][0]}</p><FavBtn id={`news:${n.id}`} name={g.title} /></div>
    <h3 className={`mt-3 ${big ? 'text-2xl' : 'text-lg'}`}><a className="hover:underline underline-offset-4" href={`#/guia/${n.id}`}>{g.title}</a></h3>
    <p className="text-sm text-mute mt-1"><time dateTime={n.announced}>{fmtDate(n.announced, lang)}</time></p>
    <p className="mt-2 text-[.97rem]">{g.summary}</p>
    <div className="flex flex-wrap gap-1.5 mt-3"><span className={`chip ${availChip[n.availability]}`}>{label('availability', n.availability, lang)}</span>{n.age18 && <span className="chip chip-bad">18+</span>}{n.auto && <span className="chip chip-warn">{t('up.aiChip')}</span>}{n.sourceChanged && <span className="chip chip-warn">{t('up.changedChip')}</span>}{done && <span className="chip chip-ok"><I.Check size={14} aria-hidden />{t('card.tried')}</span>}</div>
    <dl className="mt-3 text-sm text-mute grid gap-1"><div className="flex gap-2 items-center"><I.Clock size={16} aria-hidden /><dt className="sr-only">{t('f.time')}</dt><dd>{n.minutes} min, {t('card.level')} {label('difficulty', String(n.difficulty), lang).toLowerCase()}</dd></div><div className="flex gap-2 items-center"><I.KeyRound size={16} aria-hidden className="shrink-0" /><dt className="sr-only">{t('f.licence')}</dt><dd>{label('licence', n.licence, lang)}</dd></div></dl>
    <div className="mt-auto pt-4"><a className="btn btn-pri w-full" href={`#/guia/${n.id}`}><I.BookOpen size={18} aria-hidden />{t('card.open')}</a></div>
  </article>;
}
export function UpdateCard({ u }: { u: LiveUpdate }) {
  const t = useT(); const lang = useLang(); const tool = toolById(u.tool); const title = lang === 'pt' ? u.titlePt ?? u.title : u.title; const en = lang === 'pt' && !u.titlePt;
  return <article className="brick p-5 pt-6 flex flex-col" data-update style={{ ['--brick' as string]: groupColor[tool.group] }}><div className="flex items-start justify-between gap-3"><p className="flex items-center gap-2 font-semibold text-sm min-w-0"><span className="grid place-items-center size-10 rounded-xl bg-soft text-link shrink-0"><Icon name={tool.icon} /></span>{tool[lang][0]}</p><FavBtn id={`update:${u.id}`} name={title} /></div>
    <h3 className="mt-3 text-lg" lang={en ? 'en' : undefined}><a className="hover:underline underline-offset-4" href={`#/novidade/${u.id}`}>{title}</a></h3><p className="text-sm text-mute mt-1"><time dateTime={u.date}>{fmtDate(u.date, lang)}</time></p>{u[lang] ? <p className="mt-2 text-[.97rem]">{u[lang]}</p> : u.excerpt && <p className="mt-2 text-[.97rem]" lang="en">{u.excerpt}</p>}
    <div className="flex flex-wrap gap-1.5 mt-3"><span className="chip chip-info">{t('up.chip')}</span></div><div className="mt-auto pt-4 grid gap-2"><a className="btn" href={`#/novidade/${u.id}`}><I.Lightbulb size={18} aria-hidden />{t('up.open')}</a>{en ? <Ext href={translateUrl(u.url)} className="lnk text-sm text-center">{t('up.translate')}</Ext> : <Ext href={u.url} className="lnk text-sm text-center">{t('up.read')}</Ext>}</div></article>;
}
export const EntryCard = ({ e }: { e: Entry }) => (e.kind === 'guide' ? <NewsCard n={e.n} /> : <UpdateCard u={e.u} />);
export const entryKey = (e: Entry) => (e.kind === 'guide' ? e.n.id : e.u.id);
export function PromptCard({ p, onEdit }: { p: Prompt; onEdit?: (title: string, text: string) => void }) {
  const t = useT(); const lang = useLang(); const [title, text] = p[lang];
  return <article className="panel p-5 flex flex-col"><div className="flex justify-between gap-3"><div><h3 className="text-lg">{title}</h3><p className="text-sm text-mute mt-0.5">{label('promptCats', p.cat, lang)}, {toolById(p.tool)[lang][0]}</p></div><FavBtn id={`prompt:${p.id}`} name={title} /></div>
    <p className="mt-3 whitespace-pre-wrap text-[.95rem]">{text}</p><div className="mt-auto pt-4 flex flex-wrap gap-2"><CopyBtn className="btn btn-sm btn-pri" text={text} label={t('prompt.copy')} onDone={() => track('prompt_copy')} />{onEdit && <button className="btn btn-sm" onClick={() => onEdit(title, text)}><I.Pencil size={16} aria-hidden />{t('prompt.edit')}</button>}</div></article>;
}
export function ToolCard({ x }: { x: Tool }) {
  const t = useT(); const lang = useLang(); const [name, desc, idea] = x[lang];
  return <article className="panel p-5 flex flex-col"><div className="flex justify-between gap-3"><div className="flex gap-3 items-center min-w-0"><span className="grid place-items-center size-11 rounded-xl text-navy shrink-0" style={{ background: `color-mix(in srgb, ${groupColor[x.group]} 38%, white)` }}><Icon name={x.icon} /></span><h3 className="text-lg">{name}</h3></div><FavBtn id={`tool:${x.id}`} name={name} /></div>
    <p className="mt-3">{desc}</p><p className="mt-2 text-mute"><strong className="text-ink">{t('tool.idea')}</strong> {idea}</p><div className="mt-auto pt-4 flex flex-wrap items-center gap-3"><Ext href={x.url} className="btn btn-sm">{t('tool.open')}</Ext><a className="lnk text-sm" href={`#/radar/${x.id}`}>{t('tool.news')}</a></div></article>;
}
export function ChallengeCard({ c, week = false }: { c: Challenge; week?: boolean }) {
  const t = useT(); const lang = useLang(); const done = useStore((s) => s.activities.some((a) => a.id === `challenge:${c.id}`)); const [title, text] = c[lang];
  return <article className="panel p-5 flex flex-col"><div className="flex justify-between gap-3"><h3 className="text-lg">{title}</h3><FavBtn id={`challenge:${c.id}`} name={title} /></div><p className="mt-2">{text}</p><p className="mt-3 text-sm text-mute">{label('digAreas', String(c.area), lang)}, {c.minutes} min, {toolById(c.tool)[lang][0]}</p><div className="mt-auto pt-4 flex flex-wrap gap-2 items-center"><a className={`btn btn-sm ${week ? 'btn-yel' : 'btn-pri'}`} href={`#/challenge/${c.id}`}>{t(done ? 'ch.review' : 'ch.accept')}</a>{done && <span className="chip chip-ok"><I.Check size={14} aria-hidden />{t('ch.done')}</span>}</div></article>;
}
export function FoundLink({ f }: { f: Found }) {
  const t = useT(); const lang = useLang();
  const [href, name, icon] = f.kind === 'news' ? [`#/guia/${f.x.id}`, f.x[lang].title, 'FlaskConical'] : f.kind === 'update' ? [`#/novidade/${f.x.id}`, lang === 'pt' ? f.x.titlePt ?? f.x.title : f.x.title, toolById(f.x.tool).icon] : f.kind === 'prompt' ? [`#/prompts/${f.x.id}`, f.x[lang][0], 'WandSparkles'] : f.kind === 'tool' ? [`#/toolbox/${f.x.id}`, f.x[lang][0], f.x.icon] : f.kind === 'challenge' ? [`#/challenge/${f.x.id}`, f.x[lang][0], 'Flag'] : f.kind === 'episode' ? [f.x ? `#/5min/${f.x.id}` : '#/5min', f.x ? f.x[lang].title : t('nav.5min'), 'Timer'] : f.kind === 'module' ? [`#/academy/${f.x.path.id}`, f.x[lang][0], 'GraduationCap'] : [safeUrl(`https://www.youtube.com/watch?v=${f.x.id}`), f.x.title, 'Clapperboard'];
  const ext = f.kind === 'video';
  return <a href={href} target={ext ? '_blank' : undefined} rel={ext ? 'noopener noreferrer' : undefined} className="flex items-center gap-3 panel px-4 py-3 hover:bg-soft"><Icon name={icon} className="text-link" /><span className="min-w-0"><span className="block font-semibold">{name}</span><span className="block text-sm text-mute">{t(`kind.${f.kind}`)}</span></span></a>;
}
