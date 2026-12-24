import { useMemo, useState } from 'react';
import { avaliarRegistro, type CondicaoRegistro } from '../calc/registroOperacao';
import { formatNumber, parseStrictNumber } from '../utils/formatting';
import type { Language } from '../types/calculator';
import { pacoteAuditoria } from '../calc/auditoria';
import { CHAVE_FAVORITOS, CHAVE_REGISTROS, sanitizeFavoritos, sanitizeRegistros, type RegistroOperacao } from '../persistencia/estado';
import { AjudaCampo } from './AjudaCampo';
import { CATALOGO_BICOS_PADRAO } from '../data/bicos';
import { CATALOGO_TEEJET_AIXR } from '../data/catalogoFabricantes';
import { CATALOGO_FABRICANTES_EXTRA } from '../data/catalogoFabricantesExtra';

const FAV_KEY = CHAVE_FAVORITOS;
const REG_KEY = CHAVE_REGISTROS;
type Registro = RegistroOperacao;
function ler<T>(key: string, fallback: T): T { try { return JSON.parse(localStorage.getItem(key) || '') as T; } catch { return fallback; } }

type CampoLimite = 'ventoMax' | 'tempMax' | 'umidadeMin' | 'deltaTMax';

export default function RegistroOperacaoPanel({ lang, deltaT }: { lang: Language; deltaT: number | null }) {
  const pt = lang === 'pt';
  const bicos = useMemo(() => [...CATALOGO_TEEJET_AIXR, ...CATALOGO_FABRICANTES_EXTRA, ...CATALOGO_BICOS_PADRAO], []);
  const [favoritos, setFavoritos] = useState<string[]>(() => sanitizeFavoritos(ler(FAV_KEY, [])));
  const [registros, setRegistros] = useState<Registro[]>(() => sanitizeRegistros(ler(REG_KEY, [])));
  const [bicoId, setBicoId] = useState(bicos[0]?.id || '');
  const [talhao, setTalhao] = useState(''); const [cultura, setCultura] = useState(''); const [produto, setProduto] = useState('');
  // Ausente é null no registro (nunca NaN). Sem valor pré-preenchido: vazio é ausente. O Delta T vem só da tela Clima e Delta T (somente leitura).
  const [vento, setVento] = useState(''); const [temp, setTemp] = useState(''); const [umidade, setUmidade] = useState('');
  const [ventoMax, setVentoMax] = useState(''); const [tempMax, setTempMax] = useState(''); const [umidadeMin, setUmidadeMin] = useState(''); const [deltaTMax, setDeltaTMax] = useState('');
  const num = (v: string) => { const p = parseStrictNumber(v, lang, { allowNegative: true }); return p.ok ? p.value : null; };
  const opc = (v: string) => num(v) ?? undefined;
  const avaliacao = avaliarRegistro(
    { ventoKmh: num(vento), temperaturaC: num(temp), umidadePct: num(umidade), deltaT },
    { ventoMaxKmh: opc(ventoMax), temperaturaMaxC: opc(tempMax), umidadeMinPct: opc(umidadeMin), deltaTMax: opc(deltaTMax) }
  );
  const avisos = avaliacao.ok ? avaliacao.avisos : [];
  const nomeCondicao: Record<CondicaoRegistro, string> = {
    ventoKmh: pt ? 'Vento' : 'Wind', temperaturaC: pt ? 'Temperatura' : 'Temperature', umidadePct: pt ? 'Umidade' : 'Humidity',
    deltaT: pt ? 'Delta T (calcule na tela Clima e Delta T)' : 'Delta T (calculate on the Weather and Delta T screen)',
  };
  const alternarFavorito = () => { const next = favoritos.includes(bicoId) ? favoritos.filter((x) => x !== bicoId) : [...favoritos, bicoId]; setFavoritos(next); localStorage.setItem(FAV_KEY, JSON.stringify(next)); };
  const salvar = () => { if (!avaliacao.ok) return; const reg: Registro = { id: crypto.randomUUID(), criadoEm: new Date().toISOString(), talhao, cultura, produtoInformado: produto, bicoId, avisos, condicoes: { vento: num(vento) ?? null, temp: num(temp) ?? null, umidade: num(umidade) ?? null, deltaT: deltaT ?? null }, limites: { ventoMax: num(ventoMax) ?? null, tempMax: num(tempMax) ?? null, umidadeMin: num(umidadeMin) ?? null, deltaTMax: num(deltaTMax) ?? null } }; const next = [reg, ...registros].slice(0, 200); setRegistros(next); localStorage.setItem(REG_KEY, JSON.stringify(next)); };
  const exportar = () => { const blob = new Blob([JSON.stringify(pacoteAuditoria(registros, favoritos), null, 2)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'pulverizacalc-registros-operacao.json'; a.click(); URL.revokeObjectURL(a.href); };
  const campo = (label: string, value: string, set: (v: string) => void, aj: string) => <label className="text-xs">{label}<AjudaCampo id={aj} lang={lang} /><input inputMode="decimal" value={value} onChange={(e) => set(e.target.value)} className="mt-1 w-full rounded border p-2" /></label>;
  return <section className="rounded-xl border bg-white p-4 shadow-sm">
    <h3 className="font-bold">Favoritos e registro de operação</h3>
    <p className="text-xs text-slate-600">Registro local do que o usuário informou. O PulverizaCalc não indica produto nem dose e não substitui bula, receituário ou responsável técnico.</p>
    <div className="mt-3 flex flex-wrap items-center gap-2"><span className="text-xs">{pt ? 'Bico' : 'Nozzle'}<AjudaCampo id="regBico" lang={lang} /></span><select data-ajuda-de="regBico" value={bicoId} onChange={(e) => setBicoId(e.target.value)} className="min-w-64 flex-1 rounded border p-2">{bicos.map((b) => <option key={b.id} value={b.id}>{favoritos.includes(b.id) ? '★ ' : ''}{b.fabricante} {b.modelo}</option>)}</select><button onClick={alternarFavorito} className="rounded bg-emerald-700 px-3 py-2 text-white">{favoritos.includes(bicoId) ? 'Remover favorito' : 'Favoritar bico'}</button></div>
    <p className="mt-1 text-xs">{favoritos.length} bico(s) favorito(s) salvos neste aparelho.</p>
    <div className="mt-3 flex flex-wrap gap-3 text-xs"><span>{pt ? 'Talhão' : 'Plot'}<AjudaCampo id="regTalhao" lang={lang} /></span><span>{pt ? 'Cultura' : 'Crop'}<AjudaCampo id="regCultura" lang={lang} /></span><span>{pt ? 'Produto informado' : 'Product entered'}<AjudaCampo id="regProduto" lang={lang} /></span></div><div className="mt-1 grid gap-2 md:grid-cols-3"><input data-ajuda-de="regTalhao" placeholder="Talhão/área" value={talhao} onChange={(e) => setTalhao(e.target.value)} className="rounded border p-2" /><input data-ajuda-de="regCultura" placeholder="Cultura" value={cultura} onChange={(e) => setCultura(e.target.value)} className="rounded border p-2" /><input data-ajuda-de="regProduto" placeholder="Produto informado pelo usuário" value={produto} onChange={(e) => setProduto(e.target.value)} className="rounded border p-2" /></div>
    <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">{campo(pt ? 'Vento km/h' : 'Wind km/h', vento, setVento, 'regVento')}{campo(pt ? 'Temperatura °C' : 'Temperature °C', temp, setTemp, 'regTemp')}{campo(pt ? 'Umidade %' : 'Humidity %', umidade, setUmidade, 'regUmidade')}<div className="text-xs">Delta T<div className="mt-1 w-full rounded border bg-slate-50 p-2">{deltaT !== null ? `${formatNumber(deltaT, lang, 2)} °C (${pt ? 'tela Clima e Delta T' : 'Weather and Delta T screen'})` : (pt ? 'calcule na tela Clima e Delta T' : 'calculate on the Weather and Delta T screen')}</div></div>{campo(pt ? 'Bula: vento máx.' : 'Label: max wind', ventoMax, setVentoMax, 'regVentoMax')}{campo(pt ? 'Bula: temp. máx.' : 'Label: max temp.', tempMax, setTempMax, 'regTempMax')}{campo(pt ? 'Bula: umidade mín.' : 'Label: min humidity', umidadeMin, setUmidadeMin, 'regUmidadeMin')}{campo(pt ? 'Bula: Delta T máx.' : 'Label: max Delta T', deltaTMax, setDeltaTMax, 'regDeltaTMax')}</div>
    {!avaliacao.ok ? <p className="mt-3 rounded bg-slate-100 p-3 text-sm">{pt ? 'Preencha' : 'Fill in'}: {avaliacao.faltam.map((k) => nomeCondicao[k]).join(', ')}.</p> : avisos.length ? <ul className="mt-3 rounded bg-red-50 p-3 text-sm text-red-800">{avisos.map((a) => <li key={a}>⚠ {a}</li>)}</ul> : avaliacao.limitesInformados === 0 ? <p className="mt-3 rounded bg-slate-100 p-3 text-sm">{pt ? 'Nenhum limite da bula informado: nada foi avaliado.' : 'No label limit entered: nothing was evaluated.'}</p> : <p className="mt-3 rounded bg-slate-100 p-3 text-sm">{pt ? 'Nenhum limite informado da bula foi excedido nestas condições. Isso não é autorização para aplicar.' : 'No entered label limit was exceeded under these conditions. This is not authorization to apply.'}</p>}
    <div className="mt-3 flex gap-2"><button onClick={salvar} disabled={!avaliacao.ok} className="rounded bg-emerald-700 px-3 py-2 text-white disabled:opacity-40">Salvar registro local</button><button onClick={exportar} disabled={!registros.length} className="rounded border px-3 py-2 disabled:opacity-40">Exportar auditoria JSON</button><button onClick={() => window.print()} className="rounded border px-3 py-2">Imprimir/PDF</button></div>
    <p className="mt-2 text-xs">{registros.length} registro(s) de operação salvo(s) localmente.</p>
  </section>;
}
