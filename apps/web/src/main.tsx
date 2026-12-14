import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { ProvedorEstado } from './estado/store';
import './estilos.css';

const raiz = document.getElementById('root');
if (raiz) {
  createRoot(raiz).render(
    <StrictMode>
      <ProvedorEstado>
        <App />
      </ProvedorEstado>
    </StrictMode>,
  );
}

// Cache local para uso sem rede depois da primeira abertura (só em build de produção servido por http/https).
if (import.meta.env.PROD && 'serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => undefined);
  });
}
