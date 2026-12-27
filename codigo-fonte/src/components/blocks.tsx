import { useEffect, useRef, useState } from 'react';
import type { Block } from '../lib/kit'; import type { Episode, Lang } from '../lib/types'; import { CopyBtn, Ext, I } from './ui'; import { useT, useLang, fmtDate } from '../lib/i18n'; import { VISUALS } from '../lib/kit'; import { drawCard, type CardOpts } from '../lib/cards'; import { code, publicName } from '../lib/episode'; import { toolName } from '../lib/content';
const Fields = ({ s }: { s: string }) => <>{s.split(/(\[[^\]a-z]{4,}\])/u).map((x, i) => (/^\[[^\]a-z]{4,}\]$/u.test(x) ? <mark key={i} className="rounded px-1 bg-[#FBBC04] text-[#0B1F3A]">{x}</mark> : x))}</>;
export function Blocks({ blocks, lang }: { blocks: Block[]; lang: Lang }) {
  const t = useT();
  return <div className="grid gap-3 min-w-0" lang={lang === 'pt' ? 'pt-PT' : 'en-GB'}>{blocks.map((b, i) => {
    if (b.k === 'h') return <h4 key={i} className="text-lg mt-3">{b.t}</h4>; if (b.k === 'p') return <p key={i} className="prose-w whitespace-pre-wrap"><Fields s={b.t} /></p>; if (b.k === 'u') return <p key={i} className="break-words"><Ext href={b.url}>{b.name}</Ext></p>;
    if (b.k === 'l') { const C = b.num ? 'ol' : 'ul'; return <C key={i} className={`${b.num ? 'list-decimal' : 'list-disc'} pl-6 grid gap-1.5 prose-w`}>{b.items.map((x, k) => <li key={k}>{x}</li>)}</C>; }
    if (b.k === 'c') return <div key={i} className="rounded-xl bg-soft p-4 min-w-0"><p className="whitespace-pre-wrap [overflow-wrap:anywhere]"><Fields s={b.t} /></p><div className="mt-3"><CopyBtn className="btn btn-sm" text={b.t} label={b.name ? `${t('ui.copyText')}: ${b.name}` : t('ui.copyText')} /></div></div>;
    return <div key={i} className="overflow-x-auto rounded-xl border border-line" tabIndex={0} role="region" aria-label={b.head.join(', ')}><table className={`w-full text-left text-[.95rem] ${b.wide ? 'min-w-[2000px]' : ''}`}><thead className="bg-navy text-white"><tr>{b.head.map((x, k) => <th key={k} scope="col" className="px-3 py-2 font-semibold align-top">{x}</th>)}</tr></thead><tbody>{b.rows.map((r, k) => <tr key={k} className="border-t border-line align-top">{r.map((x, j) => <td key={j} className="px-3 py-2"><Fields s={x} /></td>)}</tr>)}</tbody></table></div>;
  })}</div>;
}
/** Pré-visualização de um cartão da rubrica, desenhado com os dados do episódio. */
export function CardView({ e, o, className = '' }: { e: Episode; o: CardOpts; className?: string }) {
  const lang = useLang(); const ref = useRef<HTMLCanvasElement>(null); const v = VISUALS.find((x) => x.id === o.id)!; const [bad, setBad] = useState(false);
  useEffect(() => { let off = false; const tmp = document.createElement('canvas'); drawCard(tmp, e, o).then(() => { const c = ref.current; if (off || !c) return; c.width = v.w; c.height = v.h; c.getContext('2d')!.drawImage(tmp, 0, 0); }).catch((x) => { console.warn('Cartão', x); setBad(true); }); return () => { off = true; }; }, [JSON.stringify(e), o.id, o.lang, o.thumb, o.contrib, o.photo, o.url]);
  return bad ? null : <canvas ref={ref} width={v.w} height={v.h} role="img" aria-label={`${lang === 'pt' ? v.pt : v.en}: ${e[o.lang].title}`} className={`block w-full h-auto ${className}`} />;
}
export function EpisodeCard({ e }: { e: Episode }) {
  const t = useT(); const lang = useLang(); const out = e.state === 'publicado';
  return <article className="panel overflow-hidden flex flex-col" data-episode>{<CardView e={e} o={{ id: 'thumb', lang, thumb: 0 }} />}<div className="p-5 flex flex-col flex-1"><p className="text-sm text-mute">{code(e)}, <time dateTime={e.date}>{fmtDate(e.date, lang)}</time></p><h3 className="text-xl mt-1"><a className="hover:underline underline-offset-4" href={`#/5min/${e.id}`}>{e[lang].title}</a></h3><p className="mt-2">{e[lang].short}</p><p className="mt-2 text-sm text-mute">{e.guest.authName && e.guest.name ? `${t('s5.with')} ${publicName(e, lang)}. ` : ''}{toolName(e.tool, lang)}</p><div className="mt-auto pt-4 flex flex-wrap gap-2 items-center"><a className="btn btn-pri" href={`#/5min/${e.id}`}>{out ? <I.Play size={18} aria-hidden /> : <I.CalendarDays size={18} aria-hidden />}{t(out ? 's5.watch' : 's5.details')}</a>{!out && <span className="chip chip-info">{t('s5.soon')}</span>}</div></div></article>;
}
