import { useEffect, lazy, Suspense } from 'react';
import { useRoute } from './lib/router'; import { useStore } from './lib/store'; import { useT, useLang } from './lib/i18n'; import { useContent } from './lib/content'; import { isHosted } from './lib/util'; import { setMetrics } from './lib/backend';
import { Layout } from './components/layout'; import { Empty } from './components/ui';
import { UpdatePage } from './pages/update'; import { startLive } from './lib/live'; import { useToday } from './lib/clock';
import { Home } from './pages/home'; import { Radar } from './pages/radar'; import { Guide } from './pages/guide'; import { AiPage, Lab, Academy, ChallengePage, Toolbox, Prompts, Tv } from './pages/learn'; import { Passport } from './pages/passport'; import { Weekly, Connect, Ask, Favs, SearchPage, About, Settings } from './pages/community';
import { Series } from './pages/series';
const Admin = lazy(() => import('./pages/admin')); const Studio = lazy(() => import('./pages/studio'));
export function App() {
  const [r, ...rest] = useRoute(); const id = rest.join('/') || undefined; const t = useT(); const lang = useLang(); const { news, updates, episodes } = useContent(); const theme = useStore((s) => s.theme), motion = useStore((s) => s.motion), text = useStore((s) => s.text), metrics = useStore((s) => s.metrics);
  useEffect(() => { const mq = matchMedia('(prefers-color-scheme: dark)'); const f = () => { document.documentElement.dataset.theme = theme === 'dark' || (theme === 'system' && mq.matches) ? 'dark' : 'light'; }; f(); mq.addEventListener('change', f); return () => mq.removeEventListener('change', f); }, [theme]);
  useEffect(() => { document.documentElement.dataset.motion = motion; document.documentElement.dataset.text = text; }, [motion, text]); useEffect(() => setMetrics(metrics), [metrics]);
  useToday(); useEffect(() => startLive(), []); // quando o dia muda, toda a aplicação volta a desenhar
  const known: Record<string, React.ReactNode> = { inicio: <Home />, radar: <Radar tool={id} />, guia: <Guide id={id ?? ''} />, novidade: <UpdatePage id={id ?? ''} />, ai: <AiPage />, lab: <Lab />, academy: <Academy id={id} />, challenge: <ChallengePage id={id} />, toolbox: <Toolbox id={id} />, prompts: <Prompts id={id} />, tv: <Tv />, '5min': <Series id={id} />, estudio: <Suspense fallback={<p className="p-8">{t('ui.working')}</p>}><Studio /></Suspense>, weekly: <Weekly />, passport: <Passport />, connect: <Connect />, ask: <Ask />, favoritos: <Favs />, sobre: <About />, definicoes: <Settings />, pesquisa: <SearchPage q={id ?? ''} />, admin: <Suspense fallback={<p className="p-8">{t('ui.working')}</p>}><Admin /></Suspense> };
  useEffect(() => {
    const n = r === 'guia' ? news.find((x) => x.id === id) : undefined; const up = r === 'novidade' ? updates.find((x) => x.id === id) : undefined; const ep = r === '5min' && id ? episodes.find((x) => x.id === id) : undefined; const name = n?.[lang].title ?? ep?.[lang].title ?? (up && (lang === 'pt' ? up.titlePt ?? up.title : up.title)) ?? (known[r] && !['pesquisa', 'guia', 'novidade'].includes(r) ? t(`nav.${r}`) : t('ui.search'));
    document.documentElement.lang = lang === 'pt' ? 'pt-PT' : 'en-GB'; document.title = r === 'inicio' ? 'DigiDuck EduLab – GEG Portugal' : `${name} | DigiDuck EduLab`;
    document.querySelector('meta[name=description]')?.setAttribute('content', n?.[lang].summary ?? ep?.[lang].description ?? (r === '5min' ? t('s5.intro') : t('meta.desc'))); document.querySelector('meta[property="og:description"]')?.setAttribute('content', t('app.slogan'));
    if (isHosted()) document.querySelector('#manifest')?.setAttribute('href', lang === 'pt' ? './manifest.webmanifest' : './manifest.en.webmanifest');
  }, [r, id, lang, news, episodes]);
  return <Layout>{known[r] ?? <div className="max-w-3xl mx-auto px-5 pt-10"><Empty text={t('ui.notFound')}><a className="btn btn-pri" href="#/inicio">{t('nav.inicio')}</a></Empty></div>}</Layout>;
}
