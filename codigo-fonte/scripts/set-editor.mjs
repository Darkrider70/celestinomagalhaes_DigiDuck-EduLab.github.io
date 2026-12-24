// Dá ou retira permissão de editor. Uso: GOOGLE_APPLICATION_CREDENTIALS=chave.json node scripts/set-editor.mjs email@exemplo.pt [--remover]
import { createRequire } from 'node:module';
const require = createRequire(new URL('../functions/package.json', import.meta.url));
const { initializeApp, applicationDefault } = require('firebase-admin/app'); const { getAuth } = require('firebase-admin/auth');
const [email, flag] = process.argv.slice(2); if (!email) { console.error('Indica o email da conta.'); process.exit(1); }
initializeApp({ credential: applicationDefault() }); const u = await getAuth().getUserByEmail(email); const on = flag !== '--remover';
await getAuth().setCustomUserClaims(u.uid, { ...u.customClaims, editor: on }); await getAuth().revokeRefreshTokens(u.uid);
console.log(`${email}: editor = ${on}. A pessoa deve terminar e voltar a iniciar sessão.`);
