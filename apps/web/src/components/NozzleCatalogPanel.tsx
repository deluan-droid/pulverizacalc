import React, { useState } from 'react';
import { Download, Plus, Trash2, Upload } from 'lucide-react';
import {
  BicoCatalogo,
  CATALOGO_BICOS_PADRAO,
  CLASSES_GOTA,
  ClasseGotaCode,
  FAMILIAS_BICOS,
  FamiliaBicoId,
  ISO_10625,
} from '../data/bicos';
import {
  avaliarBicoAtual,
  exportarCatalogoCsv,
  exportarCatalogoJson,
  importarCatalogo,
  MODELO_CSV_CATALOGO,
} from '../data/catalogo';
import { CATALOGO_TEEJET_AIXR } from '../data/catalogoFabricantes';
import { CATALOGO_FABRICANTES_EXTRA } from '../data/catalogoFabricantesExtra';
import {
  BicoRecomendadoItem,
  Language,
  NozzleIsoCode,
} from '../types/calculator';
import { formatNumber, parseStrictNumber } from '../utils/formatting';
import { KnowledgeTag, SemaforoBadge } from './KnowledgeBadge';
import { AjudaCampo } from './AjudaCampo';

interface NozzleCatalogPanelProps {
  lang: Language;
  desiredClass: ClasseGotaCode | '';
  recomendados: BicoRecomendadoItem[];
  customNozzles: BicoCatalogo[];
  onChangeDesiredClass: (c: ClasseGotaCode | '') => void;
  onSelectIsoCode: (code: NozzleIsoCode) => void;
  onSelectCatalogNozzle: (b: BicoCatalogo) => void;
  onAddCustomNozzle: (b: BicoCatalogo) => void;
  onImportCustomNozzles: (bicos: BicoCatalogo[]) => void;
  onRemoveCustomNozzle: (id: string) => void;
  onOpenFonte: (fonteId: string) => void;
}

type NozzleTab = 'compativeis' | 'catalogo' | 'iso' | 'families' | 'droplets' | 'custom';

