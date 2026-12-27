/** Os 18 materiais semanais da rubrica, calculados a partir de um episódio. A mesma fonte serve o ecrã, o Word, o PDF, o HTML e o texto. */
import type { Episode, Lang, SiteConfig, Impact, EpState } from './types';
import { SEGMENTS, CRITERIA, FIXED_TAGS, CONTRIB, TOTAL, code, estimate, fill, mmss, promptText, publicName, nextMonday, missing, relayText, publicCopy, guestArea } from './episode';
import { label, fmtDate, translate } from './i18n'; import { mark, publicUrl, safeUrl, todayISO } from './util'; import { addDays } from './clock';
export type Block = { k: 'h'; t: string } | { k: 'p'; t: string } | { k: 'l'; items: string[]; num?: boolean } | { k: 't'; head: string[]; rows: string[][]; wide?: boolean } | { k: 'c'; t: string; name?: string } | { k: 'u'; name: string; url: string };
export interface KitPart { n: number; id: string; title: string; blocks: Block[] }
type Tool = (id: string) => string;
const h = (t: string): Block => ({ k: 'h', t }), p = (t: string): Block => ({ k: 'p', t }), li = (items: string[], num = false): Block => ({ k: 'l', items, num }), c = (t: string, name?: string): Block => ({ k: 'c', t, name }), tb = (head: string[], rows: string[][], wide = false): Block => ({ k: 't', head, rows, wide }), u = (name: string, url: string): Block => ({ k: 'u', name, url });
export const seriesName = (l: Lang) => (l === 'pt' ? '«5 minutos a falar de...»' : '‘5 Minutes Talking About...’');
export const seriesSlogan = (l: Lang) => (l === 'pt' ? 'Uma ferramenta. Uma ideia. Um professor. Cinco minutos.' : 'One tool. One idea. One teacher. Five minutes.');
export const seriesSignature = (reg: boolean, l: Lang) => [`DigiDuck EduLab${mark(reg)} | GEG Portugal`, '© 2026–2027 Celestino Magalhães', l === 'pt' ? 'Conceção e coordenação pedagógica: Celestino Magalhães, GEG Leader – GEG Portugal' : 'Concept and pedagogical coordination: Celestino Magalhães, GEG Leader – GEG Portugal'];
const segName = (k: string, l: Lang) => translate(l, `s5.seg.${k}`); const st = (s: EpState, l: Lang) => translate(l, `s5.st.${s}`);
export const epUrl = (e: Episode, conf: SiteConfig) => publicUrl(`5min/${e.id}`, conf.siteUrl);
export const allTags = (e: Episode) => [...FIXED_TAGS, ...e.tags.filter((t) => !FIXED_TAGS.includes(t))].join(' ');
const link = (e: Episode, l: Lang) => e.videoUrl || (l === 'pt' ? '[LIGAÇÃO DO VÍDEO]' : '[VIDEO LINK]');

