import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);

// PWA preparado e DESLIGADO: so registra se o build tiver VITE_PWA=1 e a pagina estiver em http(s).
// No HTML unico (file://) nunca registra. Ver docs/pwa.md.
if (import.meta.env.PROD && import.meta.env.VITE_PWA === '1' && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => undefined);
  });
}
