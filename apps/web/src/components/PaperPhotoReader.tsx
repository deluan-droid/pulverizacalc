import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Camera, X } from 'lucide-react';
import {
  analyzePaperImage,
  DEFAULT_MIN_AREA_PX,
  SPREAD_FACTOR_RANGE,
  warpOutputSize,
  warpPerspective,
  type Issue,
  type PaperImageResult,
  type Pt,
  type Quad,
} from 'pulverizacalc-core';
import { TRANSLATIONS } from '../i18n/translations';
import type { LimiaresMap } from '../data/limiares';
import { interpretarFoto } from '../regras/interpretacao';
import type { DropletSampleInput, Language } from '../types/calculator';
import { formatNumber } from '../utils/formatting';
import { fotoParaCamposAmostra, validaCamposFoto, type CamposFotoBrutos, type ErroCampoFoto } from '../utils/paperPhoto';
import { AjudaCampo } from './AjudaCampo';
import { ComoLer } from './ComoLer';
import { InterpretacaoPainel } from './InterpretacaoPainel';

/** Lado maior máximo da foto decodificada: acima disso a foto é reduzida (a resolução efetiva é mostrada). */
const MAX_SIDE_PX = 3000;

interface Foto {
  rgba: Uint8ClampedArray;
  width: number;
  height: number;
  origWidth: number;
  origHeight: number;
}
interface Retificada {
  rgba: Uint8ClampedArray;
  width: number;
  height: number;
}
interface Leitura {
  result: PaperImageResult;
  warnings: readonly Issue[];
}

const sub = (txt: string, vals: Record<string, string>) => Object.entries(vals).reduce((a, [k, v]) => a.split(`{${k}}`).join(v), txt);

async function decodifica(file: File): Promise<Foto> {
  const bmp = await createImageBitmap(file);
  const lado = Math.max(bmp.width, bmp.height);
  const k = lado > MAX_SIDE_PX ? MAX_SIDE_PX / lado : 1;
  const width = Math.max(1, Math.round(bmp.width * k));
  const height = Math.max(1, Math.round(bmp.height * k));
  const cv = document.createElement('canvas');
  cv.width = width;
  cv.height = height;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('canvas');
  ctx.drawImage(bmp, 0, 0, width, height);
  const d = ctx.getImageData(0, 0, width, height);
  const out = { rgba: d.data, width, height, origWidth: bmp.width, origHeight: bmp.height };
  bmp.close();
  return out;
}

function cantosIniciais(w: number, h: number): Quad {
  const mx = w * 0.1;
  const my = h * 0.1;
  return [
    { x: mx, y: my },
    { x: w - mx, y: my },
    { x: w - mx, y: h - my },
    { x: mx, y: h - my },
  ];
}

export interface PaperPhotoReaderProps {
  lang: Language;
  limiares: LimiaresMap;
  samples: DropletSampleInput[];
  onChangeSample: (id: string, field: keyof DropletSampleInput, value: string | boolean) => void;
}

