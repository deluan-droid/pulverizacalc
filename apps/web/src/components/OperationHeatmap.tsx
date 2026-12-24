import React from 'react';
import { Info } from 'lucide-react';
import { SimHeatmapOutput } from '../calc/simulacaoMapa';
import { TRANSLATIONS } from '../i18n/translations';
import { DropletUniformityResult, Language } from '../types/calculator';
import { formatNumber } from '../utils/formatting';
import { KnowledgeTag } from './KnowledgeBadge';
import { ComoLer } from './ComoLer';

interface OperationHeatmapProps {
  lang: Language;
  heatmap: SimHeatmapOutput;
  dropletUniformity: DropletUniformityResult;
  onOpenFonte: (fonteId: string) => void;
}

const HEATMAP_BANDS = [
  { max: 70, fill: '#B91C1C', label: '< 70%' },
  { max: 90, fill: '#EA580C', label: '70-90%' },
  { max: 110, fill: '#2F7D32', label: '90-110%' },
  { max: 130, fill: '#EAB308', label: '110-130%' },
  { max: 160, fill: '#D97706', label: '130-160%' },
  { max: Infinity, fill: '#991B1B', label: '> 160%' },
] as const;

function getRateColor(ratePct: number): string {
  for (const band of HEATMAP_BANDS) {
    if (ratePct <= band.max) return band.fill;
  }
  return '#991B1B';
}

