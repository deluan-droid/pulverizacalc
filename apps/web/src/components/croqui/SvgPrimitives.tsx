import React, { useId } from 'react';

export const CadGridDefs: React.FC<{ prefix?: string }> = ({
  prefix = 'pc',
}) => (
  <defs>
    <pattern
      id={`${prefix}CadGrid`}
      width="20"
      height="20"
      patternUnits="userSpaceOnUse"
    >
      <path
        d="M 20 0 L 0 0 0 20"
        fill="none"
        stroke="#EFEFF4"
        strokeWidth="0.7"
      />
    </pattern>
    {/* Subtle technical shading gradients & soft contact shadow */}
    <linearGradient id={`${prefix}GradGreen`} x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor="#388E3C" />
      <stop offset="55%" stopColor="#2E7D32" />
      <stop offset="100%" stopColor="#225F26" />
    </linearGradient>
    <linearGradient id={`${prefix}GradTankDark`} x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor="#9CA3AF" />
      <stop offset="45%" stopColor="#6B7280" />
      <stop offset="100%" stopColor="#4B5563" />
    </linearGradient>
    <linearGradient id={`${prefix}GradTankWhite`} x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor="#FFFFFF" />
      <stop offset="58%" stopColor="#F1F5F9" />
      <stop offset="100%" stopColor="#CBD5E1" />
    </linearGradient>
    <linearGradient id={`${prefix}GradGlass`} x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="#1E293B" />
      <stop offset="55%" stopColor="#0F172A" />
      <stop offset="100%" stopColor="#1E293B" />
    </linearGradient>
    <linearGradient id={`${prefix}GradMetal`} x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor="#E4E4E7" />
      <stop offset="55%" stopColor="#A1A1AA" />
      <stop offset="100%" stopColor="#52525B" />
    </linearGradient>
    <radialGradient id={`${prefix}SoftShadow`} cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="#18181B" stopOpacity="0.22" />
      <stop offset="70%" stopColor="#18181B" stopOpacity="0.09" />
      <stop offset="100%" stopColor="#18181B" stopOpacity="0" />
    </radialGradient>
    <marker
      id={`${prefix}ArrowGray`}
      markerWidth="6"
      markerHeight="6"
      refX="5"
      refY="3"
      orient="auto"
    >
      <path d="M0,0 L6,3 L0,6 Z" fill="#52525B" />
    </marker>
    <marker
      id={`${prefix}ArrowGreen`}
      markerWidth="6"
      markerHeight="6"
      refX="5"
      refY="3"
      orient="auto"
    >
      <path d="M0,0 L6,3 L0,6 Z" fill="#2F7D32" />
    </marker>
    <marker
      id={`${prefix}ArrowStartGray`}
      markerWidth="6"
      markerHeight="6"
      refX="1"
      refY="3"
      orient="auto"
    >
      <path d="M6,0 L0,3 L6,6 Z" fill="#52525B" />
    </marker>
    <marker
      id={`${prefix}ArrowStartGreen`}
      markerWidth="6"
      markerHeight="6"
      refX="1"
      refY="3"
      orient="auto"
    >
      <path d="M6,0 L0,3 L6,6 Z" fill="#2F7D32" />
    </marker>
  </defs>
);

export const CadDimH: React.FC<{
  x1: number;
  x2: number;
  y: number;
  anchorY1?: number;
  anchorY2?: number;
  label: string;
  active?: boolean;
  labelPlacement?: 'inline' | 'above' | 'below';
}> = ({
  x1,
  x2,
  y,
  anchorY1,
  anchorY2,
  label,
  active = false,
  labelPlacement = 'inline',
}) => {
  const stroke = active ? '#2F7D32' : '#52525B';
  const textFill = active ? '#15803D' : '#1A1A1A';
  const midX = (x1 + x2) / 2;
  const estW = Math.max(28, label.length * 5.4 + 12);
  const sign1 = anchorY1 !== undefined ? (y >= anchorY1 ? 1 : -1) : 1;
  const sign2 = anchorY2 !== undefined ? (y >= anchorY2 ? 1 : -1) : 1;
  const labelY =
    labelPlacement === 'above'
      ? y - 5
      : labelPlacement === 'below'
        ? y + 10
        : y + 3;

  return (
    <g>
      {anchorY1 !== undefined && (
        <line
          x1={x1}
          y1={anchorY1}
          x2={x1}
          y2={y + sign1 * 4}
          stroke="#71717A"
          strokeWidth={0.75}
        />
      )}
      {anchorY2 !== undefined && (
        <line
          x1={x2}
          y1={anchorY2}
          x2={x2}
          y2={y + sign2 * 4}
          stroke="#71717A"
          strokeWidth={0.75}
        />
      )}
      <line
        x1={x1 + 1.5}
        y1={y}
        x2={x2 - 1.5}
        y2={y}
        stroke={stroke}
        strokeWidth={1.05}
        markerStart={active ? 'url(#pcArrowStartGreen)' : 'url(#pcArrowStartGray)'}
        markerEnd={active ? 'url(#pcArrowGreen)' : 'url(#pcArrowGray)'}
      />
      {labelPlacement === 'inline' && (
        <rect
          x={midX - estW / 2}
          y={y - 6}
          width={estW}
          height={12}
          fill="#FAFAFC"
        />
      )}
      <text
        x={midX}
        y={labelY}
        textAnchor="middle"
        fontSize="8.3"
        fontWeight="700"
        fill={textFill}
      >
        {label}
      </text>
    </g>
  );
};

export const CadDimV: React.FC<{
  x: number;
  y1: number;
  y2: number;
  anchorX1?: number;
  anchorX2?: number;
  label: string;
  labelSide?: 'left' | 'right';
  active?: boolean;
}> = ({
  x,
  y1,
  y2,
  anchorX1,
  anchorX2,
  label,
  labelSide = 'right',
  active = false,
}) => {
  const stroke = active ? '#2F7D32' : '#52525B';
  const textFill = active ? '#15803D' : '#1A1A1A';
  const midY = (y1 + y2) / 2;
  const s1 = anchorX1 !== undefined ? (x >= anchorX1 ? 1 : -1) : 1;
  const s2 = anchorX2 !== undefined ? (x >= anchorX2 ? 1 : -1) : 1;
  const estW = Math.max(26, label.length * 4.5 + 6);
  const textX = labelSide === 'left' ? x - 4 : x + 4;

  return (
    <g>
      {anchorX1 !== undefined && (
        <line
          x1={anchorX1}
          y1={y1}
          x2={x + s1 * 4}
          y2={y1}
          stroke="#71717A"
          strokeWidth={0.75}
        />
      )}
      {anchorX2 !== undefined && (
        <line
          x1={anchorX2}
          y1={y2}
          x2={x + s2 * 4}
          y2={y2}
          stroke="#71717A"
          strokeWidth={0.75}
        />
      )}
      <line
        x1={x}
        y1={y1 + 1.5}
        x2={x}
        y2={y2 - 1.5}
        stroke={stroke}
        strokeWidth={1.05}
        markerStart={active ? 'url(#pcArrowStartGreen)' : 'url(#pcArrowStartGray)'}
        markerEnd={active ? 'url(#pcArrowGreen)' : 'url(#pcArrowGray)'}
      />
      <rect
        x={labelSide === 'left' ? textX - estW + 2 : textX - 2}
        y={midY - 6}
        width={estW + 4}
        height={12}
        fill="#FAFAFC"
        fillOpacity={0.94}
      />
      <text
        x={textX}
        y={midY + 3}
        textAnchor={labelSide === 'left' ? 'end' : 'start'}
        fontSize="7.9"
        fontWeight="700"
        fill={textFill}
      >
        {label}
      </text>
    </g>
  );
};

export const CalloutBadge: React.FC<{
  x: number;
  y: number;
  num: number;
  active?: boolean;
  leaderTo?: [number, number];
}> = ({ x, y, num, active, leaderTo }) => (
  <g>
    {leaderTo && (
      <g>
        <line
          x1={x}
          y1={y}
          x2={leaderTo[0]}
          y2={leaderTo[1]}
          stroke={active ? '#2F7D32' : '#71717A'}
          strokeWidth={1}
          strokeDasharray="2 1.5"
        />
        <circle
          cx={leaderTo[0]}
          cy={leaderTo[1]}
          r={2}
          fill={active ? '#2F7D32' : '#52525B'}
        />
      </g>
    )}
    <g transform={`translate(${x}, ${y})`}>
      <circle
        cx={0}
        cy={0}
        r={9.5}
        fill={active ? '#2F7D32' : '#FFFFFF'}
        stroke="#2F7D32"
        strokeWidth={1.5}
      />
      <text
        x={0}
        y={3.5}
        textAnchor="middle"
        fontSize="9.5"
        fontWeight="700"
        fill={active ? '#FFFFFF' : '#2F7D32'}
      >
        {num}
      </text>
    </g>
  </g>
);

/**
 * Computes evenly spaced crop row X positions across [xStart, xEnd].
 * When `cx` and `alignTrackHalf` are provided, chooses symmetric row phase (0 or step/2)
 * so wheel tracks at `cx ± alignTrackHalf` sit cleanly in the bare soil inter-rows.
 */
export function computeCropRowPositions(
  xStart: number,
  xEnd: number,
  step: number,
  cx?: number,
  alignTrackHalf?: number
): number[] {
  const safeStep = Math.max(8, step);
  const rows: number[] = [];

  if (cx !== undefined) {
    let useHalfPhase = true;
    if (alignTrackHalf !== undefined && alignTrackHalf > 0) {
      const nOpt = Math.max(1, Math.round((alignTrackHalf * 2) / safeStep));
      useHalfPhase = nOpt % 2 === 0;
    }

    const startOffset = useHalfPhase ? safeStep / 2 : 0;
    if (!useHalfPhase && cx >= xStart && cx <= xEnd) {
      rows.push(cx);
    }
    for (let d = startOffset > 0 ? startOffset : safeStep; d <= Math.max(cx - xStart, xEnd - cx); d += safeStep) {
      if (cx - d >= xStart) rows.push(cx - d);
      if (cx + d <= xEnd) rows.push(cx + d);
    }
    return rows.sort((a, b) => a - b);
  }

  for (let x = xStart; x <= xEnd; x += safeStep) {
    rows.push(x);
  }
  return rows;
}

/**
 * Pure deterministic integer hash returning [0, 1) for stable botanical variation across renders.
 */
