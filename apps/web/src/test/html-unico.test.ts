/**
 * HTML unico offline: roda o build do modo "unico" e inspeciona dist-unico/PulverizaCalc.html.
 * Falha se o HTML nao existir, se carregar algo externo (src/href fora de data:, @import, url()),
 * se tiver chamada de rede, worker/service worker, import dinamico ou URL http(s) que nao seja
 * namespace XML, aviso de licenca ou link de fonte clicavel que existe em src/data.
 */
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';

const web = path.resolve(__dirname, '../..');
const arquivo = path.join(web, 'dist-unico/PulverizaCalc.html');
let html = '';

beforeAll(() => {
  execSync('npx vite build --mode unico', { cwd: web, stdio: 'pipe', env: { ...process.env, NODE_ENV: 'production', VITE_CONFIG_NATIVE_IGNORE_WARNING: 'true' } });
  html = fs.existsSync(arquivo) ? fs.readFileSync(arquivo, 'utf8') : '';
}, 180_000);

const URL_RE = /https?:\/\/[A-Za-z0-9./_%+?=&#:~-]*/g;

describe('HTML unico offline', () => {
  it('o HTML existe depois do build e e unico arquivo da pasta', () => {
    expect(fs.existsSync(arquivo)).toBe(true);
    expect(html.length).toBeGreaterThan(500_000);
    expect(fs.readdirSync(path.dirname(arquivo))).toEqual(['PulverizaCalc.html']);
  });

  it('o markup nao referencia arquivo externo: src e href so com data: ou ancora', () => {
    const marcacao = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '<script></script>').replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, '<style></style>');
    expect(marcacao).not.toMatch(/<script\b[^>]*\bsrc=/);
    expect(marcacao).not.toMatch(/<link\b[^>]*rel="(stylesheet|manifest|modulepreload|preload)"/);
    for (const m of marcacao.matchAll(/\b(?:src|href)="([^"]*)"/g)) {
      expect(m[1].startsWith('data:') || m[1].startsWith('#'), `referencia externa: ${m[1]}`).toBe(true);
    }
  });

  it('o CSS embutido nao importa nem carrega nada de fora', () => {
    const css = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
    expect(css.length).toBeGreaterThan(1000);
    expect(css).not.toMatch(/@import/);
    expect(css).not.toMatch(/url\(\s*["']?(?!data:|#)/);
  });

  it('o JS nao faz rede, nem worker, nem service worker, nem import dinamico', () => {
    const js = [...html.matchAll(/<script\b[^>]*type="module"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n');
    expect(js.length).toBeGreaterThan(300_000);
    for (const proibido of ['fetch(', 'XMLHttpRequest', 'sendBeacon', 'WebSocket', 'EventSource', 'importScripts', 'new Worker', 'serviceWorker', 'googleapis', 'gstatic', 'google-analytics', 'googletagmanager']) {
      expect(js, proibido).not.toContain(proibido);
    }
    expect(js).not.toMatch(/\bimport\s*\(/);
    expect(js).not.toMatch(/^\s*import\s.+from\s*["']/m);
  });

  it('toda URL http(s) e namespace, aviso de licenca ou link de fonte que existe em src/data', () => {
    const dataDir = path.join(web, 'src/data');
    const nosDados = new Set(
      fs
        .readdirSync(dataDir)
        .filter((f) => f.endsWith('.ts'))
        .flatMap((f) => fs.readFileSync(path.join(dataDir, f), 'utf8').match(URL_RE) ?? [])
    );
    // openxmlformats: nomes do formato .xlsx gravados dentro do arquivo exportado, nunca acessados
    const permitidas = [/^http:\/\/www\.w3\.org\//, /^http:\/\/schemas\.openxmlformats\.org\//, /^https:\/\/react\.dev\/errors\/?$/, /^https:\/\/tailwindcss\.com$/];
    const fora = [...new Set(html.match(URL_RE) ?? [])].filter((u) => !permitidas.some((r) => r.test(u)) && !nosDados.has(u));
    expect(fora).toEqual([]);
  });
});
