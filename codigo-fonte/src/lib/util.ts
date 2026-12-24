import { getState } from './store';
export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
export const slug = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'item';
export function todayISO(d = new Date()) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
/** Dias de calendário entre a data indicada e hoje. */
export function daysAgo(iso: string, now = new Date()) {
  const [y, m, d] = iso.split('-').map(Number);
  return Math.round((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(y, m - 1, d)) / 864e5);
}
/** Número de semanas (segunda a domingo) desde 1970, para as rubricas semanais mudarem ao mesmo tempo para todos. */
export function weekIndex(now = new Date()) { return Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5 + 3) / 7); }
export function download(name: string, data: BlobPart, type: string) {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
export async function copyText(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0'; document.body.append(ta); ta.select();
    const ok = document.execCommand('copy'); ta.remove(); return ok;
  }
}
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
/** Aceita só http(s); impede ligações javascript: vindas de conteúdos editados. */
export const safeUrl = (u: string) => (/^https?:\/\//i.test(u) ? u : '#');
/** Tradução automática da página oficial no Google Tradutor, para quem prefere ler em português. */
export const translateUrl = (u: string) => `https://translate.google.com/translate?sl=en&tl=pt-PT&u=${encodeURIComponent(u)}`;
export const isHosted = () => !__STANDALONE__ && location.protocol.startsWith('http');
/** Endereço público de uma rota. Vazio quando a aplicação corre como ficheiro local sem endereço configurado. */
export function publicUrl(route: string, siteUrl: string) {
  const base = siteUrl || (isHosted() ? location.origin + location.pathname : '');
  return base ? `${base.replace(/#.*$/, '').replace(/\/?$/, '/')}#/${route}` : '';
}
export function csv(rows: (string | number)[][]) {
  // O prefixo ' evita que uma folha de cálculo execute fórmulas vindas de texto editado.
  return '\ufeff' + rows.map((r) => r.map((c) => { let s = String(c ?? ''); if (/^[=+\-@\t]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; }).join(';')).join('\r\n');
}
export function readFile(f: File): Promise<string> { return f.text(); }
export async function imageToDataUrl(file: File, max = 960): Promise<string> {
  const bmp = await createImageBitmap(file); const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.82);
}
export const mark = (registered: boolean) => (registered ? '®' : '™');
export const signature = (registered: boolean, lang = getState().lang) => lang === 'pt'
  ? [`DigiDuck EduLab${mark(registered)}`, '© 2026 Celestino Magalhães', 'Conceção e coordenação pedagógica de Celestino Magalhães', 'GEG Leader – GEG Portugal']
  : [`DigiDuck EduLab${mark(registered)}`, '© 2026 Celestino Magalhães', 'Created and pedagogically coordinated by Celestino Magalhães', 'GEG Leader – GEG Portugal'];
export const fmtFile = (registered: boolean, lang: 'pt' | 'en') => signature(registered, lang).join('\n');
