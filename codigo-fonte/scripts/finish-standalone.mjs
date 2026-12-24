// Remove referências a ficheiros externos e incorpora o ícone, para o HTML funcionar sozinho.
import { readFileSync, writeFileSync } from 'node:fs';
let h = readFileSync('dist-standalone/index.html', 'utf8');
const icon = readFileSync('public/icons/icon-48.png').toString('base64');
h = h.replace(/<!--hosted-start-->[\s\S]*?<!--hosted-end-->/, () => `<link rel="icon" type="image/png" href="data:image/png;base64,${icon}">`);
const markup = h.replace(/(<script[^>]*>)[\s\S]*?<\/script>/g, '$1');
const ext = [...markup.matchAll(/<(?:script|link|img)[^>]+(?:src|href)="(?!data:|https?:|#)([^"]+)"/g)].map((m) => m[1]);
if (ext.length) { console.error('Referências externas por resolver:', ext); process.exit(1); }
writeFileSync('dist-standalone/DigiDuck-EduLab.html', h);
console.log(`DigiDuck-EduLab.html: ${(h.length / 1e6).toFixed(2)} MB`);
