/** DigiDuck Safe: procura dados pessoais num texto, sem o enviar para lado nenhum. É uma ajuda, não uma garantia. */
export type Kind = 'email' | 'phone' | 'nif' | 'iban' | 'postal' | 'date' | 'name' | 'sensitive';
const RULES: [Kind, RegExp, string][] = [
  ['email', /[\w.+-]+@[\w-]+\.[\w.-]*\w/g, '[email]'],
  ['iban', /\b[A-Z]{2}\d{2}(?:\s?\d{4}){4,6}\s?\d{0,3}\b/g, '[IBAN]'],
  ['phone', /(?:\+351\s?)?\b(?:9[1236]\d|2\d{2})[\s.-]?\d{3}[\s.-]?\d{3}\b/g, '[telefone]'],
  ['nif', /\b[1235689]\d{8}\b/g, '[número]'],
  ['postal', /\b\d{4}-\d{3}\b/g, '[código postal]'],
  ['date', /\b(?:0?[1-9]|[12]\d|3[01])[/.-](?:0?[1-9]|1[0-2])[/.-](?:19|20)\d{2}\b/g, '[data]'],
  // Nome e informação sensível: o primeiro grupo é o contexto, o segundo é o que se oculta.
  ['name', /(\b(?:alun[oa]|estudante|professora?|docente|menin[oa]|encarregad[oa]|m[ãa]e|pai|student|pupil|teacher|mother|father|chama-se|named|called|Sr\.?|Sra\.?|Dr\.?|Dra\.?|Mr\.?|Mrs\.?|Ms\.?)\s)([A-ZÁÉÍÓÚÂÊÔÃÕÇ][\p{L}'-]+(?:\s(?:d[aeo]s?\s)?[A-ZÁÉÍÓÚÂÊÔÃÕÇ][\p{L}'-]+)*)/gu, '[nome]'],
  ['sensitive', /(^|[^\p{L}])((?:dislexia|dyslexia|autis[mt]\p{L}*|PHDA|ADHD|depress[ãi]\p{L}*|diagn[óo]s\p{L}*|epilepsia|epilepsy|diabet\p{L}*|medica[çt]\p{L}*|CPCJ|religi\p{L}*|divorc\p{L}*|divórci\p{L}*))/giu, '[informação sensível]'],
];
export function scan(text: string) {
  const found: { kind: Kind; text: string }[] = []; let masked = text;
  for (const [kind, re, rep] of RULES) masked = masked.replace(re, (m: string, a: unknown, b: unknown) => { const two = kind === 'name' || kind === 'sensitive'; found.push({ kind, text: two ? String(b) : m }); return two ? String(a) + rep : rep; });
  return { found, masked };
}
