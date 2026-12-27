// Gera src/i18n/*.json a partir de um ficheiro de texto com linhas chave|português|inglês.
import { readFileSync, writeFileSync } from 'node:fs';
const pt = {}, en = {}; for (const l of readFileSync(process.argv[2] ?? 'src/i18n/textos.txt', 'utf8').split('\n')) { if (!l.trim() || l.startsWith('#')) continue; const [k, a, b, x] = l.split('|'); if (!b || x !== undefined) throw new Error(l); if (pt[k]) throw new Error(`repetida: ${k}`); pt[k] = a; en[k] = b; }
for (const [f, o] of [['pt-PT', pt], ['en-GB', en]]) writeFileSync(`src/i18n/${f}.json`, JSON.stringify(o, null, 1) + '\n'); console.log(Object.keys(pt).length);
