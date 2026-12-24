import { useMemo, useState } from 'react';
import { avaliarLimitesBula } from '../calc/registroOperacao';
import { pacoteAuditoria } from '../calc/auditoria';
import { CATALOGO_BICOS_PADRAO } from '../data/bicos';
import { CATALOGO_TEEJET_AIXR } from '../data/catalogoFabricantes';
import { CATALOGO_FABRICANTES_EXTRA } from '../data/catalogoFabricantesExtra';

const FAV_KEY = 'pulverizacalc:favoritos-v1';
const REG_KEY = 'pulverizacalc:registros-operacao-v1';
type Registro = { id: string; criadoEm: string; talhao: string; cultura: string; produtoInformado: string; bicoId: string; avisos: string[]; condicoes: Record<string, number>; limites: Record<string, number> };
function ler<T>(key: string, fallback: T): T { try { return JSON.parse(localStorage.getItem(key) || '') as T; } catch { return fallback; } }

export default function RegistroOperacaoPanel() {
  const bicos = useMemo(() => [...CATALOGO_TEEJET_AIXR, ...CATALOGO_FABRICANTES_EXTRA, ...CATALOGO_BICOS_PADRAO], []);
  const [favoritos, setFavoritos] = useState<string[]>(() => ler(FAV_KEY, []));
  const [registros, setRegistros] = useState<Registro[]>(() => ler(REG_KEY, []));
  const [bicoId, setBicoId] = useState(bicos[0]?.id || '');
  const [talhao, setTalhao] = useState(''); const [cultura, setCultura] = useState(''); const [produto, setProduto] = useState('');
  const [vento, setVento] = useState(8); const [temp, setTemp] = useState(27); const [umidade, setUmidade] = useState(55); const [deltaT, setDeltaT] = useState(6);
  const [ventoMax, setVentoMax] = useState(10); const [tempMax, setTempMax] = useState(30); const [umidadeMin, setUmidadeMin] = useState(50); const [deltaTMax, setDeltaTMax] = useState(8);
  const avisos = avaliarLimitesBula({ ventoKmh: vento, temperaturaC: temp, umidadePct: umidade, deltaT }, { ventoMaxKmh: ventoMax, temperaturaMaxC: tempMax, umidadeMinPct: umidadeMin, deltaTMax });
  const alternarFavorito = () => { const next = favoritos.includes(bicoId) ? favoritos.filter((x) => x !== bicoId) : [...favoritos, bicoId]; setFavoritos(next); localStorage.setItem(FAV_KEY, JSON.stringify(next)); };
  const salvar = () => { const reg: Registro = { id: crypto.randomUUID(), criadoEm: new Date().toISOString(), talhao, cultura, produtoInformado: produto, bicoId, avisos, condicoes: { vento, temp, umidade, deltaT }, limites: { ventoMax, tempMax, umidadeMin, deltaTMax } }; const next = [reg, ...registros].slice(0, 200); setRegistros(next); localStorage.setItem(REG_KEY, JSON.stringify(next)); };
  const exportar = () => { const blob = new Blob([JSON.stringify(pacoteAuditoria(registros, favoritos), null, 2)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'pulverizacalc-registros-operacao.json'; a.click(); URL.revokeObjectURL(a.href); };
  const campo = (label: string, value: number, set: (n: number) => void) => <label className="text-xs">{label}<input type="number" step="0.1" value={value} onChange={(e) => set(Number(e.target.value))} className="mt-1 w-full rounded border p-2" /></label>;
  return <section className="rounded-xl border bg-white p-4 shadow-sm">
    <h3 className="font-bold">Favoritos e registro de operação</h3>
    <p className="text-xs text-slate-600">Registro local do que o usuário informou. O PulverizaCalc não recomenda produto nem dose e não substitui bula, receituário ou responsável técnico.</p>
    <div className="mt-3 flex flex-wrap gap-2"><select value={bicoId} onChange={(e) => setBicoId(e.target.value)} className="min-w-64 flex-1 rounded border p-2">{bicos.map((b) => <option key={b.id} value={b.id}>{favoritos.includes(b.id) ? '★ ' : ''}{b.fabricante} {b.modelo}</option>)}</select><button onClick={alternarFavorito} className="rounded bg-emerald-700 px-3 py-2 text-white">{favoritos.includes(bicoId) ? 'Remover favorito' : 'Favoritar bico'}</button></div>
    <p className="mt-1 text-xs">{favoritos.length} bico(s) favorito(s) salvos neste aparelho.</p>
    <div className="mt-3 grid gap-2 md:grid-cols-3"><input placeholder="Talhão/área" value={talhao} onChange={(e) => setTalhao(e.target.value)} className="rounded border p-2" /><input placeholder="Cultura" value={cultura} onChange={(e) => setCultura(e.target.value)} className="rounded border p-2" /><input placeholder="Produto informado pelo usuário" value={produto} onChange={(e) => setProduto(e.target.value)} className="rounded border p-2" /></div>
    <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">{campo('Vento km/h', vento, setVento)}{campo('Temperatura °C', temp, setTemp)}{campo('Umidade %', umidade, setUmidade)}{campo('Delta T', deltaT, setDeltaT)}{campo('Bula: vento máx.', ventoMax, setVentoMax)}{campo('Bula: temp. máx.', tempMax, setTempMax)}{campo('Bula: umidade mín.', umidadeMin, setUmidadeMin)}{campo('Bula: Delta T máx.', deltaTMax, setDeltaTMax)}</div>
    {avisos.length ? <ul className="mt-3 rounded bg-red-50 p-3 text-sm text-red-800">{avisos.map((a) => <li key={a}>⚠ {a}</li>)}</ul> : <p className="mt-3 rounded bg-emerald-50 p-3 text-sm">Nenhum limite informado da bula foi excedido nestas condições. Isso não é autorização para aplicar.</p>}
    <div className="mt-3 flex gap-2"><button onClick={salvar} className="rounded bg-emerald-700 px-3 py-2 text-white">Salvar registro local</button><button onClick={exportar} disabled={!registros.length} className="rounded border px-3 py-2 disabled:opacity-40">Exportar auditoria JSON</button><button onClick={() => window.print()} className="rounded border px-3 py-2">Imprimir/PDF</button></div>
    <p className="mt-2 text-xs">{registros.length} registro(s) de operação salvo(s) localmente.</p>
  </section>;
}
