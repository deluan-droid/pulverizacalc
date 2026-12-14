import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../App';
import { ProvedorEstado } from '../estado/store';

export function renderApp() {
  const user = userEvent.setup();
  const r = render(
    <ProvedorEstado>
      <App />
    </ProvedorEstado>,
  );
  return { user, ...r };
}

/** Texto visível da página sem NaN/Infinity/undefined. */
export function semLixoNumerico(): void {
  const t = document.body.textContent ?? '';
  if (/NaN|Infinity|undefined|null/.test(t)) throw new Error(`lixo numérico na tela: ${t.match(/.{0,40}(NaN|Infinity|undefined|null).{0,40}/)?.[0]}`);
}