/** Guião pedagógico complementar: as 20 secções, usadas também na página pública do episódio. */
export function episodeGuide(e: Episode, l: Lang, conf: SiteConfig, tool: Tool, pub = false): { title: string; blocks: Block[] }[] {
  const g = e[l], P = l === 'pt'; const T = (a: string, b: string) => (P ? a : b); const name = pub ? (e.guest.authName ? e.guest.name : '') : e.guest.name; const inst = e.guest.authInstitution ? e.guest.institution.replace(/^(do|da|de|dos|das) /i, '') : '';
  return [
    { title: T('Título do episódio', 'Episode title'), blocks: [p(`${code(e)}. ${g.title}`)] }, { title: T('Professor participante', 'Guest teacher'), blocks: [p([name || T('[A CONFIRMAR]', '[TO BE CONFIRMED]'), guestArea(e, l), inst].filter(Boolean).join(', '))] },
    { title: T('Ferramenta explorada', 'Tool explored'), blocks: [u(tool(e.tool), e.toolUrl)] }, { title: T('Objetivos pedagógicos', 'Learning aims'), blocks: [li(g.objectives)] }, { title: T('Destinatários', 'Who it is for'), blocks: [p(g.audience)] }, { title: T('Recursos necessários', 'What you need'), blocks: [li(g.resources)] },
    { title: T('Licenciamento e requisitos', 'Licences and requirements'), blocks: [li([g.facts.licence, g.facts.tech, g.facts.age, g.facts.limits].filter(Boolean))] }, { title: T('Guia passo a passo', 'Step-by-step guide'), blocks: [li(g.steps, true), p(`${T('Resultado esperado', 'Expected result')}: ${g.result}`)] },
    { title: T('Exemplo de aplicação', 'Classroom example'), blocks: [p(g.example), p(g.value)] }, { title: T('Prompt pronto a utilizar', 'Ready-to-use prompt'), blocks: g.prompt ? [c(g.prompt)] : [p(T('Este episódio não precisa de prompt.', 'This episode does not need a prompt.'))] },
    { title: T('Diferenciação pedagógica', 'Differentiation'), blocks: [li(g.differentiation)] }, { title: T('Acessibilidade e inclusão', 'Accessibility and inclusion'), blocks: [li(g.inclusion)] }, { title: T('Avaliação formativa', 'Formative assessment'), blocks: [li(g.assessment)] }, { title: T('Cuidados éticos e proteção de dados', 'Ethics and data protection'), blocks: [li(g.ethics)] },
    { title: T('Desafio da semana', 'Challenge of the week'), blocks: [p(g.challenge)] }, { title: T('Enquadramento no DigCompEdu', 'DigCompEdu alignment'), blocks: [li(e.digcomp.map((x) => `${x} ${label('digcomp', x, l)} (${label('digAreas', x[0], l)})`))] }, { title: T('Questão de reflexão', 'Question for reflection'), blocks: [p(g.reflection)] },
    { title: T('Fontes oficiais', 'Official sources'), blocks: [...e.sources.map((s) => u(s.name, s.url)), p(`${T('Informação verificada a', 'Information checked on')} ${fmtDate(e.verified, l)}.`)] }, { title: T('Ligação para o episódio', 'Link to the episode'), blocks: [e.videoUrl ? u(T('Ver o episódio', 'Watch the episode'), e.videoUrl) : p(T('Disponível quando o vídeo for publicado.', 'Available once the video is published.'))] },
    { title: T('Código QR', 'QR code'), blocks: [p(e.videoUrl ? T('O código abre o vídeo do episódio.', 'The code opens the episode video.') : T('Será gerado quando existir uma ligação válida para o vídeo.', 'It will be generated once there is a valid video link.'))] },
  ];
}
export function thanks(e: Episode, l: Lang) {
  const n = e.guest.name || (l === 'pt' ? '[NOME DO PROFESSOR]' : '[TEACHER NAME]');
  return l === 'pt' ? `Olá, ${n}!\n\nObrigado por teres dado cinco minutos teus à comunidade. No episódio ${e.number} mostraste, com clareza, uma ideia que qualquer colega pode experimentar já amanhã: ${e.pt.topic || '[TEMA]'}.\n\nSegue em anexo o teu distintivo digital e a declaração de participação. São um reconhecimento da comunidade DigiDuck EduLab – GEG Portugal e não uma certificação da Google nem formação acreditada.\n\nSe alguém te contar que experimentou a tua ideia, avisa-nos: é essa a melhor notícia que esta rubrica pode ter.\n\nUm abraço,\nCelestino Magalhães\nGEG Leader – GEG Portugal`
    : `Hello ${n},\n\nThank you for giving the community five minutes of your time. In episode ${e.number} you clearly showed an idea that any colleague can try tomorrow: ${e.en.topic || '[TOPIC]'}.\n\nYour digital badge and statement of participation are attached. They are recognition from the DigiDuck EduLab – GEG Portugal community and not a Google certification or accredited training.\n\nIf anyone tells you they tried your idea, please let us know: that is the best news this series can have.\n\nWarm regards,\nCelestino Magalhães\nGEG Leader – GEG Portugal`;
}
export function invitation(e: Episode, l: Lang) {
  const n = e.next.name.trim() || (l === 'pt' ? '[NOME DO CONVIDADO]' : '[GUEST NAME]'); const pub = addDays(e.date, 7), rec = addDays(pub, -4);
  return l === 'pt' ? `Assunto: Convite para «5 minutos a falar de...» (#Segunda5min)

Olá, ${n}!

Conheço o cuidado que se põe numa boa aula e sei que as melhores ideias raramente saem da sala onde nasceram. É para isso que existe a rubrica «5 minutos a falar de...», do DigiDuck EduLab – GEG Portugal: todas as segundas-feiras, um professor mostra aos colegas uma ferramenta ou uma prática que funciona. O DigiDuck é o anfitrião; o protagonista és tu.

Gostava muito de te ter no próximo episódio. A tua experiência pode poupar tempo a muitos colegas e dar-lhes coragem para experimentar.

O que te peço
• Uma ideia concreta, que outro professor consiga repetir.
• Um vídeo com 5 minutos, no máximo. Nós tratamos do genérico, das legendas e do guião de apoio.

Temas possíveis (ou outro que prefiras)
• Uma função do Google Workspace que te poupa trabalho.
• Uma atividade colaborativa ou de avaliação formativa que resultou.
• Uma solução de acessibilidade.
• Uma forma responsável de usar IA na preparação das aulas.

Datas propostas
• Gravação: até ${fmtDate(rec, l)}
• Publicação: segunda-feira, ${fmtDate(pub, l)}

Para gravar bem
• Computador ou telemóvel na horizontal, em 1920 × 1080, à altura dos olhos.
• Luz à frente do rosto, sala silenciosa e, se possível, microfone de auscultadores.
• Notificações desligadas e um documento de demonstração, sem nomes, imagens ou trabalhos de alunos.
• Um ensaio cronometrado antes: a página da rubrica tem um teleponto com cronómetro.

A tua autorização
Para publicar, preciso que confirmes por escrito o que autorizas:
[ ] a gravação e a publicação da minha imagem e da minha voz neste episódio;
[ ] a divulgação do meu nome;
[ ] a divulgação da minha instituição (só se ela concordar);
[ ] a utilização de excertos nas redes sociais do GEG Portugal.
Podes retirar a autorização mais tarde. Nesse caso, retiramos o vídeo dos nossos canais.

Só anuncio a tua participação depois de me dizeres que sim. Se esta não for a melhor altura, diz-me com franqueza e combinamos outra segunda-feira.

Um abraço,
Celestino Magalhães
GEG Leader – GEG Portugal
DigiDuck EduLab™`
    : `Subject: Invitation to ‘5 Minutes Talking About...’ (#Segunda5min)

Hello ${n},

A great deal of care goes into a good lesson, yet the best ideas rarely leave the classroom where they were born. That is why we created ‘5 Minutes Talking About...’, a DigiDuck EduLab – GEG Portugal series: every Monday, one teacher shows colleagues a tool or a practice that works. DigiDuck is the host; you are the one we want to see.

I would love to have you in the next episode. Your experience could save many colleagues time and give them the confidence to try something new.

What I am asking for
• One concrete idea that another teacher can repeat.
• A video of no more than 5 minutes. We take care of the titles, captions and supporting guide.

Possible topics (or another of your choice)
• A Google Workspace feature that saves you work.
• A collaborative or formative assessment activity that went well.
• An accessibility solution.
• A responsible way of using AI to prepare lessons.

Proposed dates
• Recording: by ${fmtDate(rec, l)}
• Publication: Monday ${fmtDate(pub, l)}

Recording tips
• Computer, or phone held horizontally, at 1920 × 1080 and eye level.
• Light in front of your face, a quiet room and a headset microphone if you have one.
• Notifications off and a demonstration document, with no learner names, images or work.
• One timed rehearsal first: the series page has a teleprompter with a timer.

Your permission
Before publishing, I need you to confirm in writing what you authorise:
[ ] recording and publishing my image and voice in this episode;
[ ] sharing my name;
[ ] sharing the name of my institution (only if it agrees);
[ ] using short clips on GEG Portugal social media.
You can withdraw your permission later. If you do, we will remove the video from our channels.

I will only announce that you are taking part once you have said yes. If now is not a good time, just tell me and we can agree on another Monday.

Warm regards,
Celestino Magalhães
GEG Leader – GEG Portugal
DigiDuck EduLab™`;
}
export type Net = 'title' | 'youtube' | 'linkedin' | 'facebook' | 'instagram' | 'stories' | 'chat' | 'newsletter' | 'website' | 'question';
export function post(e: Episode, net: Net, l: Lang, conf: SiteConfig): string {
  const g = e[l], P = l === 'pt', T = (a: string, b: string) => (P ? a : b); const who = publicName(e, l), v = link(e, l), guide = epUrl(e, conf), tags = allTags(e), sig = seriesSignature(conf.registeredMark, l); const gl = guide ? `\n${T('Guião de apoio', 'Supporting guide')}: ${guide}` : '';
  if (net === 'title') return `${g.title} | ${T('5 minutos a falar de...', '5 Minutes Talking About...')} #${e.number}`;
  if (net === 'youtube') return `${g.hook}\n\n${g.description}\n\n${T('Com', 'With')} ${who}.\n\n${T('Neste episódio', 'In this episode')}\n${SEGMENTS.map((s) => `${mmss(s.from)} ${segName(s.key, l)}`).join('\n')}\n\n${T('Desafio da semana', 'Challenge of the week')}\n${g.challenge}\n${gl}\n\n${T('Fontes oficiais', 'Official sources')}\n${e.sources.map((s) => s.url).join('\n')}\n\n${seriesSlogan(l)}\n${sig.join('\n')}\n${translate(l, 'disclaimer.short')}\n\n${tags}`;
  if (net === 'linkedin') return `${g.hook}\n\n${g.description}\n\n${T(`Nesta segunda-feira, ${who} é o protagonista de mais um episódio de ${seriesName(l)}, a rubrica do DigiDuck EduLab em que os professores aprendem uns com os outros.`, `This Monday, ${who} takes centre stage in ${seriesName(l)}, the DigiDuck EduLab series where teachers learn from one another.`)}\n\n${T('Três ideias para levar', 'Three ideas to take away')}\n${g.objectives.slice(0, 3).map((x) => `• ${x}`).join('\n')}\n\n${g.question}\n\n${T('Ver o episódio', 'Watch the episode')}: ${v}${gl}\n\n${tags}`;
  if (net === 'facebook') return `${T('É segunda-feira, é dia de', "It's Monday, time for")} ${seriesName(l)}\n\n${g.hook}\n${g.description}\n\n${T('Protagonista da semana', 'This week\'s teacher')}: ${who}\n${T('Desafio', 'Challenge')}: ${g.challenge}\n\n${v}\n\n${tags}`;
  if (net === 'instagram') return `${g.hook}\n\n${g.short}. ${T('Em cinco minutos, com', 'In five minutes, with')} ${who}.\n\n${T('Desafio da semana', 'Challenge of the week')}: ${g.challenge}\n\n${g.question} ${T('Conta-nos nos comentários.', 'Tell us in the comments.')}\n\n${T('Ligação na biografia.', 'Link in bio.')}\n\n${tags}`;
  if (net === 'stories') return [`1. ${g.hook}`, `2. ${T('5 minutos. 1 professor. 1 ideia.', '5 minutes. 1 teacher. 1 idea.')}`, `3. ${g.short}`, `4. ${T('Sondagem', 'Poll')}: ${g.question}`, `5. ${T('Vê o episódio', 'Watch the episode')} [${T('autocolante com ligação', 'link sticker')}] #Segunda5min`].join('\n');
  if (net === 'chat') return `*${T('5 minutos a falar de...', '5 Minutes Talking About...')} ${g.topic}*\n${g.hook}\n${T('Com', 'With')} ${who}. ${T('Vê aqui', 'Watch here')}: ${v}\n#Segunda5min`;
  if (net === 'newsletter') return `${T('#Segunda5min: 5 minutos a falar de...', '#Segunda5min: 5 Minutes Talking About...')} ${g.topic}\n\n${g.hook} ${g.description}\n\n${T('Protagonista', 'Teacher')}: ${who}. ${T('Desafio', 'Challenge')}: ${g.challenge}\n\n${T('Ver o episódio', 'Watch the episode')}: ${v}${gl}`;
  if (net === 'website') return `${g.title}\n${fmtDate(e.date, l)} | ${T('Episódio', 'Episode')} ${e.number}, ${T('temporada', 'season')} ${e.season}\n\n${g.description}\n\n${T('O episódio, apresentado por', 'Presented by')} ${who}${P ? ', parte de uma pergunta simples:' : ', the episode starts from a simple question:'} ${g.hook}\n\n${T('Na aula', 'In class')}\n${g.example}\n\n${T('Porque vale a pena', 'Why it matters')}\n${g.value}\n\n${T('Desafio DigiDuck', 'DigiDuck challenge')}\n${g.challenge}\n\n${T('Vídeo', 'Video')}: ${v}${gl}\n\n${T('Queres ser o próximo protagonista? Propõe a tua ideia na página da rubrica.', 'Would you like to be next? Propose your idea on the series page.')}\n\n${sig.join('\n')}`;
  return g.question;
}
export const teaser = (e: Episode, len: 15 | 30, l: Lang): Block => {
  const g = e[l], P = l === 'pt', T = (a: string, b: string) => (P ? a : b);
  const r = len === 30 ? [[0, 4, g.hook, T('Professor em grande plano', 'Teacher in close-up')], [4, 9, T('E se bastassem cinco minutos?', 'What if five minutes were enough?'), T('DigiDuck carrega no cronómetro', 'DigiDuck starts the timer')], [9, 20, g.short, T('Dois momentos da demonstração, com ampliação', 'Two moments from the demonstration, zoomed in')], [20, 26, `${T('Com', 'With')} ${publicName(e, l)}`, T('Cartão do professor', 'Teacher card')], [26, 30, '#Segunda5min', T('Assinatura da rubrica e data', 'Series signature and date')]] : [[0, 4, g.hook, T('Professor em grande plano', 'Teacher in close-up')], [4, 10, g.short, T('O momento mais visual da demonstração', 'The most visual moment of the demonstration')], [10, 15, `${T('Segunda-feira. Cinco minutos.', 'Monday. Five minutes.')} #Segunda5min`, T('DigiDuck e assinatura da rubrica', 'DigiDuck and series signature')]];
  return tb([T('Tempo', 'Time'), T('Texto', 'Text'), T('Imagem', 'Image')], r.map(([a, b, x, y]) => [`${mmss(a as number)}–${mmss(b as number)}`, String(x), String(y)]));
};
export const VISUALS: { id: string; w: number; h: number; pt: string; en: string; ptx: string; enx: string }[] = [
  { id: 'thumb', w: 1920, h: 1080, pt: 'Miniatura YouTube', en: 'YouTube thumbnail', ptx: 'Título curto «{thumb}» em letras muito grandes à esquerda e mascote à direita. Tem de se ler num telemóvel.', enx: "Short title '{thumb}' in very large type on the left, mascot on the right. It must be readable on a phone." },
  { id: 'instagram', w: 1080, h: 1350, pt: 'Publicação Instagram', en: 'Instagram post', ptx: 'Título do episódio em cima, mascote ao centro e nome do professor em baixo.', enx: 'Episode title at the top, mascot in the centre and teacher name at the bottom.' },
  { id: 'story', w: 1080, h: 1920, pt: 'Instagram Stories', en: 'Instagram Stories', ptx: 'Pergunta de abertura em destaque. Deixa 250 píxeis livres em cima e em baixo.', enx: 'Opening question as the main element. Keep 250 pixels clear at the top and bottom.' },
  { id: 'square', w: 1080, h: 1080, pt: 'Publicação quadrada', en: 'Square post', ptx: 'Título, mascote e hashtag, com margens largas.', enx: 'Title, mascot and hashtag with generous margins.' },
  { id: 'linkedin', w: 1200, h: 627, pt: 'Banner para LinkedIn', en: 'LinkedIn banner', ptx: 'Tom profissional: título à esquerda, mascote mais pequena à direita.', enx: 'Professional tone: title on the left, smaller mascot on the right.' },
  { id: 'cover', w: 1920, h: 1080, pt: 'Capa do episódio', en: 'Episode cover', ptx: 'Título completo, número do episódio e referência visual ao tema: {topic}.', enx: 'Full title, episode number and a visual reference to the topic: {topic}.' },
  { id: 'guest', w: 1080, h: 1350, pt: 'Cartão do professor', en: 'Teacher card', ptx: 'Moldura em forma de peça para a fotografia autorizada do professor, sem alterar o rosto. Nome e área em baixo.', enx: "Brick-shaped frame for the teacher's authorised photo, without altering the face. Name and subject below." },
  { id: 'relay', w: 1080, h: 1350, pt: 'Passagem do testemunho', en: 'Pass-it-on card', ptx: 'Título «DigiDuck Relay» e uma peça amarela a passar de um lado para o outro.', enx: "Title 'DigiDuck Relay' and a yellow brick passing from one side to the other." },
  { id: 'challenge', w: 1080, h: 1350, pt: 'Desafio semanal', en: 'Weekly challenge', ptx: 'Título «Desafio DigiDuck» e este texto: {challenge}', enx: "Title 'DigiDuck Challenge' and this text: {challenge}" },
  { id: 'end', w: 1920, h: 1080, pt: 'Imagem de encerramento', en: 'Closing image', ptx: 'Assinatura «Grandes ideias começam com pequenas peças.», créditos e espaço para um código QR.', enx: "Signature 'Great ideas start with small bricks.', credits and space for a QR code." },
  { id: 'badge', w: 1080, h: 1080, pt: 'Distintivo de participação', en: 'Participation badge', ptx: 'Placa de construção com «DigiDuck EduLab Contributor», o tipo de participação e o número do episódio. Sem selos nem referências a certificação.', enx: "Building plate with 'DigiDuck EduLab Contributor', the type of contribution and the episode number. No seals and no reference to certification." }];