export const PaperPhotoReader: React.FC<PaperPhotoReaderProps> = ({ lang, limiares, samples, onChangeSample }) => {
  const t = TRANSLATIONS[lang].photoReader;
  const [aberto, setAberto] = useState(false);
  const [foto, setFoto] = useState<Foto | null>(null);
  const [erroArquivo, setErroArquivo] = useState(false);
  const [cantos, setCantos] = useState<Quad | null>(null);
  const [campos, setCampos] = useState<CamposFotoBrutos>({ largura: '', altura: '', fator: '', minArea: '' });
  const [errosCampo, setErrosCampo] = useState<Partial<Record<keyof CamposFotoBrutos, ErroCampoFoto>>>({});
  const [tentou, setTentou] = useState(false);
  const [manual, setManual] = useState(false);
  const [limiar, setLimiar] = useState(60);
  const [ocupado, setOcupado] = useState(false);
  const [retificada, setRetificada] = useState<Retificada | null>(null);
  const [leitura, setLeitura] = useState<Leitura | null>(null);
  const [errosMotor, setErrosMotor] = useState<readonly Issue[]>([]);
  const [vista, setVista] = useState<'foto' | 'mascara'>('foto');
  const [destino, setDestino] = useState('0');
  const [aplicado, setAplicado] = useState<number | null>(null);
  const canvasFoto = useRef<HTMLCanvasElement>(null);
  const canvasSobre = useRef<HTMLCanvasElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  // desenha a foto original (decodificada) sob os 4 cantos
  useEffect(() => {
    const cv = canvasFoto.current;
    if (!aberto || !foto || !cv) return;
    cv.width = foto.width;
    cv.height = foto.height;
    const img = new ImageData(foto.width, foto.height);
    img.data.set(foto.rgba);
    cv.getContext('2d')?.putImageData(img, 0, 0);
  }, [aberto, foto]);

  // desenha a retificada com a máscara (azul translúcido), ruído (cinza) e contorno laranja das sobreposições
  useEffect(() => {
    const cv = canvasSobre.current;
    if (!aberto || !retificada || !leitura || !cv) return;
    const { width, height } = retificada;
    cv.width = width;
    cv.height = height;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const img = new ImageData(width, height);
    const m = leitura.result.mask;
    const so = vista === 'foto';
    for (let i = 0; i < m.length; i++) {
      const q = 4 * i;
      const base = so ? [retificada.rgba[q] as number, retificada.rgba[q + 1] as number, retificada.rgba[q + 2] as number] : [255, 255, 255];
      let cor = base;
      if (m[i] === 1) cor = so ? [base[0] * 0.45 + 20, base[1] * 0.45 + 70, base[2] * 0.45 + 140] : [30, 90, 200];
      else if (m[i] === 2) cor = so ? [base[0] * 0.5 + 70, base[1] * 0.5 + 70, base[2] * 0.5 + 70] : [160, 160, 160];
      img.data[q] = cor[0] as number;
      img.data[q + 1] = cor[1] as number;
      img.data[q + 2] = cor[2] as number;
      img.data[q + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    ctx.strokeStyle = '#EA7B00';
    ctx.lineWidth = Math.max(2, width / 400);
    for (const s of leitura.result.stains) {
      if (s.likelyOverlap) ctx.strokeRect(s.bbox.x0 - 2, s.bbox.y0 - 2, s.bbox.x1 - s.bbox.x0 + 5, s.bbox.y1 - s.bbox.y0 + 5);
    }
  }, [aberto, retificada, leitura, vista]);

  const frases = useMemo(
    () => (leitura ? interpretarFoto({ lang, resultado: leitura.result, avisos: leitura.warnings, limiares }) : []),
    [leitura, lang, limiares]
  );

  const aoEscolher = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setErroArquivo(false);
    try {
      const d = await decodifica(f);
      setFoto(d);
      setCantos(cantosIniciais(d.width, d.height));
      setRetificada(null);
      setLeitura(null);
      setErrosMotor([]);
      setAplicado(null);
    } catch {
      setFoto(null);
      setErroArquivo(true);
    }
  };

  const roda = (r: Retificada, v: { cardWidth_mm: number; cardHeight_mm: number; spreadFactor: number; minAreaPx: number }, thr: number | undefined) => {
    const res = analyzePaperImage({ rgba: r.rgba, width: r.width, height: r.height, cardWidth_mm: v.cardWidth_mm, cardHeight_mm: v.cardHeight_mm, spreadFactor: v.spreadFactor, minAreaPx: v.minAreaPx, threshold: thr });
    if (res.ok) {
      setLeitura({ result: res.value, warnings: res.warnings });
      setErrosMotor([]);
      if (thr === undefined && Number.isFinite(res.value.threshold)) setLimiar(Math.min(255, Math.max(5, Math.round(res.value.threshold))));
    } else {
      setLeitura(null);
      setErrosMotor(res.errors);
    }
    setAplicado(null);
  };

  const analisar = () => {
    setTentou(true);
    const v = validaCamposFoto(campos, lang);
    if (!v.ok) {
      setErrosCampo(v.erros);
      return;
    }
    setErrosCampo({});
    if (!foto || !cantos) return;
    setOcupado(true);
    // deixa o navegador pintar "Analisando..." antes da conta pesada
    setTimeout(() => {
      const tam = warpOutputSize(cantos, v.valor.cardWidth_mm, v.valor.cardHeight_mm, MAX_SIDE_PX);
      const w = tam ? warpPerspective({ rgba: foto.rgba, width: foto.width, height: foto.height, corners: cantos, outWidth: tam.width, outHeight: tam.height }) : null;
      if (!w) {
        setRetificada(null);
        setLeitura(null);
        setErrosMotor([{ code: 'E_DEGENERATE_CORNERS' }]);
      } else {
        setRetificada(w);
        roda(w, v.valor, manual ? limiar : undefined);
        const vazio = samples.findIndex((s) => s.count.trim() === '');
        setDestino(String(vazio >= 0 ? vazio : 0));
      }
      setOcupado(false);
    }, 20);
  };

  const mudaLimiar = (n: number) => {
    setLimiar(n);
    const v = validaCamposFoto(campos, lang);
    if (v.ok && retificada) roda(retificada, v.valor, n);
  };
  const alternaManual = (m: boolean) => {
    setManual(m);
    const v = validaCamposFoto(campos, lang);
    if (v.ok && retificada) roda(retificada, v.valor, m ? limiar : undefined);
  };

  const moveCanto = (i: number, p: Pt) => {
    if (!foto || !cantos) return;
    const x = Math.min(foto.width, Math.max(0, p.x));
    const y = Math.min(foto.height, Math.max(0, p.y));
    setCantos(cantos.map((c, k) => (k === i ? { x, y } : c)) as Quad);
  };
  const dePonteiro = (e: React.PointerEvent): Pt | null => {
    const svg = svgRef.current;
    const m = svg?.getScreenCTM();
    if (!svg || !m) return null;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const r = pt.matrixTransform(m.inverse());
    return { x: r.x, y: r.y };
  };
  const aoTecla = (i: number, e: React.KeyboardEvent) => {
    if (!foto || !cantos) return;
    const passo = Math.max(1, Math.round(foto.width / 300)) * (e.shiftKey ? 5 : 1);
    const c = cantos[i] as Pt;
    const d: Record<string, [number, number]> = { ArrowLeft: [-passo, 0], ArrowRight: [passo, 0], ArrowUp: [0, -passo], ArrowDown: [0, passo] };
    const mov = d[e.key];
    if (!mov) return;
    e.preventDefault();
    moveCanto(i, { x: c.x + mov[0], y: c.y + mov[1] });
  };

  const msgCampo = (k: keyof CamposFotoBrutos) => {
    const er = errosCampo[k];
    if (!er) return null;
    return <div className="text-[10px] text-[#B91C1C] mt-0.5" data-erro-campo={k}>{er === 'vazio' ? t.fieldEmpty : er === 'faixa' ? t.fieldRange : t.fieldInvalid}</div>;
  };
  const campoCls = (k: keyof CamposFotoBrutos) => `w-full h-8 px-2 text-xs bg-[#FFFFFF] border rounded-[2px] outline-none text-[#1A1A1A] tabular-nums focus:border-[#2F7D32] ${errosCampo[k] ? 'border-[#C62828] bg-[#FFF8F8]' : 'border-[#D4D4DC]'}`;
  const rotCls = 'block text-[11px] font-medium text-[#3F3F46] mb-1';
  const set = (k: keyof CamposFotoBrutos) => (e: React.ChangeEvent<HTMLInputElement>) => setCampos((c) => ({ ...c, [k]: e.target.value }));

  const aplicaValores = () => {
    if (!leitura) return;
    const idx = Number(destino);
    const alvo = samples[idx];
    if (!alvo) return;
    const f = fotoParaCamposAmostra(leitura.result, lang);
    (Object.keys(f) as (keyof typeof f)[]).forEach((k) => onChangeSample(alvo.id, k, f[k] as string));
    setAplicado(idx + 1);
  };

  const r = leitura?.result;
  const linhas: [string, string][] = r
    ? [
        [t.stainCount, formatNumber(r.stainCount, lang, 0)],
        [t.noise, formatNumber(r.discardedNoise, lang, 0)],
        [t.density, formatNumber(r.density_per_cm2, lang, 1)],
        [t.coverage, formatNumber(r.coverage_pct, lang, 1)],
        [t.dv05, formatNumber(r.dv05_um, lang, 0)],
        [t.dv01, formatNumber(r.dv01_um, lang, 0)],
        [t.dv09, formatNumber(r.dv09_um, lang, 0)],
        [t.span, formatNumber(r.relativeSpan, lang, 2)],
        [t.nmd, formatNumber(r.nmd_um, lang, 0)],
        [t.minDetectable, formatNumber(r.minDetectableDroplet_um, lang, 0)],
      ]
    : [];
  const botaoCls = 'h-8 px-3 text-xs font-semibold rounded-[2px] border cursor-pointer disabled:opacity-45';

  if (!aberto) {
    return (
      <button
        type="button"
        data-foto="abrir"
        onClick={() => setAberto(true)}
        className="min-h-8 py-1 px-3 bg-[#FFFFFF] hover:bg-[#EDF5ED] text-[#2F7D32] border border-[#B8D8B9] text-xs font-semibold rounded-[2px] inline-flex items-center gap-1.5 cursor-pointer"
      >
        <Camera className="w-3.5 h-3.5" aria-hidden="true" />
        {t.openBtn}
      </button>
    );
  }

  return (
    <section className="p-3 bg-[#FFFFFF] border border-[#B8D8B9] rounded-[3px] space-y-3" data-foto="painel" aria-label={t.title}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-xs font-semibold text-[#1A1A1A] flex items-center gap-1.5">
            <Camera className="w-3.5 h-3.5 text-[#2F7D32]" aria-hidden="true" />
            {t.title}
          </h3>
          <p className="text-[11px] text-[#555562] leading-snug mt-0.5">{t.intro}</p>
        </div>
        <button type="button" aria-label={t.closeBtn} title={t.closeBtn} onClick={() => setAberto(false)} className="text-[#555562] hover:text-[#1A1A1A] cursor-pointer shrink-0">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div>
        <label htmlFor="foto-arquivo" className={rotCls}>
          {t.chooseFile}
          <AjudaCampo id="fotoArquivo" lang={lang} />
        </label>
        <input id="foto-arquivo" type="file" accept="image/*" capture="environment" onChange={aoEscolher} className="block w-full text-xs text-[#3F3F46]" />
        {erroArquivo && <div className="text-[11px] text-[#B91C1C] mt-1">{t.decodeError}</div>}
        {foto && (
          <div className="text-[10px] text-[#555562] mt-1" data-foto="resolucao">
            {foto.width !== foto.origWidth || foto.height !== foto.origHeight
              ? sub(t.resolutionReduced, { w0: String(foto.origWidth), h0: String(foto.origHeight), w: String(foto.width), h: String(foto.height) })
              : sub(t.resolutionEffective, { w: String(foto.width), h: String(foto.height) })}
          </div>
        )}
      </div>

      {foto && cantos && (
        <div className="space-y-1">
          <div className="text-[11px] font-semibold text-[#1A1A1A]">
            {t.cornersTitle}
            <AjudaCampo id="fotoCantos" lang={lang} />
          </div>
          <p className="text-[10px] text-[#555562]">{t.cornersHint}</p>
          <div className="relative border border-[#E2E2E8] rounded-[2px] overflow-hidden bg-[#F6F6F8]">
            <canvas ref={canvasFoto} className="w-full h-auto block" aria-hidden="true" />
            <svg ref={svgRef} viewBox={`0 0 ${foto.width} ${foto.height}`} className="absolute inset-0 w-full h-full touch-none" data-foto="cantos">
              <polygon points={cantos.map((c) => `${c.x},${c.y}`).join(' ')} fill="rgba(47,125,50,0.12)" stroke="#2F7D32" strokeWidth={Math.max(2, foto.width / 500)} />
              {cantos.map((c, i) => (
                <g
                  key={i}
                  tabIndex={0}
                  role="button"
                  aria-label={`${t.cornersTitle}: ${(t.cornerNames[i] as string)}`}
                  className="group cursor-grab focus:outline-none"
                  onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
                  onPointerMove={(e) => {
                    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
                    const p = dePonteiro(e);
                    if (p) moveCanto(i, p);
                  }}
                  onPointerUp={(e) => e.currentTarget.releasePointerCapture(e.pointerId)}
                  onKeyDown={(e) => aoTecla(i, e)}
                >
                  {/* área de toque de ~32 px na tela, independente do tamanho da foto */}
                  <circle cx={c.x} cy={c.y} r={(16 * foto.width) / (svgRef.current?.clientWidth || 320)} fill="transparent" />
                  <circle
                    cx={c.x}
                    cy={c.y}
                    r={Math.max(10, foto.width / 90)}
                    fill="#FFFFFF"
                    stroke="#2F7D32"
                    strokeWidth={Math.max(2, foto.width / 500)}
                    className="group-focus-visible:stroke-[#EA7B00] pointer-events-none"
                  />
                </g>
              ))}
            </svg>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label htmlFor="foto-largura" className={rotCls}>
            {t.cardWidth}
            <AjudaCampo id="fotoCartaoLargura" lang={lang} />
          </label>
          <input id="foto-largura" type="text" inputMode="decimal" value={campos.largura} placeholder={t.placeholderWidth} onChange={set('largura')} className={campoCls('largura')} />
          {msgCampo('largura')}
        </div>
        <div>
          <label htmlFor="foto-altura" className={rotCls}>
            {t.cardHeight}
            <AjudaCampo id="fotoCartaoAltura" lang={lang} />
          </label>
          <input id="foto-altura" type="text" inputMode="decimal" value={campos.altura} placeholder={t.placeholderHeight} onChange={set('altura')} className={campoCls('altura')} />
          {msgCampo('altura')}
        </div>
        <div className="col-span-2">
          <label htmlFor="foto-fator" className={rotCls}>
            {t.spreadFactor}
            <AjudaCampo id="fotoFatorEspalhamento" lang={lang} />
          </label>
          <input id="foto-fator" type="text" inputMode="decimal" value={campos.fator} onChange={set('fator')} className={campoCls('fator')} />
          <div className="text-[10px] text-[#555562] mt-0.5">{sub(t.spreadHint, { min: formatNumber(SPREAD_FACTOR_RANGE.min, lang, 1), max: formatNumber(SPREAD_FACTOR_RANGE.max, lang, 1) })}</div>
          {msgCampo('fator')}
        </div>
        <div>
          <label htmlFor="foto-minarea" className={rotCls}>
            {t.minArea}
            <AjudaCampo id="fotoManchaMinima" lang={lang} />
          </label>
          <input id="foto-minarea" type="text" inputMode="numeric" value={campos.minArea} placeholder={String(DEFAULT_MIN_AREA_PX)} onChange={set('minArea')} className={campoCls('minArea')} />
          <div className="text-[10px] text-[#555562] mt-0.5">{sub(t.minAreaDefault, { v: String(DEFAULT_MIN_AREA_PX) })}</div>
          {msgCampo('minArea')}
        </div>
        <div>
          <label htmlFor="foto-limiar-manual" className="flex items-center gap-1.5 text-[11px] font-medium text-[#3F3F46] mb-1 cursor-pointer">
            <input id="foto-limiar-manual" type="checkbox" checked={manual} onChange={(e) => alternaManual(e.target.checked)} className="accent-[#2F7D32]" />
            {t.thresholdManualLabel}
            <AjudaCampo id="fotoLimiarAuto" lang={lang} />
          </label>
          <label htmlFor="foto-limiar" className="block text-[10px] text-[#555562]">
            {manual ? sub(t.thresholdUsed, { v: String(limiar) }) : t.thresholdAuto}
            <AjudaCampo id="fotoLimiar" lang={lang} />
          </label>
          <input id="foto-limiar" type="range" min={5} max={255} step={1} value={limiar} disabled={!manual || !retificada} onChange={(e) => mudaLimiar(Number(e.target.value))} className="w-full accent-[#2F7D32]" />
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <button type="button" data-foto="analisar" disabled={!foto || ocupado} onClick={analisar} className={`${botaoCls} bg-[#2F7D32] text-[#FFFFFF] border-[#2F7D32] hover:bg-[#276B2A]`}>
          {ocupado ? t.analyzing : t.analyze}
        </button>
        {tentou && Object.keys(errosCampo).length > 0 && <span className="text-[11px] text-[#B91C1C]" data-foto="bloqueado">{t.blockedHint}</span>}
      </div>

      {errosMotor.length > 0 && (
        <ul className="space-y-1 text-[11px] text-[#B91C1C]" data-foto="erros">
          {errosMotor.map((e, i) => (
            <li key={i}>{t.errors[e.code] ?? e.code}</li>
          ))}
        </ul>
      )}

      {r && retificada && (
        <div className="space-y-3" data-foto="resultado">
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[11px] font-semibold text-[#1A1A1A]">{t.overlayTitle}</span>
              <div className="flex items-center gap-1.5">
                <div className="inline-flex rounded-[2px] overflow-hidden border border-[#B8D8B9]" role="group" aria-label={t.overlayTitle}>
                  {(['foto', 'mascara'] as const).map((v) => (
                    <button
                      key={v}
                      type="button"
                      aria-pressed={vista === v}
                      onClick={() => setVista(v)}
                      className={`h-6 px-2 text-[10px] font-semibold cursor-pointer ${vista === v ? 'bg-[#2F7D32] text-[#FFFFFF]' : 'bg-[#FFFFFF] text-[#2F7D32] hover:bg-[#EDF5ED]'}`}
                    >
                      {v === 'foto' ? t.viewPhoto : t.viewMask}
                    </button>
                  ))}
                </div>
                <ComoLer id="fotoSobreposicao" lang={lang} />
              </div>
            </div>
            <canvas ref={canvasSobre} className="w-full h-auto block border border-[#E2E2E8] rounded-[2px]" aria-label={t.overlayTitle} />
            <p className="text-[10px] text-[#555562]">{t.legend}</p>
          </div>

          <div className="p-3 border-2 border-[#2F7D32] rounded-[3px] bg-[#EDF5ED] space-y-2">
            <div className="text-xs font-bold text-[#1B5E20]" data-foto="selo">{t.resultTitle}</div>
            <p className="text-[10px] text-[#3F3F46]">{t.resultNote}</p>
            <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
              {linhas.map(([nome, valor]) => (
                <div key={nome} className="flex justify-between gap-2 border-b border-[#D6E8D7]">
                  <dt className="text-[#3F3F46]">{nome}</dt>
                  <dd className="font-semibold tabular-nums text-[#1A1A1A]">{valor}</dd>
                </div>
              ))}
            </dl>
            {leitura.warnings.length > 0 && (
              <div className="space-y-1" data-foto="avisos">
                <div className="text-[10px] font-semibold uppercase tracking-wide text-[#A16207]">{t.warningsTitle}</div>
                <ul className="space-y-1 text-[11px] text-[#1A1A1A] list-disc pl-4">
                  {leitura.warnings.map((w, i) => (
                    <li key={i}>{t.warnings[w.code] ?? w.code}</li>
                  ))}
                </ul>
              </div>
            )}
            <div className="flex items-end gap-2 flex-wrap pt-1">
              <div>
                <label htmlFor="foto-destino" className={rotCls}>
                  {t.applyTo}
                  <AjudaCampo id="fotoCartaoDestino" lang={lang} />
                </label>
                <select id="foto-destino" value={destino} onChange={(e) => setDestino(e.target.value)} className="h-8 px-2 text-xs bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px] text-[#1A1A1A]">
                  {samples.map((s, i) => (
                    <option key={s.id} value={String(i)}>
                      {sub(t.cardOption, { n: String(i + 1) })}
                      {s.position ? `: ${s.position}` : ''}
                    </option>
                  ))}
                </select>
              </div>
              <button type="button" data-foto="usar" onClick={aplicaValores} className={`${botaoCls} bg-[#2F7D32] text-[#FFFFFF] border-[#2F7D32] hover:bg-[#276B2A]`}>
                {t.useValues}
              </button>
            </div>
            {aplicado !== null && <div className="text-[11px] text-[#15803D]" data-foto="aplicado">{sub(t.applied, { n: String(aplicado) })}</div>}
          </div>

          <InterpretacaoPainel frases={frases} lang={lang} />
        </div>
      )}
    </section>
  );
};
