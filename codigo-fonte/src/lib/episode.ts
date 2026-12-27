/** Regras da rubrica «5 minutos a falar de...»: tempos, estados, textos variáveis e validação. */
import type { Episode, EpState, EpText, Lang, SegKey, Scene, SceneText } from './types';
import { addDays, weekOf } from './clock'; import { todayISO } from './util';
export const TOTAL = 300;
export const SEGMENTS: { key: SegKey; from: number; to: number; color: string }[] = [
  { key: 'opening', from: 0, to: 10, color: '#4285F4' }, { key: 'guest', from: 10, to: 30, color: '#34A853' }, { key: 'challenge', from: 30, to: 60, color: '#EA4335' }, { key: 'demo', from: 60, to: 210, color: '#FBBC04' },
  { key: 'application', from: 210, to: 255, color: '#4285F4' }, { key: 'duckChallenge', from: 255, to: 275, color: '#EA4335' }, { key: 'relay', from: 275, to: 290, color: '#34A853' }, { key: 'closing', from: 290, to: 300, color: '#4285F4' }];
export const STATES: EpState[] = ['proposto', 'convidado', 'confirmado', 'preparacao', 'gravado', 'edicao', 'validado', 'agendado', 'publicado'];
export const FIXED_TAGS = ['#Segunda5min', '#DigiDuckEduLab', '#GEGPortugal', '#GoogleForEducation', '#InovaçãoPedagógica', '#TecnologiaEducativa', '#ProfessoresQueInspiram'];
export const CRITERIA = ['relevance', 'topical', 'ease', 'classroom', 'innovation', 'access', 'five', 'portugal'] as const;
export const CONTRIB = ['Speaker', 'Explorer', 'Innovator', 'Mentor', 'Community Builder', 'Ambassador'] as const;
export const CATEGORIES = ['workspace', 'ia', 'chrome', 'produtividade', 'pratica', 'aula', 'colaboracao', 'avaliacao', 'acessibilidade', 'etica'] as const;
export const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const isPublic = (e: Episode) => e.state === 'agendado' || e.state === 'publicado';
/** Próxima segunda-feira depois de hoje. */
export const nextMonday = (from = todayISO()) => addDays(weekOf(from).from, 7);
export const code = (e: Episode) => `T${e.season} E${String(e.number).padStart(2, '0')}`;