export const OperationHeatmap: React.FC<OperationHeatmapProps> = ({
  lang,
  heatmap,
  dropletUniformity,
  onOpenFonte,
}) => {
  const t = TRANSLATIONS[lang];
  const sh = t.extras.simHeatmap;
  const f = (n: number | null | undefined, d = 1) =>
    formatNumber(n, lang, d, { trimTrailingZeros: false });

  if (!heatmap.valid || heatmap.totalWidthM <= 0 || heatmap.cols === 0) {
    return null;
  }

  // SVG plot geometry
  const mapX = 46;
  const mapY = 30;
  const mapW = 472;
  const topHeadlandH = 26;
  const interiorH = 128;
  const botHeadlandH = 28;
  const mapH = topHeadlandH + interiorH + botHeadlandH;
  const interiorY = mapY + topHeadlandH;

  // Aligned transverse profile strip directly under the field map
  const profY = mapY + mapH + 10;
  const profH = 44;

  const worldMinX = heatmap.minEdgeX;
  const toSvgX = (worldX: number) =>
    mapX + ((worldX - worldMinX) / heatmap.totalWidthM) * mapW;

  const colW = mapW / heatmap.cols;
  const interiorStartSvgX = toSvgX(heatmap.interiorMinX);
  const interiorEndSvgX = toSvgX(heatmap.interiorMaxX);

  // Merge adjacent columns sharing identical color band + interior flag (preserves <= 0.05 m exact geometry cleanly)
  const strips: {
    x: number;
    width: number;
    fill: string;
    isInterior: boolean;
  }[] = [];

  for (let c = 0; c < heatmap.cols; c++) {
    const fill = getRateColor(heatmap.colRatesPct[c]);
    const isInterior = heatmap.colIsInterior[c];
    const last = strips[strips.length - 1];
    if (last && last.fill === fill && last.isInterior === isInterior) {
      last.width += colW;
    } else {
      strips.push({
        x: mapX + c * colW,
        width: colW,
        fill,
        isInterior,
      });
    }
  }

  // Profile trace polyline (preserves every junction peak/valley cleanly)
  const maxProfRate = Math.max(210, Math.ceil(heatmap.totalMaxPct / 20) * 20);
  const rateToProfY = (r: number) =>
    profY + profH - (Math.max(0, Math.min(maxProfRate, r)) / maxProfRate) * profH;
  const target100Y = rateToProfY(100);

  // Sample up to ~380 extrema-preserving points along the fine grid for the polyline
  const stride = Math.max(1, Math.floor(heatmap.cols / 380));
  const profilePoints: string[] = [];
  for (let c = 0; c < heatmap.cols; c += stride) {
    const endIdx = Math.min(heatmap.cols, c + stride);
    let minVal = heatmap.colRatesPct[c];
    let maxVal = heatmap.colRatesPct[c];
    let minIdx = c;
    let maxIdx = c;
    for (let j = c; j < endIdx; j++) {
      const v = heatmap.colRatesPct[j];
      if (v < minVal) {
        minVal = v;
        minIdx = j;
      }
      if (v > maxVal) {
        maxVal = v;
        maxIdx = j;
      }
    }
    if (minIdx <= maxIdx) {
      profilePoints.push(
        `${(mapX + (minIdx + 0.5) * colW).toFixed(1)},${rateToProfY(minVal).toFixed(1)}`
      );
      if (maxIdx !== minIdx) {
        profilePoints.push(
          `${(mapX + (maxIdx + 0.5) * colW).toFixed(1)},${rateToProfY(maxVal).toFixed(1)}`
        );
      }
    } else {
      profilePoints.push(
        `${(mapX + (maxIdx + 0.5) * colW).toFixed(1)},${rateToProfY(maxVal).toFixed(1)}`
      );
      profilePoints.push(
        `${(mapX + (minIdx + 0.5) * colW).toFixed(1)},${rateToProfY(minVal).toFixed(1)}`
      );
    }
  }

  const cvDiffersFromTotal = Math.abs(heatmap.totalCvPct - heatmap.cvPct) >= 0.05;
  const paperHasValidCv =
    dropletUniformity.valid && dropletUniformity.densityCvPct !== null;

  return (
    <div className="border border-[#E2E2E8] rounded-[2px] bg-[#FFFFFF] overflow-hidden">
      {/* Section Header */}
      <div className="px-3 py-2 bg-[#F6F6F8] border-b border-[#E2E2E8] flex items-center justify-between gap-2 flex-wrap">
        <div>
          <div className="text-[11px] font-semibold text-[#1A1A1A]">
            {sh.sectionTitle}
          </div>
          <div className="text-[10px] text-[#555562]">{sh.mapTitle}</div>
        </div>
        <div className="flex items-center gap-1.5">
          <ComoLer id="heatmapSimulacao" lang={lang} />
          <KnowledgeTag
            kind="fato"
            lang={lang}
            fonteId="F-TJINFO"
            onOpenFonte={onOpenFonte}
          />
          <KnowledgeTag
            kind="fato"
            lang={lang}
            fonteId="F-ISO16122"
            onOpenFonte={onOpenFonte}
          />
        </div>
      </div>

      <div className="p-3 space-y-3">
        {/* Top-down Field Pass Heatmap SVG + Aligned Transverse Profile */}
        <svg
          viewBox="0 0 560 314"
          className="w-full h-auto block select-none bg-[#FAFAFC] border border-[#E2E2E8] rounded-[2px]"
          role="img"
          aria-label={sh.mapTitle}
        >
          {/* Outer Field Frame */}
          <rect
            x={mapX}
            y={mapY}
            width={mapW}
            height={mapH}
            fill="#FFFFFF"
            stroke="#52525B"
            strokeWidth={1.2}
          />

          {/* Top Headland (Cabeceira superior) */}
          <rect
            x={mapX}
            y={mapY}
            width={mapW}
            height={topHeadlandH}
            fill="#E4E4EA"
            stroke="#A1A1AA"
            strokeWidth={0.7}
          />
          <text
            x={mapX + 6}
            y={mapY + 16}
            fontSize="7.5"
            fontWeight="700"
            fill="#3F3F46"
          >
            {sh.headlandLabel} (N)
          </text>

          {/* Fine-Grid Heatmap Strips (sampled at <= 0.05 m transverse resolution) */}
          {strips.map((st, idx) => (
            <rect
              key={idx}
              x={st.x}
              y={interiorY}
              width={st.width + 0.25}
              height={interiorH}
              fill={st.fill}
              fillOpacity={st.isInterior ? 0.92 : 0.8}
            />
          ))}

          {/* Longitudinal subtle row grid lines */}
          {Array.from({ length: heatmap.interiorRows - 1 }, (_, rIdx) => {
            const y = interiorY + ((rIdx + 1) * interiorH) / heatmap.interiorRows;
            return (
              <line
                key={rIdx}
                x1={mapX}
                y1={y}
                x2={mapX + mapW}
                y2={y}
                stroke="#FFFFFF"
                strokeOpacity={0.2}
                strokeWidth={0.5}
              />
            );
          })}

          {/* Interior CV window bounds */}
          <line
            x1={interiorStartSvgX}
            y1={interiorY}
            x2={interiorStartSvgX}
            y2={interiorY + interiorH}
            stroke="#18181B"
            strokeWidth={1}
            strokeDasharray="3 2"
            strokeOpacity={0.75}
          />
          <line
            x1={interiorEndSvgX}
            y1={interiorY}
            x2={interiorEndSvgX}
            y2={interiorY + interiorH}
            stroke="#18181B"
            strokeWidth={1}
            strokeDasharray="3 2"
            strokeOpacity={0.75}
          />

          {/* Bottom Headland (Cabeceira inferior) */}
          <rect
            x={mapX}
            y={interiorY + interiorH}
            width={mapW}
            height={botHeadlandH}
            fill="#E4E4EA"
            stroke="#A1A1AA"
            strokeWidth={0.7}
          />
          <text
            x={mapX + 6}
            y={interiorY + interiorH + 17}
            fontSize="7.5"
            fontWeight="700"
            fill="#3F3F46"
          >
            {sh.headlandLabel} (S)
          </text>

          {/* Refill Point Icon on Lower Headland */}
          <g transform={`translate(${mapX + mapW - 132}, ${interiorY + interiorH + 4})`}>
            <rect
              x={0}
              y={0}
              width={124}
              height={19}
              rx={2}
              fill="#FFFFFF"
              stroke="#2F7D32"
              strokeWidth={1}
            />
            <rect x={6} y={3.5} width={10} height={12} rx={1.5} fill="#2F7D32" />
            <circle cx={11} cy={9.5} r={2.2} fill="#FFFFFF" />
            <text x={22} y={12.5} fontSize="7.5" fontWeight="700" fill="#15803D">
              {sh.refillPointLabel}
            </text>
          </g>

          {/* Pass centerlines, P1..P4 badges, and alternating travel direction arrows */}
          {heatmap.passes.map((pass) => {
            const cx = toSvgX(pass.centerXM);
            const isUp = pass.direction === 'up';
            const arrowTop = interiorY + 24;
            const arrowBot = interiorY + interiorH - 20;

            return (
              <g key={pass.index}>
                <line
                  x1={cx}
                  y1={interiorY + 4}
                  x2={cx}
                  y2={interiorY + interiorH - 4}
                  stroke="#FFFFFF"
                  strokeWidth={1.4}
                  strokeOpacity={0.8}
                />
                <line
                  x1={cx}
                  y1={isUp ? arrowBot : arrowTop}
                  x2={cx}
                  y2={isUp ? arrowTop : arrowBot}
                  stroke="#18181B"
                  strokeWidth={1.6}
                />
                {isUp ? (
                  <polygon
                    points={`${cx},${arrowTop - 6} ${cx - 4.5},${arrowTop + 2} ${cx + 4.5},${arrowTop + 2}`}
                    fill="#18181B"
                  />
                ) : (
                  <polygon
                    points={`${cx},${arrowBot + 6} ${cx - 4.5},${arrowBot - 2} ${cx + 4.5},${arrowBot - 2}`}
                    fill="#18181B"
                  />
                )}

                <rect
                  x={cx - 13}
                  y={mapY + 5}
                  width={26}
                  height={16}
                  rx={2}
                  fill="#FFFFFF"
                  stroke="#27272A"
                  strokeWidth={1}
                />
                <text
                  x={cx}
                  y={mapY + 16}
                  textAnchor="middle"
                  fontSize="8.5"
                  fontWeight="700"
                  fill="#1A1A1A"
                >
                  {sh.passPrefix}
                  {pass.index}
                </text>
              </g>
            );
          })}

          {/* Total simulated swath width & fine grid resolution caption */}
          <text
            x={mapX + mapW / 2}
            y={18}
            textAnchor="middle"
            fontSize="8"
            fontWeight="700"
            fill="#1A1A1A"
          >
            {lang === 'pt'
              ? `Talhão: ${f(heatmap.totalWidthM, 1)} m · Passo grade: ${f(heatmap.dxStepM, 3)} m · w leque: ${f(heatmap.jetWidthM, 2)} m · Erro: ±${f(heatmap.erroGuiagemM, 2)} m`
              : `Swath: ${f(heatmap.totalWidthM, 1)} m · Grid step: ${f(heatmap.dxStepM, 3)} m · Fan w: ${f(heatmap.jetWidthM, 2)} m · Err: ±${f(heatmap.erroGuiagemM, 2)} m`}
          </text>

          {/* Left Y-axis orientation tag */}
          <text
            x={22}
            y={interiorY + interiorH / 2}
            textAnchor="middle"
            fontSize="7.5"
            fontWeight="600"
            fill="#555562"
            transform={`rotate(-90 22 ${interiorY + interiorH / 2})`}
          >
            {lang === 'pt' ? 'Sentido das passadas' : 'Pass direction'}
          </text>

          {/* Aligned Transverse Rate Profile (% target) */}
          <g>
            <rect
              x={mapX}
              y={profY}
              width={mapW}
              height={profH}
              fill="#FFFFFF"
              stroke="#D4D4DC"
              strokeWidth={1}
            />
            <line
              x1={mapX}
              y1={target100Y}
              x2={mapX + mapW}
              y2={target100Y}
              stroke="#2F7D32"
              strokeWidth={0.9}
              strokeDasharray="3 2"
            />
            <text
              x={mapX - 4}
              y={target100Y + 2.5}
              textAnchor="end"
              fontSize="6.5"
              fontWeight="700"
              fill="#2F7D32"
            >
              100%
            </text>
            <text
              x={mapX - 4}
              y={profY + 7}
              textAnchor="end"
              fontSize="6"
              fill="#6E6E7A"
            >
              {maxProfRate}%
            </text>
            <text
              x={mapX - 4}
              y={profY + profH}
              textAnchor="end"
              fontSize="6"
              fill="#6E6E7A"
            >
              0%
            </text>
            <polyline
              fill="none"
              stroke="#1A1A1A"
              strokeWidth={1.2}
              points={profilePoints.join(' ')}
            />
            <text
              x={mapX + 4}
              y={profY + 9}
              fontSize="6.5"
              fontWeight="600"
              fill="#555562"
            >
              {lang === 'pt'
                ? 'Perfil transversal (% do alvo, centro e junções P1-P4)'
                : 'Transverse rate profile (% of target, passes & junctions P1-P4)'}
            </text>
          </g>

          {/* Discrete Color Scale Legend inside SVG bottom strip */}
          <g transform="translate(46, 286)">
            <text x={0} y={11} fontSize="7.5" fontWeight="700" fill="#3F3F46">
              {sh.scaleTitle}
            </text>
            {HEATMAP_BANDS.map((band, idx) => {
              const bx = 56 + idx * 72;
              return (
                <g key={band.label} transform={`translate(${bx}, 1)`}>
                  <rect
                    x={0}
                    y={0}
                    width={12}
                    height={12}
                    rx={1.5}
                    fill={band.fill}
                    stroke="#27272A"
                    strokeWidth={0.5}
                  />
                  <text x={15} y={9.5} fontSize="7" fontWeight="600" fill="#1A1A1A">
                    {band.label}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>

        {/* Explicit Simulation Disclaimer */}
        <div className="px-2.5 py-1.5 bg-[#F6F6F8] border border-[#D4D4DC] rounded-[2px] flex items-center gap-2 text-[11px] text-[#3F3F46]">
          <Info className="w-3.5 h-3.5 text-[#555562] shrink-0" />
          <span className="font-medium">{sh.disclaimer}</span>
        </div>

        {/* Uniformity Metrics (Interior + Whole Field when distinct) */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          <div className="p-2 bg-[#F6F6F8] border border-[#E2E2E8] rounded-[2px]">
            <div className="text-[10px] text-[#555562] break-words">
              {sh.interiorCvLabel}
            </div>
            <div className="text-sm font-bold text-[#1A1A1A] tabular-nums mt-0.5">
              {f(heatmap.cvPct, 1)}%
            </div>
          </div>
          {cvDiffersFromTotal && (
            <div className="p-2 bg-[#F6F6F8] border border-[#E2E2E8] rounded-[2px]">
              <div className="text-[10px] text-[#555562] break-words">
                {sh.totalCvLabel}
              </div>
              <div className="text-sm font-bold text-[#1A1A1A] tabular-nums mt-0.5">
                {f(heatmap.totalCvPct, 1)}%
              </div>
            </div>
          )}
          <div className="p-2 bg-[#F6F6F8] border border-[#E2E2E8] rounded-[2px]">
            <div className="text-[10px] text-[#555562] break-words">
              {sh.meanRateLabel}
            </div>
            <div className="text-sm font-bold text-[#2F7D32] tabular-nums mt-0.5">
              {f(heatmap.meanPct, 1)}%
            </div>
          </div>
          <div className="p-2 bg-[#F6F6F8] border border-[#E2E2E8] rounded-[2px]">
            <div className="text-[10px] text-[#555562] break-words">
              {sh.minRateLabel}
            </div>
            <div className="text-sm font-bold text-[#1A1A1A] tabular-nums mt-0.5">
              {f(heatmap.minPct, 1)}%
            </div>
          </div>
          <div className="p-2 bg-[#F6F6F8] border border-[#E2E2E8] rounded-[2px]">
            <div className="text-[10px] text-[#555562] break-words">
              {sh.maxRateLabel}
            </div>
            <div className="text-sm font-bold text-[#1A1A1A] tabular-nums mt-0.5">
              {f(heatmap.maxPct, 1)}%
            </div>
          </div>
        </div>

        {/* Purely Descriptive Side-by-Side Comparison with Sensitive Paper CV */}
        <div className="border border-[#E2E2E8] rounded-[2px] overflow-hidden">
          <div className="px-3 py-1.5 bg-[#F6F6F8] border-b border-[#E2E2E8] text-[11px] font-semibold text-[#1A1A1A]">
            {sh.comparisonTitle}
          </div>
          <div className="divide-y divide-[#E2E2E8] text-xs">
            <div className="px-3 py-1.5 flex items-center justify-between gap-3 bg-[#FFFFFF]">
              <span className="text-[#555562]">{sh.simCvRow}</span>
              <span className="font-semibold text-[#1A1A1A] tabular-nums">
                {f(heatmap.cvPct, 1)}%
              </span>
            </div>
            {cvDiffersFromTotal && (
              <div className="px-3 py-1.5 flex items-center justify-between gap-3 bg-[#FFFFFF]">
                <span className="text-[#555562]">{sh.simTotalCvRow}</span>
                <span className="font-semibold text-[#1A1A1A] tabular-nums">
                  {f(heatmap.totalCvPct, 1)}%
                </span>
              </div>
            )}
            <div className="px-3 py-1.5 flex items-center justify-between gap-3 bg-[#FFFFFF]">
              <span className="text-[#555562]">{sh.paperCvRow}</span>
              <span className="font-semibold text-[#1A1A1A] tabular-nums">
                {paperHasValidCv
                  ? `${f(dropletUniformity.densityCvPct, 1)}% (${dropletUniformity.fieldSampleCount} ${lang === 'pt' ? 'cartões' : 'cards'})`
                  : sh.paperUnavailable}
              </span>
            </div>
          </div>
          <div className="px-3 py-1.5 bg-[#FAFAFC] border-t border-[#E2E2E8] text-[10px] text-[#555562]">
            {sh.comparisonNote}
          </div>
        </div>
      </div>
    </div>
  );
};
