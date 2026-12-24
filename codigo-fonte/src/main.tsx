import { StrictMode, Component, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import { hydrate, getState } from './lib/store'; import { loadPublic } from './lib/backend'; import { translate } from './lib/i18n'; import { App } from './App';
class Boundary extends Component<{ children: ReactNode }, { err?: Error }> {
  state: { err?: Error } = {}; static getDerivedStateFromError(err: Error) { return { err }; } componentDidCatch(e: Error) { console.error(e); }
  render() { const l = getState().lang; return this.state.err ? <main style={{ maxWidth: 560, margin: '12vh auto', padding: 20, fontFamily: 'sans-serif' }}><h1>{translate(l, 'err.title')}</h1><p>{translate(l, 'err.text')}</p><button className="btn btn-pri" onClick={() => { location.hash = '/inicio'; location.reload(); }}>{translate(l, 'err.reload')}</button></main> : this.props.children; }
}
void hydrate().then(() => { createRoot(document.getElementById('root')!).render(<StrictMode><Boundary><App /></Boundary></StrictMode>); void loadPublic(); });
if (!__STANDALONE__ && import.meta.env.PROD && 'serviceWorker' in navigator && location.protocol.startsWith('http')) addEventListener('load', () => void navigator.serviceWorker.register('./sw.js').catch((e) => console.warn('SW', e)));
