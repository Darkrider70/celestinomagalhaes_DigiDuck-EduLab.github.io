import reg from '../assets/fonts/pdf-Regular.ttf?inline';
import bold from '../assets/fonts/pdf-Bold.ttf?inline';
import duck from '../assets/icon.png?inline';
import geg from '../assets/geg.png?inline';
import type { Lang, News, SiteConfig, AppState } from './types';
import { signature, slug, todayISO } from './util';
import { translate, label, fmtDate } from './i18n';
import { toolName } from './content';
import { passport, LEVEL_IDS } from './passport';
import type { Scenario } from './scenario';
import type { jsPDF } from 'jspdf';
import { guideSections, qrDataUrl } from './sections';

const NAVY: [number, number, number] = [11, 31, 58], BLUE: [number, number, number] = [37, 99, 235], GREY: [number, number, number] = [84, 99, 122];
const M = 18, W = 210, H = 297;
/** Retira símbolos que a fonte incluída no PDF não tem, para nunca saírem quadrados vazios. */
const clean = (s: string) => s.replace(/[^\u0020-\u007E\u00A0-\u017F\u2010-\u2026\u2030\u2039\u203A\u20AC\u2122\u2212\u00D7\n]/g, '');

export class Doc {
  y = 0; private constructor(public d: jsPDF, private sig: string[], private lang: Lang) {}
  static async create(lang: Lang, conf: SiteConfig, title: string, orientation: 'p' | 'l' = 'p', sig = signature(conf.registeredMark, lang)) {
    const { jsPDF } = await import('jspdf'); const d = new jsPDF({ unit: 'mm', format: 'a4', orientation });
    for (const [f, s] of [[reg, 'normal'], [bold, 'bold']] as const) { const n = `Poppins-${s}.ttf`; d.addFileToVFS(n, f.split(',')[1]); d.addFont(n, 'Poppins', s); }
    d.setFont('Poppins', 'normal'); d.setProperties({ title, author: 'Celestino Magalhães', creator: 'DigiDuck EduLab – GEG Portugal' }); d.setLanguage(lang === 'pt' ? 'pt' : 'en-GB');
    const x = new Doc(d, sig, lang); if (orientation === 'p') x.header(); return x;
  }
  private header() { const d = this.d; d.addImage(duck, 'PNG', M, 9, 11, 11); d.setFont('Poppins', 'bold').setFontSize(10).setTextColor(...NAVY).text('DigiDuck EduLab', M + 14, 14); d.setFont('Poppins', 'normal').setFontSize(8).setTextColor(...GREY).text('GEG Portugal', M + 14, 18.5); d.addImage(geg, 'PNG', W - M - 17, 7, 17, 14.2); d.setDrawColor(...BLUE).setLineWidth(0.5).line(M, 23, W - M, 23); this.y = 35; }
  newPage() { this.d.addPage(); this.header(); }
  need(h: number) { if (this.y + h > H - 27) this.newPage(); }
  title(s: string, sub?: string) { const d = this.d; d.setFont('Poppins', 'bold').setFontSize(18).setTextColor(...NAVY); for (const l of d.splitTextToSize(clean(s), W - 2 * M) as string[]) { this.need(9); d.text(l, M, this.y); this.y += 8.2; } if (sub) this.p(sub, GREY, 9); this.y += 2; }
  h(s: string) { this.need(18); this.y += 3; this.d.setFont('Poppins', 'bold').setFontSize(11.5).setTextColor(...BLUE); for (const l of this.d.splitTextToSize(clean(s), W - 2 * M) as string[]) { this.d.text(l, M, this.y); this.y += 5.8; } }
  h3(s: string) { this.need(16); this.y += 1.5; this.d.setFont('Poppins', 'bold').setFontSize(9.5).setTextColor(...NAVY); for (const l of this.d.splitTextToSize(clean(s), W - 2 * M) as string[]) { this.d.text(l, M, this.y); this.y += 5.2; } }
  /** Tabela simples: larguras proporcionais ao texto, linhas inteiras na mesma página e cabeçalho repetido. */
  table(head: string[] | null, rows: string[][], first = 0) {
    const d = this.d, all = head ? [head, ...rows] : rows, n = all[0].length, TW = W - 2 * M; d.setFont('Poppins', 'bold').setFontSize(8.5); const need = all[0].map((_, i) => Math.min(TW * 0.62, Math.max(...all.map((r) => d.getTextWidth(clean(r[i])) + 5), 14))); const sum = need.reduce((a, b) => a + b, 0); const w = first ? [first, TW - first] : need.map((v) => (v / sum) * TW); const lh = 4.4;
    const row = (r: string[], th: boolean) => { d.setFont('Poppins', th ? 'bold' : 'normal').setFontSize(8.5); const L = r.map((s, i) => d.splitTextToSize(clean(s) || ' ', w[i] - 4) as string[]); const h = Math.max(...L.map((x) => x.length)) * lh + 2.6; const page = d.getNumberOfPages(); this.need(h); if (d.getNumberOfPages() > page && head && !th) row(head, true); let x = M; const top = this.y - 3.6; if (th) d.setFillColor(...NAVY).rect(M, top, TW, h, 'F'); L.forEach((ls, i) => { d.setDrawColor(201, 214, 234).setLineWidth(0.2).rect(x, top, w[i], h); d.setFont('Poppins', th || (!head && i === 0) ? 'bold' : 'normal').setFontSize(8.5).setTextColor(...(th ? ([255, 255, 255] as [number, number, number]) : NAVY)); ls.forEach((t, k) => d.text(t, x + 2, this.y + 0.7 + k * lh)); x += w[i]; }); this.y += h; }; void n;
    if (head) { this.need(22); row(head, true); } rows.forEach((r) => row(r, false)); this.y += 3.5;
  }
  p(s: string, color = NAVY, size = 9.5, indent = 0) { const d = this.d; const lh = size * 0.52; for (const para of clean(s).split('\n')) { d.setFont('Poppins', 'normal').setFontSize(size); for (const l of d.splitTextToSize(para || ' ', W - 2 * M - indent) as string[]) { this.need(lh); d.setFont('Poppins', 'normal').setFontSize(size).setTextColor(...color).text(l, M + indent, this.y); this.y += lh; } } this.y += 1.4; }
  li(items: string[], numbered = false) { items.forEach((s, i) => { this.need(6); this.d.setFont('Poppins', 'bold').setFontSize(9.5).setTextColor(...BLUE).text(numbered ? `${i + 1}.` : '•', M + 1, this.y); this.p(s, NAVY, 9.5, 7); }); }
  link(name: string, url: string) { this.need(6); const d = this.d; d.setFont('Poppins', 'normal').setFontSize(8.5).setTextColor(...BLUE); for (const l of d.splitTextToSize(clean(name === url ? url : `${name}: ${url}`), W - 2 * M) as string[]) { this.need(5); d.setFontSize(8.5).setTextColor(...BLUE).textWithLink(l, M, this.y, { url }); this.y += 4.6; } this.y += 1.5; }
  finish(name: string) {
    const d = this.d; const n = d.getNumberOfPages(); const w = d.internal.pageSize.getWidth(), h = d.internal.pageSize.getHeight();
    for (let i = 1; i <= n; i++) { d.setPage(i); d.setDrawColor(210, 220, 235).setLineWidth(0.2).line(M, h - 21, w - M, h - 21); d.setFont('Poppins', 'normal').setFontSize(7).setTextColor(...GREY); d.text(clean(`${this.sig[0]}  |  ${this.sig[1]}`), M, h - 16.5); d.text(clean(this.sig[2]), M, h - 13); if (this.sig[3]) d.text(clean(this.sig[3]), M, h - 9.5); d.text(`${i} / ${n}`, w - M, h - 9.5, { align: 'right' }); }
    d.save(`${name}.pdf`);
  }
}
export async function guidePdf(n: News, lang: Lang, conf: SiteConfig) {
  const t = (k: string, v?: Record<string, string | number>) => translate(lang, k, v); const g = n[lang]; const x = await Doc.create(lang, conf, g.title);
  x.title(g.title, `${toolName(n.tool, lang)}  |  ${fmtDate(n.announced, lang)}  |  ${n.minutes} min  |  ${label('difficulty', String(n.difficulty), lang)}  |  ${label('availability', n.availability, lang)}`);
  if (n.age18) x.p(t('guide.age18'), [179, 38, 30]);
  if (n.auto) x.p(t('up.aiNote'), [99, 67, 0], 8.5);
  x.p(t('pdf.legend'), GREY, 8.5);
  const S = guideSections(n, lang);
  S.forEach((s, i) => { x.h(`${i + 1}. ${s.title}`); if (s.text) x.p(s.text); if (s.list) x.li(s.list, s.numbered); });
  x.need(40); x.y += 2; const qr = await qrDataUrl(n.sourceUrl); x.d.addImage(qr, 'PNG', M, x.y, 30, 30); const y0 = x.y; x.y += 6; x.p(t('pdf.qr'), GREY, 8.5, 35); x.d.setFontSize(8).setTextColor(...BLUE); (x.d.splitTextToSize(n.sourceUrl, W - 2 * M - 35) as string[]).forEach((l) => { x.d.textWithLink(l, M + 35, x.y, { url: n.sourceUrl }); x.y += 4; }); x.y = Math.max(x.y, y0 + 33);
  x.p(t('disclaimer.short'), GREY, 8); x.finish(`digiduck-${slug(g.title)}`);
}
export async function textPdf(title: string, body: string, lang: Lang, conf: SiteConfig) { const x = await Doc.create(lang, conf, title); x.title(title); x.p(body); x.finish(`digiduck-${slug(title)}`); }
export async function scenarioPdf(s: Scenario, lang: Lang, conf: SiteConfig) { const x = await Doc.create(lang, conf, s.title); x.title(s.title, s.meta); s.phases.forEach((p, i) => { x.h(`${i + 1}. ${p.name} (${p.min} min)`); x.p(p.text); }); x.finish(`digiduck-${slug(s.title)}`); }
export async function qrPdf(title: string, url: string, lang: Lang, conf: SiteConfig) { const x = await Doc.create(lang, conf, title); x.title(title); x.d.addImage(await qrDataUrl(url), 'PNG', 55, x.y, 100, 100); x.y += 106; x.link(url, url); x.finish(`digiduck-qr-${slug(title)}`); }