const PH = { pt: { NOME: '[NOME DO PROFESSOR]', AREA: '[ÁREA OU NÍVEL DE ENSINO]' }, en: { NOME: '[TEACHER NAME]', AREA: '[SUBJECT OR LEVEL]' } };
/** Nome que pode aparecer em materiais públicos. Sem autorização, fica um campo por preencher. */
export const publicName = (e: Episode, l: Lang) => (e.guest.name && e.guest.authName ? e.guest.name : PH[l].NOME);
export const guestArea = (e: Episode, l: Lang) => ((l === 'en' && e.guest.areaEn?.trim()) || e.guest.area.trim());
/** Próxima estreia que já pode ser anunciada: professor confirmado, com autorização para dizer o nome. O tema só aparece quando o episódio for agendado. */
export const announced = (all: Episode[], today: string) => all.filter((e) => !isPublic(e) && STATES.indexOf(e.state) >= 2 && e.guest.authName && e.guest.name.trim() && e.date >= today).sort((a, b) => a.date.localeCompare(b.date))[0];
export const relayText = (e: Episode, l: Lang) => {
  const n = e.next.confirmed ? e.next.name.trim() : '';
  if (l === 'pt') return n ? `Chegou o momento de passar o testemunho. [pausa 1s] ${n}, tens cinco minutos para nos mostrar uma nova forma de transformar a aprendizagem. *Aceitas o desafio?* [pausa 1s]` : 'Chegou o momento de passar o testemunho. A próxima pessoa podes ser tu: uma ideia, cinco minutos, e muitos colegas a aprender contigo. *Aceitas o desafio?* [pausa 1s]';
  return n ? `It's time to pass it on. [pausa 1s] ${n}, you have five minutes to show us a new way to transform learning. *Do you accept the challenge?* [pausa 1s]` : "It's time to pass it on. The next person could be you: one idea, five minutes, and many colleagues learning with you. *Do you accept the challenge?* [pausa 1s]";
};
export function fill(s: string, e: Episode, l: Lang) {
  const inst = e.guest.institution.trim(); const i = inst && e.guest.authInstitution ? (l === 'pt' ? `, ${inst}` : `, from ${inst.replace(/^(do|da|de|dos|das) /i, '')}`) : '';
  return s.replaceAll('{RELAY}', relayText(e, l)).replaceAll('{NOME}', e.guest.name.trim() || PH[l].NOME).replaceAll('{INSTITUICAO}', i).replaceAll('{AREA}', guestArea(e, l) || PH[l].AREA).replaceAll('{N}', String(e.number));
}
/** Tempo previsto: palavras a um ritmo calmo, mais as pausas e demonstrações marcadas no texto. */
export function estimate(s: string, l: Lang) {
  let fixed = 0; for (const m of s.matchAll(/\[(?:pausa|demo) (\d+)s/g)) fixed += Number(m[1]);
  const words = s.replace(/\[(?:pausa|demo|transição|pergunta)[^\]]*\]/g, ' ').replace(/\*/g, '').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  return { words, fixed, total: Math.round((fixed + words / (l === 'pt' ? 2.4 : 2.5)) * 10) / 10 };
}
export type Bit = { k: 'text' | 'em' | 'mark' | 'field'; s: string };
const MK: Record<string, string> = { pausa: 'pause', demo: 'demo', 'transição': 'transition', pergunta: 'question' };
/** Separa o texto do teleponto em fala, ênfase, indicações e campos por preencher. */
export function bits(s: string, l: Lang): Bit[] {
  return s.split(/(\[(?:pausa|demo|transição|pergunta)[^\]]*\]|\*[^*]+\*|\[[^\]a-z]{4,}\])/u).filter(Boolean).map((x) => {
    const m = /^\[(pausa|demo|transição|pergunta)(?: (\d+)s)?:? ?([^\]]*)\]$/.exec(x);
    if (m) return { k: 'mark', s: `${l === 'pt' ? m[1] : MK[m[1]]}${m[2] ? ` ${m[2]} s` : ''}${m[3] ? `: ${m[3]}` : ''}` };
    if (/^\*/.test(x)) return { k: 'em', s: x.slice(1, -1) }; if (/^\[[^\]a-z]{4,}\]$/u.test(x)) return { k: 'field', s: x }; return { k: 'text', s: x };
  });
}
export const promptText = (s: string, l: Lang) => bits(s, l).map((b) => (b.k === 'em' ? b.s.toUpperCase() : b.k === 'mark' ? `[${b.s}]` : b.s)).join('');
export const spoken = (s: string, l: Lang) => bits(s, l).filter((b) => b.k !== 'mark').map((b) => b.s).join('').replace(/\s+/g, ' ').trim();

/** Legendas provisórias: servem de base, mas têm de ser sincronizadas com a gravação final. */
export function srt(e: Episode, l: Lang) {
  const ts = (x: number) => { const ms = Math.round(x * 1000); return `${String(Math.floor(ms / 36e5)).padStart(2, '0')}:${String(Math.floor(ms / 6e4) % 60).padStart(2, '0')}:${String(Math.floor(ms / 1e3) % 60).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`; };
  const wrap = (s: string) => { if (s.length <= 42) return s; const mid = s.length / 2; let cut = -1; for (let i = 0; i < s.length; i++) if (s[i] === ' ' && (cut < 0 || Math.abs(i - mid) < Math.abs(cut - mid))) cut = i; return cut > 0 ? `${s.slice(0, cut)}\n${s.slice(cut + 1)}` : s; };
  const out: string[] = []; let n = 0;
  for (const sc of e.scenes) {
    const cues: string[] = []; for (const sent of spoken(fill(sc[l].say, e, l), l).split(/(?<=[.!?…])\s+(?=[^a-z])/u)) { let line = ''; for (const w of sent.split(' ')) { if (line && `${line} ${w}`.length > 80) { cues.push(line); line = w; } else line = line ? `${line} ${w}` : w; } if (line) cues.push(line); }
    const chars = cues.reduce((a, c) => a + c.length + 8, 0); let at = sc.from + 0.2; const span = sc.to - sc.from - 0.4;
    for (const c of cues) { const d = ((c.length + 8) / chars) * span; out.push(`${++n}\n${ts(at)} --> ${ts(at + d - 0.08)}\n${wrap(c)}\n`); at += d; }
  }
  return out.join('\n');
}