export function hashUnit(a: number, b = 0): number {
  let h = (Math.round(a * 100) * 374761393 + Math.round(b * 100) * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h = h ^ (h >>> 16);
  return (h >>> 0) / 4294967295;
}

const LEAF_GREENS = ['#2E7D32', '#388E3C', '#43A047', '#4CAF50', '#558B2F'] as const;

/**
 * Top-down botanical rosette (6 to 9 oval/lanceolate pointed leaves with midrib veins,
 * deterministic rotation/size/green-tone variation, NO '+' crosses or generic circles).
 */
export const TopDownPlantRosette: React.FC<{
  x: number;
  y: number;
  radius: number;
  seed: number;
}> = ({ x, y, radius, seed }) => {
  const leafCount = 6 + Math.floor(hashUnit(seed, 1) * 4); // 6..9 leaves
  const baseRot = hashUnit(seed, 2) * 360;
  const sizeScale = 0.85 + hashUnit(seed, 3) * 0.3;
  const r = Math.max(3.2, radius * sizeScale);
  const leaves = Array.from({ length: leafCount }, (_, i) => {
    const ang = baseRot + (i * 360) / leafCount + (hashUnit(seed, 10 + i) - 0.5) * 26;
    const len = r * (0.76 + hashUnit(seed, 30 + i) * 0.44);
    const wid = len * (0.31 + hashUnit(seed, 50 + i) * 0.14);
    const fill = LEAF_GREENS[Math.floor(hashUnit(seed, 70 + i) * LEAF_GREENS.length)];
    return { ang, len, wid, fill };
  });

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`}>
      {/* Subtle soil shadow under rosette */}
      <ellipse cx={0.4} cy={0.6} rx={r * 0.72} ry={r * 0.58} fill="#D6CBB8" fillOpacity={0.55} />
      {leaves.map((lf, idx) => (
        <g key={`lf-${idx}`} transform={`rotate(${lf.ang.toFixed(1)})`}>
          <path
            d={`M 0,0 C ${(lf.len * 0.3).toFixed(2)},${(-lf.wid).toFixed(2)} ${(lf.len * 0.72).toFixed(2)},${(-lf.wid * 0.72).toFixed(2)} ${lf.len.toFixed(2)},0 C ${(lf.len * 0.72).toFixed(2)},${(lf.wid * 0.72).toFixed(2)} ${(lf.len * 0.3).toFixed(2)},${lf.wid.toFixed(2)} 0,0 Z`}
            fill={lf.fill}
            fillOpacity={0.86}
            stroke="#1B5E20"
            strokeWidth={0.42}
          />
          <line
            x1={lf.len * 0.14}
            y1={0}
            x2={lf.len * 0.86}
            y2={0}
            stroke="#1B5E20"
            strokeWidth={0.38}
            strokeOpacity={0.75}
          />
        </g>
      ))}
      {/* Inner crown & bud */}
      <circle cx={0} cy={0} r={Math.max(0.85, r * 0.17)} fill="#1B5E20" />
    </g>
  );
};

/**
 * Individual botanical agricultural plant (Frontal/Lateral/Rear):
 * - deterministic height (±10%), stem lean, leaf count (4..7), and green shade variation (NO clones!)
 * - tapered central stem + alternating oval/lanceolate leaves with midrib veins
 * - canopy spread strictly capped below row step so bare brown soil remains visible between rows
 */
export const SingleCropPlant: React.FC<{
  x: number;
  ySoil: number;
  height: number;
  maxHalfWidth: number;
  variant?: number;
}> = ({ x, ySoil, height, maxHalfWidth, variant = 0 }) => {
  const seed = Math.round(x * 7 + variant * 29);
  const hFactor = 0.9 + hashUnit(seed, 1) * 0.2; // ±10% height variation
  const h = Math.max(8, height * hFactor);
  const w = Math.max(3.6, Math.min(maxHalfWidth, h * (0.42 + hashUnit(seed, 2) * 0.1)));
  const leanDeg = (hashUnit(seed, 3) - 0.5) * 9; // -4.5°..+4.5° natural stem tilt
  const leafCount = 4 + Math.floor(hashUnit(seed, 4) * 4); // 4..7 leaves along stem
  const startSide = hashUnit(seed, 5) > 0.5 ? 1 : -1;

  const leaves = Array.from({ length: leafCount }, (_, i) => {
    const side = i % 2 === 0 ? startSide : -startSide;
    const t = 0.22 + (i / (leafCount + 0.35)) * 0.66;
    const yBase = -h * t;
    const spanRatio = (1 - t * 0.36) * (0.78 + hashUnit(seed, 10 + i) * 0.28);
    const lx = side * w * spanRatio;
    const lyTip = yBase - h * (0.02 + hashUnit(seed, 20 + i) * 0.11);
    const arch = h * (0.1 + hashUnit(seed, 30 + i) * 0.05);
    const fill = LEAF_GREENS[Math.floor(hashUnit(seed, 40 + i) * LEAF_GREENS.length)];
    return { side, yBase, lx, lyTip, arch, fill };
  });

  return (
    <g transform={`translate(${x.toFixed(1)}, ${ySoil}) rotate(${leanDeg.toFixed(1)})`}>
      {/* Basal root crown / soil mound */}
      <path d={`M ${(-w * 0.42).toFixed(1)},0 Q 0,-1.8 ${(w * 0.42).toFixed(1)},0`} fill="#CBBFA9" />
      {/* Tapered central stem */}
      <path
        d={`M -0.75,0 L -0.35,${(-h * 0.92).toFixed(1)} L 0,${(-h).toFixed(1)} L 0.35,${(-h * 0.92).toFixed(1)} L 0.75,0 Z`}
        fill="#1B5E20"
      />
      {/* Alternating oval/lanceolate leaves with midrib veins */}
      {leaves.map((lf, idx) => (
        <g key={`pl-lf-${idx}`}>
          <path
            d={`M ${(lf.side * 0.35).toFixed(2)},${lf.yBase.toFixed(1)} C ${(lf.lx * 0.42).toFixed(1)},${(lf.yBase - lf.arch).toFixed(1)} ${(lf.lx * 0.85).toFixed(1)},${(lf.lyTip - lf.arch * 0.35).toFixed(1)} ${lf.lx.toFixed(1)},${lf.lyTip.toFixed(1)} C ${(lf.lx * 0.62).toFixed(1)},${(lf.lyTip + lf.arch * 0.55).toFixed(1)} ${(lf.lx * 0.24).toFixed(1)},${(lf.yBase + lf.arch * 0.35).toFixed(1)} ${(lf.side * 0.35).toFixed(2)},${lf.yBase.toFixed(1)} Z`}
            fill={lf.fill}
            fillOpacity={0.86}
            stroke="#1B5E20"
            strokeWidth={0.62}
          />
          <line
            x1={lf.side * 0.5}
            y1={lf.yBase}
            x2={lf.lx * 0.84}
            y2={lf.lyTip + (lf.yBase - lf.lyTip) * 0.14}
            stroke="#1B5E20"
            strokeWidth={0.42}
            strokeOpacity={0.7}
          />
        </g>
      ))}
      {/* Emerging apical twin leaves */}
      <path
        d={`M 0,${(-h * 0.9).toFixed(1)} C ${(-w * 0.24).toFixed(1)},${(-h * 1.03).toFixed(1)} ${(-w * 0.42).toFixed(1)},${(-h * 1.0).toFixed(1)} ${(-w * 0.38).toFixed(1)},${(-h * 0.93).toFixed(1)} C ${(-w * 0.2).toFixed(1)},${(-h * 0.89).toFixed(1)} -0.1,${(-h * 0.9).toFixed(1)} 0,${(-h * 0.9).toFixed(1)} Z`}
        fill="#66BB6A"
        stroke="#1B5E20"
        strokeWidth={0.55}
      />
      <path
        d={`M 0,${(-h * 0.93).toFixed(1)} C ${(w * 0.2).toFixed(1)},${(-h * 1.04).toFixed(1)} ${(w * 0.36).toFixed(1)},${(-h * 0.99).toFixed(1)} ${(w * 0.32).toFixed(1)},${(-h * 0.92).toFixed(1)} C ${(w * 0.16).toFixed(1)},${(-h * 0.89).toFixed(1)} 0.1,${(-h * 0.92).toFixed(1)} 0,${(-h * 0.93).toFixed(1)} Z`}
        fill="#43A047"
        stroke="#1B5E20"
        strokeWidth={0.55}
      />
    </g>
  );
};

/** Um eixo em pixels: meia bitola, largura do pneu e se pega a linha da cultura (vem do motor). */
export interface EixoPx {
  half: number;
  width: number;
  risk: boolean;
}

/** Linhas da cultura sob os pneus dos eixos com sobreposição: posição da linha -> largura do pneu. */
export function linhasSobPneus(rows: number[], cx: number, eixos: (EixoPx | null | undefined)[]): Map<number, number> {
  const linhas = new Map<number, number>();
  for (const e of eixos) {
    if (!e?.risk || rows.length === 0) continue;
    for (const wx of [cx - e.half, cx + e.half]) {
      const sob = rows.filter((r) => Math.abs(r - wx) <= e.width / 2 + 0.6);
      if (sob.length === 0) sob.push(rows.reduce((m, r) => (Math.abs(r - wx) < Math.abs(m - wx) ? r : m)));
      for (const r of sob) linhas.set(r, Math.max(e.width, linhas.get(r) ?? 0));
    }
  }
  return linhas;
}

/** Variáveis lidas pelas animações do index.css: --p é o percurso (px) de uma volta do laço. */
export const percurso = (px: number) => ({ '--p': px }) as React.CSSProperties;

/** Quantas plantas diferentes antes de o cenário repetir, na vista lateral e na superior. */
const REPETE_LATERAL = 12;
export const REPETE_SUPERIOR = 4;

export const CropCanopyRow: React.FC<{
  ySoil: number;
  xStart?: number;
  xEnd?: number;
  step?: number;
  height?: number;
  cx?: number;
  alignTrackHalf?: number;
  tireWidthPx?: number;
  hasCrushingRisk?: boolean;
  frontAxle?: EixoPx | null;
  /** Vista lateral: as plantas podem correr para trás quando o desenho está em movimento. */
  rola?: boolean;
  /** Vista de frente ou de trás em movimento: as linhas sob o pneu são desenhadas por PlantasSobPneu. */
  semLinhasPisadas?: boolean;
  /** x do pneu que pega a linha: a planta fica em pé à direita dele e deitada à esquerda. */
  tombaEm?: number | undefined;
}> = ({
  ySoil,
  xStart = 18,
  xEnd = 422,
  step = 22,
  height = 14,
  cx,
  alignTrackHalf,
  tireWidthPx,
  hasCrushingRisk = false,
  frontAxle,
  rola = false,
  semLinhasPisadas = false,
  tombaEm,
}) => {
  const idRecorte = useId();
  const plants = computeCropRowPositions(xStart, xEnd, step, cx, alignTrackHalf);
  const maxHalfW = Math.max(3.6, Math.min(11, step * 0.31));
  const passo = Math.max(8, step);
  // [nome, x inicial, x final, deitada, opacidade]; "fundo" são as outras linhas, que ninguém pisa
  const camadas: [string, number, number, boolean, number][] =
    tombaEm === undefined
      ? [['todas', xStart - 12, xEnd + 12, false, 1]]
      : [
          ['fundo', xStart - 12, xEnd + 12, false, 0.3],
          ['deitadas', xStart - 12, tombaEm, true, 1],
          ['em-pe', tombaEm, xEnd + 12, false, 1],
        ];
  const tw = Math.max(4.5, Math.min(36, tireWidthPx ?? 12));
  const halfTw = tw / 2;

  const overlappedRows =
    cx !== undefined && alignTrackHalf !== undefined && alignTrackHalf > 0
      ? linhasSobPneus(plants, cx, [{ half: alignTrackHalf, width: tw, risk: hasCrushingRisk }, frontAxle])
      : new Map<number, number>();

  return (
    <g>
      {/* Bare earthy agricultural soil horizon */}
      <rect
        x={xStart - 12}
        y={ySoil}
        width={xEnd - xStart + 24}
        height={11}
        fill="#EAE3D4"
      />
      <line
        x1={xStart - 12}
        y1={ySoil}
        x2={xEnd + 12}
        y2={ySoil}
        stroke="#78716C"
        strokeWidth={1.2}
      />
      {/* Parametric tire footprint compaction zone on bare soil */}
      {cx !== undefined && alignTrackHalf !== undefined && alignTrackHalf > 0 && (
        <g>
          {/* Left tire footprint */}
          <rect
            x={cx - alignTrackHalf - halfTw}
            y={ySoil}
            width={tw}
            height={3.8}
            fill={hasCrushingRisk ? '#DC2626' : '#CFC4AE'}
            fillOpacity={hasCrushingRisk ? 0.35 : 1}
            stroke={hasCrushingRisk ? '#DC2626' : '#9E927A'}
            strokeWidth={hasCrushingRisk ? 0.9 : 0.6}
          />
          {/* Right tire footprint */}
          <rect
            x={cx + alignTrackHalf - halfTw}
            y={ySoil}
            width={tw}
            height={3.8}
            fill={hasCrushingRisk ? '#DC2626' : '#CFC4AE'}
            fillOpacity={hasCrushingRisk ? 0.35 : 1}
            stroke={hasCrushingRisk ? '#DC2626' : '#9E927A'}
            strokeWidth={hasCrushingRisk ? 0.9 : 0.6}
          />
          {/* Subtle tread compaction grooves */}
          {[-tw * 0.28, 0, tw * 0.28].map((dx, i) => (
            <g key={`groove-${i}`}>
              <line
                x1={cx - alignTrackHalf + dx}
                y1={ySoil + 0.8}
                x2={cx - alignTrackHalf + dx}
                y2={ySoil + 3.2}
                stroke="#A89A80"
                strokeWidth={0.7}
              />
              <line
                x1={cx + alignTrackHalf + dx}
                y1={ySoil + 0.8}
                x2={cx + alignTrackHalf + dx}
                y2={ySoil + 3.2}
                stroke="#A89A80"
                strokeWidth={0.7}
              />
            </g>
          ))}
          {/* Tire footprint tick markers */}
          <line
            x1={cx - alignTrackHalf - halfTw}
            y1={ySoil + 4}
            x2={cx - alignTrackHalf - halfTw}
            y2={ySoil + 7.5}
            stroke="#78716C"
            strokeWidth={0.75}
          />
          <line
            x1={cx - alignTrackHalf + halfTw}
            y1={ySoil + 4}
            x2={cx - alignTrackHalf + halfTw}
            y2={ySoil + 7.5}
            stroke="#78716C"
            strokeWidth={0.75}
          />
          <line
            x1={cx + alignTrackHalf - halfTw}
            y1={ySoil + 4}
            x2={cx + alignTrackHalf - halfTw}
            y2={ySoil + 7.5}
            stroke="#78716C"
            strokeWidth={0.75}
          />
          <line
            x1={cx + alignTrackHalf + halfTw}
            y1={ySoil + 4}
            x2={cx + alignTrackHalf + halfTw}
            y2={ySoil + 7.5}
            stroke="#78716C"
            strokeWidth={0.75}
          />
        </g>
      )}
      {!rola && (
        <g>
      {/* Soil clods / texture */}
      {plants.map((px, i) => (
        <circle
          key={`clod-${px}`}
          cx={px + (i % 2 === 0 ? 5 : -4)}
          cy={ySoil + 5}
          r={1.05}
          fill="#A1937C"
        />
      ))}
        </g>
      )}
      {/* Translucent red overlap highlighting on affected crop rows */}
      {plants.map((px) => {
        const larguraPneu = overlappedRows.get(px);
        if (larguraPneu === undefined || semLinhasPisadas) return null;
        return (
          <g key={`overlap-band-${px}`}>
            <rect
              x={px - Math.max(5.5, larguraPneu * 0.36)}
              y={ySoil - height - 3.5}
              width={Math.max(11, larguraPneu * 0.72)}
              height={height + 5.5}
              rx={1.5}
              fill="#DC2626"
              fillOpacity={0.25}
              stroke="#DC2626"
              strokeWidth={1.15}
              strokeDasharray="2.5 1.5"
            />
            {/* Warning indicator pin */}
            <circle cx={px} cy={ySoil - height - 6.5} r={2.2} fill="#DC2626" />
            <line x1={px} y1={ySoil - height - 5} x2={px} y2={ySoil - height - 3.5} stroke="#DC2626" strokeWidth={1} />
          </g>
        );
      })}
      {/* Plantas: fixas, ou em laço contínuo quando o cenário rola */}
      {rola ? (
        <g>
          {camadas.map(([nome, x1, x2, deitada, opacidade]) => (
            <g key={nome} clipPath={`url(#${idRecorte}${nome})`} opacity={opacidade}>
              <clipPath id={`${idRecorte}${nome}`}>
                <rect x={x1} y={0} width={Math.max(0, x2 - x1)} height={ySoil + 11} />
              </clipPath>
              <g className="cenario-x" style={percurso(REPETE_LATERAL * passo)}>
                {Array.from({ length: plants.length + REPETE_LATERAL }, (_, i) => {
                  const k = i % REPETE_LATERAL;
                  const fundo = nome === 'fundo';
                  return (
                    <g key={i} transform={`translate(${xStart + i * passo + (fundo ? passo / 2 : 0)}, ${fundo ? -2 : 0})`}>
                      {!fundo && <circle cx={k % 2 === 0 ? 5 : -4} cy={ySoil + 5} r={1.05} fill="#A1937C" />}
                      <g transform={deitada ? `rotate(${76 + (k % 4) * 3}, 0, ${ySoil})` : undefined}>
                        <SingleCropPlant
                          x={0}
                          ySoil={ySoil}
                          height={height * (deitada ? 0.92 : 1)}
                          maxHalfWidth={maxHalfW * (deitada ? 0.6 : 1)}
                          variant={k * 7 + 1}
                        />
                      </g>
                    </g>
                  );
                })}
              </g>
            </g>
          ))}
        </g>
      ) : (
        plants.map((px, idx) => semLinhasPisadas && overlappedRows.has(px) ? null : (
          <SingleCropPlant key={px} x={px} ySoil={ySoil} height={height} maxHalfWidth={maxHalfW} variant={idx} />
        ))
      )}
    </g>
  );
};