export async function portfolioPdf(s: AppState, conf: SiteConfig) {
  const lang = s.lang; const t = (k: string, v?: Record<string, string | number>) => translate(lang, k, v); const p = passport(s.activities);
  const x = await Doc.create(lang, conf, t('pass.portfolio')); x.title(t('pass.portfolio'), s.name || undefined);
  x.p(t('pdf.portfolioIntro', { level: t(`level.${LEVEL_IDS[p.level]}`), pieces: p.pieces }));
  x.h(t('pass.byArea')); x.li(p.byArea.map((n, i) => `${label('digAreas', String(i + 1), lang)}: ${n}`));
  x.h(t('pass.history')); if (s.activities.length) x.li(s.activities.map((a) => `${fmtDate(a.date, lang)}: ${t(`act.${a.type}`)}, ${a.title[lang]}`)); else x.p(t('pass.emptyHistory'));
  x.h(t('pass.reflections')); if (s.reflections.length) for (const r of s.reflections) x.p(`${fmtDate(r.date, lang)}, ${label('digAreas', String(r.area), lang)}\n${r.text}`); else x.p(t('pass.emptyReflections'));
  x.p(t('disclaimer.cert'), GREY, 8); x.finish('digiduck-portefolio');
}
export async function declarationPdf(s: AppState, conf: SiteConfig) {
  const lang = s.lang; const t = (k: string, v?: Record<string, string | number>) => translate(lang, k, v); const p = passport(s.activities);
  const x = await Doc.create(lang, conf, t('decl.title'), 'l'); const d = x.d; const w = 297;
  d.setFillColor(37, 99, 235).rect(0, 0, w, 7, 'F'); for (let i = 0; i < 24; i++) d.setFillColor(66, 133, 244).roundedRect(4 + i * 12.2, 5, 7.4, 4.6, 1, 1, 'F');
  d.addImage(duck, 'PNG', 24, 22, 24, 24); d.addImage(geg, 'PNG', w - 58, 20, 34, 28.4);
  d.setFont('Poppins', 'bold').setFontSize(25).setTextColor(...NAVY).text(clean(t('decl.title')), w / 2, 62, { align: 'center' });
  d.setFont('Poppins', 'normal').setFontSize(11.5).setTextColor(...GREY).text(clean(t('decl.for')), w / 2, 76, { align: 'center' });
  d.setFont('Poppins', 'bold').setFontSize(20).setTextColor(...BLUE).text(clean(s.name), w / 2, 88, { align: 'center', maxWidth: 240 });
  const last = s.activities[0]?.date ?? new Date().toISOString(); const first = s.activities.at(-1)?.date ?? last;
  d.setFont('Poppins', 'normal').setFontSize(11).setTextColor(...NAVY).text(d.splitTextToSize(clean(t('decl.body', { n: s.activities.length, from: fmtDate(first, lang), to: fmtDate(last, lang), level: t(`level.${LEVEL_IDS[p.level]}`), pieces: p.pieces })), 215), w / 2, 102, { align: 'center', lineHeightFactor: 1.5 });
  const cnt = (k: string) => s.activities.filter((a) => a.type === k).length;
  d.setFontSize(10).text(clean([['guide', cnt('guide')], ['module', cnt('module')], ['challenge', cnt('challenge')], ['reflection', cnt('reflection')]].map(([k, n]) => `${t(`act.${k}`)}: ${n}`).join('     ')), w / 2, 130, { align: 'center' });
  d.setFont('Poppins', 'bold').setFontSize(11).text('Celestino Magalhães', w / 2, 151, { align: 'center' }); d.setFont('Poppins', 'normal').setFontSize(9).setTextColor(...GREY).text(clean(`${t('decl.role')}\n${fmtDate(todayISO(), lang)}`), w / 2, 156.5, { align: 'center' });
  d.setFontSize(8).text(d.splitTextToSize(clean(t('disclaimer.cert')), 230), w / 2, 174, { align: 'center' }); x.finish('digiduck-declaracao');
}
