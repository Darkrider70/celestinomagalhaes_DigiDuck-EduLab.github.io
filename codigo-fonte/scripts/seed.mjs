// Carrega os conteúdos iniciais no Firestore. Uso: GOOGLE_APPLICATION_CREDENTIALS=chave.json node scripts/seed.mjs
import { createRequire } from 'node:module'; import { readFileSync } from 'node:fs';
const require = createRequire(new URL('../functions/package.json', import.meta.url));
const { initializeApp, applicationDefault } = require('firebase-admin/app'); const { getFirestore } = require('firebase-admin/firestore');
initializeApp({ credential: applicationDefault() }); const db = getFirestore(); const read = (f) => JSON.parse(readFileSync(new URL(`../src/content/${f}.json`, import.meta.url)));
let n = 0; for (const c of ['news', 'events', 'challenges']) for (const x of read(c)) { const ref = db.doc(`${c}/${x.id}`); if ((await ref.get()).exists) { console.log('já existe, não alterado:', ref.path); continue; } await ref.set({ status: 'published', ...x }); n++; }
const conf = db.doc('meta/config'); if (!(await conf.get()).exists) await conf.set(read('config')); console.log(`${n} documentos criados`);