export const SprayFanWithDroplets: React.FC<{
  x: number;
  yTop: number;
  yBottom: number;
  halfWidth: number;
  highlight?: boolean;
}> = ({ x, yTop, yBottom, halfWidth, highlight = false }) => {
  const h = yBottom - yTop;
  return (
    <g>
      {/* Outer spray envelope */}
      <polygon
        points={`${x},${yTop} ${x - halfWidth},${yBottom} ${x + halfWidth},${yBottom}`}
        fill="#2F7D32"
        fillOpacity={highlight ? 0.2 : 0.11}
        stroke="#2F7D32"
        strokeOpacity={highlight ? 0.8 : 0.45}
        strokeWidth={highlight ? 1 : 0.75}
        strokeDasharray="3 2"
      />
      {/* Inner core cone */}
      <polygon
        points={`${x},${yTop} ${x - halfWidth * 0.48},${yBottom} ${x + halfWidth * 0.48},${yBottom}`}
        fill="#2F7D32"
        fillOpacity={highlight ? 0.14 : 0.08}
      />
      {/* Micro-droplets */}
      <circle cx={x} cy={yTop + h * 0.28} r={0.9} fill="#2F7D32" fillOpacity={0.65} />
      <circle cx={x - halfWidth * 0.25} cy={yTop + h * 0.52} r={1} fill="#2F7D32" fillOpacity={0.6} />
      <circle cx={x + halfWidth * 0.22} cy={yTop + h * 0.58} r={0.9} fill="#2F7D32" fillOpacity={0.6} />
      <circle cx={x - halfWidth * 0.45} cy={yTop + h * 0.78} r={1.1} fill="#2F7D32" fillOpacity={0.55} />
      <circle cx={x + halfWidth * 0.05} cy={yTop + h * 0.8} r={1} fill="#2F7D32" fillOpacity={0.65} />
      <circle cx={x + halfWidth * 0.46} cy={yTop + h * 0.84} r={1.1} fill="#2F7D32" fillOpacity={0.55} />
    </g>
  );
};

/**
 * Recognizable high-clearance self-propelled agricultural sprayer:
 * tall/narrow big agricultural tires front & rear with deep chevron lugs,
 * steel rims, hubs with lug bolts, curved fenders, high axles/drop struts,
 * cab access ladder, operator cab, tank with sight-gauge, pump, and mast.
 * Local footprint: x ≈ 2..136, y = 2..112 (ground line at y = 112).
 */
