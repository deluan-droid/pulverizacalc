/**
 * QA no navegador real (Chromium via Playwright), sobre o build de produção.
 * Não é dependência do projeto: usa o Playwright disponível na máquina.
 * Uso (na raiz): npm run build && npm run qa:e2e
 * Saída: relatório no terminal e arquivos em apps/web/qa/saida/ (ignorada pelo git).
 */
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const AQUI = dirname(fileURLToPath(import.meta.url));
const WEB = join(AQUI, '..');
const SAIDA = join(AQUI, 'saida');
mkdirSync(SAIDA, { recursive: true });
const PORTA = 4179;
const URL_APP = `http://localhost:${PORTA}/`;
const ABAS = ['Calibração', 'Bicos e pressão', 'Calda', 'Clima', 'Cobertura', 'Simulação', 'Relatório'];
const axeFonte = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

const resultados = [];
const registra = (item, ok, detalhe = '') => {
  resultados.push({ item, ok, detalhe });
  console.log(`${ok ? 'OK  ' : 'FALHA'} ${item}${detalhe ? ` :: ${detalhe}` : ''}`);
};

const viteBin = join(dirname(require.resolve('vite/package.json')), 'bin', 'vite.js');
const servidor = spawn(process.execPath, [viteBin, 'preview', '--port', String(PORTA), '--strictPort'], { cwd: WEB, stdio: 'pipe' });
await new Promise((ok, erro) => {
  const t = setTimeout(() => erro(new Error('preview não subiu')), 20000);
  servidor.stdout.on('data', (d) => String(d).includes(String(PORTA)) && (clearTimeout(t), ok()));
});

