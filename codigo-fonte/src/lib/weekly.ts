import duck from '../assets/icon.png?inline'; import geg from '../assets/geg.png?inline';
import type { Entry } from './content';
import { seriesName } from './kit'; import type { Episode, Lang, EventItem, Tool, Prompt, Challenge, SiteConfig } from './types';
import { translate, fmtDate, label } from './i18n'; import { esc, safeUrl, signature, publicUrl } from './util';
type WText = { title: string; summary: string; questions: string[] };
export interface WNews { id: string; route: string; announced: string; availability?: string; sourceUrl: string; pt: WText; en: WText }
/** Converte guiões e anúncios automáticos no mesmo formato, para ambos poderem entrar na newsletter. */
export const toWeekly = (e: Entry): WNews => e.kind === 'guide' ? { id: e.n.id, route: `guia/${e.n.id}`, announced: e.n.announced, availability: e.n.availability, sourceUrl: e.n.sourceUrl, pt: e.n.pt, en: e.n.en } : { id: e.u.id, route: `novidade/${e.u.id}`, announced: e.u.date, sourceUrl: e.u.url, pt: { title: e.u.titlePt ?? e.u.title, summary: e.u.pt ?? '', questions: [] }, en: { title: e.u.title, summary: e.u.en ?? '', questions: [] } };
export interface Weekly { news: WNews[]; tool: Tool; prompt: Prompt; challenge: Challenge; tip: { pt: string; en: string }; event?: EventItem; episode?: Episode; message: Record<Lang, string>; date: string; approved: boolean }
export function weeklyHtml(w: Weekly, langs: Lang[], conf: SiteConfig) {
  const h2 = (s: string) => `<h2 style="font-size:18px;margin:26px 0 8px;color:#2563EB">${esc(s)}</h2>`; const p = (s: string) => `<p style="margin:0 0 10px;line-height:1.55">${esc(s)}</p>`;
  const link = (n: WNews) => publicUrl(n.route, conf.siteUrl);
  const block = (l: Lang) => { const t = (k: string, v?: Record<string, string | number>) => translate(l, k, v);
    return `<section lang="${l === 'pt' ? 'pt-PT' : 'en-GB'}" style="padding:24px 28px">${w.approved ? '' : `<p style="background:#FFF4CC;color:#5F4100;padding:8px 12px;border-radius:8px;font-weight:600">${esc(t('weekly.draft'))}</p>`}
<p style="color:#54637A;margin:0 0 6px">${esc(fmtDate(w.date, l))}</p><blockquote style="margin:0;padding:14px 18px;background:#E8F0FE;border-radius:14px;line-height:1.55">${esc(w.message[l])}</blockquote>
${h2(t('weekly.news'))}${w.news.length ? w.news.map((n) => `<div style="margin:0 0 16px;padding-left:14px;border-left:4px solid #FBBC04"><strong>${esc(n[l].title)}</strong><br><span style="color:#54637A;font-size:13px">${esc(fmtDate(n.announced, l))}.${n.availability ? ` ${esc(label('availability', n.availability, l))}.` : ''}</span>${n[l].summary ? p(n[l].summary) : '<br>'}${link(n) ? `<a href="${esc(link(n))}" style="color:#1D4ED8">${esc(t('weekly.guide'))}</a> &nbsp; ` : ''}<a href="${esc(safeUrl(n.sourceUrl))}" style="color:#1D4ED8">${esc(t('guide.source'))}</a></div>`).join('') : p(t('weekly.noNews'))}
${w.episode ? `${h2(`#Segunda5min: ${seriesName(l)}`)}<p style="margin:0 0 10px;line-height:1.55"><strong><a href="${esc(publicUrl(`5min/${w.episode.id}`, conf.siteUrl))}" style="color:#1D4ED8">${esc(w.episode[l].title)}</a></strong>. ${esc(w.episode[l].description)}</p>` : ''}
${h2(t('home.weekTool'))}<p style="margin:0 0 10px;line-height:1.55"><strong><a href="${esc(safeUrl(w.tool.url))}" style="color:#1D4ED8">${esc(w.tool[l][0])}</a></strong>. ${esc(w.tool[l][1])} ${esc(w.tool[l][2])}</p>
${h2(t('weekly.prompt'))}<p style="margin:0 0 6px"><strong>${esc(w.prompt[l][0])}</strong></p><div style="background:#F1F5FB;border-radius:10px;padding:12px 16px;white-space:pre-wrap;line-height:1.5">${esc(w.prompt[l][1])}</div>
${h2(t('home.weekChallenge'))}<p style="margin:0 0 10px;line-height:1.55"><strong>${esc(w.challenge[l][0])}</strong>. ${esc(w.challenge[l][1])}</p>${h2(t('weekly.tip'))}${p(w.tip[l])}
${h2(t('weekly.event'))}${w.event ? `<p style="margin:0;line-height:1.55"><strong><a href="${esc(safeUrl(w.event.url))}" style="color:#1D4ED8">${esc(w.event[l][0])}</a></strong><br>${esc(fmtDate(w.event.start, l))} – ${esc(fmtDate(w.event.end, l))}. ${esc(w.event[l][1])}.<br>${esc(w.event[l][2])}</p>` : p(t('home.noEvents'))}
<p style="margin:26px 0 0;padding-top:14px;border-top:1px solid #D7E0EE;font-size:13px;line-height:1.6;color:#54637A">${signature(conf.registeredMark, l).map(esc).join('<br>')}<br><br>${esc(t('disclaimer.short'))}</p></section>`; };
  return `<!doctype html><html lang="${langs[0] === 'pt' ? 'pt-PT' : 'en-GB'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DigiDuck Weekly</title></head><body style="margin:0;background:#EEF3FB;font-family:Inter,Segoe UI,Arial,sans-serif;color:#0B1F3A"><div style="max-width:680px;margin:0 auto;background:#fff"><header style="background:#0B1F3A;color:#fff;padding:20px 28px"><table role="presentation" width="100%"><tr><td width="64"><img src="${duck}" width="52" height="52" alt="DigiDuck"></td><td style="color:#fff"><div style="font-size:24px;font-weight:700">DigiDuck Weekly</div><div style="font-size:13px">DigiDuck EduLab – GEG Portugal</div></td><td width="96" align="right"><img src="${geg}" width="84" alt="GEG Portugal Educação" style="background:#fff;border-radius:10px;padding:4px"></td></tr></table></header>${langs.map(block).join('<hr style="border:0;border-top:6px solid #EEF3FB;margin:0">')}</div></body></html>`;
}
export async function weeklyPdf(w: Weekly, langs: Lang[], conf: SiteConfig) {
  const { Doc } = await import('./pdf'); const x = await Doc.create(langs[0], conf, 'DigiDuck Weekly');
  langs.forEach((l, i) => { const t = (k: string) => translate(l, k); if (i) x.newPage();
    x.title('DigiDuck Weekly', fmtDate(w.date, l) + (w.approved ? '' : `  |  ${t('weekly.draft')}`)); x.p(w.message[l]);
    x.h(t('weekly.news')); if (!w.news.length) x.p(t('weekly.noNews')); for (const n of w.news) { x.p(`${n[l].title} (${fmtDate(n.announced, l)})\n${n[l].summary}`); x.link(t('guide.source'), n.sourceUrl); }
    if (w.episode) { x.h(`#Segunda5min: ${seriesName(l)}`); x.p(`${w.episode[l].title}. ${w.episode[l].description}`); x.link(t('s5.watch'), publicUrl(`5min/${w.episode.id}`, conf.siteUrl)); }
    x.h(t('home.weekTool')); x.p(`${w.tool[l][0]}. ${w.tool[l][1]} ${w.tool[l][2]}`); x.h(t('weekly.prompt')); x.p(`${w.prompt[l][0]}\n${w.prompt[l][1]}`); x.h(t('home.weekChallenge')); x.p(`${w.challenge[l][0]}. ${w.challenge[l][1]}`); x.h(t('weekly.tip')); x.p(w.tip[l]);
    x.h(t('weekly.event')); x.p(w.event ? `${w.event[l][0]}, ${fmtDate(w.event.start, l)}. ${w.event[l][1]}.` : t('home.noEvents')); });
  x.finish(`digiduck-weekly-${w.date}`);
}
export function socialText(w: Weekly, net: 'linkedin' | 'facebook' | 'instagram' | 'community', l: Lang, conf: SiteConfig) {
  const t = (k: string, v?: Record<string, string | number>) => translate(l, k, v); const url = publicUrl('radar', conf.siteUrl); const tail = url ? `\n\n${url}` : '';
  const top = w.news[0]; const list = (n: number) => w.news.slice(0, n).map((x) => `• ${x[l].title}`).join('\n'); const tags = '#DigiDuck #GEGPortugal #GoogleEDU';
  if (net === 'linkedin') return `${t('social.li')}\n\n${list(5)}\n\n${t('social.q')} ${top?.[l].questions[0] ?? w.challenge[l][2]}${tail}\n\nCelestino Magalhães, GEG Leader – GEG Portugal\n${tags} ${l === 'pt' ? '#InovaçãoPedagógica #TecnologiaEducativa' : '#EdTech #TeacherDevelopment'}`;
  if (net === 'facebook') return `${t('social.fb')}\n\n${top ? `${top[l].title}\n${top[l].summary ? `${top[l].summary}\n` : ''}\n` : ''}${t('home.weekChallenge')}: ${w.challenge[l][0]}. ${w.challenge[l][1]}${tail}\n\n${tags}`;
  if (net === 'instagram') return `${t('app.slogan')}\n\n${list(3)}\n\n${t('home.weekChallenge')}: ${w.challenge[l][0]}\n\n${tags} ${l === 'pt' ? '#Professores #Educação #LiteraciaDigital' : '#Teachers #Education #DigitalLiteracy'}`;
  return `${t('social.cm')}\n\n${list(5)}\n\n${t('home.weekTool')}: ${w.tool[l][0]}\n${t('weekly.tip')}: ${w.tip[l]}${tail}`;
}
