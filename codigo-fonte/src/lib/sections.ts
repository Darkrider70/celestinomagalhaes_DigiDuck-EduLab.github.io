import type { Lang, News } from './types';
import { translate, label, fmtDate } from './i18n';
export async function qrDataUrl(text: string, size = 640) { const Q = await import('qrcode'); return Q.toDataURL(text, { width: size, margin: 2, errorCorrectionLevel: 'M', color: { dark: '#0B1F3A', light: '#FFFFFF' } }); }
export interface Section { key: string; title: string; text?: string; list?: string[]; numbered?: boolean; official: boolean }
/** Fonte única das 20 secções do guião, usada no ecrã, no PDF e na impressão. */
export function guideSections(n: News, lang: Lang): Section[] {
  const g = n[lang]; const t = (k: string) => translate(lang, k); const o = true, s = false;
  return [
    { key: 'whatsNew', title: t('sec.whatsNew'), list: g.whatsNew, official: o }, { key: 'why', title: t('sec.why'), text: g.why, official: s },
    { key: 'objectives', title: t('sec.objectives'), list: g.objectives, official: s }, { key: 'audience', title: t('sec.audience'), text: g.audience, official: s },
    { key: 'prior', title: t('sec.prior'), text: g.prior, official: s }, { key: 'resources', title: t('sec.resources'), list: g.resources, official: s },
    { key: 'availability', title: t('sec.availability'), list: [g.rollout, g.licenceText], official: o }, { key: 'steps', title: t('sec.steps'), list: g.steps, numbered: true, official: s },
    { key: 'example', title: t('sec.example'), text: g.example, official: s }, { key: 'prompt', title: t('sec.prompt'), text: g.prompt || t('sec.noPrompt'), official: s },
    { key: 'scenario', title: `${t('sec.scenario')}: ${g.scenario.title}`, list: g.scenario.phases, numbered: true, official: s }, { key: 'inclusion', title: t('sec.inclusion'), list: g.inclusion, official: s },
    { key: 'assessment', title: t('sec.assessment'), list: g.assessment, official: s }, { key: 'ethics', title: t('sec.ethics'), list: g.ethics, official: s },
    { key: 'limits', title: t('sec.limits'), list: g.limits, official: s }, { key: 'challenge', title: t('sec.challenge'), text: g.challenge, official: s },
    { key: 'questions', title: t('sec.questions'), list: g.questions, official: s }, { key: 'digcomp', title: t('sec.digcomp'), list: n.digcomp.map((c) => `${c} ${label('digcomp', c, lang)} (${label('digAreas', c[0], lang)})`), official: s },
    { key: 'source', title: t('sec.source'), text: `${n.sourceName}\n${n.sourceUrl}`, official: o }, { key: 'verified', title: t('sec.verified'), text: fmtDate(n.verified, lang), official: o },
  ];
}