const navegador = await chromium.launch();
try {
  /* 1. Responsivo + contraste + alvos de toque, celular e desktop */
  for (const [nome, viewport] of [
    ['celular 360x800', { width: 360, height: 800 }],
    ['desktop 1280x900', { width: 1280, height: 900 }],
  ]) {
    const ctx = await navegador.newContext({ viewport });
    const p = await ctx.newPage();
    const erros = [];
    const externos = [];
    p.on('pageerror', (e) => erros.push(String(e)));
    p.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
    p.on('request', (r) => !r.url().startsWith(URL_APP) && !r.url().startsWith('data:') && externos.push(r.url()));
    await p.goto(URL_APP);
    for (const aba of ABAS) {
      await p.getByRole('tab', { name: aba }).click();
      const [sw, iw] = await p.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
      registra(`${nome} · ${aba}: sem rolagem horizontal`, sw <= iw, `${sw}/${iw}`);
      await p.addScriptTag({ content: axeFonte });
      const v = await p.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'] })).violations.map((x) => `${x.id}(${x.nodes.length})`));
      registra(`${nome} · ${aba}: axe WCAG 2.1 AA incl. contraste`, v.length === 0, v.join(', '));
      const pequenos = await p.evaluate(() =>
        [...document.querySelectorAll('button, input[type=text], select, label.opcao, [role=tab]')]
          .filter((el) => el.offsetParent !== null)
          .map((el) => [el.tagName + (el.textContent ?? '').slice(0, 20), el.getBoundingClientRect().height])
          .filter(([, h]) => h < 44),
      );
      registra(`${nome} · ${aba}: alvos de toque >= 44 px`, pequenos.length === 0, JSON.stringify(pequenos));
      await p.screenshot({ path: join(SAIDA, `${nome.split(' ')[0]}-${aba.normalize('NFD').replace(/[^\w]/g, '')}.png`), fullPage: true });
    }
    await p.getByRole('tab', { name: 'Calibração' }).click();
    const fonte = await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.resultado__valor')).fontSize));
    registra(`${nome}: número de resultado grande`, fonte >= 26, `${fonte}px`);
    registra(`${nome}: sem erros no console`, erros.length === 0, erros.join(' | '));
    registra(`${nome}: nenhuma requisição externa (CDN/fontes/analytics)`, externos.length === 0, externos.join(', '));
    await ctx.close();
  }

  /* 2. Teclado: Tab percorre controles com foco visível; setas trocam aba */
  {
    const p = await navegador.newPage({ viewport: { width: 1280, height: 900 } });
    await p.goto(URL_APP);
    let semContorno = 0;
    for (let i = 0; i < 25; i++) {
      await p.keyboard.press('Tab');
      const o = await p.evaluate(() => {
        const el = document.activeElement;
        if (el === document.body) return true; // fim da página: o foco passa pela barra do navegador
        const s = getComputedStyle(el);
        return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2;
      });
      if (!o) semContorno++;
    }
    registra('teclado: 25 paradas de Tab com contorno de foco visível', semContorno === 0, `${semContorno} sem contorno`);
    await p.getByRole('tab', { name: 'Calibração' }).focus();
    await p.keyboard.press('ArrowRight');
    registra('teclado: seta → muda para "Bicos e pressão"', (await p.getByRole('tab', { name: 'Bicos e pressão' }).getAttribute('aria-selected')) === 'true');
    await p.close();
  }

  /* 3. Offline: depois da 1ª visita, abre e calcula sem rede */
  {
    const ctx = await navegador.newContext();
    const p = await ctx.newPage();
    await p.goto(URL_APP);
    await p.waitForFunction(() => navigator.serviceWorker?.controller !== null || navigator.serviceWorker.ready.then(() => true), null, { timeout: 10000 });
    await p.evaluate(() => navigator.serviceWorker.ready);
    await p.reload();
    await p.waitForFunction(() => navigator.serviceWorker.controller !== null, null, { timeout: 10000 });
    await ctx.setOffline(true);
    await p.reload();
    const q = await p.getByTestId('res-q-cal').textContent();
    registra('offline: app recarrega sem rede e calcula (Q 150,0)', (q ?? '').includes('150,0'), q ?? '');
    const campo = p.getByLabel(/Vazão medida por ponta/);
    await campo.fill('1,04');
    await p.getByLabel(/Velocidade de trabalho/).fill('8');
    const q2 = await p.getByTestId('res-q-cal').textContent();
    registra('offline: recalcula com vírgula decimal (Q 156,0)', (q2 ?? '').includes('156,0'), q2 ?? '');
    await ctx.close();
  }

  /* 4. Persistência real (localStorage) entre recargas */
  {
    const ctx = await navegador.newContext();
    const p = await ctx.newPage();
    await p.goto(URL_APP);
    await p.getByLabel(/Vazão medida por ponta/).fill('1,04');
    await p.reload();
    registra('persistência: valor sobrevive à recarga', (await p.getByLabel(/Vazão medida por ponta/).inputValue()) === '1,04');
    await ctx.close();
  }

  /* 5. Impressão e exportação JSON */
  {
    const ctx = await navegador.newContext({ acceptDownloads: true });
    const p = await ctx.newPage();
    await p.goto(URL_APP);
    await p.getByRole('tab', { name: 'Relatório' }).click();
    await p.emulateMedia({ media: 'print' });
    const ocultos = await p.evaluate(() => ['.topo', '.abas', '.relatorio .no-print'].every((s) => [...document.querySelectorAll(s)].every((el) => getComputedStyle(el).display === 'none')));
    registra('impressão: cabeçalho, abas e botões ocultos no CSS de impressão', ocultos);
    const avisoVisivel = await p.evaluate(() => [...document.querySelectorAll('[data-aviso-legal]')].some((el) => getComputedStyle(el).display !== 'none'));
    registra('impressão: aviso legal presente no impresso', avisoVisivel);
    await p.pdf({ path: join(SAIDA, 'relatorio.pdf'), format: 'A4', printBackground: true });
    registra('impressão: PDF A4 gerado (qa/saida/relatorio.pdf)', true);
    await p.emulateMedia({ media: 'screen' });
    const [dl] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Exportar JSON' }).click()]);
    const destino = join(SAIDA, dl.suggestedFilename());
    await dl.saveAs(destino);
    const json = JSON.parse(readFileSync(destino, 'utf8'));
    registra('exportação: JSON baixado e válido', json.versaoDados === 1 && json.resultadosMotor.calda.totalSpray_L === 15000, dl.suggestedFilename());
    await ctx.close();
  }
} finally {
  await navegador.close();
  servidor.kill();
}

writeFileSync(join(SAIDA, 'resultado.json'), JSON.stringify(resultados, null, 2));
const falhas = resultados.filter((r) => !r.ok);
console.log(`\n${resultados.length - falhas.length}/${resultados.length} verificações OK`);
process.exit(falhas.length ? 1 : 0);