export const SprayerMachineProfile: React.FC<{
  x: number;
  y: number;
  scale?: number;
  tankLabel?: string;
  facing?: 'left' | 'right';
}> = ({ x, y, scale = 1, tankLabel, facing = 'left' }) => {
  const wheelCenters = [26, 108];
  const lugAngles = Array.from({ length: 16 }, (_, i) => i * 22.5);
  const boltAngles = [0, 60, 120, 180, 240, 300];
  const labelX = facing === 'right' ? 132 - 84 : 84;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <g transform={facing === 'right' ? 'translate(132, 0) scale(-1, 1)' : undefined}>
      {/* Main steel high-clearance chassis rail */}
      <rect
        x={10}
        y={46}
        width={112}
        height={8}
        rx={1}
        fill="#52525B"
        stroke="#27272A"
        strokeWidth={1.1}
      />

      {/* High-clearance axles & vertical drop-box leg struts */}
      <rect x={22} y={54} width={8} height={33} fill="#71717A" stroke="#27272A" strokeWidth={1} />
      <rect x={104} y={54} width={8} height={33} fill="#71717A" stroke="#27272A" strokeWidth={1} />
      {/* Diagonal axle gussets */}
      <line x1={30} y1={62} x2={44} y2={54} stroke="#3F3F46" strokeWidth={1.4} />
      <line x1={104} y1={62} x2={90} y2={54} stroke="#3F3F46" strokeWidth={1.4} />

      {/* Curved wheel fenders (para-lamas) */}
      {wheelCenters.map((wx) => (
        <path
          key={`fender-${wx}`}
          d={`M ${wx - 22},66 A 28,28 0 0 1 ${wx + 22},66`}
          fill="none"
          stroke="#27272A"
          strokeWidth={2.6}
          strokeLinecap="round"
        />
      ))}

      {/* Cab Access Ladder (escada de acesso à cabine) between front and rear wheels */}
      <g>
        <line x1={55} y1={46} x2={55} y2={82} stroke="#27272A" strokeWidth={1.4} />
        <line x1={65} y1={46} x2={65} y2={82} stroke="#27272A" strokeWidth={1.4} />
        {/* Handrail */}
        <path
          d="M 55,46 L 55,34 L 51,34"
          fill="none"
          stroke="#3F3F46"
          strokeWidth={1}
        />
        {[53, 60, 67, 74, 81].map((ry) => (
          <line
            key={`rung-${ry}`}
            x1={55}
            y1={ry}
            x2={65}
            y2={ry}
            stroke="#52525B"
            strokeWidth={1.2}
          />
        ))}
      </g>

      {/* Operator Cab */}
      <path
        d="M14,46 L14,18 L26,6 L52,6 L54,46 Z"
        fill="#FFFFFF"
        stroke="#27272A"
        strokeWidth={1.3}
      />
      {/* Cab glass (flat tinted fill) */}
      <path
        d="M18,32 L18,19 L27,10 L48,10 L48,32 Z"
        fill="#E2E8F0"
        stroke="#52525B"
        strokeWidth={0.9}
      />
      {/* Cab door seam & side mirror */}
      <line x1={35} y1={10} x2={35} y2={45} stroke="#71717A" strokeWidth={0.8} />
      <line x1={14} y1={18} x2={7} y2={16} stroke="#3F3F46" strokeWidth={1} />
      <rect x={4} y={13} width={4} height={7} rx={0.5} fill="#3F3F46" />
      {/* Cab roof beacon */}
      <rect x={30} y={2.5} width={7} height={3.5} rx={1} fill="#D97706" />

      {/* Main Chemical Tank with liquid level & sight-gauge */}
      <rect
        x={60}
        y={11}
        width={54}
        height={35}
        rx={3}
        fill="#FFFFFF"
        stroke="#27272A"
        strokeWidth={1.3}
      />
      {/* Tank liquid fill */}
      <rect
        x={61.5}
        y={23}
        width={51}
        height={21.5}
        rx={1.5}
        fill="#2F7D32"
        fillOpacity={0.18}
      />
      <line x1={61.5} y1={23} x2={112.5} y2={23} stroke="#2F7D32" strokeWidth={1.1} />
      {/* Tank straps */}
      <line x1={74} y1={11} x2={74} y2={46} stroke="#71717A" strokeWidth={1.1} />
      <line x1={98} y1={11} x2={98} y2={46} stroke="#71717A" strokeWidth={1.1} />
      {/* Sight gauge */}
      <rect x={106} y={15} width={4} height={26} fill="#F4F4F5" stroke="#52525B" strokeWidth={0.7} />

      {/* Centrifugal pump & supply hose to rear boom mast */}
      <circle cx={94} cy={53} r={4.5} fill="#D4D4D8" stroke="#27272A" strokeWidth={1} />
      <circle cx={94} cy={53} r={1.8} fill="#2F7D32" />
      <path
        d="M84,46 L84,53 L89.5,53"
        fill="none"
        stroke="#27272A"
        strokeWidth={1.2}
      />
      <path
        d="M98.5,53 L122,53 L122,38"
        fill="none"
        stroke="#2F7D32"
        strokeWidth={1.3}
      />

      {/* Rear boom mast & folding parallelogram */}
      <rect x={117} y={18} width={6} height={36} fill="#71717A" stroke="#27272A" strokeWidth={1} />
      <line x1={114} y1={24} x2={129} y2={34} stroke="#3F3F46" strokeWidth={1.2} />

      {/* BIG Agricultural Row-Crop Wheels (r=25, deep chevron lugs, rim, hub with 6 lug bolts) */}
      {wheelCenters.map((wx) => (
        <g key={wx} transform={`translate(${wx}, 87)`}>
          {/* Deep outer chevron tread lugs */}
          {lugAngles.map((ang) => {
            const r1 = (ang * Math.PI) / 180;
            const r2 = ((ang + 9) * Math.PI) / 180;
            return (
              <path
                key={ang}
                d={`M ${Math.cos(r1) * 21.5},${Math.sin(r1) * 21.5} L ${Math.cos(r1) * 25.4},${Math.sin(r1) * 25.4} L ${Math.cos(r2) * 25.4},${Math.sin(r2) * 25.4} L ${Math.cos(r2) * 21.5},${Math.sin(r2) * 21.5} Z`}
                fill="#18181B"
              />
            );
          })}
          {/* Tire carcass & inner sidewall */}
          <circle cx={0} cy={0} r={23} fill="#3F3F46" stroke="#18181B" strokeWidth={1.3} />
          <circle cx={0} cy={0} r={19} fill="none" stroke="#52525B" strokeWidth={0.9} />
          {/* Steel Rim */}
          <circle cx={0} cy={0} r={14.5} fill="#E4E4E7" stroke="#27272A" strokeWidth={1.2} />
          <circle cx={0} cy={0} r={10} fill="#D4D4DC" stroke="#52525B" strokeWidth={0.8} />
          {/* Center Hub */}
          <circle cx={0} cy={0} r={5} fill="#71717A" stroke="#27272A" strokeWidth={1} />
          {/* 6 Wheel Lug Bolts */}
          {boltAngles.map((bAng) => {
            const rad = (bAng * Math.PI) / 180;
            return (
              <circle
                key={`bolt-${bAng}`}
                cx={Math.cos(rad) * 7.4}
                cy={Math.sin(rad) * 7.4}
                r={1.1}
                fill="#18181B"
              />
            );
          })}
          <circle cx={0} cy={0} r={1.8} fill="#18181B" />
        </g>
      ))}
      </g>
      {tankLabel && (
        <text
          x={labelX}
          y={20}
          textAnchor="middle"
          fontSize="6.5"
          fontWeight="700"
          fill="#3F3F46"
        >
          {tankLabel}
        </text>
      )}
    </g>
  );
};

/**
 * Long trussed/lattice spray boom with diagonal bracing, brackets, and spaced nozzles.
 */
export const TrussedSprayBoom: React.FC<{
  xStart: number;
  xEnd: number;
  yTop: number;
  height?: number;
  nozzleXs: number[];
  sprayBottomY: number;
  fanHalfWidth: number;
  skipFanIndices?: number[];
  highlightIndex?: number | null;
}> = ({
  xStart,
  xEnd,
  yTop,
  height = 10,
  nozzleXs,
  sprayBottomY,
  fanHalfWidth,
  skipFanIndices = [],
  highlightIndex = null,
}) => {
  const yBottom = yTop + height;
  const bayWidth = 22;
  const bays: number[] = [];
  for (let x = xStart; x < xEnd - 4; x += bayWidth) {
    bays.push(x);
  }

  return (
    <g>
      {/* Top & bottom truss chords */}
      <line x1={xStart} y1={yTop} x2={xEnd} y2={yTop} stroke="#3F3F46" strokeWidth={1.5} />
      <line x1={xStart} y1={yBottom} x2={xEnd} y2={yBottom} stroke="#27272A" strokeWidth={1.9} />
      {/* Wet boom supply tube */}
      <line x1={xStart} y1={yBottom + 2.5} x2={xEnd} y2={yBottom + 2.5} stroke="#2F7D32" strokeWidth={1.1} />

      {/* Truss lattice diagonals & verticals */}
      {bays.map((bx, idx) => {
        const nextX = Math.min(bx + bayWidth, xEnd);
        return (
          <g key={bx}>
            <line x1={bx} y1={yTop} x2={bx} y2={yBottom} stroke="#71717A" strokeWidth={0.9} />
            <line
              x1={idx % 2 === 0 ? bx : nextX}
              y1={yTop}
              x2={idx % 2 === 0 ? nextX : bx}
              y2={yBottom}
              stroke="#71717A"
              strokeWidth={0.85}
            />
          </g>
        );
      })}
      <line x1={xEnd} y1={yTop} x2={xEnd} y2={yBottom} stroke="#71717A" strokeWidth={0.9} />

      {/* Nozzles & spray fans */}
      {nozzleXs.map((nx, idx) => {
        const isHighlighted = highlightIndex === idx;
        const skipFan = skipFanIndices.includes(idx);
        return (
          <g key={nx}>
            {/* Bracket & nozzle body */}
            <rect
              x={nx - 2.5}
              y={yBottom + 1.5}
              width={5}
              height={5.5}
              fill={isHighlighted ? '#2F7D32' : '#3F3F46'}
              stroke="#18181B"
              strokeWidth={0.6}
            />
            {/* Cap / tip */}
            <rect
              x={nx - 3.2}
              y={yBottom + 7}
              width={6.4}
              height={3}
              rx={0.5}
              fill={isHighlighted ? '#256428' : '#52525B'}
            />
            {!skipFan && (
              <SprayFanWithDroplets
                x={nx}
                yTop={yBottom + 10}
                yBottom={sprayBottomY}
                halfWidth={fanHalfWidth}
                highlight={isHighlighted}
              />
            )}
          </g>
        );
      })}
    </g>
  );
};

