import { Fragment, useMemo, useState } from 'react';
import { avaliarLimitesConfig, avaliarRegistro, CAMPOS_LIMITE_BULA, lerLimitesBula, type CampoLimiteBula, type CondicaoRegistro } from '../calc/registroOperacao';
import { formatNumber, parseStrictNumber } from '../utils/formatting';
import type { LimiaresMap } from '../data/limiares';
import type { CalculatorInputs, Language } from '../types/calculator';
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

interface Props {
  lang: Language;
  deltaT: number | null;
  /** Os limites da bula são os mesmos campos da tela Clima e Delta T. */
  inputs: Pick<CalculatorInputs, CampoLimiteBula>;
  limiares: LimiaresMap;
  onChangeInput: (campo: CampoLimiteBula, valor: string) => void;
}

export default function RegistroOperacaoPanel({ lang, deltaT, inputs, limiares, onChangeInput }: Props) {
  const pt = lang === 'pt';
  const bicos = useMemo(() => [...CATALOGO_TEEJET_AIXR, ...CATALOGO_FABRICANTES_EXTRA, ...CATALOGO_BICOS_PADRAO], []);
  const [favoritos, setFavoritos] = useState<string[]>(() => sanitizeFavoritos(ler(FAV_KEY, [])));
  const [registros, setRegistros] = useState<Registro[]>(() => sanitizeRegistros(ler(REG_KEY, [])));
  const [bicoId, setBicoId] = useState(bicos[0]?.id || '');
  const [talhao, setTalhao] = useState(''); const [cultura, setCultura] = useState(''); const [produto, setProduto] = useState('');
  // Ausente é null no registro (nunca NaN). Sem valor pré-preenchido: vazio é ausente. O Delta T vem só da tela Clima e Delta T (somente leitura).
  const [vento, setVento] = useState(''); const [temp, setTemp] = useState(''); const [umidade, setUmidade] = useState('');
  const num = (v: string) => { const p = parseStrictNumber(v, lang, { allowNegative: true }); return p.ok ? p.value : null; };
  const { limites, ilegiveis } = lerLimitesBula(inputs, lang);
  const condicoes = { ventoKmh: num(vento), temperaturaC: num(temp), umidadePct: num(umidade), deltaT };
  const avaliacao = avaliarRegistro(condicoes, limites);
  const avisos = avaliacao.ok ? [...avaliacao.avisos, ...avaliarLimitesConfig(condicoes, limiares)] : [];
  const podeSalvar = avaliacao.ok && ilegiveis.length === 0;
  const nomeCondicao: Record<CondicaoRegistro, string> = {
    ventoKmh: pt ? 'Vento' : 'Wind', temperaturaC: pt ? 'Temperatura' : 'Temperature', umidadePct: pt ? 'Umidade' : 'Humidity',
    deltaT: pt ? 'Delta T (calcule na tela Clima e Delta T)' : 'Delta T (calculate on the Weather and Delta T screen)',
  };
  const alternarFavorito = () => { const next = favoritos.includes(bicoId) ? favoritos.filter((x) => x !== bicoId) : [...favoritos, bicoId]; setFavoritos(next); localStorage.setItem(FAV_KEY, JSON.stringify(next)); };
  const salvar = () => { if (!podeSalvar) return; const reg: Registro = { id: crypto.randomUUID(), criadoEm: new Date().toISOString(), talhao, cultura, produtoInformado: produto, bicoId, avisos, condicoes: { vento: num(vento) ?? null, temp: num(temp) ?? null, umidade: num(umidade) ?? null, deltaT: deltaT ?? null }, limites: { ventoMax: limites.ventoMaxKmh ?? null, tempMax: limites.temperaturaMaxC ?? null, umidadeMin: limites.umidadeMinPct ?? null, deltaTMax: limites.deltaTMax ?? null, configVentoMax: limiares.climaVentoMaxBulaKmH.valor, configTempMax: limiares.climaTempMaxC.valor, configUmidadeMin: limiares.climaUrMinPct.valor, configDeltaTMax: limiares.climaDeltaTLimiteMaxC.valor } }; const next = [reg, ...registros].slice(0, 200); setRegistros(next); localStorage.setItem(REG_KEY, JSON.stringify(next)); };
  const exportar = () => { const blob = new Blob([JSON.stringify(pacoteAuditoria(registros, favoritos), null, 2)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'pulverizacalc-registros-operacao.json'; a.click(); URL.revokeObjectURL(a.href); };
  const campo = (label: string, value: string, set: (v: string) => void, aj: string) => <label className="text-xs">{label}<AjudaCampo id={aj} lang={lang} /><input inputMode="decimal" value={value} onChange={(e) => set(e.target.value)} className="mt-1 w-full h-9 rounded-[2px] border border-[#D4D4DC] bg-[#FFFFFF] px-2 text-xs" /></label>;
  return <section className="rounded-[3px] border border-[#E2E2E8] bg-white p-3.5">
    <h3 className="text-xs font-semibold">{pt ? 'Favoritos e registro de operação' : 'Favorites and operation log'}</h3>
    <p className="text-xs text-slate-600">{pt ? 'Guarda neste aparelho o que você informou. Não indica produto nem dose.' : 'Keeps what you entered on this device. It does not indicate product or dose.'}</p>
    <div className="mt-3 flex flex-wrap items-center gap-2"><span className="text-xs">{pt ? 'Bico' : 'Nozzle'}<AjudaCampo id="regBico" lang={lang} /></span><select data-ajuda-de="regBico" value={bicoId} onChange={(e) => setBicoId(e.target.value)} className="min-w-0 flex-1 h-9 rounded-[2px] border border-[#D4D4DC] bg-[#FFFFFF] px-2 text-xs">{bicos.map((b) => <option key={b.id} value={b.id}>{favoritos.includes(b.id) ? '★ ' : ''}{b.fabricante} {b.modelo}</option>)}</select><button onClick={alternarFavorito} className="min-h-9 rounded-[2px] bg-[#2F7D32] px-3 text-xs text-white">{favoritos.includes(bicoId) ? (pt ? 'Remover favorito' : 'Remove favorite') : (pt ? 'Favoritar bico' : 'Add favorite')}</button></div>
    <p className="mt-1 text-xs">{favoritos.length} {pt ? 'bico(s) favorito(s)' : 'favorite nozzle(s)'}</p>
    <div className="mt-3 grid gap-2 md:grid-cols-3"><label className="text-xs">{pt ? 'Talhão' : 'Plot'}<AjudaCampo id="regTalhao" lang={lang} /><input data-ajuda-de="regTalhao" value={talhao} onChange={(e) => setTalhao(e.target.value)} className="mt-1 w-full h-9 rounded-[2px] border border-[#D4D4DC] bg-[#FFFFFF] px-2 text-xs" /></label><label className="text-xs">{pt ? 'Cultura' : 'Crop'}<AjudaCampo id="regCultura" lang={lang} /><input data-ajuda-de="regCultura" value={cultura} onChange={(e) => setCultura(e.target.value)} className="mt-1 w-full h-9 rounded-[2px] border border-[#D4D4DC] bg-[#FFFFFF] px-2 text-xs" /></label><label className="text-xs">{pt ? 'Produto' : 'Product'}<AjudaCampo id="regProduto" lang={lang} /><input data-ajuda-de="regProduto" value={produto} onChange={(e) => setProduto(e.target.value)} className="mt-1 w-full h-9 rounded-[2px] border border-[#D4D4DC] bg-[#FFFFFF] px-2 text-xs" /></label></div>
    <div className="mt-3 grid grid-cols-2 items-end gap-2">{campo(pt ? 'Vento km/h' : 'Wind km/h', vento, setVento, 'regVento')}{campo(pt ? 'Temperatura °C' : 'Temperature °C', temp, setTemp, 'regTemp')}{campo(pt ? 'Umidade %' : 'Humidity %', umidade, setUmidade, 'regUmidade')}<div className="text-xs">Delta T<div className="mt-1 w-full rounded-[2px] border border-[#D4D4DC] bg-[#F6F6F8] px-2 py-2">{deltaT !== null ? `${formatNumber(deltaT, lang, 2)} °C (${pt ? 'tela Clima e Delta T' : 'Weather and Delta T screen'})` : (pt ? 'calcule na tela Clima e Delta T' : 'calculate on the Weather and Delta T screen')}</div></div>{CAMPOS_LIMITE_BULA.map((c) => <Fragment key={c.campo}>{campo(`${c[lang]} (${c.unidade})`, inputs[c.campo], (v) => onChangeInput(c.campo, v), c.campo)}</Fragment>)}</div>
    {ilegiveis.length > 0 ? <p className="mt-3 rounded-[2px] bg-[#F6F6F8] p-2.5 text-xs">{pt ? 'Corrija, o valor não é um número' : 'Fix it, the value is not a number'}: {CAMPOS_LIMITE_BULA.filter((c) => ilegiveis.includes(c.campo)).map((c) => c[lang]).join(', ')}.</p> : !avaliacao.ok ? <p className="mt-3 rounded-[2px] bg-[#F6F6F8] p-2.5 text-xs">{pt ? 'Preencha' : 'Fill in'}: {avaliacao.faltam.map((k) => nomeCondicao[k]).join(', ')}.</p> : avisos.length ? <ul className="mt-3 rounded-[2px] bg-red-50 p-2.5 text-xs text-red-800">{avisos.map((a) => <li key={a}>⚠ {a}</li>)}</ul> : avaliacao.limitesInformados === 0 && Object.values(condicoes).every((v) => v === null) ? <p className="mt-3 rounded-[2px] bg-[#F6F6F8] p-2.5 text-xs">{pt ? 'Sem condições e sem limites da bula: nada foi avaliado.' : 'No conditions and no label limits: nothing was evaluated.'}</p> : avaliacao.limitesInformados === 0 ? <p className="mt-3 rounded-[2px] bg-[#F6F6F8] p-2.5 text-xs">{pt ? 'Nenhum limite da bula informado. As condições preenchidas não passam dos limites de Configurações. Isso não é autorização para aplicar.' : 'No label limit entered. The conditions filled in do not exceed the limits in Settings. This is not authorization to apply.'}</p> : <p className="mt-3 rounded-[2px] bg-[#F6F6F8] p-2.5 text-xs">{pt ? 'Nenhum limite informado da bula nem de Configurações foi excedido nestas condições. Isso não é autorização para aplicar.' : 'No entered label limit nor Settings limit was exceeded under these conditions. This is not authorization to apply.'}</p>}
    <div className="mt-3 flex flex-wrap gap-2"><button onClick={salvar} disabled={!podeSalvar} className="min-h-9 rounded-[2px] bg-[#2F7D32] px-3 text-xs text-white disabled:opacity-40">{pt ? 'Salvar registro' : 'Save record'}</button><button onClick={exportar} disabled={!registros.length} className="min-h-9 rounded-[2px] border border-[#D4D4DC] px-3 text-xs disabled:opacity-40">{pt ? 'Exportar JSON' : 'Export JSON'}</button><button onClick={() => window.print()} className="min-h-9 rounded-[2px] border border-[#D4D4DC] px-3 text-xs">{pt ? 'Imprimir/PDF' : 'Print/PDF'}</button></div>
    <p className="mt-2 text-xs">{registros.length} {pt ? 'registro(s) salvo(s)' : 'saved record(s)'}</p>
  </section>;
}
