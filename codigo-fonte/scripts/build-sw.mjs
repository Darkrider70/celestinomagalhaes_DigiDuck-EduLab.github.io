// Gera dist/sw.js com a lista de ficheiros da compilação. A versão muda quando o conteúdo muda.
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
const root = path.resolve('dist'); const files = [];
(function walk(d) { for (const f of readdirSync(d)) { const p = path.join(d, f); if (statSync(p).isDirectory()) walk(p); else files.push(path.relative(root, p).replaceAll('\\', '/')); } })(root);
const list = files.filter((f) => !/^(sw\.js|mascot\/|rubrica\/)/.test(f) && !f.endsWith('.map'));
const h = createHash('sha256'); for (const f of list.sort()) h.update(f).update(readFileSync(path.join(root, f)));
const version = h.digest('hex').slice(0, 12);
writeFileSync(path.join(root, 'sw.js'), `const CACHE='digiduck-${version}';
const FILES=${JSON.stringify(['./', ...list.map((f) => './' + f)])};
self.addEventListener('install',(e)=>{e.waitUntil(caches.open(CACHE).then((c)=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',(e)=>{e.waitUntil(caches.keys().then((k)=>Promise.all(k.filter((n)=>n.startsWith('digiduck-')&&n!==CACHE).map((n)=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',(e)=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/api/')||u.pathname.startsWith('/__/')||u.pathname.includes('/rubrica/'))return;
const d=/\\/data\\/(updates|episodes)\\.json$/.exec(u.pathname);if(d){e.respondWith(fetch(e.request).then((n)=>{if(n.ok){const c=n.clone();caches.open(CACHE).then((s)=>s.put('.'+d[0],c));}return n;}).catch(()=>caches.match('.'+d[0])));return;}
if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>caches.match('./index.html')));return;}
e.respondWith(caches.match(e.request).then((r)=>r||fetch(e.request).then((n)=>{if(n.ok){const c=n.clone();caches.open(CACHE).then((s)=>s.put(e.request,c));}return n;})));});
`);
console.log(`sw.js ${version}: ${list.length} ficheiros`);
