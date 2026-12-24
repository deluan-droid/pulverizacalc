// Gera src/data/licencas.ts a partir do LICENSE da raiz e dos package.json/LICENSE das
// dependencias de producao que vao embutidas no app (React, React DOM, Scheduler, lucide-react).
// Rode: node scripts/gerar-licencas.mjs  (o build:unico ja roda)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(aqui, '../../..');
const require = createRequire(path.join(aqui, '../package.json'));
const web = JSON.parse(fs.readFileSync(path.join(aqui, '../package.json'), 'utf8'));

const embutidas = ['react', 'react-dom', 'lucide-react'];
const vistos = new Map();
const visita = (nome) => {
  if (vistos.has(nome)) return;
  const dir = path.dirname(require.resolve(`${nome}/package.json`));
  const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
  const arq = fs.readdirSync(dir).find((f) => /^licen[cs]e(\.md|\.txt)?$/i.test(f));
  vistos.set(nome, {
    nome,
    versao: pkg.version,
    licenca: pkg.license,
    texto: arq ? fs.readFileSync(path.join(dir, arq), 'utf8').replace(/\r\n/g, '\n').trim() : '',
  });
  for (const d of Object.keys(pkg.dependencies ?? {})) visita(d);
};
embutidas.forEach(visita);
for (const n of embutidas) if (!web.dependencies[n]) throw new Error(`${n} nao e dependencia de producao`);

const app = fs.readFileSync(path.join(raiz, 'LICENSE'), 'utf8').replace(/\r\n/g, '\n').trim();
const lista = [...vistos.values()].sort((a, b) => a.nome.localeCompare(b.nome));
const saida = `// GERADO por scripts/gerar-licencas.mjs. Nao edite a mao.
export interface LicencaTerceiro {
  nome: string;
  versao: string;
  licenca: string;
  texto: string;
}

export const LICENCA_APP = ${JSON.stringify(app)};

export const LICENCAS_TERCEIROS: readonly LicencaTerceiro[] = ${JSON.stringify(lista, null, 2)};
`;
fs.writeFileSync(path.join(aqui, '../src/data/licencas.ts'), saida);
console.log(`licencas.ts: ${lista.map((l) => `${l.nome}@${l.versao} (${l.licenca})`).join(', ')}`);