export const ReportHeaderEmblem: React.FC = () => (
  <svg
    viewBox="0 0 44 44"
    className="w-10 h-10 shrink-0 border border-[#E2E2E8] rounded-[2px] bg-[#FAFAFC]"
    role="img"
    aria-label="PulverizaCalc report emblem"
  >
    <rect x="0" y="0" width="44" height="44" fill="#FAFAFC" />
    {/* Boom silhouette */}
    <line x1="6" y1="14" x2="38" y2="14" stroke="#3F3F46" strokeWidth="2" />
    <line x1="6" y1="10" x2="38" y2="10" stroke="#71717A" strokeWidth="1" />
    <line x1="12" y1="10" x2="18" y2="14" stroke="#71717A" strokeWidth="0.9" />
    <line x1="26" y1="10" x2="32" y2="14" stroke="#71717A" strokeWidth="0.9" />
    {[11, 22, 33].map((nx) => (
      <g key={nx}>
        <rect x={nx - 1.5} y="14" width="3" height="3.5" fill="#27272A" />
        <polygon
          points={`${nx},17.5 ${nx - 6},34 ${nx + 6},34`}
          fill="#2F7D32"
          fillOpacity="0.2"
          stroke="#2F7D32"
          strokeWidth="0.8"
          strokeDasharray="2 1"
        />
      </g>
    ))}
    {/* Crop horizon */}
    <line x1="4" y1="36" x2="40" y2="36" stroke="#78716C" strokeWidth="1.2" />
    <circle cx="22" cy="27" r="1.4" fill="#2F7D32" />
  </svg>
);

/**
 * Symmetric rear orthographic view of self-propelled sprayer + articulated full lateral boom.
 */
export const SprayerRearChassis: React.FC<{
  cx: number;
  yGround: number;
  halfTrack?: number;
  yBoomTop: number;
  boomHalfWidth: number;
  nozzleXs: number[];
  yCanopyTop: number;
  fanHalfWidth: number;
}> = ({
  cx,
  yGround,
  halfTrack = 36,
  yBoomTop,
  boomHalfWidth,
  nozzleXs,
  yCanopyTop,
  fanHalfWidth,
}) => {
  const wheelW = 13;
  const wheelH = 44;
  const yWheelTop = yGround - wheelH;
  const yAxle = yWheelTop + 14;
  const yChassis = yAxle - 24;
  const yTankTop = yChassis - 34;
  const yCabTop = yTankTop - 22;
  const xBoomLeft = cx - boomHalfWidth;
  const xBoomRight = cx + boomHalfWidth;
  const xCenterFrameL = cx - 26;
  const xCenterFrameR = cx + 26;

  return (
    <g>
      {/* Left & Right big tall row-crop agricultural wheels */}
      {[cx - halfTrack, cx + halfTrack].map((wx, wi) => (
        <g key={`rear-wheel-${wi}`}>
          {/* Drop-leg suspension strut from high axle */}
          <rect
            x={wx - 4}
            y={yChassis + 4}
            width={8}
            height={yAxle - yChassis + 2}
            fill="#71717A"
            stroke="#27272A"
            strokeWidth={1}
          />
          {/* Fender */}
          <path
            d={`M ${wx - 9},${yWheelTop + 4} Q ${wx},${yWheelTop - 4} ${wx + 9},${yWheelTop + 4}`}
            fill="none"
            stroke="#27272A"
            strokeWidth={2}
          />
          {/* Tire */}
          <rect
            x={wx - wheelW / 2}
            y={yWheelTop}
            width={wheelW}
            height={wheelH}
            rx={2.5}
            fill="#27272A"
            stroke="#18181B"
            strokeWidth={1.2}
          />
          {/* Tread rib pattern */}
          {[6, 13, 20, 27, 34].map((dy) => (
            <line
              key={`tr-${wi}-${dy}`}
              x1={wx - wheelW / 2 + 1.5}
              y1={yWheelTop + dy}
              x2={wx + wheelW / 2 - 1.5}
              y2={yWheelTop + dy + 2.5}
              stroke="#52525B"
              strokeWidth={1.4}
            />
          ))}
        </g>
      ))}

      {/* High-clearance rear axle bridge */}
      <rect
        x={cx - halfTrack - 2}
        y={yChassis}
        width={halfTrack * 2 + 4}
        height={7}
        rx={1}
        fill="#52525B"
        stroke="#27272A"
        strokeWidth={1.1}
      />

      {/* Cab silhouette (top) */}
      <path
        d={`M ${cx - 18},${yTankTop} L ${cx - 15},${yCabTop} L ${cx + 15},${yCabTop} L ${cx + 18},${yTankTop} Z`}
        fill="#FFFFFF"
        stroke="#27272A"
        strokeWidth={1.2}
      />
      <rect x={cx - 12} y={yCabTop + 4} width={24} height={13} fill="#E2E8F0" stroke="#52525B" strokeWidth={0.8} />
      <rect x={cx - 3.5} y={yCabTop - 3.5} width={7} height={3.5} rx={0.8} fill="#D97706" />
      {/* Mirrors */}
      <line x1={cx - 16} y1={yCabTop + 7} x2={cx - 24} y2={yCabTop + 5} stroke="#3F3F46" strokeWidth={1} />
      <rect x={cx - 26} y={yCabTop + 2} width={3} height={7} fill="#3F3F46" />
      <line x1={cx + 16} y1={yCabTop + 7} x2={cx + 24} y2={yCabTop + 5} stroke="#3F3F46" strokeWidth={1} />
      <rect x={cx + 23} y={yCabTop + 2} width={3} height={7} fill="#3F3F46" />

      {/* Rear Chemical Tank */}
      <rect
        x={cx - 23}
        y={yTankTop}
        width={46}
        height={yChassis - yTankTop}
        rx={3}
        fill="#FFFFFF"
        stroke="#27272A"
        strokeWidth={1.3}
      />
      <rect
        x={cx - 21.5}
        y={yTankTop + 12}
        width={43}
        height={yChassis - yTankTop - 13.5}
        rx={1.5}
        fill="#2F7D32"
        fillOpacity={0.18}
      />
      <line x1={cx - 21.5} y1={yTankTop + 12} x2={cx + 21.5} y2={yTankTop + 12} stroke="#2F7D32" strokeWidth={1.1} />

      {/* Central Boom Mast Tower & Wing Suspension Cables (tie-rods) */}
      <rect
        x={cx - 14}
        y={yBoomTop - 20}
        width={28}
        height={24}
        fill="#E4E4E7"
        stroke="#3F3F46"
        strokeWidth={1.1}
      />
      <line x1={cx - 12} y1={yBoomTop - 18} x2={xBoomLeft + 44} y2={yBoomTop} stroke="#71717A" strokeWidth={0.9} />
      <line x1={cx + 12} y1={yBoomTop - 18} x2={xBoomRight - 44} y2={yBoomTop} stroke="#71717A" strokeWidth={0.9} />

      {/* Articulated Trussed Boom (left wing + central section + right wing) */}
      <TrussedSprayBoom
        xStart={xBoomLeft}
        xEnd={xBoomRight}
        yTop={yBoomTop}
        height={9}
        nozzleXs={nozzleXs}
        sprayBottomY={yCanopyTop}
        fanHalfWidth={fanHalfWidth}
        highlightIndex={Math.floor(nozzleXs.length / 2)}
      />

      {/* Wing articulation hinge blocks */}
      {[xCenterFrameL, xCenterFrameR].map((hx, i) => (
        <rect
          key={`hinge-${i}`}
          x={hx - 3}
          y={yBoomTop - 1.5}
          width={6}
          height={12}
          rx={1}
          fill="#27272A"
          stroke="#FFFFFF"
          strokeWidth={0.7}
        />
      ))}
    </g>
  );
};

/**
 * Linha da cultura sob o pneu, com a máquina em movimento. De frente, cada planta fica em pé até a roda
 * chegar e é prensada; de trás, só se vê o rastro já deitado.
 */
export const PlantasSobPneu: React.FC<{ rows: number[]; ySoil: number; height: number; deFrente: boolean }> = ({ rows, ySoil, height, deFrente }) => (
  <g>
    {rows.map((rx, r) =>
      deFrente ? (
        [0, 0.5].map((fase) => (
          <g key={`${rx}-${fase}`} transform={`translate(${rx + (fase ? 2.5 : -1.5)}, ${ySoil + 1.5})`}>
            <g className="prensada" style={{ ...percurso(56), '--k': fase } as React.CSSProperties}>
              <SingleCropPlant x={0} ySoil={0} height={height} maxHalfWidth={9} variant={r * 5 + (fase ? 3 : 1)} />
            </g>
          </g>
        ))
      ) : (
        <g key={rx} transform={`translate(${rx}, ${ySoil + 2}) scale(1.5, 0.16)`}>
          <SingleCropPlant x={0} ySoil={0} height={height} maxHalfWidth={9} variant={r * 5 + 1} />
          <SingleCropPlant x={3} ySoil={6} height={height} maxHalfWidth={9} variant={r * 5 + 2} />
        </g>
      )
    )}
  </g>
);

/** Plantas vistas de cima; descem em laço quando o desenho está em movimento (a máquina anda para cima). */
export const PlantasSuperior: React.FC<{
  rowXs: number[];
  yBottom: number;
  radius: number;
  /** Linha da cultura -> y do pneu que a pega: dali para trás a planta aparece deitada. */
  tomba?: Map<number, number>;
}> = ({ rowXs, yBottom, radius, tomba }) => {
  const id = useId();
  const passo = 20;
  const n = Math.floor((yBottom - 52) / passo) + 1;
  const linha = (rx: number, r: number, deitada: boolean) =>
    Array.from({ length: n + REPETE_SUPERIOR }, (_, i) => {
      const y = 42 + (i - REPETE_SUPERIOR) * passo + (r % 2 === 0 ? 0 : 4.5);
      return deitada ? (
        // planta deitada vista de cima: haste esticada no sentido da marcha, folhas prensadas
        <g key={i} transform={`translate(${rx}, ${y}) rotate(${((i % REPETE_SUPERIOR) - 1.5) * 9})`} fill="none" strokeLinecap="round">
          <path d="M0,7V-8" stroke="#6B7A3A" strokeWidth={1.3} />
          <path d="M0,4L-3.4,-0.6M0,3L3.2,-2M0,-1L-3,-5.4M0,-2L2.8,-7M0,-7L-0.8,-10" stroke="#8A9A4B" strokeWidth={1.9} />
        </g>
      ) : (
        <TopDownPlantRosette key={i} x={rx} y={y} radius={radius} seed={r * 41 + (i % REPETE_SUPERIOR) * 19 + 7} />
      );
    });
  return (
    <g>
      <clipPath id={id}>
        <rect x={0} y={32} width={500} height={yBottom - 30} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <g className="cenario-y" style={percurso(REPETE_SUPERIOR * passo)}>
          {rowXs.map((rx, r) => (tomba?.has(rx) ? null : <React.Fragment key={rx}>{linha(rx, r, false)}</React.Fragment>))}
        </g>
      </g>
      {rowXs.map((rx, r) => {
        const y = tomba?.get(rx);
        if (y === undefined) return null;
        return ([[32, y, false], [y, yBottom + 2, true]] as const).map(([y1, y2, deitada]) => (
          <g key={`${rx}-${deitada}`} clipPath={`url(#${id}${r}${deitada})`}>
            <clipPath id={`${id}${r}${deitada}`}>
              <rect x={rx - 20} y={y1} width={40} height={y2 - y1} />
            </clipPath>
            <g className="cenario-y" style={percurso(REPETE_SUPERIOR * passo)}>{linha(rx, r, deitada)}</g>
          </g>
        ));
      })}
    </g>
  );
};