export const visualPrompt = (e: Episode, v: (typeof VISUALS)[number], l: Lang) => {
  const x = (l === 'pt' ? v.ptx : v.enx).replace('{thumb}', e[l].thumbs[0] ?? '').replace('{topic}', e[l].topic).replace('{challenge}', e[l].challenge);
  return l === 'pt' ? `Cria uma imagem de ${v.w} × ${v.h} píxeis: ${v.pt.toLowerCase()} da rubrica «5 minutos a falar de...». Usa as duas imagens anexas: o DigiDuck Presenter (pato amarelo de peças de construção, bico vermelho, auscultadores, microfone e cronómetro digital) e o logótipo GEG Portugal Educação. Não alteres a mascote nem o logótipo. ${x} Estúdio digital contemporâneo, luz cinematográfica, profundidade suave e peças de construção no chão. Cores: #4285F4, #EA4335, #FBBC04, #34A853, #0B1F3A e branco. Tipo de letra Poppins. Contraste elevado. Inclui #Segunda5min. Não acrescentes logótipos da Google nem outro texto.`
    : `Create a ${v.w} × ${v.h} pixel image: ${v.en.replace(/^[A-Z](?=[a-z-])/, (a) => a.toLowerCase())} for the series ‘5 Minutes Talking About...’. Use the two attached images: DigiDuck Presenter (a yellow building-brick duck with a red beak, headphones, microphone and digital timer) and the GEG Portugal Educação logo. Do not alter the mascot or the logo. ${x} Contemporary digital studio, cinematic light, soft depth and building bricks on the floor. Colours: #4285F4, #EA4335, #FBBC04, #34A853, #0B1F3A and white. Poppins typeface. High contrast. Include #Segunda5min. Do not add Google logos or any other text.`;
};
export const IMPACT = ['views', 'avg', 'completion', 'shares', 'comments', 'downloads', 'teachers', 'challenges', 'practices', 'levels', 'regions', 'intention', 'applied'] as const;
export const survey = (l: Lang): string[][] => l === 'pt' ? [['1. A ideia deste episódio é útil para a tua prática?', 'Escala de 1 (nada útil) a 5 (muito útil)'], ['2. Conseguirias repetir a demonstração sem ajuda?', 'Sim | Com o guião de apoio | Ainda não'], ['3. Tencionas usá-la nas próximas duas semanas?', 'Sim | Talvez | Não'], ['4. Já a experimentaste com alunos? O que observaste?', 'Ainda não | Sim: resposta curta, sem dados pessoais'], ['5. O que mudarias no episódio ou que tema gostavas de ver?', 'Resposta curta']] : [['1. Is the idea in this episode useful for your practice?', 'Scale from 1 (not useful) to 5 (very useful)'], ['2. Could you repeat the demonstration without help?', 'Yes | With the supporting guide | Not yet'], ['3. Do you plan to use it in the next two weeks?', 'Yes | Maybe | No'], ['4. Have you already tried it with learners? What did you notice?', 'Not yet | Yes: short answer, no personal data'], ['5. What would you change in the episode, or which topic would you like to see?', 'Short answer']];
export const CHECKS = ['sources', 'timing', 'rehearsal', 'guestOk', 'imageOk', 'pupilData', 'captions', 'audio', 'contrast', 'links', 'credits', 'claims', 'next', 'coordinator'] as const;
export const ficha = (e: Episode, conf: SiteConfig) => { const x = publicCopy(e); return { id: x.id, numero: x.number, temporada: x.season, dataPublicacao: x.date, tituloPT: x.pt.title, tituloEN: x.en.title, professor: x.guest.name || null, instituicaoAutorizada: x.guest.institution || null, ferramenta: x.tool, categoria: x.category, niveisEnsino: x.levels, areasDisciplinares: x.areas, duracaoSegundos: TOTAL, descricaoPT: x.pt.description, descricaoEN: x.en.description, video: x.videoUrl || null, miniatura: `${x.id}-thumb-pt.png`, guiaoPedagogico: epUrl(x, conf) || null, recursosComplementares: x.sources.map((s) => s.url), digCompEdu: x.digcomp, desafioPT: x.pt.challenge, desafioEN: x.en.challenge, proximoConvidadoConfirmado: x.next.confirmed ? x.next.name : null, estado: x.state, fontesOficiais: x.sources }; };