export const NozzleCatalogPanel: React.FC<NozzleCatalogPanelProps> = ({
  lang,
  desiredClass,
  recomendados,
  customNozzles,
  onChangeDesiredClass,
  onSelectIsoCode,
  onSelectCatalogNozzle,
  onAddCustomNozzle,
  onImportCustomNozzles,
  onRemoveCustomNozzle,
  onOpenFonte,
}) => {
  const [tab, setTab] = useState<NozzleTab>('compativeis');
  const [importMsg, setImportMsg] = useState<string | null>(null);
  const [bicoAtualId, setBicoAtualId] = useState('');
  const [pressaoAtual, setPressaoAtual] = useState(lang === 'pt' ? '3,0' : '3.0');
  const [velocidadeAtual, setVelocidadeAtual] = useState(lang === 'pt' ? '12,0' : '12.0');
  const [espacamentoAtual, setEspacamentoAtual] = useState(lang === 'pt' ? '0,50' : '0.50');
  const [taxaAlvoAtual, setTaxaAlvoAtual] = useState('120');
  const todosBicos = [...customNozzles, ...CATALOGO_TEEJET_AIXR, ...CATALOGO_FABRICANTES_EXTRA, ...CATALOGO_BICOS_PADRAO];
  const bicoAtual = todosBicos.find((b) => b.id === bicoAtualId) ?? todosBicos[0];
  const numsAtual = [pressaoAtual, velocidadeAtual, espacamentoAtual, taxaAlvoAtual].map((v) =>
    parseStrictNumber(v, lang)
  );
  const valoresAtual = numsAtual.map((n) => (n.ok ? n.value : NaN));
  const avaliacaoAtual =
    bicoAtual && valoresAtual.every((v) => Number.isFinite(v) && v > 0)
      ? avaliarBicoAtual({
          bico: bicoAtual,
          pressaoBar: valoresAtual[0],
          velocidadeKmH: valoresAtual[1],
          espacamentoM: valoresAtual[2],
          taxaAlvoLHa: valoresAtual[3],
        })
      : null;

  const baixarArquivo = (nome: string, conteudo: string, tipo: string) => {
    const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
    const a = document.createElement('a');
    a.href = url;
    a.download = nome;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importarArquivo = async (arquivo: File | undefined) => {
    if (!arquivo) return;
    const resultado = importarCatalogo(await arquivo.text(), arquivo.name);
    if (resultado.bicos.length > 0) onImportCustomNozzles(resultado.bicos);
    setImportMsg(
      [
        lang === 'pt'
          ? `${resultado.bicos.length} bico(s) importado(s).`
          : `${resultado.bicos.length} tip(s) imported.`,
        ...resultado.erros,
      ].join(' ')
    );
  };

  // Custom nozzle form state
  const [fab, setFab] = useState('');
  const [modelo, setModelo] = useState('');
  const [tipo, setTipo] = useState<FamiliaBicoId>('lequeAmpliada');
  const [angulo, setAngulo] = useState('110');
  const [qRef, setQRef] = useState(lang === 'pt' ? '1,20' : '1.20');
  const [pRef, setPRef] = useState(lang === 'pt' ? '3,0' : '3.0');
  const [pMin, setPMin] = useState(lang === 'pt' ? '1,5' : '1.5');
  const [pMax, setPMax] = useState(lang === 'pt' ? '4,5' : '4.5');
  const [customErr, setCustomErr] = useState<string | null>(null);
  const [curvePoints, setCurvePoints] = useState<
    { P: string; classe: ClasseGotaCode }[]
  >([
    { P: lang === 'pt' ? '2,0' : '2.0', classe: 'M' },
    { P: lang === 'pt' ? '4,0' : '4.0', classe: 'F' },
  ]);

  const handleSaveCustom = () => {
    const pq = parseStrictNumber(qRef, lang);
    const ppr = parseStrictNumber(pRef, lang);
    const pmn = parseStrictNumber(pMin, lang);
    const pmx = parseStrictNumber(pMax, lang);
    if (!fab.trim() || !modelo.trim()) {
      setCustomErr(
        lang === 'pt'
          ? 'Informe fabricante e modelo.'
          : 'Enter manufacturer and model.'
      );
      return;
    }
    if (
      !pq.ok ||
      !ppr.ok ||
      !pmn.ok ||
      !pmx.ok ||
      pq.value < 0.05 ||
      pq.value > 40 ||
      ppr.value < 0.5 ||
      ppr.value > 20 ||
      pmn.value >= pmx.value
    ) {
      setCustomErr(
        lang === 'pt'
          ? 'Verifique faixas numéricas (qRef 0,05-40; PRef 0,5-20; Pmin < Pmax).'
          : 'Check numeric ranges (qRef 0.05-40; PRef 0.5-20; Pmin < Pmax).'
      );
      return;
    }

    const anguloNum = parseStrictNumber(angulo, lang);
    if (!anguloNum.ok || anguloNum.value <= 0) {
      setCustomErr(lang === 'pt' ? 'Informe o ângulo do leque.' : 'Enter the spray angle.');
      return;
    }

    const parsedCurve = curvePoints
      .map((cp) => {
        const pp = parseStrictNumber(cp.P, lang);
        return pp.ok
          ? { P: pp.value, classe: cp.classe }
          : null;
      })
      .filter((x): x is { P: number; classe: ClasseGotaCode } => x !== null)
      .slice(0, 8);

    const newItem: BicoCatalogo = {
      id: `custom-${Date.now()}`,
      fabricante: fab.trim(),
      modelo: modelo.trim(),
      tipo,
      angulo: anguloNum.value,
      tamanhoIso: 'custom',
      corIsoHex: '#6B7280',
      qRef: pq.value,
      PRef: ppr.value,
      Pmin: pmn.value,
      Pmax: pmx.value,
      inducaoAr: tipo === 'lequeInducaoAr',
      classes: parsedCurve,
      observacoes:
        lang === 'pt'
          ? 'Cadastrado pelo usuário (local)'
          : 'User custom tip (local)',
      fonteId: 'F-USER',
      custom: true,
    };

    onAddCustomNozzle(newItem);
    setFab('');
    setModelo('');
    setCustomErr(null);
  };

  return (
    <section className="bg-[#FFFFFF] border border-[#E2E2E8] rounded-[3px] p-3.5 space-y-3">
      {/* Sub-navigation bar */}
      <div className="flex items-center justify-between gap-2 border-b border-[#E2E2E8] pb-2 flex-wrap">
        <div className="flex items-center gap-1 flex-wrap">
          {(
            [
              ['compativeis', lang === 'pt' ? 'Pontas compatíveis (5 mais próximas)' : 'Compatible tips (5 closest)'],
              ['catalogo', lang === 'pt' ? 'Catálogo v1' : 'Catalog v1'],
              ['iso', 'ISO 10625 (0050-18)'],
              ['families', lang === 'pt' ? '7 Famílias' : '7 Families'],
              ['droplets', 'ASABE S572.3 / ISO 25358'],
              ['custom', lang === 'pt' ? `Próprios (${customNozzles.length})` : `Custom (${customNozzles.length})`],
            ] as [NozzleTab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`h-7 px-2.5 text-[11px] font-semibold rounded-[2px] border cursor-pointer transition-colors ${
                tab === id
                  ? 'bg-[#2F7D32] text-[#FFFFFF] border-[#2F7D32]'
                  : 'bg-[#F6F6F8] text-[#1A1A1A] border-[#D4D4DC] hover:bg-[#ECECF1]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <KnowledgeTag
          kind="fato"
          lang={lang}
          fonteId="F-ISO10625"
          onOpenFonte={onOpenFonte}
        />
      </div>

      {/* TAB 1: TOP-5 RECOMMENDER */}
      {tab === 'compativeis' && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="text-[11px] text-[#555562]">
              {lang === 'pt'
                ? 'Seção 4.5: Ordenado por aderência à faixa de pressão de trabalho da ponta e proximidade ao centro dessa faixa. Não é indicação de produto.'
                : 'Section 4.5: Ranked by fit within the tip working pressure range and distance to its midpoint. Not a product indication.'}
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-medium text-[#3F3F46]">
                {lang === 'pt' ? 'Classe desejada:' : 'Target class:'}
                <AjudaCampo id="desiredClass" lang={lang} />
              </span>
              <select
                data-ajuda-de="desiredClass"
value={desiredClass}
                onChange={(e) =>
                  onChangeDesiredClass(e.target.value as ClasseGotaCode | '')
                }
                className="h-7 px-2 text-xs bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
              >
                <option value="">
                  {lang === 'pt' ? 'Qualquer classe' : 'Any class'}
                </option>
                {CLASSES_GOTA.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} - {lang === 'pt' ? c.nomePt : c.nomeEn}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {recomendados.length === 0 ? (
            <div className="p-3 bg-[#F6F6F8] border border-[#E2E2E8] rounded-[2px] text-xs text-[#555562]">
              {lang === 'pt'
                ? 'Preencha os dados válidos de vazão requerida para ver as pontas compatíveis.'
                : 'Enter valid required flow inputs to display the compatible tips.'}
            </div>
          ) : (
            <div className="space-y-1.5">
              {recomendados.map((item) => (
                <div
                  key={item.bico.id}
                  className="p-2.5 bg-[#FAFAFC] border border-[#E2E2E8] rounded-[2px] flex items-center justify-between gap-3 flex-wrap"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-[#1A1A1A]">
                        {item.bico.fabricante} {item.bico.modelo}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px] font-mono">
                        {item.bico.tipo} · {item.bico.angulo}°
                      </span>
                      {item.classePrevista && (
                        <span className="text-[10px] px-1.5 py-0.5 bg-[#EDF5ED] border border-[#B8D8B9] text-[#15803D] rounded-[2px] font-bold">
                          {item.classePrevista}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-[#555562] tabular-nums">
                      P<sub>nec</sub>:{' '}
                      <strong className="text-[#1A1A1A]">
                        {formatNumber(item.pNecBar, lang, 2)} bar
                      </strong>{' '}
                      ({formatNumber(item.pNecPsi, lang, 0)} psi) ·{' '}
                      {lang === 'pt' ? 'Faixa:' : 'Range:'}{' '}
                      {formatNumber(item.bico.Pmin, lang, 1)}-
                      {formatNumber(item.bico.Pmax, lang, 1)} bar · Score:{' '}
                      {formatNumber(item.score, lang, 0)}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <SemaforoBadge
                      nivel={item.alerta.nivel}
                      label={
                        lang === 'en' && item.alerta.textoEn
                          ? item.alerta.textoEn
                          : item.alerta.texto
                      }
                    />
                    <button
                      type="button"
                      onClick={() => onSelectCatalogNozzle(item.bico)}
                      className="h-7 px-2.5 bg-[#FFFFFF] hover:bg-[#EDF5ED] border border-[#2F7D32] text-[#2F7D32] text-[11px] font-semibold rounded-[2px] cursor-pointer whitespace-nowrap"
                    >
                      {lang === 'pt' ? 'Aplicar ponta' : 'Use tip'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}


      {tab === 'catalogo' && (
        <div className="space-y-3">
          <div className="p-2.5 bg-[#F6F6F8] border border-[#E2E2E8] rounded-[2px] space-y-2">
            <div className="text-[11px] font-semibold text-[#1A1A1A]">
              {lang === 'pt' ? 'Catálogo incorporado e do usuário' : 'Built-in and user catalog'}
            </div>
            <p className="text-[11px] text-[#555562]">
              {lang === 'pt'
                ? 'ISO genérico não define classe de gota do modelo. Pacote de fabricante e cadastro do usuário entram com tabela por pressão, finos/PWM quando houver e fonte documental obrigatória para dado de gota.'
                : 'Generic ISO does not define model droplet class. Manufacturer packs and user entries carry pressure tables, fines/PWM when available, and a required source for droplet data.'}
            </p>
            <div className="flex items-center gap-1.5 flex-wrap">
              <label className="h-7 px-2.5 bg-[#2F7D32] text-[#FFFFFF] text-[11px] font-semibold rounded-[2px] inline-flex items-center gap-1 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                {lang === 'pt' ? 'Importar CSV/JSON' : 'Import CSV/JSON'}
                <input
                  type="file"
                  accept=".csv,.json,text/csv,application/json"
                  className="hidden"
                  onChange={(e) => void importarArquivo(e.target.files?.[0])}
                />
              </label>
              <button type="button" onClick={() => baixarArquivo('pulverizacalc-catalogo-modelo.csv', MODELO_CSV_CATALOGO, 'text/csv;charset=utf-8')} className="h-7 px-2.5 bg-[#FFFFFF] border border-[#D4D4DC] text-[11px] font-semibold rounded-[2px] inline-flex items-center gap-1 cursor-pointer">
                <Download className="w-3.5 h-3.5" /> {lang === 'pt' ? 'Modelo CSV' : 'CSV template'}
              </button>
              <button type="button" disabled={!customNozzles.length} onClick={() => baixarArquivo('pulverizacalc-catalogo-usuario.json', exportarCatalogoJson(customNozzles), 'application/json')} className="h-7 px-2.5 bg-[#FFFFFF] border border-[#D4D4DC] text-[11px] font-semibold rounded-[2px] inline-flex items-center gap-1 cursor-pointer disabled:opacity-50">
                <Download className="w-3.5 h-3.5" /> JSON
              </button>
              <button type="button" disabled={!customNozzles.length} onClick={() => baixarArquivo('pulverizacalc-catalogo-usuario.csv', exportarCatalogoCsv(customNozzles), 'text/csv;charset=utf-8')} className="h-7 px-2.5 bg-[#FFFFFF] border border-[#D4D4DC] text-[11px] font-semibold rounded-[2px] inline-flex items-center gap-1 cursor-pointer disabled:opacity-50">
                <Download className="w-3.5 h-3.5" /> CSV
              </button>
            </div>
            {importMsg && <div className="text-[11px] text-[#3F3F46]">{importMsg}</div>}
            <div className="text-[11px] text-[#555562]">
              {lang === 'pt'
                ? `${[...CATALOGO_TEEJET_AIXR, ...CATALOGO_FABRICANTES_EXTRA].length} modelos de fabricantes incorporados (TeeJet, Magnojet, Lechler, Albuz, Wilger, Hypro, Arag/ASJ) + ${CATALOGO_BICOS_PADRAO.length} referências ISO genéricas + ${customNozzles.length} bico(s) do usuário.`
                : `${CATALOGO_TEEJET_AIXR.length} incorporated TeeJet AIXR models + ${CATALOGO_BICOS_PADRAO.length} generic ISO references + ${customNozzles.length} user tip(s).`}
            </div>
          </div>

          <div className="p-2.5 bg-[#FFFFFF] border border-[#E2E2E8] rounded-[2px] space-y-2">
            <div className="text-[11px] font-semibold text-[#1A1A1A]">
              {lang === 'pt' ? 'Já tenho este bico' : 'I already have this tip'}
              <AjudaCampo id="bicoAtual" lang={lang} />
            </div>
            <select data-ajuda-de="bicoAtual"
value={bicoAtual?.id ?? ''} onChange={(e) => setBicoAtualId(e.target.value)} className="w-full h-7 px-2 text-xs bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]">
              {todosBicos.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.fabricante} {b.modelo} · {b.origem ?? (b.custom ? 'usuario' : 'iso-generico')}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                [lang === 'pt' ? 'Pressão (bar)' : 'Pressure (bar)', pressaoAtual, setPressaoAtual],
                [lang === 'pt' ? 'Velocidade (km/h)' : 'Speed (km/h)', velocidadeAtual, setVelocidadeAtual],
                [lang === 'pt' ? 'Espaçamento (m)' : 'Spacing (m)', espacamentoAtual, setEspacamentoAtual],
                [lang === 'pt' ? 'Taxa alvo (L/ha)' : 'Target rate (L/ha)', taxaAlvoAtual, setTaxaAlvoAtual],
              ].map(([label, value, setter], i) => (
                <label key={label as string} className="text-[10px] text-[#555562]">
                  {label as string}
                  <AjudaCampo id={['pressaoAtual', 'velocidadeAtual', 'espacamentoAtual', 'taxaAlvoAtual'][i]} lang={lang} />
                  <input type="text" inputMode="decimal" value={value as string} onChange={(e) => (setter as (v: string) => void)(e.target.value)} className="w-full h-7 px-2 text-xs tabular-nums bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]" />
                </label>
              ))}
            </div>
            {avaliacaoAtual ? (
              <div className="text-[11px] text-[#3F3F46] space-y-1">
                <div>
                  {lang === 'pt' ? 'Vazão' : 'Flow'}: <strong>{formatNumber(avaliacaoAtual.vazaoLMin, lang, 2)} L/min</strong> · {lang === 'pt' ? 'Taxa resultante' : 'Resulting rate'}: <strong>{formatNumber(avaliacaoAtual.taxaLHa, lang, 1)} L/ha</strong> · {lang === 'pt' ? 'Pressão para a taxa alvo' : 'Pressure for target rate'}: <strong>{formatNumber(avaliacaoAtual.pressaoParaTaxaAlvoBar, lang, 2)} bar</strong>
                </div>
                <div>
                  {lang === 'pt' ? 'Classe de gota' : 'Droplet class'}:{' '}
                  <strong>{avaliacaoAtual.classe ?? avaliacaoAtual.classeFaixa ?? (lang === 'pt' ? 'confirmar no catálogo do fabricante' : 'confirm in manufacturer catalog')}</strong>
                  {avaliacaoAtual.pontoProximo?.pctMenor141Um !== undefined && (
                    <> · &lt;141 µm: <strong>{formatNumber(avaliacaoAtual.pontoProximo.pctMenor141Um, lang, 1)}%</strong></>
                  )}
                </div>
                {bicoAtual?.fonteDetalhe && (
                  <div>{lang === 'pt' ? 'Fonte' : 'Source'}: {bicoAtual.fonteDetalhe.documento}{bicoAtual.fonteDetalhe.pagina ? `, p. ${bicoAtual.fonteDetalhe.pagina}` : ''}</div>
                )}
                {avaliacaoAtual.avisos.map((aviso) => (
                  <div key={aviso} className="text-[#A16207]">{aviso}</div>
                ))}
              </div>
            ) : (
              <div className="text-[11px] text-[#B91C1C]">{lang === 'pt' ? 'Confira os valores numéricos.' : 'Check numeric values.'}</div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: ISO 10625:2018 COMPLETE TABLE */}
      {tab === 'iso' && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] text-[#555562]">
            <span>
              {lang === 'pt'
                ? 'ISO 10625:2018 Tabela 1, 19 códigos de cor a 3,0 bar (clique em um código para preencher as entradas).'
                : 'ISO 10625:2018 Table 1, 19 color codes @ 3.0 bar (click a code to apply).'}
            </span>
            <KnowledgeTag
              kind="fato"
              lang={lang}
              fonteId="F-ISO10625"
              onOpenFonte={onOpenFonte}
            />
          </div>
          <div className="border border-[#E2E2E8] rounded-[2px] overflow-x-auto max-h-64 overflow-y-auto">
            <table className="w-full border-collapse text-[11px]">
              <thead className="sticky top-0 bg-[#F6F6F8] border-b border-[#E2E2E8] text-[#555562]">
                <tr>
                  <th className="py-1.5 px-2 text-left">ISO</th>
                  <th className="py-1.5 px-2 text-left">
                    {lang === 'pt' ? 'Cor' : 'Color'}
                  </th>
                  <th className="py-1.5 px-2 text-left">RAL</th>
                  <th className="py-1.5 px-2 text-right">L/min @ 3 bar</th>
                  <th className="py-1.5 px-2 text-right">
                    {lang === 'pt' ? 'Ação' : 'Action'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E2E8]">
                {ISO_10625.map((row) => (
                  <tr key={row.tamanho} className="hover:bg-[#FAFAFC]">
                    <td className="py-1 px-2 font-mono font-bold">
                      {row.tamanho}
                    </td>
                    <td className="py-1 px-2">
                      <span className="inline-flex items-center gap-1.5">
                        <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 14 14" aria-hidden="true">
                          <rect x="0.5" y="0.5" width="13" height="13" rx="2" fill={row.colorHex} stroke="#A1A1AA" />
                        </svg>
                        <span>{lang === 'pt' ? row.corPt : row.corEn}</span>
                      </span>
                    </td>
                    <td className="py-1 px-2 font-mono text-[#555562]">
                      {row.ral}
                    </td>
                    <td className="py-1 px-2 text-right tabular-nums font-semibold">
                      {formatNumber(row.vazao3BarLMin, lang, 2)}
                    </td>
                    <td className="py-1 px-2 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          onSelectIsoCode(row.tamanho as NozzleIsoCode)
                        }
                        className="px-2 py-0.5 text-[10px] font-semibold bg-[#EDF5ED] border border-[#B8D8B9] text-[#2F7D32] rounded-[2px] cursor-pointer"
                      >
                        {lang === 'pt' ? 'Usar' : 'Use'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: 7 FAMILIES */}
      {tab === 'families' && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] text-[#555562]">
            <span>
              {lang === 'pt'
                ? 'Seção 4.2: Famílias hidráulicas e referências de pressão / deriva.'
                : 'Section 4.2: Hydraulic nozzle families, pressure ranges & drift risk.'}
            </span>
            <KnowledgeTag
              kind="fato"
              lang={lang}
              fonteId="F-TJ245"
              onOpenFonte={onOpenFonte}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {FAMILIAS_BICOS.map((fam) => (
              <div
                key={fam.id}
                className="p-2.5 bg-[#FAFAFC] border border-[#E2E2E8] rounded-[2px] text-[11px] space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#1A1A1A]">
                    {lang === 'pt' ? fam.nomePt : fam.nomeEn}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenFonte(fam.fonteId)}
                    className="text-[10px] text-[#2F7D32] font-semibold hover:underline cursor-pointer"
                  >
                    {fam.fonteId}
                  </button>
                </div>
                <div className="text-[#555562]">
                  {lang === 'pt' ? 'Pressão:' : 'Pressure:'}{' '}
                  <strong>
                    {fam.pressaoMinBar !== null
                      ? `${formatNumber(fam.pressaoMinBar, lang, 1)}-${formatNumber(fam.pressaoMaxBar, lang, 1)} bar`
                      : lang === 'pt'
                        ? fam.faixaPressaoTextoPt
                        : fam.faixaPressaoTextoEn}
                  </strong>{' '}
                  · {lang === 'pt' ? 'Gotas:' : 'Droplets:'}{' '}
                  <strong>{lang === 'pt' ? fam.gotasTipicasPt : fam.gotasTipicasEn}</strong>
                </div>
                <div className="text-[#3F3F46]">
                  {lang === 'pt' ? fam.usoTipicoPt : fam.usoTipicoEn}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: ASABE S572.3 / ISO 25358 + S572.1 C/VC WARNING */}
      {tab === 'droplets' && (
        <div className="space-y-2.5">
          <div className="p-2.5 bg-[#FEF8E7] border border-[#E6B84C] rounded-[2px] text-[11px] text-[#5C3D00] space-y-1">
            <div className="flex items-center justify-between gap-2">
              <strong className="text-[#A16207]">
                {lang === 'pt'
                  ? 'Aviso de norma, S572.1 vs S572.3 / ISO 25358'
                  : 'Standard notice, S572.1 vs S572.3 / ISO 25358'}
              </strong>
              <KnowledgeTag
                kind="fato"
                lang={lang}
                fonteId="F-S5723"
                onOpenFonte={onOpenFonte}
              />
            </div>
            <p>
              {lang === 'pt'
                ? 'As cores seguem a revisão atual ASABE S572.3 / ISO 25358. Os limites numéricos C/VC (Grossa/Muito Grossa) podem variar entre ASABE S572.1 e a revisão mais recente, confirme sempre na curva oficial do fabricante da ponta.'
                : 'Colors follow ASABE S572.3 / ISO 25358. Exact C/VC numerical thresholds differ slightly between ASABE S572.1 and newer revisions, always verify with the nozzle manufacturer chart.'}
            </p>
          </div>

          <div className="border border-[#E2E2E8] rounded-[2px] overflow-x-auto">
            <table className="w-full border-collapse text-[11px]">
              <thead>
                <tr className="bg-[#F6F6F8] border-b border-[#E2E2E8] text-[#555562]">
                  <th className="py-1.5 px-2 text-left">
                    {lang === 'pt' ? 'Código' : 'Code'}
                  </th>
                  <th className="py-1.5 px-2 text-left">
                    {lang === 'pt' ? 'Classe' : 'Class'}
                  </th>
                  <th className="py-1.5 px-2 text-left">DV0,5 (µm)</th>
                  <th className="py-1.5 px-2 text-left">
                    {lang === 'pt' ? 'Cor ISO/ASABE' : 'ISO/ASABE color'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E2E8]">
                {CLASSES_GOTA.map((cg) => (
                  <tr key={cg.code} className="bg-[#FFFFFF]">
                    <td className="py-1 px-2 font-mono font-bold">
                      <span className="inline-flex items-center gap-1.5">
                        <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 14 14" aria-hidden="true">
                          <rect x="0.5" y="0.5" width="13" height="13" rx="2" fill={cg.hex} stroke="#A1A1AA" />
                        </svg>
                        <span>{cg.code}</span>
                      </span>
                    </td>
                    <td className="py-1 px-2 font-medium">
                      {lang === 'pt' ? cg.nomePt : cg.nomeEn}
                    </td>
                    <td className="py-1 px-2 tabular-nums text-[#555562]">
                      {cg.dv05UmRef}
                    </td>
                    <td className="py-1 px-2 text-[#3F3F46]">
                      {lang === 'pt' ? cg.corPt : cg.corEn}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: CUSTOM NOZZLES CRUD */}
      {tab === 'custom' && (
        <div className="space-y-3">
          <div className="text-[11px] text-[#555562]">
            {lang === 'pt'
              ? `Catálogo interno conta com ${CATALOGO_BICOS_PADRAO.length} pontas de referência + ${customNozzles.length} cadastrada(s) pelo usuário.`
              : `Built-in catalog has ${CATALOGO_BICOS_PADRAO.length} reference tips + ${customNozzles.length} user custom tip(s).`}
          </div>

          <div className="p-2.5 bg-[#F6F6F8] border border-[#E2E2E8] rounded-[2px] space-y-2">
            <div className="text-[11px] font-semibold text-[#1A1A1A]">
              {lang === 'pt'
                ? 'Cadastrar ponta própria (salva localmente)'
                : 'Add custom nozzle tip (saved locally)'}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px] font-medium text-[#555562]">
              <span>{lang === 'pt' ? 'Fabricante' : 'Brand'}<AjudaCampo id="nozzleFab" lang={lang} /></span>
              <span>{lang === 'pt' ? 'Modelo' : 'Model'}<AjudaCampo id="nozzleModelo" lang={lang} /></span>
              <span>{lang === 'pt' ? 'Família' : 'Family'}<AjudaCampo id="nozzleFamilia" lang={lang} /></span>
              <span>{lang === 'pt' ? 'Ângulo' : 'Angle'}<AjudaCampo id="nozzleAngulo" lang={lang} /></span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <input
                type="text"
                data-ajuda-de="nozzleFab"
value={fab}
                onChange={(e) => setFab(e.target.value)}
                placeholder={lang === 'pt' ? 'Fabricante (ex.: Magnojet)' : 'Brand'}
                className="h-7 px-2 text-xs bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
              />
              <input
                type="text"
                data-ajuda-de="nozzleModelo"
value={modelo}
                onChange={(e) => setModelo(e.target.value)}
                placeholder={lang === 'pt' ? 'Modelo (ex.: BD 11002)' : 'Model'}
                className="h-7 px-2 text-xs bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
              />
              <select
                data-ajuda-de="nozzleFamilia"
value={tipo}
                onChange={(e) => setTipo(e.target.value as FamiliaBicoId)}
                className="h-7 px-2 text-xs bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
              >
                {FAMILIAS_BICOS.filter((f) => f.id !== 'centrifugoDrone').map((f) => (
                  <option key={f.id} value={f.id}>
                    {lang === 'pt' ? f.nomePt : f.nomeEn}
                  </option>
                ))}
              </select>
              <input
                type="text"
                data-ajuda-de="nozzleAngulo"
value={angulo}
                onChange={(e) => setAngulo(e.target.value)}
                placeholder="110"
                className="h-7 px-2 text-xs bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div>
                <span className="block text-[10px] text-[#555562]">qRef (L/min)<AjudaCampo id="nozzleQRef" lang={lang} /></span>
                <input
                  type="text"
                  inputMode="decimal"
                  data-ajuda-de="nozzleQRef"
value={qRef}
                  onChange={(e) => setQRef(e.target.value)}
                  className="w-full h-7 px-2 text-xs tabular-nums bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
                />
              </div>
              <div>
                <span className="block text-[10px] text-[#555562]">PRef (bar)<AjudaCampo id="nozzlePRef" lang={lang} /></span>
                <input
                  type="text"
                  inputMode="decimal"
                  data-ajuda-de="nozzlePRef"
value={pRef}
                  onChange={(e) => setPRef(e.target.value)}
                  className="w-full h-7 px-2 text-xs tabular-nums bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
                />
              </div>
              <div>
                <span className="block text-[10px] text-[#555562]">Pmin (bar)<AjudaCampo id="nozzlePMin" lang={lang} /></span>
                <input
                  type="text"
                  inputMode="decimal"
                  data-ajuda-de="nozzlePMin"
value={pMin}
                  onChange={(e) => setPMin(e.target.value)}
                  className="w-full h-7 px-2 text-xs tabular-nums bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
                />
              </div>
              <div>
                <span className="block text-[10px] text-[#555562]">Pmax (bar)<AjudaCampo id="nozzlePMax" lang={lang} /></span>
                <input
                  type="text"
                  inputMode="decimal"
                  data-ajuda-de="nozzlePMax"
value={pMax}
                  onChange={(e) => setPMax(e.target.value)}
                  className="w-full h-7 px-2 text-xs tabular-nums bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
                />
              </div>
            </div>

            {/* Droplet curve points */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-medium text-[#555562]">
                {lang === 'pt' ? 'Curva P→gota:' : 'P→droplet curve:'}
                <AjudaCampo id="nozzleCurvaP" lang={lang} />
                <AjudaCampo id="nozzleCurvaClasse" lang={lang} />
              </span>
              {curvePoints.map((cp, idx) => (
                <div key={idx} className="inline-flex items-center gap-1 bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px] px-1.5 py-0.5">
                  <input
                    type="text"
                    data-ajuda-de="nozzleCurvaP"
value={cp.P}
                    onChange={(e) => {
                      const next = [...curvePoints];
                      next[idx] = { ...cp, P: e.target.value };
                      setCurvePoints(next);
                    }}
                    className="w-10 text-[11px] tabular-nums outline-none"
                  />
                  <span className="text-[10px] text-[#555562]">bar→</span>
                  <select
                    data-ajuda-de="nozzleCurvaClasse"
value={cp.classe}
                    onChange={(e) => {
                      const next = [...curvePoints];
                      next[idx] = {
                        ...cp,
                        classe: e.target.value as ClasseGotaCode,
                      };
                      setCurvePoints(next);
                    }}
                    className="text-[11px] bg-transparent outline-none"
                  >
                    {CLASSES_GOTA.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
              {curvePoints.length < 8 && (
                <button
                  type="button"
                  onClick={() =>
                    setCurvePoints((prev) => [
                      ...prev,
                      { P: lang === 'pt' ? '3,0' : '3.0', classe: 'M' },
                    ])
                  }
                  className="h-6 px-2 text-[10px] border border-[#D4D4DC] bg-[#FFFFFF] rounded-[2px] cursor-pointer"
                >
                  + {lang === 'pt' ? 'Ponto' : 'Point'}
                </button>
              )}
            </div>

            {customErr && (
              <div className="text-[11px] text-[#B91C1C] font-medium">
                {customErr}
              </div>
            )}

            <button
              type="button"
              onClick={handleSaveCustom}
              className="h-7 px-3 bg-[#2F7D32] hover:bg-[#256428] text-[#FFFFFF] text-xs font-semibold rounded-[2px] inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{lang === 'pt' ? 'Salvar ponta' : 'Save tip'}</span>
            </button>
          </div>

          {customNozzles.length > 0 && (
            <div className="space-y-1.5">
              {customNozzles.map((cn) => (
                <div
                  key={cn.id}
                  className="p-2 bg-[#FFFFFF] border border-[#E2E2E8] rounded-[2px] flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <strong>
                      {cn.fabricante} {cn.modelo}
                    </strong>{' '}
                    <span className="text-[#555562]">
                      ({formatNumber(cn.qRef, lang, 2)} L/min @{' '}
                      {formatNumber(cn.PRef, lang, 1)} bar · {cn.Pmin}-
                      {cn.Pmax} bar)
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onSelectCatalogNozzle(cn)}
                      className="px-2 py-0.5 text-[10px] font-semibold bg-[#EDF5ED] text-[#2F7D32] border border-[#B8D8B9] rounded-[2px] cursor-pointer"
                    >
                      {lang === 'pt' ? 'Usar' : 'Use'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveCustomNozzle(cn.id)}
                      className="text-[#555562] hover:text-[#B91C1C] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