/**
 * Top-down orthographic plan view of self-propelled sprayer moving UPWARD (↑),
 * with perpendicular articulated rear boom, sprayed swath, 4 row-crop tires, and crop rows.
 */
export const SprayerTopView: React.FC<{
  cx: number;
  yFront: number;
  yBottom: number;
  halfTrack?: number;
  boomHalfWidth: number;
  nozzleCount?: number;
  rowStepPx?: number;
  equipmentType?: 'selfPropelled' | 'mountedTractor';
  tireWidthPx?: number;
  hasCrushingRisk?: boolean;
  frontAxle?: EixoPx | null;
  /** Em movimento, deita as plantas depois do pneu que pega a linha. */
  amassa?: boolean;
}> = ({
  cx,
  yFront,
  yBottom,
  halfTrack = 36,
  boomHalfWidth,
  nozzleCount = 11,
  rowStepPx = 22,
  equipmentType = 'selfPropelled',
  tireWidthPx,
  hasCrushingRisk,
  frontAxle,
  amassa = false,
}) => {
  const isTractor = equipmentType === 'mountedTractor';
  const rearTireW = Math.max(5, Math.min(36, tireWidthPx ?? (isTractor ? 18 : 11.5)));
  // Sem os dados do eixo dianteiro, o pneu da frente é só ilustrativo e nunca fica vermelho.
  const frontTireW = isTractor
    ? frontAxle?.width ?? Math.max(4.5, Math.min(22, Math.round(rearTireW * 0.72)))
    : rearTireW;
  const yFrontAxle = yFront + 22;
  const yRearAxle = yFront + 68;
  const yBoom = yFront + 96;
  const xBoomL = cx - boomHalfWidth;
  const xBoomR = cx + boomHalfWidth;
  const xCenterL = cx - 26;
  const xCenterR = cx + 26;

  const rowXs = computeCropRowPositions(cx - 190, cx + 190, rowStepPx, cx, halfTrack);
  const rosetteR = Math.max(3.4, Math.min(5.8, rowStepPx * 0.25));

  const clampedCount = Math.max(2, Math.min(120, Math.round(nozzleCount)));
  const nozzleXs: number[] = [];
  const step = (boomHalfWidth * 2 - 6) / (clampedCount - 1);
  for (let i = 0; i < clampedCount; i++) {
    nozzleXs.push(xBoomL + 3 + i * step);
  }
  const topFanHalf = Math.min(Math.max(2.2, step * 0.45), 7.5);

  const frontHalfTrack = isTractor ? frontAxle?.half ?? Math.max(16, halfTrack * 0.85) : halfTrack;
  const frontRisk = isTractor ? Boolean(frontAxle?.risk) : Boolean(hasCrushingRisk);

  const tomba = new Map<number, number>();
  if (amassa) {
    const tras: EixoPx = { half: halfTrack, width: rearTireW, risk: Boolean(hasCrushingRisk) };
    for (const rx of linhasSobPneus(rowXs, cx, [tras]).keys()) tomba.set(rx, isTractor ? yRearAxle : yFrontAxle);
    if (isTractor) for (const rx of linhasSobPneus(rowXs, cx, [frontAxle]).keys()) tomba.set(rx, yFrontAxle);
  }

  return (
    <g>
      {/* Bare earthy brown agricultural soil field bed in plan view */}
      <rect
        x={cx - 198}
        y={32}
        width={396}
        height={yBottom - 30}
        fill="#EAE3D4"
        fillOpacity={0.78}
      />
      {/* Planting furrow centerlines + true top-down 6–9 leaf rosettes */}
      {rowXs.map((rx, rIdx) => (
        <g key={`row-${rx}`}>
          <line
            x1={rx}
            y1={34}
            x2={rx}
            y2={yBottom}
            stroke="#C4B69F"
            strokeWidth={0.75}
          />
        </g>
      ))}
      <PlantasSuperior rowXs={rowXs} yBottom={yBottom} radius={rosetteR} tomba={tomba} />

      {/* Dynamic tire footprint lanes on bare brown soil */}
      <rect
        x={cx - halfTrack - rearTireW / 2}
        y={34}
        width={rearTireW}
        height={yBottom - 34}
        fill={hasCrushingRisk ? '#DC2626' : '#CFC4AE'}
        fillOpacity={hasCrushingRisk ? (amassa ? 0.08 : 0.24) : 0.65}
        stroke={hasCrushingRisk ? '#DC2626' : '#B8AC96'}
        strokeWidth={hasCrushingRisk ? 0.9 : 0.5}
      />
      <rect
        x={cx + halfTrack - rearTireW / 2}
        y={34}
        width={rearTireW}
        height={yBottom - 34}
        fill={hasCrushingRisk ? '#DC2626' : '#CFC4AE'}
        fillOpacity={hasCrushingRisk ? (amassa ? 0.08 : 0.24) : 0.65}
        stroke={hasCrushingRisk ? '#DC2626' : '#B8AC96'}
        strokeWidth={hasCrushingRisk ? 0.9 : 0.5}
      />
      {/* Subtle chevron tread ribs along ground footprint */}
      {[44, 66, 88, 110, 132, 154, 176, 198].map((ty) => (
        <g key={`track-rib-${ty}`}>
          <path
            d={`M ${cx - halfTrack - rearTireW / 2 + 1},${ty + 1.2} L ${cx - halfTrack},${ty - 1.2} L ${cx - halfTrack + rearTireW / 2 - 1},${ty + 1.2}`}
            fill="none"
            stroke="#A89A80"
            strokeWidth={0.75}
            strokeOpacity={0.7}
          />
          <path
            d={`M ${cx + halfTrack - rearTireW / 2 + 1},${ty + 1.2} L ${cx + halfTrack},${ty - 1.2} L ${cx + halfTrack + rearTireW / 2 - 1},${ty + 1.2}`}
            fill="none"
            stroke="#A89A80"
            strokeWidth={0.75}
            strokeOpacity={0.7}
          />
        </g>
      ))}

      {/* Faixa do eixo dianteiro do trator, quando informado */}
      {isTractor && frontAxle &&
        [cx - frontAxle.half, cx + frontAxle.half].map((wx) => (
          <rect
            key={`front-lane-${wx}`}
            x={wx - frontAxle.width / 2}
            y={34}
            width={frontAxle.width}
            height={yBottom - 34}
            fill={frontAxle.risk ? '#DC2626' : '#CFC4AE'}
            fillOpacity={frontAxle.risk ? (amassa ? 0.05 : 0.16) : 0.35}
            stroke={frontAxle.risk ? '#DC2626' : '#B8AC96'}
            strokeWidth={0.6}
            strokeDasharray="3 2"
          />
        ))}

      {/* Linhas da cultura sob os pneus (só com sobreposição) */}
      {Array.from(
        linhasSobPneus(rowXs, cx, [
          { half: halfTrack, width: rearTireW, risk: Boolean(hasCrushingRisk) },
          isTractor ? frontAxle : null,
        ])
      ).map(([rx, w]) => (
        <g key={`top-overlap-row-${rx}`}>
          <rect
            x={rx - Math.max(6, w * 0.52)}
            y={34}
            width={Math.max(12, w * 1.04)}
            height={yBottom - 34}
            fill="#DC2626"
            fillOpacity={amassa ? 0.06 : 0.22}
            stroke="#DC2626"
            strokeWidth={1.1}
            strokeDasharray="4 2"
          />
          <rect x={rx - 6} y={200} width={12} height={10.5} rx={1.5} fill="#DC2626" />
          <text x={rx} y={207.6} textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#FFFFFF">
            ⚠
          </text>
        </g>
      ))}

      {/* Individual per-nozzle translucent spray plumes (NO continuous green rectangle!) */}
      {nozzleXs.map((nx, i) => (
        <polygon
          key={`top-wake-${i}`}
          points={`${nx.toFixed(1)},${yBoom + 3} ${(nx - topFanHalf).toFixed(1)},${Math.min(yBottom, yBoom + 28)} ${(nx + topFanHalf).toFixed(1)},${Math.min(yBottom, yBoom + 28)}`}
          fill="#2E7D32"
          fillOpacity={0.14}
          stroke="#2E7D32"
          strokeOpacity={0.34}
          strokeWidth={0.45}
        />
      ))}
      <line
        x1={xBoomL}
        y1={yBoom}
        x2={xBoomL}
        y2={yBottom}
        stroke="#2E7D32"
        strokeWidth={1}
        strokeDasharray="4 2"
      />
      <line
        x1={xBoomR}
        y1={yBoom}
        x2={xBoomR}
        y2={yBottom}
        stroke="#2E7D32"
        strokeWidth={1}
        strokeDasharray="4 2"
      />

      {/* Soft contact shadow under chassis */}
      <ellipse cx={cx} cy={yFront + 52} rx={halfTrack + 12} ry={46} fill="url(#pcSoftShadow)" />

      {/* Front & rear axle beams */}
      <line x1={cx - frontHalfTrack} y1={yFrontAxle} x2={cx + frontHalfTrack} y2={yFrontAxle} stroke="#3F3F46" strokeWidth={3.6} strokeLinecap="round" />
      <line x1={cx - halfTrack} y1={yRearAxle} x2={cx + halfTrack} y2={yRearAxle} stroke="#3F3F46" strokeWidth={4.2} strokeLinecap="round" />

      {/* Front & Rear Agricultural Wheels in Plan View with rounded tire shoulders & deep chevron lugs */}
      {[cx - frontHalfTrack, cx + frontHalfTrack].map((wx, wi) => {
        const w = frontTireW;
        const h = isTractor ? 20 : 25;
        const wheelPath = `M ${wx - w / 2},${yFrontAxle - h / 2 + 3} Q ${wx},${yFrontAxle - h / 2 - 1} ${wx + w / 2},${yFrontAxle - h / 2 + 3} L ${wx + w / 2},${yFrontAxle + h / 2 - 3} Q ${wx},${yFrontAxle + h / 2 + 1} ${wx - w / 2},${yFrontAxle + h / 2 - 3} Z`;
        return (
          <g key={`top-fwheel-${wi}`}>
            <path
              d={wheelPath}
              fill="#18181B"
              stroke="#09090B"
              strokeWidth={1}
            />
            <g className="garras" style={percurso(5)}>
            {[-6, -1, 4].map((dy) => (
              <path
                key={dy}
                d={`M ${wx - w / 2 + 1.2},${yFrontAxle + dy + 1} L ${wx},${yFrontAxle + dy - 1.2} L ${wx + w / 2 - 1.2},${yFrontAxle + dy + 1}`}
                fill="none"
                stroke="#52525B"
                strokeWidth={1.05}
              />
            ))}
            </g>
            {frontRisk && (
              <path
                d={wheelPath}
                fill="#DC2626"
                fillOpacity={0.38}
                stroke="#DC2626"
                strokeWidth={1.25}
              />
            )}
          </g>
        );
      })}
      {[cx - halfTrack, cx + halfTrack].map((wx, wi) => {
        const w = rearTireW;
        const h = isTractor ? 28 : 25;
        const isLeft = wi === 0;
        const wheelPath = `M ${wx - w / 2},${yRearAxle - h / 2 + 3.5} Q ${wx},${yRearAxle - h / 2 - 1} ${wx + w / 2},${yRearAxle - h / 2 + 3.5} L ${wx + w / 2},${yRearAxle + h / 2 - 3.5} Q ${wx},${yRearAxle + h / 2 + 1} ${wx - w / 2},${yRearAxle + h / 2 - 3.5} Z`;
        return (
          <g key={`top-rwheel-${wi}`}>
            {isTractor && (
              <g>
                <path
                  d={`
                    M ${wx - w / 2 - 2},${yRearAxle - h / 2 + 4}
                    Q ${wx},${yRearAxle - h / 2 + 1} ${wx + w / 2 + 2},${yRearAxle - h / 2 + 4}
                    L ${wx + w / 2 + (isLeft ? 1 : 2.5)},${yRearAxle + h / 2 - 5}
                    Q ${wx},${yRearAxle + h / 2 - 2} ${wx - w / 2 - (isLeft ? 2.5 : 1)},${yRearAxle + h / 2 - 5} Z
                  `}
                  fill="url(#pcGradGreen)"
                  stroke="#1B5E20"
                  strokeWidth={0.9}
                />
                {/* Red rear tail light on fender */}
                <rect x={wx - 3.5} y={yRearAxle + h / 2 - 6} width={7} height={2.2} rx={0.6} fill="#DC2626" />
              </g>
            )}
            <path
              d={wheelPath}
              fill="#18181B"
              stroke="#09090B"
              strokeWidth={1}
            />
            <g className="garras" style={percurso(5)}>
            {[-8, -3, 2, 7].map((dy) => (
              <path
                key={dy}
                d={`M ${wx - w / 2 + 1.5},${yRearAxle + dy + 1.4} L ${wx},${yRearAxle + dy - 1.4} L ${wx + w / 2 - 1.5},${yRearAxle + dy + 1.4}`}
                fill="none"
                stroke="#52525B"
                strokeWidth={1.15}
              />
            ))}
            </g>
            {Boolean(hasCrushingRisk) && (
              <path
                d={wheelPath}
                fill="#DC2626"
                fillOpacity={0.38}
                stroke="#DC2626"
                strokeWidth={1.25}
              />
            )}
          </g>
        );
      })}

      {/* Machine Chassis / Hood / Cab / Tank */}
      {!isTractor ? (
        <g>
          {/* Tapered mainframe truss & side walkway grate */}
          <path
            d={`M ${cx - 10},${yFront + 6} L ${cx + 10},${yFront + 6} L ${cx + 11},${yFront + 88} L ${cx - 11},${yFront + 88} Z`}
            fill="#3F3F46"
            stroke="#18181B"
            strokeWidth={0.95}
          />
          {/* Left & right side walkway decks + entry steps + tubular safety guardrails */}
          <path
            d={`M ${cx - 21.5},${yFront + 30} L ${cx - 21.5},${yFront + 74} L ${cx - 16},${yFront + 77} L ${cx - 16},${yFront + 30} Z`}
            fill="#52525B"
            stroke="#27272A"
            strokeWidth={0.8}
          />
          <path
            d={`M ${cx + 21.5},${yFront + 30} L ${cx + 21.5},${yFront + 74} L ${cx + 16},${yFront + 77} L ${cx + 16},${yFront + 30} Z`}
            fill="#52525B"
            stroke="#27272A"
            strokeWidth={0.8}
          />
          <path d={`M ${cx - 21.5},${yFront + 30} Q ${cx - 23.5},${yFront + 52} ${cx - 21.5},${yFront + 74}`} fill="none" stroke="#2E7D32" strokeWidth={1.5} />
          <path d={`M ${cx + 21.5},${yFront + 30} Q ${cx + 23.5},${yFront + 52} ${cx + 21.5},${yFront + 74}`} fill="none" stroke="#2E7D32" strokeWidth={1.5} />

          {/* Chamfered tapered green front nose hood */}
          <path
            d={`M ${cx - 12},${yFront + 15} L ${cx - 9.5},${yFront + 3} Q ${cx},${yFront - 0.5} ${cx + 9.5},${yFront + 3} L ${cx + 12},${yFront + 15} Z`}
            fill="url(#pcGradGreen)"
            stroke="#1B5E20"
            strokeWidth={0.95}
          />
          <path
            d={`M ${cx - 6.5},${yFront + 11} L ${cx - 5},${yFront + 3.5} L ${cx + 5},${yFront + 3.5} L ${cx + 6.5},${yFront + 11} Z`}
            fill="#27272A"
          />

          {/* Sculpted Cab Roof + Overhanging Brow + Curved Dark-Bluish Windshield + Mirrors + Wiper */}
          <path d={`M ${cx - 14},${yFront + 18} L ${cx - 22},${yFront + 15}`} stroke="#27272A" strokeWidth={1.1} />
          <ellipse cx={cx - 23} cy={yFront + 14.5} rx={2.2} ry={1.3} fill="#27272A" />
          <path d={`M ${cx + 14},${yFront + 18} L ${cx + 22},${yFront + 15}`} stroke="#27272A" strokeWidth={1.1} />
          <ellipse cx={cx + 23} cy={yFront + 14.5} rx={2.2} ry={1.3} fill="#27272A" />

          <path
            d={`
              M ${cx - 14.5},${yFront + 15}
              Q ${cx},${yFront + 10.5} ${cx + 14.5},${yFront + 15}
              L ${cx + 13.5},${yFront + 34}
              Q ${cx},${yFront + 36.5} ${cx - 13.5},${yFront + 34} Z
            `}
            fill="url(#pcGradGreen)"
            stroke="#1B5E20"
            strokeWidth={1.1}
          />
          <path
            d={`M ${cx - 12},${yFront + 16.5} Q ${cx},${yFront + 11.5} ${cx + 12},${yFront + 16.5} L ${cx + 10.5},${yFront + 21} Q ${cx},${yFront + 18.5} ${cx - 10.5},${yFront + 21} Z`}
            fill="url(#pcGradGlass)"
            stroke="#0F172A"
            strokeWidth={0.7}
          />
          <line x1={cx} y1={yFront + 15.5} x2={cx + 5} y2={yFront + 19} stroke="#94A3B8" strokeWidth={0.75} />
          <circle cx={cx - 9} cy={yFront + 15.5} r={1.2} fill="#F8FAFC" />
          <circle cx={cx + 9} cy={yFront + 15.5} r={1.2} fill="#F8FAFC" />
          <rect x={cx - 2.8} y={yFront + 24.5} width={5.6} height={2.8} rx={0.9} fill="#D97706" />

          {/* Smaller Clean-Water Rinse Tank forward-left beside cab rear */}
          <path
            d={`M ${cx - 20},${yFront + 36} Q ${cx - 17},${yFront + 34} ${cx - 14},${yFront + 36} L ${cx - 14},${yFront + 44} Q ${cx - 17},${yFront + 46} ${cx - 20},${yFront + 44} Z`}
            fill="#E2E8F0"
            stroke="#3F3F46"
            strokeWidth={0.85}
          />

          {/* Horizontal Dark-Gray Cylindrical Main Tank with Elliptical Domed Caps + Level Strip */}
          <path
            d={`
              M ${cx - 16.5},${yFront + 43}
              C ${cx - 16.5},${yFront + 36} ${cx + 16.5},${yFront + 36} ${cx + 16.5},${yFront + 43}
              L ${cx + 16.5},${yFront + 68}
              C ${cx + 16.5},${yFront + 75} ${cx - 16.5},${yFront + 75} ${cx - 16.5},${yFront + 68} Z
            `}
            fill="url(#pcGradTankDark)"
            stroke="#27272A"
            strokeWidth={1.15}
          />
          <path
            d={`M ${cx - 5.5},${yFront + 40} Q ${cx},${yFront + 38.5} ${cx + 5.5},${yFront + 40} L ${cx + 5.5},${yFront + 71} Q ${cx},${yFront + 72.5} ${cx - 5.5},${yFront + 71} Z`}
            fill="#9CA3AF"
            fillOpacity={0.55}
          />
          <path d={`M ${cx - 16.5},${yFront + 48.5} Q ${cx},${yFront + 51} ${cx + 16.5},${yFront + 48.5}`} fill="none" stroke="#18181B" strokeWidth={1.35} />
          <path d={`M ${cx - 16.5},${yFront + 62.5} Q ${cx},${yFront + 65} ${cx + 16.5},${yFront + 62.5}`} fill="none" stroke="#18181B" strokeWidth={1.35} />
          {/* Sight-glass level gauge strip on right flank */}
          <rect x={cx + 13} y={yFront + 48} width={2.2} height={14} rx={0.8} fill="#E2E8F0" stroke="#18181B" strokeWidth={0.5} />
          <rect x={cx + 13.3} y={yFront + 54} width={1.6} height={7.6} fill="#43A047" />
          <circle cx={cx} cy={yFront + 55.5} r={4.5} fill="#18181B" />
          <circle cx={cx} cy={yFront + 55.5} r={2.2} fill="#52525B" />

          {/* Rear Engine Compartment Hood + Ventilated Grille + Discrete Exhaust */}
          <path
            d={`M ${cx - 12},${yFront + 74} L ${cx + 12},${yFront + 74} L ${cx + 10.5},${yFront + 86} Q ${cx},${yFront + 87.5} ${cx - 10.5},${yFront + 86} Z`}
            fill="url(#pcGradGreen)"
            stroke="#1B5E20"
            strokeWidth={0.9}
          />
          <rect x={cx - 7} y={yFront + 76} width={14} height={8} rx={1} fill="#1F2937" />
          <line x1={cx - 5.5} y1={yFront + 78.5} x2={cx + 5.5} y2={yFront + 78.5} stroke="#4B5563" strokeWidth={0.75} />
          <line x1={cx - 5.5} y1={yFront + 81.5} x2={cx + 5.5} y2={yFront + 81.5} stroke="#4B5563" strokeWidth={0.75} />
          <circle cx={cx + 9} cy={yFront + 79} r={2} fill="#27272A" stroke="#18181B" strokeWidth={0.6} />
        </g>
      ) : (
        <g>
          {/* Front cast ballast weight stack */}
          <path
            d={`M ${cx - 8.5},${yFront + 5} L ${cx + 8.5},${yFront + 5} L ${cx + 7.5},${yFront + 1.5} L ${cx - 7.5},${yFront + 1.5} Z`}
            fill="#3F3F46"
            stroke="#18181B"
            strokeWidth={0.85}
          />
          {/* Tapered Green Tractor Hood narrowing forward */}
          <path
            d={`
              M ${cx - 12},${yFront + 37}
              L ${cx - 9.5},${yFront + 16}
              L ${cx - 7},${yFront + 5}
              Q ${cx},${yFront + 3} ${cx + 7},${yFront + 5}
              L ${cx + 9.5},${yFront + 16}
              L ${cx + 12},${yFront + 37} Z
            `}
            fill="url(#pcGradGreen)"
            stroke="#1B5E20"
            strokeWidth={1.05}
          />
          <path
            d={`M ${cx - 4.8},${yFront + 9} L ${cx + 4.8},${yFront + 9} L ${cx + 5.6},${yFront + 28} L ${cx - 5.6},${yFront + 28} Z`}
            fill="#1F2937"
          />
          {/* Cylindrical air pre-cleaner / filter & vertical exhaust stack beside cab A-pillar */}
          <circle cx={cx - 10.5} cy={yFront + 32} r={2.3} fill="#27272A" stroke="#18181B" strokeWidth={0.6} />
          <circle cx={cx + 13} cy={yFront + 39} r={2.4} fill="#18181B" stroke="#52525B" strokeWidth={0.7} />

          {/* Fuel tank & entry steps peeking under cab flanks */}
          <rect x={cx - 17} y={yFront + 43} width={3.5} height={13} rx={1} fill="#27272A" />
          <rect x={cx + 13.5} y={yFront + 43} width={3.5} height={13} rx={1} fill="#27272A" />

          {/* Sculpted Tractor Cab over Rear Axle + Overhanging Brow + Mirrors */}
          <path d={`M ${cx - 14},${yFront + 40} L ${cx - 22.5},${yFront + 37}`} stroke="#27272A" strokeWidth={1.1} />
          <ellipse cx={cx - 23.5} cy={yFront + 36.5} rx={2.2} ry={1.3} fill="#27272A" />
          <path d={`M ${cx + 14},${yFront + 40} L ${cx + 22.5},${yFront + 37}`} stroke="#27272A" strokeWidth={1.1} />
          <ellipse cx={cx + 23.5} cy={yFront + 36.5} rx={2.2} ry={1.3} fill="#27272A" />

          <path
            d={`
              M ${cx - 15},${yFront + 38}
              Q ${cx},${yFront + 34} ${cx + 15},${yFront + 38}
              L ${cx + 14},${yFront + 60}
              Q ${cx},${yFront + 62.5} ${cx - 14},${yFront + 60} Z
            `}
            fill="url(#pcGradGreen)"
            stroke="#1B5E20"
            strokeWidth={1.1}
          />
          <path
            d={`M ${cx - 12},${yFront + 39.5} Q ${cx},${yFront + 35.5} ${cx + 12},${yFront + 39.5} L ${cx + 10.5},${yFront + 44} Q ${cx},${yFront + 41.5} ${cx - 10.5},${yFront + 44} Z`}
            fill="url(#pcGradGlass)"
            stroke="#0F172A"
            strokeWidth={0.7}
          />
          <rect x={cx - 2.5} y={yFront + 49} width={5} height={2.5} rx={0.8} fill="#D97706" />

          {/* Unmistakable 3-Point Hitch Linkage + Stabilizers + Protected PTO Cardan Shaft */}
          <line x1={cx - 10} y1={yFront + 60} x2={cx - 14} y2={yFront + 70} stroke="#27272A" strokeWidth={2.4} strokeLinecap="round" />
          <line x1={cx + 10} y1={yFront + 60} x2={cx + 14} y2={yFront + 70} stroke="#27272A" strokeWidth={2.4} strokeLinecap="round" />
          {/* Sway stabilizers */}
          <line x1={cx - 6} y1={yFront + 61} x2={cx - 13} y2={yFront + 69} stroke="#52525B" strokeWidth={1.1} strokeDasharray="1.5 1" />
          <line x1={cx + 6} y1={yFront + 61} x2={cx + 13} y2={yFront + 69} stroke="#52525B" strokeWidth={1.1} strokeDasharray="1.5 1" />
          {/* Shielded PTO shaft + upper top link */}
          <line x1={cx} y1={yFront + 60} x2={cx} y2={yFront + 70} stroke="#D97706" strokeWidth={2.6} strokeLinecap="round" />
          <line x1={cx} y1={yFront + 59} x2={cx} y2={yFront + 70} stroke="#18181B" strokeWidth={1.3} strokeLinecap="round" />
          <circle cx={cx - 14} cy={yFront + 69.5} r={1.6} fill="#D97706" />
          <circle cx={cx + 14} cy={yFront + 69.5} r={1.6} fill="#D97706" />
          <circle cx={cx} cy={yFront + 69.5} r={1.6} fill="#D97706" />

          {/* Green Implement Cradle + Dark-Gray Main Tank + Clean-Water Rinse Tank + Valve Bank */}
          <path
            d={`M ${cx - 20},${yFront + 69} L ${cx + 20},${yFront + 69} L ${cx + 18},${yFront + 89} L ${cx - 18},${yFront + 89} Z`}
            fill="none"
            stroke="#2E7D32"
            strokeWidth={1.6}
          />
          <path
            d={`
              M ${cx - 17},${yFront + 71}
              Q ${cx},${yFront + 68.5} ${cx + 17},${yFront + 71}
              C ${cx + 20},${yFront + 74} ${cx + 20},${yFront + 84} ${cx + 17},${yFront + 87}
              Q ${cx},${yFront + 89.5} ${cx - 17},${yFront + 87}
              C ${cx - 20},${yFront + 84} ${cx - 20},${yFront + 74} ${cx - 17},${yFront + 71} Z
            `}
            fill="url(#pcGradTankDark)"
            stroke="#27272A"
            strokeWidth={1.15}
          />
          <path
            d={`M ${cx - 11},${yFront + 73} Q ${cx},${yFront + 71.5} ${cx + 11},${yFront + 73} L ${cx + 11},${yFront + 84} Q ${cx},${yFront + 85.5} ${cx - 11},${yFront + 84} Z`}
            fill="#9CA3AF"
            fillOpacity={0.55}
          />
          {/* Clean-water rinse tank & valve manifold/gauge */}
          <rect x={cx - 19} y={yFront + 74} width={4} height={9} rx={1.2} fill="#E2E8F0" stroke="#27272A" strokeWidth={0.7} />
          <circle cx={cx + 15.5} cy={yFront + 86} r={1.8} fill="#F8FAFC" stroke="#18181B" strokeWidth={0.6} />
          <line x1={cx - 8} y1={yFront + 70} x2={cx - 8} y2={yFront + 88} stroke="#18181B" strokeWidth={1.25} />
          <line x1={cx + 8} y1={yFront + 70} x2={cx + 8} y2={yFront + 88} stroke="#18181B" strokeWidth={1.25} />
          <circle cx={cx} cy={yFront + 79} r={4} fill="#18181B" />
        </g>
      )}

      {/* Rear Boom Carrier Frame + Hydraulic Lift Cylinder + Curved Feed Hoses */}
      <path
        d={`M ${cx - 14},${yBoom - 7} L ${cx + 14},${yBoom - 7} L ${cx + 11},${yBoom - 1} L ${cx - 11},${yBoom - 1} Z`}
        fill="#52525B"
        stroke="#18181B"
        strokeWidth={0.95}
      />
      <rect x={cx - 2} y={yBoom - 8} width={4} height={6} rx={0.8} fill="url(#pcGradMetal)" stroke="#18181B" strokeWidth={0.6} />
      <path d={`M ${cx - 6},${yBoom - 3} Q ${cx - 24},${yBoom - 4} ${xCenterL},${yBoom - 2}`} fill="none" stroke="#18181B" strokeWidth={0.95} />
      <path d={`M ${cx + 6},${yBoom - 3} Q ${cx + 24},${yBoom - 4} ${xCenterR},${yBoom - 2}`} fill="none" stroke="#18181B" strokeWidth={0.95} />

      {/* Perpendicular Articulated Tapered Trussed Rear Boom */}
      <path
        d={`
          M ${xBoomL},${yBoom - 1.2}
          L ${xCenterL},${yBoom - 3.6}
          L ${xCenterR},${yBoom - 3.6}
          L ${xBoomR},${yBoom - 1.2}
          L ${xBoomR},${yBoom + 2.5}
          L ${xBoomL},${yBoom + 2.5} Z
        `}
        fill="url(#pcGradGreen)"
        stroke="#1B5E20"
        strokeWidth={1}
      />
      <line x1={xBoomL} y1={yBoom + 3} x2={xBoomR} y2={yBoom + 3} stroke="#27272A" strokeWidth={1.1} />

      {/* Wing articulation hinges */}
      {[xCenterL, xCenterR].map((hx, idx) => (
        <rect
          key={`top-hinge-${idx}`}
          x={hx - 2.5}
          y={yBoom - 4.8}
          width={5}
          height={8.8}
          rx={1}
          fill="#27272A"
        />
      ))}

      {/* Color-coded Nozzle stations along the boom */}
      {nozzleXs.map((nx, i) => (
        <circle
          key={`top-noz-${i}`}
          cx={nx}
          cy={yBoom + 3}
          r={clampedCount > 36 ? 1.45 : 2.1}
          fill={i % 2 === 0 ? '#2E7D32' : '#2563EB'}
          stroke="#FFFFFF"
          strokeWidth={0.4}
        />
      ))}
    </g>
  );
};