export function kit(e: Episode, l: Lang, conf: SiteConfig, tool: Tool, impact: Impact = {}, checks: string[] = []): KitPart[] {
  const g = e[l], P = l === 'pt', T = (a: string, b: string) => (P ? a : b); const best = e.proposals.find((x) => x.pick) ?? e.proposals[0]; const sum = (n: number[]) => n.reduce((a, b) => a + b, 0); const F = g.facts;
  const segs = SEGMENTS.map((s) => { const sc = e.scenes.filter((x) => x.seg === s.key); const say = sc.map((x) => fill(x[l].say, e, l)).join(' '); return { s, sc, say, est: estimate(say, l) }; });
  const todo = [...missing(e), ...(e.guest.name ? [] : [T('nome do professor', 'teacher name')]), ...(e.guest.area ? [] : [T('área ou nível', 'subject or level')]), ...(e.guest.authName && e.guest.authImage ? [] : [T('autorizações de nome, imagem e voz', 'permissions for name, image and voice')]), ...(e.videoUrl ? [] : [T('ligação do vídeo', 'video link')]), ...(e.next.confirmed ? [] : [T('próximo convidado confirmado', 'next guest confirmed')])];
  const part = (n: number, id: string, blocks: Block[]): KitPart => ({ n, id, title: translate(l, `s5.k.${id}`), blocks });
  return [
    part(1, 'id', [tb([T('Campo', 'Field'), T('Valor', 'Value')], [[T('Rubrica', 'Series'), `${seriesName(l)} | #Segunda5min`], [T('Episódio', 'Episode'), `${e.number} (${T('temporada', 'season')} ${e.season})`], [T('Título', 'Title'), g.title], [T('Publicação proposta', 'Proposed publication'), `${fmtDate(e.date, l, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}`], [T('Gravação até', 'Record by'), fmtDate(e.recordBy, l)], [T('Próxima segunda-feira', 'Next Monday'), fmtDate(nextMonday(), l)], [T('Professor', 'Teacher'), e.guest.name || T('[A CONFIRMAR]', '[TO BE CONFIRMED]')], [T('Ferramenta', 'Tool'), tool(e.tool)], [T('Categoria', 'Category'), translate(l, `s5.cat.${e.category}`)], [T('Duração', 'Duration'), '300 s (05:00)'], [T('Estado', 'Status'), st(e.state, l)]])]),
    part(2, 'proposals', e.proposals.length ? [...e.proposals.flatMap((x, i) => [h(`${i + 1}. ${x[l][0]}`), p(x[l][1]), u(tool(x.tool), x.url)]), h(T('Apreciação por critério (1 a 5)', 'Rating by criterion (1 to 5)')), tb([T('Critério', 'Criterion'), ...e.proposals.map((_, i) => `${T('Tema', 'Topic')} ${i + 1}`)], [...CRITERIA.map((k, i) => [translate(l, `s5.cr.${k}`), ...e.proposals.map((x) => String(x.scores[i]))]), [T('Total (máximo 40)', 'Total (maximum 40)'), ...e.proposals.map((x) => String(sum(x.scores)))]]), p(T('É uma apreciação editorial, para o coordenador rever, e não uma medição.', 'This is an editorial judgement for the coordinator to review, not a measurement.'))] : [p(T('Ainda sem propostas. Usa a curadoria ou o prompt semanal.', 'No proposals yet. Use the topic finder or the weekly prompt.'))]),
    part(3, 'pick', [h(best?.[l][0] ?? g.title), p(g.why)]),
    part(4, 'sources', [...e.sources.map((s) => u(s.name, s.url)), p(`${T('Verificadas a', 'Checked on')} ${fmtDate(e.verified, l)}.`), tb([T('Aspeto', 'Aspect'), T('O que se sabe', 'What we know')], [[T('Data de lançamento', 'Launch date'), F.launch], [T('Disponibilidade geográfica', 'Geographical availability'), F.geo], [T('Licenças', 'Licences'), F.licence], [T('Limitações', 'Limitations'), F.limits], [T('Requisitos técnicos', 'Technical requirements'), F.tech], [T('Restrições etárias', 'Age restrictions'), F.age], [T('Português', 'Portuguese'), F.lang]])]),
    part(5, 'timed', [tb([T('Tempo', 'Time'), T('Segmento', 'Segment'), T('Duração', 'Duration'), T('Fala, pausas e demonstração', 'Speech, pauses and demo'), T('Margem', 'Margin')], [...segs.map(({ s, est }) => [`${mmss(s.from)}–${mmss(s.to)}`, segName(s.key, l), `${s.to - s.from} s`, `${est.total.toLocaleString(P ? 'pt-PT' : 'en-GB')} s`, `${(Math.round((s.to - s.from - est.total) * 10) / 10).toLocaleString(P ? 'pt-PT' : 'en-GB')} s`]), [T('Total', 'Total'), '', `${segs.reduce((a, x) => a + x.s.to - x.s.from, 0)} s`, `${(Math.round(segs.reduce((a, x) => a + x.est.total, 0) * 10) / 10).toLocaleString(P ? 'pt-PT' : 'en-GB')} s`, '']]), p(T('O tempo de fala é uma estimativa (144 palavras por minuto, mais as pausas e demonstrações marcadas). Confirma-o com um ensaio cronometrado.', 'Speaking time is an estimate (150 words per minute, plus the marked pauses and demonstrations). Confirm it with a timed rehearsal.'))]),
    part(6, 'prompter', [p(T('MAIÚSCULAS indicam ênfase. Os parênteses retos são indicações e não se leem.', 'CAPITALS show emphasis. Square brackets are directions and are not read aloud.')), ...e.scenes.flatMap((s) => [h(`${mmss(s.from)}–${mmss(s.to)} ${segName(s.seg, l)}`), c(promptText(fill(s[l].say, e, l), l))])]),
    part(7, 'storyboard', [tb(['#', T('Início', 'Start'), T('Fim', 'End'), T('Duração', 'Duration'), T('Locução', 'Narration'), T('Imagem', 'Image'), T('Plano', 'Shot'), T('Gravação de ecrã', 'Screen recording'), T('Grafismo', 'Graphics'), 'DigiDuck', T('Texto no ecrã', 'On-screen text'), T('Transição', 'Transition'), T('Som', 'Sound')], e.scenes.map((s, i) => [String(i + 1), mmss(s.from), mmss(s.to), `${s.to - s.from} s`, promptText(fill(s[l].say, e, l), l), s[l].image, s[l].shot, s[l].screen, s[l].gfx, s[l].duck, fill(s[l].text, e, l), s[l].trans, s[l].sfx]), true), p(T('O cronómetro fica visível no canto superior direito durante todo o episódio.', 'The timer stays visible in the top right corner throughout the episode.'))]),
    part(8, 'production', [h(T('Antes de gravar', 'Before recording')), li(P ? ['Confirmar por escrito as autorizações do professor.', 'Preparar um documento de demonstração, com nomes e textos fictícios.', 'Fechar separadores, desligar notificações e esconder dados da conta.', 'Fazer um ensaio com o teleponto da rubrica e ajustar o texto ao tempo real.'] : ["Confirm the teacher's permissions in writing.", 'Prepare a demonstration document with invented names and text.', 'Close tabs, turn off notifications and hide account details.', 'Rehearse with the series teleprompter and adjust the text to the real time.']), h(T('Gravação', 'Recording')), li(P ? ['Professor em plano médio, câmara à altura dos olhos, luz frontal, 1920 × 1080 a 30 fps.', 'Ecrã em sequência separada, com o navegador a 125% e o cursor ampliado.', 'Gravar cada segmento duas vezes e deixar dois segundos de silêncio no início e no fim.', 'Gravar 20 segundos do som da sala, para a limpeza do áudio.'] : ['Teacher in a medium shot, camera at eye level, light from the front, 1920 × 1080 at 30 fps.', 'Screen in a separate sequence, browser at 125% and an enlarged cursor.', 'Record each segment twice and leave two seconds of silence at the start and end.', 'Record 20 seconds of room sound for audio clean-up.']), h(T('Edição', 'Editing')), li(P ? ['Montar sobre os oito segmentos. O total é de 300 segundos exatos.', 'Colocar o genérico de abertura e o de encerramento, já preparados para a rubrica.', 'Sobrepor o cronómetro decrescente no canto superior direito.', 'Destacar cada botão no momento em que é referido.', 'Música instrumental baixa sob a voz e sons de encaixe só nas transições.', 'Importar as legendas provisórias, corrigi-las e sincronizá-las com a gravação final.'] : ['Edit to the eight segments. The total is exactly 300 seconds.', 'Add the opening and closing sequences already prepared for the series.', 'Overlay the countdown timer in the top right corner.', 'Highlight each button at the moment it is mentioned.', 'Keep instrumental music low under the voice and use brick clicks only in transitions.', 'Import the draft captions, correct them and synchronise them with the final recording.']), h(T('Formatos de saída', 'Output formats')), tb([T('Versão', 'Version'), T('Formato', 'Format'), T('Duração', 'Duration')], [[T('Principal', 'Main'), `16:9, 1920 × 1080, 30 fps, MP4, ${T('áudio estéreo', 'stereo audio')}, ${T('legendas PT-PT e EN-GB', 'PT-PT and EN-GB captions')}`, '300 s'], ['Reels, Shorts', '9:16, 1080 × 1920', '30 s | 15 s'], [T('Redes sociais', 'Social media'), '1:1, 1080 × 1080', '30 s | 15 s']])]),
    part(9, 'guide', episodeGuide(e, l, conf, tool).flatMap((s, i) => [h(`${i + 1}. ${s.title}`), ...s.blocks])),
    part(10, 'challenge', [p(g.challenge), p(`${T('Pergunta para partilhar', 'Question to share')}: ${g.question}`)]),
    part(11, 'relay', [c(promptText(relayText(e, l), l), 'DigiDuck Relay'), p(e.next.confirmed ? T('Versão com o nome do próximo convidado, que já confirmou.', 'Version naming the next guest, who has confirmed.') : T('Convite aberto, porque ainda não há um próximo participante confirmado.', 'Open invitation, because no next guest has been confirmed yet.'))]),
    part(12, 'invite', [c(invitation(e, l), T('Convite', 'Invitation')), p(T('Para enviares tu, depois de reveres. A aplicação não contacta ninguém.', 'For you to send after reviewing it. The application does not contact anyone.'))]),
    part(13, 'social', [...([['title', T('A. Título do vídeo', 'A. Video title')], ['youtube', T('B. Descrição para o YouTube', 'B. YouTube description')], ['linkedin', 'C. LinkedIn'], ['facebook', 'D. Facebook'], ['instagram', 'E. Instagram'], ['stories', 'F. Instagram Stories'], ['chat', 'G. WhatsApp, Google Chat'], ['newsletter', 'H. DigiDuck Weekly'], ['website', T('I. Website do GEG Portugal', 'I. GEG Portugal website')]] as [Net, string][]).flatMap(([k, n]) => [h(n), c(post(e, k, l, conf))]), h(T('J. Teaser de 30 segundos', 'J. 30-second teaser')), teaser(e, 30, l), h(T('K. Teaser de 15 segundos', 'K. 15-second teaser')), teaser(e, 15, l), h(T('L. Títulos para a miniatura', 'L. Thumbnail titles')), li(g.thumbs, true), h(T('M. Pergunta à comunidade', 'M. Question for the community')), c(g.question)]),
    part(14, 'visuals', [p(T('As imagens já podem ser descarregadas no separador Imagens. Estes prompts servem para criares versões alternativas noutra ferramenta.', 'The images can already be downloaded in the Images tab. Use these prompts to create alternative versions in another tool.')), ...VISUALS.flatMap((v) => [h(`${P ? v.pt : v.en} (${v.w} × ${v.h})`), c(visualPrompt(e, v, l))])]),
    part(15, 'newsletter', [c(post(e, 'newsletter', l, conf)), p(T('Quando o episódio estiver publicado, entra também na DigiDuck Weekly.', 'Once the episode is published, it also appears in DigiDuck Weekly.'))]),
    part(16, 'json', [c(JSON.stringify(ficha(e, conf), null, 2), `${e.id}.json`), p(T('A ficha inclui só dados autorizados. O nome do professor aparece quando a autorização está assinalada.', 'The record includes authorised data only. The teacher name appears once permission is ticked.'))]),
    part(17, 'impact', [h(T('Grelha de monitorização', 'Monitoring grid')), tb([T('Indicador', 'Indicator'), T('Valor', 'Value')], IMPACT.map((k) => [translate(l, `s5.im.${k}`), impact[k]?.trim() || T('por preencher', 'to be filled in')])), h(T('Microquestionário', 'Short survey')), tb([T('Pergunta', 'Question'), T('Resposta', 'Answer')], survey(l))]),
    part(18, 'check', [li(CHECKS.map((k) => `${checks.includes(k) ? '[x]' : '[ ]'} ${translate(l, `s5.ck.${k}`)}`)), h(T('Por preencher ou validar', 'To be completed or checked')), todo.length ? li(todo) : p(T('Nada em falta.', 'Nothing missing.'))]),
    { n: 19, id: 'thanks', title: translate(l, 's5.k.thanks'), blocks: [c(thanks(e, l), T('Agradecimento', 'Thank-you message')), p(`${T('Tipos de reconhecimento', 'Types of recognition')}: ${CONTRIB.map((x) => `DigiDuck ${x}`).join(', ')}.`), p(T('Os distintivos representam o reconhecimento da comunidade DigiDuck EduLab – GEG Portugal. Não são certificações da Google nem formação acreditada.', 'Badges represent recognition from the DigiDuck EduLab – GEG Portugal community. They are not Google certifications or accredited training.'))] },
  ];
}
/** Prompt para preparar o episódio seguinte com Gemini, Claude ou outro assistente com pesquisa na Web. A resposta importa-se no estúdio. */
export function weeklyPrompt(all: Episode[], next: Episode, news: { date: string; title: string; url: string }[]) {
  const strip = (x: unknown, k = ''): unknown => (Array.isArray(x) ? (k === 'scenes' ? x.map((v) => strip(v)) : []) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([a, b]) => [a, strip(b, a)])) : x); const past = all.filter((e) => e.id !== next.id);
  return `Assume o papel de uma equipa de Tecnologia Educativa, Google for Education e produção audiovisual. Prepara o episódio ${next.number} da temporada ${next.season} da rubrica semanal «5 minutos a falar de...» (#Segunda5min), do DigiDuck EduLab – GEG Portugal, coordenada por Celestino Magalhães. Publicação proposta: segunda-feira, ${fmtDate(next.date, 'pt')}. Hoje é ${fmtDate(todayISO(), 'pt')}.

EPISÓDIOS ANTERIORES (não repitas)
${past.length ? past.map((e) => `- ${code(e)}: ${e.pt.title} (${e.tool})`).join('\n') : '- nenhum'}

NOVIDADES OFICIAIS RECENTES (confirma cada uma na página indicada)
${news.length ? news.map((n) => `- ${n.date}: ${n.title} ${n.url}`).join('\n') : '- sem novidades recolhidas; pesquisa nas fontes oficiais'}

PESQUISA
1. Consulta as fontes oficiais da Google: workspaceupdates.googleblog.com, blog.google, edu.google.com, support.google.com. Começa pelos últimos 7 dias, alarga a 14 ou 30 e, se nada for útil, escolhe uma função existente com valor pedagógico.
2. Propõe três temas, com pontuação de 1 a 5 em: relevância pedagógica, atualidade, facilidade, aplicação em aula, inovação, acessibilidade, demonstração em cinco minutos, disponibilidade em Portugal. Marca um com "pick": true.
3. Confirma data de lançamento, países, licenças, limites, requisitos, idade mínima e disponibilidade em português. Se a fonte não disser, escreve que não diz. Não inventes nada: nem funções, nem nomes, nem testemunhos.

GUIÃO
- 300 segundos exatos. Mantém os segmentos: abertura 0–10, professor 10–30, desafio pedagógico 30–60, demonstração 60–210 (três a cinco passos), aplicação 210–255, desafio DigiDuck 255–275, testemunho 275–290, encerramento 290–300. Cada cena começa onde a anterior acaba.
- No campo "say" escreve a fala completa. Marca ênfases com *asteriscos*, pausas com [pausa 1s], demonstrações com [demo 5s: o que se mostra], e usa [transição] e [pergunta].
- Tempo de fala: conta 2,4 palavras por segundo, soma as pausas e demonstrações e deixa pelo menos um segundo de margem em cada cena.
- Usa {NOME}, {INSTITUICAO}, {AREA}, {N} e {RELAY} tal como estão. Não escrevas nomes de professores.
- Linguagem natural, próxima e clara. Português de Portugal em "pt" e inglês do Reino Unido em "en", as duas versões completas.

RESPOSTA
Devolve apenas JSON válido, sem comentários, com esta estrutura. Preenche todos os campos vazios; as listas são de textos; "proposals" tem três elementos {"tool","url","scores":[8 números],"pick","pt":["tema","justificação"],"en":["topic","reason"]}; "sources" tem elementos {"name","url"}; "digcomp" usa códigos como "3.1"; "levels" usa pre, c1, c2, c3, sec, sup, form; "areas" usa transversal, linguas, matematica, ciencias, humanidades, artes, tecnologia, gestao; "category" usa workspace, ia, chrome, produtividade, pratica, aula, colaboracao, avaliacao, acessibilidade, etica. Mantém "state": "proposto" e os dados do convidado vazios.

${JSON.stringify(strip(next), null, 1)}`;
}
export const blockText = (b: Block): string => (b.k === 'h' ? `\n${b.t.toUpperCase()}` : b.k === 'p' || b.k === 'c' ? b.t : b.k === 'l' ? b.items.map((x, i) => (b.num ? `${i + 1}. ${x}` : `• ${x}`)).join('\n') : b.k === 'u' ? `${b.name}: ${safeUrl(b.url)}` : b.rows.map((r) => r.map((v, i) => `${b.head[i]}: ${v}`).join(' | ')).join('\n'));