const TXT: (keyof EpText)[] = ['title', 'topic', 'short', 'hook', 'description', 'why', 'question', 'audience', 'result', 'example', 'value', 'prompt', 'challenge', 'reflection'];
const LST: (keyof EpText)[] = ['thumbs', 'objectives', 'resources', 'steps', 'differentiation', 'inclusion', 'assessment', 'ethics'];
const FACT = ['launch', 'geo', 'licence', 'limits', 'tech', 'age', 'lang'] as const; const SCN: (keyof SceneText)[] = ['say', 'image', 'shot', 'screen', 'gfx', 'duck', 'text', 'trans', 'sfx'];
const blankText = (): EpText => ({ ...Object.fromEntries(TXT.map((k) => [k, ''])), ...Object.fromEntries(LST.map((k) => [k, []])), facts: Object.fromEntries(FACT.map((k) => [k, ''])) } as unknown as EpText);
const blankScene = (): SceneText => Object.fromEntries(SCN.map((k) => [k, ''])) as unknown as SceneText;
export function blankEpisode(season: number, number: number, date: string): Episode {
  const cut: [SegKey, number, number][] = [['opening', 0, 10], ['guest', 10, 30], ['challenge', 30, 60], ['demo', 60, 90], ['demo', 90, 130], ['demo', 130, 170], ['demo', 170, 210], ['application', 210, 255], ['duckChallenge', 255, 275], ['relay', 275, 290], ['closing', 290, 300]];
  const scenes: Scene[] = cut.map(([seg, from, to]) => ({ seg, from, to, who: seg === 'opening' || seg === 'closing' ? 'duck' : 'teacher', pt: blankScene(), en: blankScene() }));
  const set = (seg: SegKey, pt: string, en: string) => { const x = scenes.find((s) => s.seg === seg)!; x.pt.say = pt; x.en.say = en; }; set('relay', '{RELAY}', '{RELAY}'); set('closing', 'Grandes ideias começam com pequenas peças. Até segunda-feira!', 'Great ideas start with small bricks. See you on Monday!');
  return { id: `t${season}e${String(number).padStart(2, '0')}`, season, number, date, recordBy: addDays(date, -4), state: 'proposto', tool: 'workspace', toolUrl: 'https://edu.google.com/', category: 'pratica', minutes: 5, videoUrl: '', verified: todayISO(), levels: [], areas: [], digcomp: [], guest: { name: '', institution: '', area: '', authName: false, authInstitution: false, authImage: false }, next: { name: '', confirmed: false }, tags: [], sources: [], proposals: [], scenes, pt: blankText(), en: blankText() };
}
type Any = Record<string, any>; const str = (x: unknown, n = 4000) => (typeof x === 'string' ? x.slice(0, n) : ''); const arr = (x: unknown, n = 14): string[] => (Array.isArray(x) ? x.filter((v) => typeof v === 'string' && v.trim()).slice(0, n).map((v) => v.slice(0, 1200)) : []); const https = (x: unknown) => (typeof x === 'string' && /^https:\/\/[^\s"'<>]+$/.test(x) ? x : ''); const day = (x: unknown) => (typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x) ? x : ''); const num = (x: unknown) => (Number.isInteger(x) && (x as number) > 0 && (x as number) < 1000 ? (x as number) : 0);
/** Aceita só os campos conhecidos. `errors` impede a entrada; `todo` lista o que falta antes de publicar. */
export function cleanEpisode(x: unknown): { ep?: Episode; errors: string[]; todo: string[] } {
  const errors: string[] = []; if (!x || typeof x !== 'object') return { errors: ['formato'], todo: [] }; const o = x as Any; const season = num(o.season), number = num(o.number), date = day(o.date); if (!season || !number) errors.push('season/number'); if (!date) errors.push('date');
  if (errors.length) return { errors, todo: [] };
  const b = blankEpisode(season, number, date); const text = (t: Any): EpText => ({ ...blankText(), ...Object.fromEntries(TXT.map((k) => [k, str(t?.[k])])), ...Object.fromEntries(LST.map((k) => [k, arr(t?.[k])])), facts: Object.fromEntries(FACT.map((k) => [k, str(t?.facts?.[k], 900)])) } as unknown as EpText);
  const scene = (t: Any): SceneText => Object.fromEntries(SCN.map((k) => [k, str(t?.[k], 1500)])) as unknown as SceneText; const segs = new Set(SEGMENTS.map((s) => s.key));
  const scenes: Scene[] = Array.isArray(o.scenes) ? o.scenes.filter((s: Any) => s && segs.has(s.seg) && Number.isFinite(s.from) && Number.isFinite(s.to)).slice(0, 40).map((s: Any) => ({ seg: s.seg, from: s.from, to: s.to, who: s.who === 'duck' ? 'duck' : 'teacher', pt: scene(s.pt), en: scene(s.en) })) : b.scenes; errors.push(...timing(scenes));
  const ep: Episode = { ...b, recordBy: day(o.recordBy) || b.recordBy, state: STATES.includes(o.state) ? o.state : 'proposto', tool: str(o.tool, 40) || b.tool, toolUrl: https(o.toolUrl) || b.toolUrl, category: CATEGORIES.includes(o.category) ? o.category : b.category, videoUrl: https(o.videoUrl), verified: day(o.verified) || b.verified, levels: arr(o.levels), areas: arr(o.areas), digcomp: arr(o.digcomp, 5).filter((c) => /^[1-6]\.[1-5]$/.test(c)),
    guest: { name: str(o.guest?.name, 120), institution: str(o.guest?.institution, 160), area: str(o.guest?.area, 160), areaEn: str(o.guest?.areaEn, 160), authName: o.guest?.authName === true, authInstitution: o.guest?.authInstitution === true, authImage: o.guest?.authImage === true }, next: { name: str(o.next?.name, 120), confirmed: o.next?.confirmed === true }, tags: arr(o.tags, 8).map((t) => `#${t.replace(/[^\p{L}\p{N}]/gu, '')}`).filter((t) => t.length > 1),
    sources: Array.isArray(o.sources) ? o.sources.filter((s: Any) => https(s?.url)).slice(0, 10).map((s: Any) => ({ name: str(s.name, 160) || s.url, url: s.url })) : [], proposals: Array.isArray(o.proposals) ? o.proposals.slice(0, 3).map((p: Any) => ({ tool: str(p?.tool, 40), url: https(p?.url), scores: CRITERIA.map((_, i) => Math.min(5, Math.max(0, Number(p?.scores?.[i]) || 0))), pick: p?.pick === true, pt: arr(p?.pt, 2), en: arr(p?.en, 2) })).filter((p: Any) => p.pt.length === 2 && p.en.length === 2) : [], scenes, pt: text(o.pt), en: text(o.en) };
  return { ep, errors, todo: missing(ep) };
}
export function timing(scenes: Scene[]): string[] {
  let at = 0; for (const s of scenes) { if (s.from !== at || s.to <= s.from) return [`cenas: ${mmss(at)}`]; at = s.to; } if (at !== TOTAL) return [`cenas: ${at} s`];
  return SEGMENTS.filter((g) => { const x = scenes.filter((s) => s.seg === g.key); return !x.length || x[0].from !== g.from || x.at(-1)!.to !== g.to; }).map((g) => `segmento: ${g.key}`);
}
export function missing(e: Episode): string[] {
  const out: string[] = []; for (const l of ['pt', 'en'] as Lang[]) { for (const k of TXT) if (k !== 'prompt' && !String(e[l][k]).trim()) out.push(`${l.toUpperCase()}: ${k}`); for (const k of LST) if (!(e[l][k] as string[]).length) out.push(`${l.toUpperCase()}: ${k}`); for (const k of FACT) if (!e[l].facts[k].trim()) out.push(`${l.toUpperCase()}: facts.${k}`); e.scenes.forEach((s, i) => { if (!s[l].say.trim()) out.push(`${l.toUpperCase()}: scenes[${i}].say`); }); }
  if (!e.sources.length) out.push('sources'); return out;
}
/** Condições para um episódio poder aparecer ao público. */
export function blockers(e: Episode, target: EpState): string[] {
  const out: string[] = []; if (target !== 'agendado' && target !== 'publicado') return out; if (missing(e).length) out.push('text'); if (!e.guest.name.trim()) out.push('guest'); if (!e.guest.authName) out.push('authName'); if (!e.guest.authImage) out.push('authImage'); if (e.next.name.trim() && !e.next.confirmed) out.push('next'); if (target === 'publicado') { if (!e.videoUrl) out.push('video'); if (e.date > todayISO()) out.push('future'); } return out;
}
export const youtubeId = (u: string) => /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/.exec(u)?.[1];
/** O ficheiro público leva só episódios agendados ou publicados, e só os dados autorizados do convidado. */
export const publicCopy = (e: Episode): Episode => ({ ...e, guest: { ...e.guest, name: e.guest.authName ? e.guest.name : '', institution: e.guest.authInstitution ? e.guest.institution : '' }, next: e.next.confirmed ? e.next : { name: '', confirmed: false } });
