import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';

/**
 * Modo "unico" (npm run build:unico): gera dist-unico/PulverizaCalc.html com JS, CSS, imagens e
 * icone embutidos, sem nenhum arquivo externo, para abrir por duplo clique (file://).
 * Sem dependencia nova: so reescreve o index.html que o proprio Vite gera.
 */
function htmlUnico(): Plugin {
  return {
    name: 'html-unico',
    apply: 'build',
    enforce: 'post',
    generateBundle(_opts, bundle) {
      const html = bundle['index.html'];
      if (!html || html.type !== 'asset') throw new Error('html-unico: index.html nao encontrado no bundle');
      const usados: string[] = [];
      const pega = (href: string) => {
        const nome = href.replace(/^(\.\/|\/)/, '');
        const item = bundle[nome];
        if (!item) throw new Error(`html-unico: ${href} nao esta no bundle`);
        usados.push(nome);
        return item.type === 'chunk' ? item.code : String(item.source);
      };
      let src = String(html.source);
      const scripts: string[] = [];
      src = src.replace(/<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>\s*/g, (_m, href: string) => {
        // evita fechar a tag por engano e comentarios HTML dentro do JS
        scripts.push(pega(href).replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--'));
        return '';
      });
      src = src.replace(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>\s*/g, (_m, href: string) => `<style>${pega(href).replace(/<\/style/gi, '<\\/style')}</style>\n`);
      src = src.replace(/<link\b[^>]*rel="modulepreload"[^>]*>\s*/g, '');
      src = src.replace(/<link\b[^>]*rel="manifest"[^>]*>\s*/g, '');
      const icone = fs.readFileSync(path.resolve(__dirname, 'public/icon.svg'));
      src = src.replace(/(<link\b[^>]*rel="icon"[^>]*href=")[^"]+(")/, (_m, a: string, b: string) => `${a}data:image/svg+xml;base64,${icone.toString('base64')}${b}`);
      src = src.replace('</body>', () => `<script type="module">${scripts.join('\n')}</script>\n</body>`);
      html.source = src;
      for (const nome of usados) delete bundle[nome];
      const sobrou = Object.keys(bundle).filter((k) => k !== 'index.html');
      if (sobrou.length) throw new Error(`html-unico: arquivos nao embutidos: ${sobrou.join(', ')}`);
      html.fileName = 'PulverizaCalc.html';
    },
  };
}

export default defineConfig(({mode}) => {
  const unico = mode === 'unico';
  return {
    base: './',
    publicDir: unico ? false : 'public',
    build: unico
      ? {
          outDir: 'dist-unico',
          emptyOutDir: true,
          assetsInlineLimit: 100 * 1024 * 1024,
          cssCodeSplit: false,
          modulePreload: false,
          chunkSizeWarningLimit: 100000,
          rolldownOptions: {output: {codeSplitting: false}},
        }
      : {},
    plugins: [
      ...(unico ? [htmlUnico()] : []),
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: (_c: unknown, env: {mode: string}) => env.mode !== 'unico',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify: file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
