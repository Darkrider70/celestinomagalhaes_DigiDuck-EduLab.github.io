/** Modo local do Ask DigiDuck: não gera texto com IA. Pesquisa os conteúdos verificados e compõe a resposta a partir deles. */
import type { Content, Found } from './content';
import { indexAll, toolName, tools, modules } from './content';
import { search, norm, tokens } from './search';
import { buildScenario, scenarioStrategies, type Scenario } from './scenario';
import { label, taxonomy, translate } from './i18n';
import type { Lang } from './types';
export interface Answer { text: string[]; items: Found[]; scenario?: Scenario; sources: { name: string; url: string }[]; questions?: string[]; confident: boolean }

const has = (q: string, ...w: string[]) => w.some((x) => q.includes(x));
export function localAnswer(raw: string, c: Content, lang: Lang): Answer {
  const P = lang === 'pt'; const q = norm(raw); const docs = indexAll(c, lang);
  const hits = search(docs, raw); const strong = hits.filter((h) => h.score >= 3);
  const news = strong.filter((h) => h.doc.item.kind === 'news').map((h) => h.doc.item);
  const src = (fs: Found[]) => fs.flatMap((f) => f.kind === 'news' ? [{ name: `${f.x.sourceName}: ${f.x[lang].title}`, url: f.x.sourceUrl }] : f.kind === 'update' ? [{ name: `Google: ${f.x.title}`, url: f.x.url }] : []);
  const kindOnly = (k: Found['kind'], n: number) => strong.filter((h) => h.doc.item.kind === k).slice(0, n).map((h) => h.doc.item);

  if (tokens(raw).length <= 2 && /^(ola|oi|bom dia|boa tarde|boa noite|hello|hi|hey)\b/.test(q))
    return { text: [P ? 'Olá! Pergunta-me por uma ferramenta, uma novidade, um prompt ou um cenário de aprendizagem.' : 'Hello! Ask me about a tool, an update, a prompt or a learning scenario.'], items: [], sources: [], confident: true };

  if (has(q, 'cenario', 'scenario', 'planific', 'plano de aula', 'planear', 'plan a', 'lesson plan', 'atividade sobre', 'activity on', 'activity about')) {
    const strategy = scenarioStrategies.find((s) => tokens(label('strategies', s, lang)).some((w) => w.length > 5 && tokens(raw).includes(w))) ?? (has(q, 'grupo', 'group') ? 'colaborativa' : 'invertida');
    const level = Object.keys(taxonomy.levels).find((l) => q.includes(norm(label('levels', l, lang)))) ?? 'c3';
    const tool = tools.find((t) => norm(raw).includes(norm(t[lang][0]).replace('google ', '').split(' (')[0]))?.id ?? 'docs';
    const m = q.match(/(\d{2,3})\s*(min|m\b)/); const topic = raw.match(/\b(?:sobre|about|on)\s+(.+?)(?:\s+(?:para|for|com|with|em|in|de|of)\s+(?:\d|o |os |a |as |alun|turma|the |my |learn|stud|class)|[,.?!]|$)/i)?.[1] ?? '';
    const scenario = buildScenario({ topic, tool, toolName: toolName(tool, lang), level, strategy, minutes: Math.min(180, Math.max(20, m ? +m[1] : 50)) }, lang);
    return { text: [P ? `Preparei um ponto de partida com ${label('strategies', strategy, lang).toLowerCase()}. É um modelo pedagógico da aplicação, não um texto gerado por IA: adapta-o à tua turma.` : `Here is a starting point based on ${label('strategies', strategy, lang).toLowerCase()}. It is a teaching template from the application, not AI-generated text: adapt it to your class.`], scenario, items: [...news.slice(0, 1), ...kindOnly('prompt', 1)], sources: src(news.slice(0, 1)), confident: true,
      questions: [P ? 'Que evidência te dirá que os alunos aprenderam?' : 'What evidence will tell you that learners have learnt?', P ? 'O que perderias se retirasses a tecnologia?' : 'What would you lose if you removed the technology?'] };
  }
  if (has(q, 'dados pessoa', 'personal data', 'privacidade', 'privacy', 'rgpd', 'gdpr', 'anonimiz', 'anonymis')) {
    const m = modules.find((x) => x.id === 'a6m3')!; const m2 = modules.find((x) => x.id === 'a2m3')!;
    return { text: [m[lang][1], m2[lang][1], P ? 'Antes de colares um texto numa IA, passa-o pelo verificador DigiDuck Safe, na página DigiDuck AI. Para decisões formais, consulta o encarregado de proteção de dados da tua instituição.' : 'Before pasting a text into an AI, run it through the DigiDuck Safe checker on the DigiDuck AI page. For formal decisions, consult your institution\'s data protection officer.'], items: [{ kind: 'module', x: m }, { kind: 'module', x: m2 }], sources: [{ name: P ? 'Centro de Segurança Google' : 'Google Safety Centre', url: 'https://safety.google/' }], confident: true };
  }
  const named = tools.find((x) => { const n = norm(x[lang][0]).split(' (')[0]; const s = n.replace('google ', ''); return (s.length > 3 && new RegExp(`\\b${s.replace(/[^a-z0-9 ]/g, '.')}\\b`).test(q)) || (x.id === 'notebook' && q.includes('notebooklm')); });
  if (named) { const own = new Set(tokens(named[lang][0])); if (!tokens(raw).some((w) => !own.has(w) && w !== 'google' && w !== 'novidade' && w !== 'update')) {
    const rel = c.entries.filter((e) => (e.kind === 'guide' ? e.n.tool : e.u.tool) === named.id).slice(0, 4).map((e) => (e.kind === 'guide' ? { kind: 'news', x: e.n } : { kind: 'update', x: e.u }) as Found);
    return { text: [`${named[lang][0]}. ${named[lang][1]}`, `${P ? 'Para experimentar em aula' : 'To try in class'}: ${named[lang][2]}`, rel.length ? (P ? 'Novidades recentes sobre esta ferramenta:' : 'Recent updates about this tool:') : (P ? 'Não tenho novidades recentes sobre esta ferramenta.' : 'I have no recent updates about this tool.')], items: [...rel, { kind: 'tool', x: named }], sources: src(rel), confident: true }; } }
  if (has(q, 'novidade', 'atualizac', 'ultimas', 'update', 'latest', "what's new", 'whats new') && news.length < 2 ) {
    const items = c.entries.slice(0, 6).map((e) => (e.kind === 'guide' ? { kind: 'news', x: e.n } : { kind: 'update', x: e.u }) as Found);
    return { text: [P ? 'Estas são as novidades mais recentes, recolhidas das fontes oficiais.' : 'These are the most recent updates, collected from the official sources.'], items, sources: src(items), confident: true };
  }
  if (has(q, 'prompt', 'pedido para', 'instruc')) {
    const items = hits.filter((h) => h.doc.item.kind === 'prompt').slice(0, 4).map((h) => h.doc.item);
    if (items.length) return { text: [P ? 'Encontrei estes prompts. Substitui os campos entre parênteses retos antes de usar.' : 'I found these prompts. Replace the fields in square brackets before using them.'], items, sources: [], confident: true };
  }
  if (!strong.length) return { text: [P ? 'Não encontrei informação verificada sobre isso, por isso prefiro não responder.' : 'I found no verified information on that, so I would rather not answer.', P ? 'Experimenta outras palavras, ou procura na fonte oficial da Google.' : 'Try different words, or look at the official Google source.'], items: [], sources: [{ name: 'Google Workspace Updates', url: 'https://workspaceupdates.googleblog.com/' }, { name: 'Google for Education', url: 'https://edu.google.com/' }], confident: false };

  const top = strong[0].doc.item; const text: string[] = [];
  if (top.kind === 'news') {
    const g = top.x[lang];
    if (has(q, 'menor', 'idade', 'under-18', 'under 18', 'minors', ' age', 'crianc', 'children')) text.push(top.x.age18 ? (P ? 'Não. Segundo a fonte oficial, esta função destina-se apenas a maiores de 18 anos.' : 'No. According to the official source, this feature is for over-18s only.') : (P ? 'O guião não regista um limite de idade próprio desta função. Confirma as definições da tua instituição e a idade mínima do serviço.' : 'The guide records no specific age limit for this feature. Check your institution\'s settings and the service\'s minimum age.'), g.audience);
    else if (has(q, 'licenc', 'license', 'licence', 'conta', 'account', 'disponiv', 'available', 'preco', 'price', 'gratis', 'free')) text.push(g.licenceText, g.rollout);
    else if (has(q, 'limit', 'cuidado', 'risco', 'risk', 'etic', 'ethic', 'dados', 'data', 'idade', 'age')) text.push(...g.limits.slice(0, 2), ...g.ethics.slice(0, 2));
    else if (has(q, 'como ', 'passo', 'how ', 'step', 'usar', 'use')) text.push(g.summary, ...g.steps.slice(0, 4).map((s, i) => `${i + 1}. ${s}`));
    else text.push(g.summary, g.why, g.licenceText);
    if (top.x.age18 && !/^(Não|No)\./.test(text[0])) text.push(P ? 'Atenção: só para maiores de 18 anos.' : 'Note: over-18s only.');
  } else if (top.kind === 'update') text.push(P ? top.x.titlePt ?? top.x.title : top.x.title, top.x[lang] ?? (P ? 'Anúncio recolhido automaticamente, ainda sem guião. Lê a fonte oficial para os detalhes.' : 'Announcement collected automatically, with no guide yet. Read the official source for details.'));
  else if (top.kind === 'tool') text.push(`${top.x[lang][0]}. ${top.x[lang][1]}`, `${P ? 'Para experimentar' : 'To try'}: ${top.x[lang][2]}`);
  else if (top.kind === 'module') text.push(top.x[lang][1], `${P ? 'Tarefa' : 'Task'}: ${top.x[lang][2]}`);
  else if (top.kind === 'episode') text.push(top.x ? top.x[lang].description : translate(lang, 's5.intro'));
  else if (top.kind === 'challenge') text.push(top.x[lang][1]);
  else if (top.kind === 'prompt') text.push(P ? 'O conteúdo mais próximo é um prompt da biblioteca.' : 'The closest match is a prompt from the library.');
  else text.push(P ? 'O conteúdo mais próximo é um vídeo.' : 'The closest match is a video.');
  const items = strong.slice(0, 5).map((h) => h.doc.item);
  return { text, items, sources: src(items), confident: true, questions: top.kind === 'news' ? top.x[lang].questions.slice(0, 1) : undefined };
}
