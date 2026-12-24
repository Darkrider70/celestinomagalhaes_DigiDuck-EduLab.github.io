/** Pesquisa textual local: ignora acentos, reduz plurais, alarga com sinónimos PT/EN e tolera um erro de escrita. */
const STOP = new Set('a o as os um uma de do da dos das em no na nos nas e ou que para por com sem ao aos se me te meu minha teu tua como qual quais quero preciso posso sobre mais the of to in on for and or an is are with my your how what which want need can i about do does it this que devo deve ter pode podem ser usar usado usada uso used use using should be careful cuidado cuidados aula class'.split(' '));
const SYN: string[][] = [
  ['ia', 'inteligencia', 'artificial', 'ai', 'generativa', 'generative', 'gemini'],
  ['video', 'vids', 'filme', 'clip'], ['audio', 'podcast', 'som', 'voz', 'voice', 'narracao'],
  ['reuniao', 'meeting', 'meet', 'videochamada', 'webinar'], ['calendario', 'calendar', 'agenda', 'horario', 'fuso', 'timezone'],
  ['avaliacao', 'assessment', 'avaliar', 'teste', 'feedback', 'rubrica', 'rubric'], ['inclusao', 'inclusiva', 'inclusive', 'acessibilidade', 'accessibility'],
  ['notebooklm', 'notebook', 'caderno'], ['automatizacao', 'automation', 'studio', 'fluxo', 'flow', 'automatizar'],
  ['invertida', 'flipped'], ['cooperativa', 'colaborativa', 'cooperative', 'collaborative', 'grupo', 'group'],
  ['seguranca', 'safety', 'privacidade', 'privacy', 'dados', 'data', 'rgpd', 'gdpr'], ['pesquisa', 'search', 'pesquisar'],
  ['robotica', 'robotics', 'robo', 'robot'], ['superior', 'universidade', 'university', 'higher'], ['jogo', 'gamificacao', 'gamification', 'game'],
  ['aula', 'lesson', 'plano', 'planificacao', 'planning'], ['quadrinhos', 'banda', 'desenhada', 'comic', 'comics'],
];
export const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const stem = (w: string) => w.length > 4 ? w.replace(/(oes|aes)$/, 'ao').replace(/(ies)$/, 'y').replace(/s$/, '') : w;
export const tokens = (s: string) => norm(s).split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !STOP.has(w)).map(stem);
const synMap = new Map<string, Set<string>>();
for (const g of SYN) { const st = g.map(stem); for (const w of st) synMap.set(w, new Set([...(synMap.get(w) ?? []), ...st])); }
function near(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, e = 0;
  while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++e > 1) return false; if (a.length > b.length) i++; else if (a.length < b.length) j++; else { i++; j++; } }
  return e + (a.length - i) + (b.length - j) <= 1;
}
export interface Doc<X = unknown> { id: string; title: string; text: string; tags?: string; item: X }
export interface Hit<X = unknown> { doc: Doc<X>; score: number; matched: number }
export function search<X>(docs: Doc<X>[], q: string): Hit<X>[] {
  const qs = [...new Set(tokens(q))]; if (!qs.length) return docs.map((doc) => ({ doc, score: 0, matched: 0 }));
  const hits: Hit<X>[] = [];
  for (const doc of docs) {
    const fields: [string[], number][] = [[tokens(doc.title), 6], [tokens(doc.tags ?? ''), 4], [tokens(doc.text), 1]];
    let score = 0, matched = 0;
    for (const w of qs) {
      const syn = synMap.get(w); let best = 0;
      for (const [ts, weight] of fields) {
        let m = 0;
        for (const t of ts) {
          if (t === w) m = Math.max(m, 1);
          else if (w.length >= 3 && t.startsWith(w)) m = Math.max(m, 0.75);
          else if (syn?.has(t)) m = Math.max(m, 0.5);
          else if (w.length >= 5 && near(w, t)) m = Math.max(m, 0.4);
          if (m === 1) break;
        }
        best += m * weight;
      }
      if (best > 0) { matched++; score += best; }
    }
    if (matched >= Math.max(1, Math.ceil(qs.length / 2))) hits.push({ doc, score: score * (matched / qs.length), matched });
  }
  return hits.sort((a, b) => b.score - a.score);
}
