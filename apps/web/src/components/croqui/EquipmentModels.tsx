import React, { useId } from 'react';
import { SprayerEquipmentType } from '../../types/calculator';
import { computeCropRowPositions, type EixoPx, percurso, PlantasSuperior } from './SvgPrimitives';

export interface ParametricBoomProps {
  cx: number;
  xLeft: number;
  xRight: number;
  yNozzleTip: number;
  yCanopyTop: number;
  nozzleCount: number;
  fanHalfWidth: number;
  centerFrameHalfW?: number;
  highlightNozzles?: boolean;
}

/**
 * Computes evenly spaced nozzle X positions along [xLeft + inset, xRight - inset]
 * following the declared rule: n = round(L / e).
 */
export function computeNozzlePositions(
  xLeft: number,
  xRight: number,
  count: number,
  inset = 3
): number[] {
  const safeCount = Math.max(2, Math.min(120, Math.round(count)));
  const span = Math.max(10, xRight - xLeft - inset * 2);
  const xs: number[] = [];
  for (let i = 0; i < safeCount; i++) {
    xs.push(xLeft + inset + (i * span) / (safeCount - 1));
  }
  return xs;
}

/**
 * Authorial articulated trussed agricultural spray boom with hydraulic fold hinges,
 * upper suspension tie-rods, tapered truss bays, individual nozzles, and translucent mist.
 * Zero brand logos or text inside the machine geometry.
 */
export const ParametricTrussedBoom: React.FC<ParametricBoomProps> = ({
  cx,
  xLeft,
  xRight,
  yNozzleTip,
  yCanopyTop,
  nozzleCount,
  fanHalfWidth,
  centerFrameHalfW = 28,
  highlightNozzles = false,
}) => {
  const yBottomChord = yNozzleTip - 6;
  const yCenterTop = yNozzleTip - 16;
  const yTipTop = yNozzleTip - 10;
  const yMastTop = yNozzleTip - 28;
  const xHingeL = cx - centerFrameHalfW;
  const xHingeR = cx + centerFrameHalfW;
  const leftSpan = Math.max(12, xHingeL - xLeft);
  const rightSpan = Math.max(12, xRight - xHingeR);

  const nozzleXs = computeNozzlePositions(xLeft, xRight, nozzleCount, 3);
  const fanH = Math.max(6, yCanopyTop - yNozzleTip);
  const nozzlePitch =
    nozzleXs.length > 1 ? nozzleXs[1] - nozzleXs[0] : Math.max(10, xRight - xLeft);
  // Size individual mist fan proportionally to both fanHalfWidth and nozzle pitch so each nozzle
  // produces a recognizable translucent fan with visible spacing instead of merging into a solid wall
  const visualHalfW = Math.min(
    Math.max(2.6, fanHalfWidth * 0.44),
    Math.max(3.2, nozzlePitch * 0.72)
  );
  const mistOpacity = nozzleXs.length > 42 ? 0.1 : nozzleXs.length > 22 ? 0.12 : 0.15;

  // Build tapered truss bays for left and right wings
  const buildWingBays = (startX: number, endX: number, isLeft: boolean) => {
    const span = Math.abs(endX - startX);
    const numBays = Math.max(4, Math.min(14, Math.round(span / 14)));
    const elems: React.ReactNode[] = [];
    for (let i = 0; i < numBays; i++) {
      const t0 = i / numBays;
      const t1 = (i + 1) / numBays;
      const x0 = isLeft ? xHingeL - t0 * leftSpan : xHingeR + t0 * rightSpan;
      const x1 = isLeft ? xHingeL - t1 * leftSpan : xHingeR + t1 * rightSpan;
      const yt0 = yCenterTop + t0 * (yTipTop - yCenterTop);
      const yt1 = yCenterTop + t1 * (yTipTop - yCenterTop);
      elems.push(
        <g key={`bay-${isLeft ? 'L' : 'R'}-${i}`}>
          <line x1={x0} y1={yt0} x2={x0} y2={yBottomChord} stroke="#2E7D32" strokeWidth={0.85} />
          <line
            x1={i % 2 === 0 ? x0 : x1}
            y1={i % 2 === 0 ? yt0 : yt1}
            x2={i % 2 === 0 ? x1 : x0}
            y2={yBottomChord}
            stroke="#1B5E20"
            strokeWidth={0.75}
          />
        </g>
      );
    }
    return elems;
  };

  return (
    <g>
      {/* Individual translucent spray mist cones beneath each nozzle */}
      <g>
        {nozzleXs.map((nx, idx) => (
          <g key={`mist-${idx}`}>
            <polygon
              points={`${nx.toFixed(1)},${yNozzleTip} ${(nx - visualHalfW).toFixed(1)},${yCanopyTop} ${(nx + visualHalfW).toFixed(1)},${yCanopyTop}`}
              fill="#2E7D32"
              fillOpacity={highlightNozzles ? mistOpacity * 1.35 : mistOpacity}
              stroke="#2E7D32"
              strokeOpacity={highlightNozzles ? 0.55 : 0.34}
              strokeWidth={0.48}
            />
            {idx % (nozzleXs.length > 35 ? 3 : 2) === 0 && (
              <circle
                cx={nx}
                cy={yNozzleTip + fanH * 0.65}
                r={0.75}
                fill="#2E7D32"
                fillOpacity={0.5}
              />
            )}
          </g>
        ))}
      </g>

      {/* Upper suspension tie-rods from central mast tower to wing midpoints */}
      <line
        x1={cx - 10}
        y1={yMastTop + 2}
        x2={xHingeL - leftSpan * 0.52}
        y2={yCenterTop + (yTipTop - yCenterTop) * 0.52}
        stroke="#52525B"
        strokeWidth={0.85}
      />
      <line
        x1={cx + 10}
        y1={yMastTop + 2}
        x2={xHingeR + rightSpan * 0.52}
        y2={yCenterTop + (yTipTop - yCenterTop) * 0.52}
        stroke="#52525B"
        strokeWidth={0.85}
      />

      {/* Central boom carrier frame, dual hydraulic lift cylinders & hydraulic lift mast */}
      <path
        d={`M ${cx - 12},${yBottomChord} L ${cx - 10},${yMastTop} L ${cx + 10},${yMastTop} L ${cx + 12},${yBottomChord} Z`}
        fill="#3F3F46"
        stroke="#18181B"
        strokeWidth={1}
      />
      {/* Hydraulic lift cylinder (cilindro de elevação central) */}
      <rect
        x={cx - 2.3}
        y={yMastTop + 2}
        width={4.6}
        height={Math.max(8, (yBottomChord - yMastTop) * 0.54)}
        rx={0.9}
        fill="url(#pcGradGreen)"
        stroke="#18181B"
        strokeWidth={0.75}
      />
      <rect
        x={cx - 1.2}
        y={yMastTop + 2 + Math.max(8, (yBottomChord - yMastTop) * 0.54)}
        width={2.4}
        height={Math.max(4, (yBottomChord - yMastTop) * 0.36)}
        fill="url(#pcGradMetal)"
        stroke="#27272A"
        strokeWidth={0.55}
      />
      <rect
        x={xHingeL}
        y={yCenterTop}
        width={centerFrameHalfW * 2}
        height={yBottomChord - yCenterTop}
        fill="#2E7D32"
        fillOpacity={0.18}
        stroke="#1B5E20"
        strokeWidth={1.1}
      />

      {/* Left & Right tapered trussed wings */}
      <polygon
        points={`${xHingeL},${yCenterTop} ${xLeft},${yTipTop} ${xLeft},${yBottomChord} ${xHingeL},${yBottomChord}`}
        fill="#2E7D32"
        fillOpacity={0.1}
        stroke="none"
      />
      <polygon
        points={`${xHingeR},${yCenterTop} ${xRight},${yTipTop} ${xRight},${yBottomChord} ${xHingeR},${yBottomChord}`}
        fill="#2E7D32"
        fillOpacity={0.1}
        stroke="none"
      />
      {/* Top & bottom structural chords */}
      <line x1={xHingeL} y1={yCenterTop} x2={xLeft} y2={yTipTop} stroke="#2E7D32" strokeWidth={1.35} />
      <line x1={xHingeR} y1={yCenterTop} x2={xRight} y2={yTipTop} stroke="#2E7D32" strokeWidth={1.35} />
      <line x1={xLeft} y1={yBottomChord} x2={xRight} y2={yBottomChord} stroke="#1B5E20" strokeWidth={1.8} />

      {buildWingBays(xHingeL, xLeft, true)}
      {buildWingBays(xHingeR, xRight, false)}

      {/* Tapered wing-tip breakaway guards (ponteiras afuniladas) */}
      <path
        d={`M ${xLeft},${yTipTop} L ${xLeft - 5.5},${yTipTop + 2.2} L ${xLeft - 4.5},${yBottomChord + 0.8} L ${xLeft},${yBottomChord + 0.8} Z`}
        fill="#3F3F46"
        stroke="#18181B"
        strokeWidth={0.8}
        strokeLinejoin="round"
      />
      <path
        d={`M ${xRight},${yTipTop} L ${xRight + 5.5},${yTipTop + 2.2} L ${xRight + 4.5},${yBottomChord + 0.8} L ${xRight},${yBottomChord + 0.8} Z`}
        fill="#3F3F46"
        stroke="#18181B"
        strokeWidth={0.8}
        strokeLinejoin="round"
      />

      {/* Curved hydraulic/spray hoses routed cleanly into left & right truss sections */}
      <path
        d={`M ${cx - 6},${yMastTop + 8} Q ${xHingeL - leftSpan * 0.12},${yCenterTop - 1} ${xHingeL - leftSpan * 0.38},${yBottomChord - 1.5}`}
        fill="none"
        stroke="#18181B"
        strokeWidth={0.95}
      />
      <path
        d={`M ${cx + 6},${yMastTop + 8} Q ${xHingeR + rightSpan * 0.12},${yCenterTop - 1} ${xHingeR + rightSpan * 0.38},${yBottomChord - 1.5}`}
        fill="none"
        stroke="#18181B"
        strokeWidth={0.95}
      />

      {/* Wet spray supply tube inside lower truss */}
      <line
        x1={xLeft}
        y1={yBottomChord + 2.1}
        x2={xRight}
        y2={yBottomChord + 2.1}
        stroke="#27272A"
        strokeWidth={1.05}
      />

      {/* Articulation hinge blocks with pivot pins */}
      {[xHingeL, xHingeR].map((hx, i) => (
        <g key={`hinge-${i}`}>
          <rect
            x={hx - 2.8}
            y={yCenterTop - 1}
            width={5.6}
            height={yBottomChord - yCenterTop + 3}
            rx={1}
            fill="#27272A"
            stroke="#FFFFFF"
            strokeWidth={0.55}
          />
          <circle cx={hx} cy={yCenterTop + 1.5} r={0.9} fill="#D97706" />
          <circle cx={hx} cy={yBottomChord - 0.5} r={0.9} fill="#D97706" />
        </g>
      ))}

      {/* Individual nozzle assemblies (body + anti-drip check valve diaphragm + colored cap) */}
      {nozzleXs.map((nx, idx) => (
        <g key={`noz-${idx}`}>
          {/* Nozzle body + side anti-drip diaphragm housing (antigotejo) */}
          <rect
            x={nx - 1.1}
            y={yBottomChord + 1.8}
            width={2.2}
            height={2.4}
            fill="#27272A"
          />
          <circle
            cx={nx + 1.55}
            cy={yBottomChord + 3.0}
            r={0.85}
            fill="#52525B"
            stroke="#18181B"
            strokeWidth={0.35}
          />
          {/* ISO color-coded spray cap (capa colorida) */}
          <rect
            x={nx - 1.55}
            y={yBottomChord + 4.2}
            width={3.1}
            height={1.9}
            rx={0.45}
            fill="#2E7D32"
            stroke="#1B5E20"
            strokeWidth={0.35}
          />
        </g>
      ))}
    </g>
  );
};

/**
 * Sculpted Rear Tire (tall narrow row-crop OR wide heavy tractor tire) with Bézier curved
 * shoulders and alternating chevron tread blocks.
 */
const RearChevronTire: React.FC<{
  cx: number;
  yBottom: number;
  width: number;
  height: number;
  lugs?: number;
  highlightOverlap?: boolean;
  /** Vista de frente: a banda desce quando a máquina avança. De trás, sobe. */
  deFrente?: boolean;
}> = ({ cx, yBottom, width, height, lugs = 7, highlightOverlap = false, deFrente = false }) => {
  const id = useId();
  const xL = cx - width / 2;
  const xR = cx + width / 2;
  const yTop = yBottom - height;
  const r = Math.min(4.2, width * 0.25);
  const carcassPath = `
    M ${xL + r},${yTop}
    L ${xR - r},${yTop}
    Q ${xR},${yTop} ${xR},${yTop + r}
    L ${xR},${yBottom - r}
    Q ${xR},${yBottom} ${xR - r},${yBottom}
    L ${xL + r},${yBottom}
    Q ${xL},${yBottom} ${xL},${yBottom - r}
    L ${xL},${yTop + r}
    Q ${xL},${yTop} ${xL + r},${yTop}
    Z
  `;

  const passoGarra = (height - 11) / Math.max(1, lugs - 1);
  const lugYs = Array.from({ length: lugs + 2 }, (_, i) => yTop + 5 + (i - 1) * passoGarra);

  return (
    <g>
      {/* Tire carcass: deep rubber black with rounded shoulders */}
      <path
        d={carcassPath}
        fill="#18181B"
        stroke="#09090B"
        strokeWidth={1.1}
      />
      {/* Subtle central carcass crown band */}
      <rect
        x={cx - width * 0.14}
        y={yTop + 2}
        width={width * 0.28}
        height={height - 4}
        fill="#27272A"
        fillOpacity={0.55}
      />
      {/* Alternating deep chevron lugs */}
      <clipPath id={id}>
        <path d={carcassPath} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <g className={deFrente ? 'garras-desce' : 'garras'} style={percurso(passoGarra)}>
      {lugYs.map((ly, idx) => (
        <g key={`lug-${idx}`}>
          <path
            d={`M ${xL + 1},${ly} L ${cx - 0.8},${ly + 2.6} L ${cx - 0.8},${ly + 4.8} L ${xL + 1},${ly + 2.2} Z`}
            fill="#52525B"
          />
          <path
            d={`M ${xR - 1},${ly + 1.5} L ${cx + 0.8},${ly + 4.1} L ${cx + 0.8},${ly + 6.3} L ${xR - 1},${ly + 3.7} Z`}
            fill="#52525B"
          />
        </g>
      ))}
        </g>
      </g>
      {highlightOverlap && (
        <path
          d={carcassPath}
          fill="#DC2626"
          fillOpacity={0.38}
          stroke="#DC2626"
          strokeWidth={1.45}
        />
      )}
    </g>
  );
};

/**
 * 1. AUTOPROPELIDO — Sculpted Rear Orthographic View
 * Matches reference: tall narrow row-crop tires, portal high-clearance drop axles,
 * horizontal gray cylindrical tank with straps & guardrail, front cab roof + mirrors + work lights,
 * access ladder, and trussed lateral spray boom.
 */
export const SelfPropelledRear: React.FC<{
  cx: number;
  yGround: number;
  halfTrack: number;
  groundClearancePx: number;
  yNozzleTip: number;
  boomLeftX: number;
  boomRightX: number;
  nozzleCount: number;
  yCanopyTop: number;
  fanHalfWidth: number;
  highlightNozzles?: boolean;
  tireWidthPx?: number;
  hasCrushingRisk?: boolean;
}> = ({
  cx,
  yGround,
  halfTrack,
  groundClearancePx,
  yNozzleTip,
  boomLeftX,
  boomRightX,
  nozzleCount,
  yCanopyTop,
  fanHalfWidth,
  highlightNozzles,
  tireWidthPx,
  hasCrushingRisk = false,
}) => {
  const wheelW = Math.max(5, Math.min(36, tireWidthPx ?? 13.5));
  const wheelH = 48;
  const yAxleBridge = yGround - Math.max(26, Math.min(46, groundClearancePx + 12));
  const yChassisDeck = yAxleBridge - 8;
  const yTankBot = yChassisDeck - 1;
  const yTankTop = yTankBot - 31;
  const yCabTop = yTankTop - 21;

  return (
    <g>
      {/* Subtle soft contact shadow under tires */}
      <ellipse cx={cx} cy={yGround + 1} rx={halfTrack + 22} ry={5.5} fill="url(#pcSoftShadow)" />

      {/* Cab silhouette (thin pillars peeking above tank, centered) */}
      <path
        d={`
          M ${cx - 20},${yTankTop + 2}
          L ${cx - 16.5},${yCabTop + 4}
          Q ${cx},${yCabTop - 1} ${cx + 16.5},${yCabTop + 4}
          L ${cx + 20},${yTankTop + 2} Z
        `}
        fill="#27272A"
        stroke="#18181B"
        strokeWidth={0.95}
      />
      {/* Contoured green cab roof cap with overhanging visor lip, work lights, & beacon */}
      <path
        d={`
          M ${cx - 19.5},${yCabTop + 5.5}
          Q ${cx},${yCabTop - 2} ${cx + 19.5},${yCabTop + 5.5}
          L ${cx + 17},${yCabTop + 8.8}
          Q ${cx},${yCabTop + 6.5} ${cx - 17},${yCabTop + 8.8} Z
        `}
        fill="url(#pcGradGreen)"
        stroke="#1B5E20"
        strokeWidth={0.95}
      />
      {/* Almost black-bluish rear cab glass + subtle sheen */}
      <path
        d={`M ${cx - 14.2},${yCabTop + 8.8} L ${cx + 14.2},${yCabTop + 8.8} L ${cx + 16},${yTankTop + 1} L ${cx - 16},${yTankTop + 1} Z`}
        fill="url(#pcGradGlass)"
        stroke="#0F172A"
        strokeWidth={0.75}
      />
      <line x1={cx - 9} y1={yCabTop + 10.5} x2={cx - 4} y2={yTankTop - 2} stroke="#94A3B8" strokeWidth={0.85} strokeOpacity={0.4} />
      <rect x={cx - 2.5} y={yCabTop - 3} width={5} height={3} rx={0.8} fill="#D97706" />
      <circle cx={cx - 12} cy={yCabTop + 6.8} r={1.3} fill="#F8FAFC" />
      <circle cx={cx + 12} cy={yCabTop + 6.8} r={1.3} fill="#F8FAFC" />
      {/* Dual side mirrors on swept stalks */}
      <path d={`M ${cx - 16.5},${yCabTop + 10} Q ${cx - 21},${yCabTop + 8} ${cx - 24.5},${yCabTop + 8}`} fill="none" stroke="#27272A" strokeWidth={1.1} />
      <rect x={cx - 27} y={yCabTop + 5} width={3} height={7.5} rx={0.8} fill="#27272A" />
      <path d={`M ${cx + 16.5},${yCabTop + 10} Q ${cx + 21},${yCabTop + 8} ${cx + 24.5},${yCabTop + 8}`} fill="none" stroke="#27272A" strokeWidth={1.1} />
      <rect x={cx + 24} y={yCabTop + 5} width={3} height={7.5} rx={0.8} fill="#27272A" />

      {/* Discrete vertical exhaust stack & engine compartment ventilated louvers behind tank */}
      <path
        d={`M ${cx + 19},${yChassisDeck} L ${cx + 19},${yTankTop + 2} L ${cx + 21.8},${yTankTop + 2} L ${cx + 21.8},${yChassisDeck} Z`}
        fill="#3F3F46"
        stroke="#18181B"
        strokeWidth={0.7}
      />
      <path d={`M ${cx + 20.4},${yTankTop + 2} Q ${cx + 20.4},${yTankTop - 2} ${cx + 22.5},${yTankTop - 3}`} fill="none" stroke="#3F3F46" strokeWidth={2.2} strokeLinecap="round" />

      {/* Curved tubular green side safety guardrails (guarda-corpo) */}
      <path
        d={`M ${cx - 28.5},${yChassisDeck} L ${cx - 28.5},${yTankTop + 10} Q ${cx - 28.5},${yTankTop + 6} ${cx - 24},${yTankTop + 6} L ${cx - 20},${yTankTop + 6}`}
        fill="none"
        stroke="#2E7D32"
        strokeWidth={1.4}
      />
      <line x1={cx - 28.5} y1={yTankTop + 16} x2={cx - 22} y2={yTankTop + 16} stroke="#2E7D32" strokeWidth={1.1} />
      <path
        d={`M ${cx + 28.5},${yChassisDeck} L ${cx + 28.5},${yTankTop + 10} Q ${cx + 28.5},${yTankTop + 6} ${cx + 24},${yTankTop + 6} L ${cx + 20},${yTankTop + 6}`}
        fill="none"
        stroke="#2E7D32"
        strokeWidth={1.4}
      />
      <line x1={cx + 28.5} y1={yTankTop + 16} x2={cx + 22} y2={yTankTop + 16} stroke="#2E7D32" strokeWidth={1.1} />

      {/* Open-rung inclined side access ladder (escada lateral vazada) */}
      <g>
        <line x1={cx - 23} y1={yChassisDeck + 2} x2={cx - 29} y2={yGround - 15} stroke="#2E7D32" strokeWidth={1.25} strokeLinecap="round" />
        <line x1={cx - 18} y1={yChassisDeck + 2} x2={cx - 23.5} y2={yGround - 15} stroke="#2E7D32" strokeWidth={1.25} strokeLinecap="round" />
        {[0.2, 0.42, 0.64, 0.86].map((t) => {
          const yR = yChassisDeck + 2 + t * (yGround - 15 - (yChassisDeck + 2));
          const xL = cx - 23 - t * 6;
          const xR = cx - 18 - t * 5.5;
          return <line key={`sp-rung-${t}`} x1={xL} y1={yR} x2={xR} y2={yR} stroke="#52525B" strokeWidth={1.05} />;
        })}
      </g>

      {/* Smaller clean-water rinse tank (tanque de água limpa menor) mounted beside rear frame */}
      <rect
        x={cx + 18}
        y={yChassisDeck - 13}
        width={10}
        height={13}
        rx={2.5}
        fill="url(#pcGradTankWhite)"
        stroke="#52525B"
        strokeWidth={0.85}
      />
      <rect x={cx + 21.5} y={yChassisDeck - 15} width={3.2} height={2} rx={0.5} fill="#18181B" />

      {/* Tapered structural axle bridge + inclined portal suspension legs (pernas de suspensão inclinadas) */}
      <path
        d={`
          M ${cx - Math.min(22, halfTrack * 0.65)},${yAxleBridge}
          L ${cx + Math.min(22, halfTrack * 0.65)},${yAxleBridge}
          L ${cx + Math.min(18, halfTrack * 0.52)},${yAxleBridge + 6.5}
          L ${cx - Math.min(18, halfTrack * 0.52)},${yAxleBridge + 6.5} Z
        `}
        fill="#3F3F46"
        stroke="#18181B"
        strokeWidth={0.95}
      />
      {[cx - halfTrack, cx + halfTrack].map((wx, idx) => {
        const dir = idx === 0 ? -1 : 1;
        const xTopIn = cx + dir * Math.min(14, halfTrack * 0.42);
        const xTopOut = cx + dir * Math.min(21, halfTrack * 0.62);
        const xBotIn = wx - dir * (wheelW * 0.42);
        const xBotOut = wx - dir * (wheelW * 0.08);
        const yHub = yGround - 24;
        const fenderSpan = Math.max(8.5, wheelW * 0.72);
        return (
          <g key={`sp-wheel-${idx}`}>
            {/* Upper diagonal wishbone / hydraulic suspension arm */}
            <line
              x1={xTopIn}
              y1={yAxleBridge + 3}
              x2={wx - dir * (wheelW * 0.45)}
              y2={yHub - 8}
              stroke="#27272A"
              strokeWidth={2.2}
              strokeLinecap="round"
            />
            {/* Inclined portal suspension leg (tapered chamfered strut) */}
            <polygon
              points={`${xTopIn},${yAxleBridge + 2} ${xTopOut},${yAxleBridge + 2} ${xBotOut},${yHub + 4} ${xBotIn},${yHub + 4}`}
              fill="#52525B"
              stroke="#18181B"
              strokeWidth={0.9}
              strokeLinejoin="round"
            />
            {/* Exposed inner rim with ventilation slots, central hub & lug bolts */}
            <ellipse cx={wx - dir * (wheelW * 0.38)} cy={yHub} rx={Math.min(3.5, wheelW * 0.24)} ry={12.5} fill="url(#pcGradMetal)" stroke="#27272A" strokeWidth={0.9} />
            <circle cx={wx - dir * (wheelW * 0.34)} cy={yHub - 6.5} r={1} fill="#3F3F46" />
            <circle cx={wx - dir * (wheelW * 0.34)} cy={yHub + 6.5} r={1} fill="#3F3F46" />
            <circle cx={wx - dir * (wheelW * 0.22)} cy={yHub} r={Math.min(4.2, wheelW * 0.32)} fill="#3F3F46" stroke="#18181B" strokeWidth={0.8} />
            {/* Curved green fender over wheel */}
            <path
              d={`M ${wx - fenderSpan},${yGround - wheelH + 3.5} Q ${wx},${yGround - wheelH - 5.5} ${wx + fenderSpan},${yGround - wheelH + 3.5}`}
              fill="none"
              stroke="#2E7D32"
              strokeWidth={2.5}
              strokeLinecap="round"
            />
            <RearChevronTire cx={wx} yBottom={yGround} width={wheelW} height={wheelH} lugs={7} highlightOverlap={hasCrushingRisk} />
          </g>
        );
      })}

      {/* Chamfered green chassis platform deck */}
      <path
        d={`
          M ${cx - 29},${yChassisDeck}
          L ${cx + 29},${yChassisDeck}
          L ${cx + 25},${yChassisDeck + 6.5}
          L ${cx - 25},${yChassisDeck + 6.5} Z
        `}
        fill="url(#pcGradGreen)"
        stroke="#1B5E20"
        strokeWidth={0.95}
      />

      {/* Horizontal contoured dark-gray cylindrical chemical tank viewed end-on (zero text inside) */}
      <path
        d={`
          M ${cx - 23},${yTankTop + 11}
          C ${cx - 23},${yTankTop - 1} ${cx - 12},${yTankTop} ${cx},${yTankTop}
          C ${cx + 12},${yTankTop} ${cx + 23},${yTankTop - 1} ${cx + 23},${yTankTop + 11}
          C ${cx + 23.5},${yTankBot - 5} ${cx + 21},${yTankBot} ${cx + 14},${yTankBot}
          L ${cx - 14},${yTankBot}
          C ${cx - 21},${yTankBot} ${cx - 23.5},${yTankBot - 5} ${cx - 23},${yTankTop + 11} Z
        `}
        fill="url(#pcGradTankDark)"
        stroke="#27272A"
        strokeWidth={1.15}
      />
      {/* Elliptical end-cap dome seam + top highlight */}
      <ellipse cx={cx} cy={(yTankTop + yTankBot) * 0.5} rx={16} ry={12.5} fill="none" stroke="#9CA3AF" strokeWidth={0.75} strokeOpacity={0.6} />
      <path
        d={`M ${cx - 18},${yTankTop + 5.5} Q ${cx},${yTankTop + 2.5} ${cx + 18},${yTankTop + 5.5}`}
        fill="none"
        stroke="#D1D5DB"
        strokeWidth={1.3}
        strokeOpacity={0.65}
      />
      {/* Vertical sight level gauge (visor de nível) */}
      <rect x={cx - 17.5} y={yTankTop + 6} width={2.8} height={yTankBot - yTankTop - 11} rx={1} fill="#E2E8F0" stroke="#18181B" strokeWidth={0.6} />
      <rect x={cx - 17.2} y={yTankTop + 13} width={2.2} height={yTankBot - yTankTop - 18.5} rx={0.6} fill="#2E7D32" fillOpacity={0.75} />
      {/* Retention straps + contoured manhole lid */}
      <path d={`M ${cx - 12},${yTankTop + 0.5} Q ${cx - 13.5},${(yTankTop + yTankBot) / 2} ${cx - 11.5},${yTankBot}`} fill="none" stroke="#18181B" strokeWidth={1.35} />
      <path d={`M ${cx + 12},${yTankTop + 0.5} Q ${cx + 13.5},${(yTankTop + yTankBot) / 2} ${cx + 11.5},${yTankBot}`} fill="none" stroke="#18181B" strokeWidth={1.35} />
      <path d={`M ${cx - 6},${yTankTop + 0.5} L ${cx - 5},${yTankTop - 3.5} Q ${cx},${yTankTop - 4.5} ${cx + 5},${yTankTop - 3.5} L ${cx + 6},${yTankTop + 0.5} Z`} fill="#18181B" />

      {/* Rear hydraulic parallelogram boom mount connecting chassis to boom center */}
      <path
        d={`M ${cx - 11},${yChassisDeck + 2} L ${cx - 7},${yNozzleTip - 10} L ${cx + 7},${yNozzleTip - 10} L ${cx + 11},${yChassisDeck + 2} Z`}
        fill="none"
        stroke="#27272A"
        strokeWidth={2}
      />

      {/* Parametric Full Articulated Trussed Boom */}
      <ParametricTrussedBoom
        cx={cx}
        xLeft={boomLeftX}
        xRight={boomRightX}
        yNozzleTip={yNozzleTip}
        yCanopyTop={yCanopyTop}
        nozzleCount={nozzleCount}
        fanHalfWidth={fanHalfWidth}
        highlightNozzles={highlightNozzles}
      />
    </g>
  );
};

/**
 * 2. TRATOR COM PULVERIZADOR MONTADO — Sculpted Rear Orthographic View
 * Matches reference: wide heavy rear tractor drive tires with deep chevron lugs,
 * rounded green rear fenders with small red tail lights, dark-glass enclosed cab,
 * visible rear differential/PTO & 3-point hitch, green implement frame holding contoured
 * gray rear-mounted tank with black straps, and articulated trussed boom.
 */
export const MountedTractorRear: React.FC<{
  cx: number;
  yGround: number;
  halfTrack: number;
  yNozzleTip: number;
  boomLeftX: number;
  boomRightX: number;
  nozzleCount: number;
  yCanopyTop: number;
  fanHalfWidth: number;
  highlightNozzles?: boolean;
  tireWidthPx?: number;
  hasCrushingRisk?: boolean;
}> = ({
  cx,
  yGround,
  halfTrack,
  yNozzleTip,
  boomLeftX,
  boomRightX,
  nozzleCount,
  yCanopyTop,
  fanHalfWidth,
  highlightNozzles,
  tireWidthPx,
  hasCrushingRisk = false,
}) => {
  const wheelW = Math.max(6, Math.min(38, tireWidthPx ?? 22));
  const wheelH = 50;
  const yDiff = yGround - 25;
  const yFenderTop = yGround - wheelH - 5;
  const yCabBot = yGround - 48;
  const yCabTop = yCabBot - 44;
  const yTankBot = yGround - 29;
  const yTankTop = yTankBot - 31;

  return (
    <g>
      {/* Subtle soft contact shadow under tractor & implement */}
      <ellipse cx={cx} cy={yGround + 1} rx={halfTrack + 26} ry={6} fill="url(#pcSoftShadow)" />

      {/* Tractor Rear Cab rising cleanly behind tank */}
      <path
        d={`
          M ${cx - 21},${yCabBot}
          L ${cx - 17.5},${yCabTop + 5}
          Q ${cx},${yCabTop - 1} ${cx + 17.5},${yCabTop + 5}
          L ${cx + 21},${yCabBot} Z
        `}
        fill="#27272A"
        stroke="#18181B"
        strokeWidth={1}
      />
      {/* Vertical exhaust stack & cylindrical air pre-cleaner peeking beside cab */}
      <rect x={cx - 20.5} y={yCabTop + 6} width={2.8} height={yTankTop - yCabTop - 4} fill="#3F3F46" stroke="#18181B" strokeWidth={0.7} />
      <path d={`M ${cx - 19.1},${yCabTop + 6} Q ${cx - 19.1},${yCabTop + 1} ${cx - 21.8},${yCabTop}`} fill="none" stroke="#3F3F46" strokeWidth={2.2} strokeLinecap="round" />

      {/* Contoured green cab roof with visor overhang, antenna, beacon, & twin work lights */}
      <path
        d={`
          M ${cx - 21.5},${yCabTop + 6}
          Q ${cx},${yCabTop - 2} ${cx + 21.5},${yCabTop + 6}
          L ${cx + 19},${yCabTop + 10}
          Q ${cx},${yCabTop + 7.5} ${cx - 19},${yCabTop + 10} Z
        `}
        fill="url(#pcGradGreen)"
        stroke="#1B5E20"
        strokeWidth={0.95}
      />
      {/* Sloped almost black-bluish rear tractor cab glass */}
      <path
        d={`M ${cx - 15.2},${yCabTop + 10.2} L ${cx + 15.2},${yCabTop + 10.2} L ${cx + 17.2},${yTankTop + 4} L ${cx - 17.2},${yTankTop + 4} Z`}
        fill="url(#pcGradGlass)"
        stroke="#0F172A"
        strokeWidth={0.75}
      />
      <line x1={cx - 10} y1={yCabTop + 12} x2={cx - 4} y2={yTankTop + 1} stroke="#94A3B8" strokeWidth={0.9} strokeOpacity={0.4} />
      <line x1={cx + 11} y1={yCabTop + 2} x2={cx + 12} y2={yCabTop - 8} stroke="#52525B" strokeWidth={0.9} />
      <rect x={cx - 10} y={yCabTop - 2.8} width={4.5} height={3} rx={0.8} fill="#D97706" />
      <circle cx={cx - 14} cy={yCabTop + 7.8} r={1.4} fill="#F8FAFC" />
      <circle cx={cx + 14} cy={yCabTop + 7.8} r={1.4} fill="#F8FAFC" />
      {/* Cab side mirrors */}
      <path d={`M ${cx - 18},${yCabTop + 13} Q ${cx - 22},${yCabTop + 11} ${cx - 27},${yCabTop + 11}`} fill="none" stroke="#27272A" strokeWidth={1.15} />
      <rect x={cx - 29.5} y={yCabTop + 8} width={3} height={8} rx={0.8} fill="#27272A" />
      <path d={`M ${cx + 18},${yCabTop + 13} Q ${cx + 22},${yCabTop + 11} ${cx + 27},${yCabTop + 11}`} fill="none" stroke="#27272A" strokeWidth={1.15} />
      <rect x={cx + 26.5} y={yCabTop + 8} width={3} height={8} rx={0.8} fill="#27272A" />

      {/* Tapered cast rear axle trumpet housings & central differential */}
      <path
        d={`
          M ${cx - halfTrack},${yDiff - 3.2}
          L ${cx - 10},${yDiff - 5.2}
          L ${cx + 10},${yDiff - 5.2}
          L ${cx + halfTrack},${yDiff - 3.2}
          L ${cx + halfTrack},${yDiff + 3.2}
          L ${cx + 10},${yDiff + 5.2}
          L ${cx - 10},${yDiff + 5.2}
          L ${cx - halfTrack},${yDiff + 3.2} Z
        `}
        fill="#3F3F46"
        stroke="#18181B"
        strokeWidth={0.95}
      />
      <circle cx={cx} cy={yDiff} r={8} fill="url(#pcGradGreen)" stroke="#1B5E20" strokeWidth={1} />
      <circle cx={cx} cy={yDiff} r={3.5} fill="#27272A" />

      {/* Extra-wide Rear Tractor Drive Tires, Inner Dish Rims w/ ventilation holes, & Wide Curved Green Fenders */}
      {[cx - halfTrack, cx + halfTrack].map((wx, idx) => {
        const dir = idx === 0 ? -1 : 1;
        const fenderSpan = Math.max(12, wheelW * 0.66);
        return (
          <g key={`tr-wheel-${idx}`}>
            {/* Wide contoured green fender hugging top & inner shoulder of rear tire */}
            <path
              d={`
                M ${wx - fenderSpan},${yGround - wheelH + 9}
                Q ${wx},${yFenderTop - 3} ${wx + fenderSpan},${yGround - wheelH + 9}
                L ${wx + fenderSpan - 2},${yGround - wheelH + 14}
                Q ${wx},${yFenderTop + 3.5} ${wx - fenderSpan + 2},${yGround - wheelH + 14} Z
              `}
              fill="url(#pcGradGreen)"
              stroke="#1B5E20"
              strokeWidth={1}
            />
            {/* Red rear tail light on fender (lanterna vermelha) */}
            <rect x={wx - 4.2} y={yGround - wheelH + 5.5} width={8.4} height={2.8} rx={0.8} fill="#DC2626" stroke="#7F1D1D" strokeWidth={0.5} />
            <ellipse cx={wx - dir * (wheelW * 0.38)} cy={yDiff} rx={Math.min(3.6, wheelW * 0.18)} ry={14} fill="url(#pcGradMetal)" stroke="#27272A" strokeWidth={0.9} />
            <circle cx={wx - dir * (wheelW * 0.38)} cy={yDiff - 7} r={1.1} fill="#3F3F46" />
            <circle cx={wx - dir * (wheelW * 0.38)} cy={yDiff + 7} r={1.1} fill="#3F3F46" />
            <RearChevronTire cx={wx} yBottom={yGround} width={wheelW} height={wheelH} lugs={8} highlightOverlap={hasCrushingRisk} />
          </g>
        );
      })}

      {/* Unmistakable 3-Point Hitch Assembly (Torre Triangular + Braços + Estabilizadores + Cardã Protegido + Bomba PTO + Filtro + Comando/Manômetro) */}
      <g>
        {/* Lower draft arms & lateral sway stabilizers (estabilizadores) */}
        <line x1={cx - 10} y1={yDiff + 3} x2={cx - 19} y2={yTankBot + 4.5} stroke="#27272A" strokeWidth={2.5} strokeLinecap="round" />
        <line x1={cx + 10} y1={yDiff + 3} x2={cx + 19} y2={yTankBot + 4.5} stroke="#27272A" strokeWidth={2.5} strokeLinecap="round" />
        <line x1={cx - 18} y1={yDiff + 1} x2={cx - 12} y2={yTankBot + 4.5} stroke="#52525B" strokeWidth={1.3} />
        <line x1={cx + 18} y1={yDiff + 1} x2={cx + 12} y2={yTankBot + 4.5} stroke="#52525B" strokeWidth={1.3} />
        {/* Angled lift rods */}
        <line x1={cx - 9} y1={yDiff - 11} x2={cx - 16} y2={yTankBot + 2} stroke="#52525B" strokeWidth={1.5} />
        <line x1={cx + 9} y1={yDiff - 11} x2={cx + 16} y2={yTankBot + 2} stroke="#52525B" strokeWidth={1.5} />
        {/* Green triangular A-frame hitch tower rising behind tank base */}
        <path
          d={`M ${cx - 18},${yTankBot + 5} L ${cx},${yTankTop + 8} L ${cx + 18},${yTankBot + 5} Z`}
          fill="none"
          stroke="#2E7D32"
          strokeWidth={2.1}
          strokeLinejoin="round"
        />
        {/* Upper top-link (terceiro ponto) + orange hitch pins */}
        <line x1={cx} y1={yDiff - 12} x2={cx} y2={yTankTop + 9} stroke="#18181B" strokeWidth={2.2} />
        <rect x={cx - 2.5} y={yTankTop + 14} width={5} height={7} rx={1} fill="#3F3F46" />
        <circle cx={cx} cy={yTankTop + 9} r={1.8} fill="#D97706" />
        <circle cx={cx - 19} cy={yTankBot + 4.5} r={1.9} fill="#D97706" />
        <circle cx={cx + 19} cy={yTankBot + 4.5} r={1.9} fill="#D97706" />
        {/* Shielded PTO cardan cone (eixo cardã protegido) + PTO pump + inline filter + valve manifold w/ pressure gauge */}
        <circle cx={cx} cy={yTankBot + 7} r={4.4} fill="#3F3F46" stroke="#18181B" strokeWidth={0.9} />
        <circle cx={cx} cy={yTankBot + 7} r={2.2} fill="#F59E0B" stroke="#18181B" strokeWidth={0.5} />
        {/* Inline strainer filter */}
        <rect x={cx - 12} y={yTankBot + 5} width={4.5} height={5.2} rx={1} fill="#27272A" stroke="#18181B" strokeWidth={0.6} />
        {/* Valve manifold + small round pressure gauge (comando de válvulas e manômetro) */}
        <rect x={cx + 8} y={yTankBot + 4.5} width={9.5} height={4.5} rx={0.8} fill="#18181B" />
        <circle cx={cx + 15.5} cy={yTankBot + 2.5} r={2.3} fill="#F8FAFC" stroke="#18181B" strokeWidth={0.7} />
        <line x1={cx + 15.5} y1={yTankBot + 2.5} x2={cx + 16.8} y2={yTankBot + 1.5} stroke="#DC2626" strokeWidth={0.7} />
        {/* Curved hoses between tank, pump, manifold, and boom */}
        <path d={`M ${cx - 10},${yTankBot} Q ${cx - 11},${yTankBot + 5} ${cx - 9.5},${yTankBot + 6.5}`} fill="none" stroke="#18181B" strokeWidth={1.15} />
        <path d={`M ${cx + 4},${yTankBot + 7} Q ${cx + 6.5},${yTankBot + 7.5} ${cx + 8.5},${yTankBot + 6.8}`} fill="none" stroke="#18181B" strokeWidth={1.15} />
      </g>

      {/* Clean-water rinse tank (tanque de água limpa) mounted neatly beside implement frame */}
      <rect
        x={cx - 26.5}
        y={yTankBot - 14}
        width={6}
        height={13}
        rx={2}
        fill="url(#pcGradTankWhite)"
        stroke="#52525B"
        strokeWidth={0.8}
      />
      <rect x={cx - 25} y={yTankBot - 15.5} width={3} height={1.6} rx={0.5} fill="#18181B" />

      {/* Chamfered Green Implement Cradle + Tubular Side Guard Hoops */}
      <path
        d={`M ${cx - 26},${yTankBot} L ${cx + 26},${yTankBot} L ${cx + 22},${yTankBot + 5.5} L ${cx - 22},${yTankBot + 5.5} Z`}
        fill="url(#pcGradGreen)"
        stroke="#1B5E20"
        strokeWidth={1}
      />
      <path
        d={`M ${cx - 25},${yTankBot} L ${cx - 25},${yTankTop + 10} Q ${cx - 25},${yTankTop + 6} ${cx - 19},${yTankTop + 6}`}
        fill="none"
        stroke="#2E7D32"
        strokeWidth={1.45}
      />
      <path
        d={`M ${cx + 25},${yTankBot} L ${cx + 25},${yTankTop + 10} Q ${cx + 25},${yTankTop + 6} ${cx + 19},${yTankTop + 6}`}
        fill="none"
        stroke="#2E7D32"
        strokeWidth={1.45}
      />

      {/* Contoured Dark-Gray Rear-Mounted Sprayer Tank (domed curves, sight level gauge, zero text) */}
      <path
        d={`
          M ${cx - 22.5},${yTankTop + 10}
          C ${cx - 22.5},${yTankTop - 1} ${cx - 11},${yTankTop} ${cx},${yTankTop}
          C ${cx + 11},${yTankTop} ${cx + 22.5},${yTankTop - 1} ${cx + 22.5},${yTankTop + 10}
          C ${cx + 23},${yTankBot - 4} ${cx + 20},${yTankBot} ${cx + 14},${yTankBot}
          L ${cx - 14},${yTankBot}
          C ${cx - 20},${yTankBot} ${cx - 23},${yTankBot - 4} ${cx - 22.5},${yTankTop + 10} Z
        `}
        fill="url(#pcGradTankDark)"
        stroke="#27272A"
        strokeWidth={1.15}
      />
      <path
        d={`M ${cx - 18},${yTankTop + 5.5} Q ${cx},${yTankTop + 2.5} ${cx + 18},${yTankTop + 5.5}`}
        fill="none"
        stroke="#D1D5DB"
        strokeWidth={1.25}
        strokeOpacity={0.6}
      />
      {/* Tank sight level gauge (visor de nível) */}
      <rect x={cx + 14.5} y={yTankTop + 6} width={2.8} height={yTankBot - yTankTop - 11} rx={1} fill="#E2E8F0" stroke="#18181B" strokeWidth={0.6} />
      <rect x={cx + 14.8} y={yTankTop + 12} width={2.2} height={yTankBot - yTankTop - 17.5} rx={0.6} fill="#2E7D32" fillOpacity={0.75} />
      <path d={`M ${cx - 10.5},${yTankTop + 0.5} Q ${cx - 12},${(yTankTop + yTankBot) / 2} ${cx - 10.5},${yTankBot}`} fill="none" stroke="#18181B" strokeWidth={1.35} />
      <path d={`M ${cx + 10.5},${yTankTop + 0.5} Q ${cx + 12},${(yTankTop + yTankBot) / 2} ${cx + 10.5},${yTankBot}`} fill="none" stroke="#18181B" strokeWidth={1.35} />
      <path d={`M ${cx - 5.5},${yTankTop + 0.5} L ${cx - 4.5},${yTankTop - 3.5} Q ${cx},${yTankTop - 4.5} ${cx + 4.5},${yTankTop - 3.5} L ${cx + 5.5},${yTankTop + 0.5} Z`} fill="#18181B" />

      {/* Trapezoidal hydraulic lift mast connecting mounted frame to boom */}
      <path
        d={`M ${cx - 11},${yTankBot + 4} L ${cx - 8},${yNozzleTip - 16} L ${cx + 8},${yNozzleTip - 16} L ${cx + 11},${yTankBot + 4} Z`}
        fill="none"
        stroke="#2E7D32"
        strokeWidth={1.35}
      />

      {/* Parametric Full Articulated Trussed Boom */}
      <ParametricTrussedBoom
        cx={cx}
        xLeft={boomLeftX}
        xRight={boomRightX}
        yNozzleTip={yNozzleTip}
        yCanopyTop={yCanopyTop}
        nozzleCount={nozzleCount}
        fanHalfWidth={fanHalfWidth}
        centerFrameHalfW={26}
        highlightNozzles={highlightNozzles}
      />
    </g>
  );
};

/**
 * Shared Sculpted Agricultural Wheel (Side Profile) with curved chevron lugs, ventilated dish rim,
 * center hub & bolt circle.
 */
const SideAgriculturalWheel: React.FC<{
  cx: number;
  cy: number;
  radius: number;
  rimRadius: number;
  lugs?: number;
}> = ({ cx, cy, radius, rimRadius, lugs = 16 }) => {
  const lugAngles = Array.from({ length: lugs }, (_, i) => (i * 360) / lugs);
  const boltAngles = [0, 60, 120, 180, 240, 300];
  const ventAngles = [0, 45, 90, 135, 180, 225, 270, 315];
  return (
    <g transform={`translate(${cx}, ${cy})`}>
      <g className="roda" style={percurso(2 * Math.PI * radius)}>
      {lugAngles.map((ang) => {
        const r1 = (ang * Math.PI) / 180;
        const r2 = ((ang + 9.5) * Math.PI) / 180;
        return (
          <path
            key={ang}
            d={`M ${Math.cos(r1) * (radius - 3.2)},${Math.sin(r1) * (radius - 3.2)} L ${Math.cos(r1) * (radius + 0.9)},${Math.sin(r1) * (radius + 0.9)} L ${Math.cos(r2) * (radius + 0.9)},${Math.sin(r2) * (radius + 0.9)} L ${Math.cos(r2) * (radius - 3.2)},${Math.sin(r2) * (radius - 3.2)} Z`}
            fill="#09090B"
          />
        );
      })}
      {/* Deep black rubber tire sidewall */}
      <circle cx={0} cy={0} r={radius - 1.8} fill="#18181B" stroke="#09090B" strokeWidth={1.15} />
      <circle cx={0} cy={0} r={radius - 5.5} fill="none" stroke="#3F3F46" strokeWidth={0.85} />
      {/* Ventilated agricultural dish rim (aro com furos) */}
      <circle cx={0} cy={0} r={rimRadius} fill="url(#pcGradMetal)" stroke="#27272A" strokeWidth={1.1} />
      <circle cx={0} cy={0} r={rimRadius * 0.68} fill="#D4D4DC" stroke="#52525B" strokeWidth={0.75} />
      {ventAngles.map((vAng) => {
        const rad = (vAng * Math.PI) / 180;
        return (
          <circle
            key={`vent-${vAng}`}
            cx={Math.cos(rad) * (rimRadius * 0.82)}
            cy={Math.sin(rad) * (rimRadius * 0.82)}
            r={Math.max(1.05, rimRadius * 0.09)}
            fill="#3F3F46"
          />
        );
      })}
      {/* Center hub & bolt ring (cubo e parafusos) */}
      <circle cx={0} cy={0} r={Math.max(3.6, rimRadius * 0.34)} fill="#52525B" stroke="#18181B" strokeWidth={0.9} />
      {boltAngles.map((bAng) => {
        const rad = (bAng * Math.PI) / 180;
        return (
          <circle
            key={bAng}
            cx={Math.cos(rad) * (rimRadius * 0.5)}
            cy={Math.sin(rad) * (rimRadius * 0.5)}
            r={0.95}
            fill="#18181B"
          />
        );
      })}
      </g>
    </g>
  );
};

/**
 * Sculpted Side Profile supporting BOTH Autopropelido & Trator com pulverizador montado.
 * Faces RIGHT (front on right, rear mast on left). Zero text/brand logos.
 */
export const EquipmentSideProfile: React.FC<{
  equipmentType: SprayerEquipmentType;
  xCenter: number;
  yGround: number;
  scale?: number;
  yNozzleTip: number;
  yCanopyTop: number;
  sideFanHalf: number;
  highlightNozzle?: boolean;
}> = ({
  equipmentType,
  xCenter,
  yGround,
  scale = 1,
  yNozzleTip,
  yCanopyTop,
  sideFanHalf,
  highlightNozzle = false,
}) => {
  // Local coordinates: wheelbase centered around x=0..140, ground at y=0 (we translate to yGround)
  const isTractor = equipmentType === 'mountedTractor';
  const xRearMast = xCenter - 68 * scale;

  return (
    <g>
      <g transform={`translate(${xCenter - 70 * scale}, ${yGround}) scale(${scale})`} style={{ '--escala': scale } as React.CSSProperties}>
        {!isTractor ? (
          /* AUTOPROPELIDO SIDE PROFILE (facing RIGHT) */
          <g>
            {/* Soft contact shadow beneath wheels & chassis */}
            <ellipse cx={70} cy={1} rx={66} ry={5.5} fill="url(#pcSoftShadow)" />

            {/* Chamfered high-clearance mainframe rail, side access steps & hydraulic belly pod */}
            <path
              d="M 14,-64 L 128,-64 L 124,-56 L 20,-56 Z"
              fill="url(#pcGradGreen)"
              stroke="#1B5E20"
              strokeWidth={1}
            />
            <path
              d="M 46,-56 L 86,-56 L 81,-48 L 51,-48 Z"
              fill="#27272A"
              stroke="#18181B"
              strokeWidth={0.9}
            />

            {/* Inclined portal suspension legs (pernas de suspensão inclinadas) + damper struts */}
            <polygon
              points="44,-56 52,-56 30,-25 22,-25"
              fill="#52525B"
              stroke="#18181B"
              strokeWidth={0.95}
              strokeLinejoin="round"
            />
            <line x1={33} y1={-56} x2={25} y2={-38} stroke="#27272A" strokeWidth={2.2} strokeLinecap="round" />
            <polygon
              points="90,-56 98,-56 118,-25 110,-25"
              fill="#52525B"
              stroke="#18181B"
              strokeWidth={0.95}
              strokeLinejoin="round"
            />
            <line x1={108} y1={-56} x2={115} y2={-38} stroke="#27272A" strokeWidth={2.2} strokeLinecap="round" />

            {/* Curved green fenders hugging tall narrow tires */}
            {[26, 114].map((wx) => (
              <path
                key={`sp-f-${wx}`}
                d={`M ${wx - 23},-44 A 28,28 0 0 1 ${wx + 23},-44`}
                fill="none"
                stroke="#2E7D32"
                strokeWidth={2.8}
                strokeLinecap="round"
              />
            ))}

            {/* Sleek chamfered tapered green front nose hood + recessed intake + angled LED headlight */}
            <path
              d="M 112,-64 L 132,-63 Q 140,-61 140,-51 L 134,-44 L 112,-44 Z"
              fill="url(#pcGradGreen)"
              stroke="#1B5E20"
              strokeWidth={1.05}
            />
            <path d="M 122,-59 L 135,-58 L 133,-49 L 122,-49 Z" fill="#1F2937" />
            <path d="M 135,-57 L 139.5,-55 L 138.5,-50 L 134,-51 Z" fill="#F8FAFC" />

            {/* Rear Engine Compartment behind tank with ventilated grille louvers & discrete exhaust */}
            <path
              d="M 18,-83 L 28,-83 L 28,-64 L 18,-64 Z"
              fill="url(#pcGradGreen)"
              stroke="#1B5E20"
              strokeWidth={0.9}
            />
            <rect x={19.5} y={-80} width={7} height={11} rx={0.8} fill="#1F2937" />
            <line x1={20.5} y1={-77.5} x2={25.5} y2={-77.5} stroke="#4B5563" strokeWidth={0.8} />
            <line x1={20.5} y1={-74.5} x2={25.5} y2={-74.5} stroke="#4B5563" strokeWidth={0.8} />
            <line x1={20.5} y1={-71.5} x2={25.5} y2={-71.5} stroke="#4B5563" strokeWidth={0.8} />
            <line x1={22} y1={-83} x2={22} y2={-95} stroke="#3F3F46" strokeWidth={2.1} strokeLinecap="round" />
            <path d="M 22,-95 Q 21,-98 18.5,-99" fill="none" stroke="#3F3F46" strokeWidth={1.8} strokeLinecap="round" />

            {/* Forward-raked Sloped Front Operator Cab + Wiper + Overhanging Roof Visor (aba) */}
            <path
              d="M 88,-64 L 91,-103 L 118,-103 L 129,-69 L 126,-64 Z"
              fill="#27272A"
              stroke="#18181B"
              strokeWidth={1.05}
            />
            <path
              d="M 93,-97 L 116,-97 L 125,-71 L 92,-71 Z"
              fill="url(#pcGradGlass)"
              stroke="#0F172A"
              strokeWidth={0.8}
            />
            {/* Thin door pillar & front windshield wiper */}
            <line x1={108} y1={-97} x2={110} y2={-71} stroke="#18181B" strokeWidth={1.15} />
            <line x1={124} y1={-72} x2={117} y2={-92} stroke="#18181B" strokeWidth={1} strokeLinecap="round" />
            <line x1={112} y1={-95} x2={118} y2={-74} stroke="#94A3B8" strokeWidth={0.9} strokeOpacity={0.4} />
            {/* Contoured green cab roof with overhanging front visor (aba) */}
            <path
              d="M 87,-102 Q 105,-110 125,-102 L 122,-98 Q 105,-100 89,-98 Z"
              fill="url(#pcGradGreen)"
              stroke="#1B5E20"
              strokeWidth={0.95}
            />
            <rect x={101} y={-109} width={6} height={3} rx={0.8} fill="#D97706" />
            <circle cx={122} cy={-100.5} r={1.4} fill="#F8FAFC" />
            {/* Extended forward mirror stalk */}
            <path d="M 123,-93 Q 129,-96 133,-95" fill="none" stroke="#27272A" strokeWidth={1.15} />
            <rect x={131.5} y={-98.5} width={3.6} height={7.5} rx={0.8} fill="#27272A" />

            {/* Horizontal Dark-Gray Cylindrical Tank with Elliptical Caps + Sight Level Gauge */}
            <path
              d="
                M 30,-100
                L 79,-100
                C 87,-100 87,-65 79,-64
                L 30,-64
                C 22,-65 22,-100 30,-100 Z
              "
              fill="url(#pcGradTankDark)"
              stroke="#27272A"
              strokeWidth={1.15}
            />
            {/* Elliptical end-cap weld seams + top highlight */}
            <path d="M 32,-99 C 27,-92 27,-72 32,-65" fill="none" stroke="#9CA3AF" strokeWidth={0.8} strokeOpacity={0.65} />
            <path d="M 77,-99 C 82,-92 82,-72 77,-65" fill="none" stroke="#9CA3AF" strokeWidth={0.8} strokeOpacity={0.65} />
            <path d="M 29,-96 Q 54,-98 80,-96" fill="none" stroke="#D1D5DB" strokeWidth={1.2} strokeOpacity={0.6} />
            {/* Sight level gauge (visor de nível) on tank side */}
            <rect x={75.5} y={-94} width={2.8} height={24} rx={0.9} fill="#E2E8F0" stroke="#18181B" strokeWidth={0.6} />
            <rect x={75.8} y={-85} width={2.2} height={14.5} rx={0.5} fill="#2E7D32" fillOpacity={0.75} />
            {/* Curved cylinder retention straps & top manhole */}
            <path d="M 42,-100 Q 40,-82 42,-64" fill="none" stroke="#18181B" strokeWidth={1.35} />
            <path d="M 67,-100 Q 65,-82 67,-64" fill="none" stroke="#18181B" strokeWidth={1.35} />
            <path d="M 50,-100 L 51,-104 Q 55,-105 59,-104 L 60,-100 Z" fill="#18181B" />

            {/* Smaller clean-water rinse tank (tanque de água limpa menor) tucked behind ladder */}
            <rect x={80} y={-76} width={7} height={11} rx={2} fill="url(#pcGradTankWhite)" stroke="#52525B" strokeWidth={0.8} />
            <rect x={82} y={-77.8} width={3} height={1.8} rx={0.5} fill="#18181B" />

            {/* Curved Tubular Safety Guardrail + Open-Rung Inclined Side Ladder (escada lateral vazada) */}
            <path
              d="M 24,-64 L 24,-98 Q 24,-102 29,-102 L 81,-102 Q 86,-102 86,-98 L 86,-64"
              fill="none"
              stroke="#2E7D32"
              strokeWidth={1.35}
            />
            <line x1={65} y1={-64} x2={72} y2={-28} stroke="#2E7D32" strokeWidth={1.3} strokeLinecap="round" />
            <line x1={73} y1={-64} x2={80} y2={-28} stroke="#2E7D32" strokeWidth={1.3} strokeLinecap="round" />
            {[0.2, 0.42, 0.64, 0.86].map((t) => {
              const yR = -64 + t * 36;
              const xL = 65 + t * 7;
              return <line key={t} x1={xL} y1={yR} x2={xL + 8} y2={yR} stroke="#52525B" strokeWidth={1.15} />;
            })}

            {/* Rear hydraulic parallelogram boom linkage + lift cylinder */}
            <path d="M 15,-64 L 8,-78 L 8,-52 L 15,-56 Z" fill="#52525B" stroke="#18181B" strokeWidth={0.95} />
            <line x1={14} y1={-63} x2={9} y2={-54} stroke="url(#pcGradMetal)" strokeWidth={1.8} />

            {/* Big narrow row-crop wheels front & rear */}
            <SideAgriculturalWheel cx={26} cy={-25} radius={24.5} rimRadius={15} lugs={16} />
            <SideAgriculturalWheel cx={114} cy={-25} radius={24.5} rimRadius={15} lugs={16} />
          </g>
        ) : (
          /* TRATOR COM PULVERIZADOR MONTADO SIDE PROFILE (facing RIGHT)
             Clear left-to-right sequence: rear boom -> mounted implement tank/pump -> 3-point hitch -> tractor cab -> tapered hood & weights */
          <g>
            {/* Soft contact shadow beneath tractor wheels & implement */}
            <ellipse cx={68} cy={1} rx={68} ry={5.8} fill="url(#pcSoftShadow)" />

            {/* Sculpted dark tractor mainframe & front cast ballast weight stack (contrapesos dianteiros) */}
            <path
              d="M 52,-41 L 122,-39 L 122,-28 L 56,-25 Z"
              fill="#27272A"
              stroke="#18181B"
              strokeWidth={0.9}
            />
            <path
              d="M 134,-43 L 143,-43 L 144,-31 L 135,-31 Z"
              fill="#3F3F46"
              stroke="#18181B"
              strokeWidth={0.85}
            />
            <line x1={137} y1={-43} x2={137} y2={-31} stroke="#18181B" strokeWidth={0.7} />
            <line x1={140} y1={-43} x2={140} y2={-31} stroke="#18181B" strokeWidth={0.7} />

            {/* Cab access platform, steps & dark fuel tank under cab (degraus, plataforma e tanque de combustível sob a cabine) */}
            <rect x={85} y={-46} width={11} height={14} rx={1.5} fill="#27272A" stroke="#18181B" strokeWidth={0.85} />
            <rect x={86} y={-44} width={9} height={2.5} rx={0.6} fill="#3F3F46" />
            <line x1={89} y1={-45} x2={93} y2={-24} stroke="#52525B" strokeWidth={1.1} />
            <line x1={94} y1={-45} x2={98} y2={-24} stroke="#52525B" strokeWidth={1.1} />
            <line x1={90} y1={-37} x2={95} y2={-37} stroke="#E4E4E7" strokeWidth={1} />
            <line x1={91.5} y1={-30} x2={96.5} y2={-30} stroke="#E4E4E7" strokeWidth={1} />

            {/* Distinctly Tapered Green Tractor Hood (capô afunilado) + Cooling Grille + Headlights */}
            <path
              d="M 86,-69 L 132,-56 Q 139,-53 139,-43 L 133,-36 L 86,-36 Z"
              fill="url(#pcGradGreen)"
              stroke="#1B5E20"
              strokeWidth={1.1}
            />
            <path
              d="M 94,-61 L 123,-53 L 123,-42 L 94,-42 Z"
              fill="#1F2937"
              stroke="#18181B"
              strokeWidth={0.7}
            />
            <line x1={98} y1={-56} x2={119} y2={-51} stroke="#4B5563" strokeWidth={0.9} />
            <line x1={98} y1={-51} x2={119} y2={-47} stroke="#4B5563" strokeWidth={0.9} />
            <path d="M 134,-52 L 138.5,-50 L 138,-45 L 133.5,-46 Z" fill="#F8FAFC" />

            {/* Cylindrical air filter (filtro de ar cilíndrico) & vertical exhaust stack along cab front A-pillar */}
            <rect x={89.5} y={-81} width={3.6} height={14} rx={1.4} fill="#27272A" stroke="#18181B" strokeWidth={0.7} />
            <line x1={88} y1={-69} x2={88} y2={-110} stroke="#3F3F46" strokeWidth={2.4} strokeLinecap="round" />
            <path d="M 88,-110 Q 87.5,-114 84,-115" fill="none" stroke="#3F3F46" strokeWidth={2} strokeLinecap="round" />

            {/* Tractor Enclosed Cab above rear axle + overhanging roof visor (aba) */}
            <path
              d="M 52,-46 L 55,-102 L 84,-102 L 91,-69 L 87,-46 Z"
              fill="#27272A"
              stroke="#18181B"
              strokeWidth={1.05}
            />
            <path
              d="M 57,-96 L 82,-96 L 87,-68 L 56,-68 Z"
              fill="url(#pcGradGlass)"
              stroke="#0F172A"
              strokeWidth={0.8}
            />
            <line x1={74} y1={-94} x2={79} y2={-70} stroke="#94A3B8" strokeWidth={0.9} strokeOpacity={0.4} />
            {/* Contoured green cab roof with overhanging visor lip */}
            <path
              d="M 51,-101 Q 70,-109 90,-101 L 87,-97 Q 70,-99 53,-97 Z"
              fill="url(#pcGradGreen)"
              stroke="#1B5E20"
              strokeWidth={0.95}
            />
            <line x1={57} y1={-104} x2={56} y2={-114} stroke="#52525B" strokeWidth={0.9} />
            <rect x={63} y={-108} width={5} height={2.8} rx={0.8} fill="#D97706" />
            <circle cx={87} cy={-99.5} r={1.4} fill="#F8FAFC" />
            <path d="M 88,-91 Q 93,-93 96,-92" fill="none" stroke="#27272A" strokeWidth={1.1} />
            <rect x={94.5} y={-95.5} width={3.6} height={7} rx={0.7} fill="#27272A" />

            {/* Unmistakable 3-Point Hitch + Stabilizer + Shielded PTO Cardan + Pump + Filter + Valve Manifold & Small Gauge */}
            <g>
              {/* Lower draft arm (braço inferior) + sway stabilizer (estabilizador) */}
              <line x1={60} y1={-25} x2={34} y2={-33} stroke="#18181B" strokeWidth={2.5} strokeLinecap="round" />
              <line x1={56} y1={-27} x2={37} y2={-28} stroke="#52525B" strokeWidth={1.3} />
              {/* Vertical/angled lift rod (tirante) */}
              <line x1={53} y1={-50} x2={44} y2={-30} stroke="#52525B" strokeWidth={1.65} strokeLinecap="round" />
              {/* Upper top link (terceiro ponto) with turnbuckle barrel */}
              <line x1={52} y1={-55} x2={32} y2={-67} stroke="#27272A" strokeWidth={2.2} strokeLinecap="round" />
              <rect x={39} y={-63} width={7} height={3.4} rx={0.8} transform="rotate(30 42.5 -61.3)" fill="#52525B" />
              {/* Green triangular A-frame hitch tower (torre triangular) */}
              <path
                d="M 35,-33 L 32,-68 L 23,-41 Z"
                fill="none"
                stroke="#2E7D32"
                strokeWidth={2.1}
                strokeLinejoin="round"
              />
              {/* Amber-shielded PTO cardan shaft -> PTO pump -> filter -> valve manifold & pressure gauge */}
              <line x1={52} y1={-31} x2={39} y2={-30} stroke="#F59E0B" strokeWidth={2.6} />
              <polygon points="50,-33.5 46,-31.5 46,-29.5 50,-28" fill="#F59E0B" stroke="#18181B" strokeWidth={0.5} />
              <circle cx={37} cy={-30} r={3.6} fill="#3F3F46" stroke="#18181B" strokeWidth={0.85} />
              {/* Inline filter + valve manifold + small round pressure gauge (manômetro) */}
              <rect x={28} y={-34} width={4} height={5} rx={0.8} fill="#27272A" stroke="#18181B" strokeWidth={0.6} />
              <rect x={17} y={-35} width={8} height={4} rx={0.7} fill="#18181B" />
              <circle cx={21} cy={-37.8} r={2.2} fill="#F8FAFC" stroke="#18181B" strokeWidth={0.7} />
              <line x1={21} y1={-37.8} x2={22.2} y2={-38.8} stroke="#DC2626" strokeWidth={0.7} />
              {/* Curved hoses tank -> filter -> pump -> valve manifold -> rear boom */}
              <path d="M 27,-41 Q 29,-37 29.5,-34" fill="none" stroke="#18181B" strokeWidth={1.15} />
              <path d="M 34,-30 Q 29,-30 25,-33" fill="none" stroke="#18181B" strokeWidth={1.15} />
              <path d="M 17,-33 Q 10,-34 7,-42" fill="none" stroke="#18181B" strokeWidth={1.15} />
              <circle cx={34} cy={-33} r={1.8} fill="#D97706" />
              <circle cx={32} cy={-67} r={1.8} fill="#D97706" />
            </g>

            {/* Green Implement Cradle + Dark-Gray Mounted Tank (cap & sight level) + Clean-Water Rinse Tank */}
            <path
              d="M 9,-41 L 36,-41 L 34,-35 L 11,-35 Z"
              fill="url(#pcGradGreen)"
              stroke="#1B5E20"
              strokeWidth={0.95}
            />
            <path
              d="
                M 13,-76
                L 31,-76
                C 37,-76 37,-42 31,-41
                L 13,-41
                C 7,-42 7,-76 13,-76 Z
              "
              fill="url(#pcGradTankDark)"
              stroke="#27272A"
              strokeWidth={1.15}
            />
            <path d="M 12,-73 Q 22,-75 32,-73" fill="none" stroke="#D1D5DB" strokeWidth={1.15} strokeOpacity={0.6} />
            {/* Sight level strip on implement tank side */}
            <rect x={28.5} y={-70} width={2.3} height={22} rx={0.8} fill="#E2E8F0" stroke="#18181B" strokeWidth={0.55} />
            <rect x={28.8} y={-62} width={1.7} height={13.5} rx={0.5} fill="#2E7D32" fillOpacity={0.75} />
            <path d="M 18,-76 Q 16,-59 18,-41" fill="none" stroke="#18181B" strokeWidth={1.25} />
            <path d="M 26,-76 Q 24,-59 26,-41" fill="none" stroke="#18181B" strokeWidth={1.25} />
            <path d="M 18,-76 L 19,-80 Q 23,-81 26,-80 L 27,-76 Z" fill="#18181B" />
            {/* Clean-water rinse tank mounted neatly beside main tank */}
            <rect x={8.5} y={-55} width={5.5} height={12} rx={1.6} fill="url(#pcGradTankWhite)" stroke="#52525B" strokeWidth={0.75} />
            <rect x={10} y={-56.5} width={2.5} height={1.5} rx={0.4} fill="#18181B" />

            {/* Wide curved green rear tractor fender hugging giant rear drive wheel + red tail light */}
            <path
              d="M 41,-35 A 31,31 0 0 1 90,-42 L 85,-37 A 25,25 0 0 0 46,-31 Z"
              fill="url(#pcGradGreen)"
              stroke="#1B5E20"
              strokeWidth={1}
            />
            <rect x={40.5} y={-37.5} width={3.6} height={4.5} rx={0.7} fill="#DC2626" />

            {/* Curved steered front fender */}
            <path
              d="M 103,-27 A 18,18 0 0 1 131,-27"
              fill="none"
              stroke="#27272A"
              strokeWidth={2.5}
              strokeLinecap="round"
            />

            {/* Rear boom mast + hydraulic lift cylinder */}
            <path d="M 2,-72 L 8,-72 L 8,-39 L 2,-41 Z" fill="#52525B" stroke="#18181B" strokeWidth={0.95} />
            <line x1={6} y1={-69} x2={6} y2={-44} stroke="url(#pcGradMetal)" strokeWidth={1.6} />

            {/* Large Rear Tractor Wheel + Smaller Steered Front Wheel */}
            <SideAgriculturalWheel cx={67} cy={-26.5} radius={26} rimRadius={15.5} lugs={16} />
            <SideAgriculturalWheel cx={118} cy={-17.5} radius={17} rimRadius={9.5} lugs={14} />
          </g>
        )}
      </g>

      {/* Rear Boom Bracket + Single End-View Nozzle w/ Anti-drip & Colored Cap aligned to dynamic yNozzleTip */}
      <line x1={xRearMast} y1={yNozzleTip - 11} x2={xRearMast + 20 * scale} y2={yNozzleTip - 11} stroke="#2E7D32" strokeWidth={2} />
      <rect x={xRearMast - 2.5} y={yNozzleTip - 13} width={5} height={7.5} rx={0.8} fill="#27272A" />
      <circle cx={xRearMast + 2.8} cy={yNozzleTip - 4} r={1.2} fill="#52525B" stroke="#18181B" strokeWidth={0.4} />
      <rect x={xRearMast - 2} y={yNozzleTip - 5.5} width={4} height={3.5} fill="#27272A" />
      <rect x={xRearMast - 2.5} y={yNozzleTip - 2} width={5} height={2.5} rx={0.4} fill="#2E7D32" stroke="#1B5E20" strokeWidth={0.4} />

      {/* Side profile mist fan down to canopy top */}
      <polygon
        className="nevoa"
        points={`${xRearMast},${yNozzleTip} ${xRearMast - sideFanHalf},${yCanopyTop} ${xRearMast + sideFanHalf},${yCanopyTop}`}
        fill="#2E7D32"
        fillOpacity={highlightNozzle ? 0.22 : 0.14}
        stroke="#2E7D32"
        strokeOpacity={0.65}
        strokeWidth={0.9}
        strokeDasharray="3 2"
      />
      <polygon
        points={`${xRearMast},${yNozzleTip} ${xRearMast - sideFanHalf * 0.45},${yCanopyTop} ${xRearMast + sideFanHalf * 0.45},${yCanopyTop}`}
        fill="#81C784"
        fillOpacity={0.18}
      />
    </g>
  );
};

/**
 * 3. DRONE PULVERIZADOR — Sculpted Symmetric 6-Rotor Hexacopter
 * Matches reference: 6 tapered carbon arms (2 outer, 2 rear-upper, 2 front-lower),
 * green motor pods, horizontal dual-blade rotors with subtle swept motion-blur arcs,
 * sculpted green/charcoal avionics canopy + twin RTK mushrooms, white ribbed under-slung tank,
 * curved tubular landing skids, and proportional lower spray bar with green tips & mist cones.
 */
export const SprayDroneHexacopter: React.FC<{
  cx: number;
  yCenter: number;
  swathHalfPx: number;
  yCanopyTop: number;
  atomizerCount: number;
  highlightFans?: boolean;
}> = ({
  cx,
  yCenter,
  swathHalfPx,
  yCanopyTop,
  atomizerCount,
  highlightFans = false,
}) => {
  const safeSwathHalf = Math.max(46, Math.min(185, swathHalfPx));
  const xBarL = cx - safeSwathHalf * 0.72;
  const xBarR = cx + safeSwathHalf * 0.72;
  const yBar = yCenter + 40;
  const nozzleCount = Math.max(4, Math.min(12, atomizerCount <= 2 ? 6 : atomizerCount * 2));
  const nozzleXs = computeNozzlePositions(xBarL, xBarR, nozzleCount, 6);
  const fanBottomHalf = Math.min(
    (safeSwathHalf * 0.22) / Math.max(1, nozzleCount / 6),
    (safeSwathHalf / Math.max(2, nozzleCount - 1)) * 1.02
  );

  // 6 Hexacopter rotor stations (symmetric pairs: rear-inner, outer-mid, front-inner)
  const motors = [
    { mx: -66, my: -18, rx: 32, scale: 0.85, led: '#DC2626' },
    { mx: 66, my: -18, rx: 32, scale: 0.85, led: '#2E7D32' },
    { mx: -102, my: -4, rx: 38, scale: 1.0, led: '#DC2626' },
    { mx: 102, my: -4, rx: 38, scale: 1.0, led: '#2E7D32' },
    { mx: -54, my: 11, rx: 34, scale: 0.92, led: '#DC2626' },
    { mx: 54, my: 11, rx: 34, scale: 0.92, led: '#2E7D32' },
  ];

  return (
    <g>
      {/* Individual translucent mist cones projecting from each lower nozzle across effective swath */}
      {nozzleXs.map((nx, idx) => {
        const outerRatio = (idx / Math.max(1, nozzleXs.length - 1)) * 2 - 1; // -1..+1
        const bottomX = cx + outerRatio * safeSwathHalf;
        return (
          <g key={`d-mist-${idx}`}>
            <polygon
              points={`${nx},${yBar + 6} ${bottomX - fanBottomHalf},${yCanopyTop} ${bottomX + fanBottomHalf},${yCanopyTop}`}
              fill="#2E7D32"
              fillOpacity={highlightFans ? 0.16 : 0.11}
              stroke="#2E7D32"
              strokeOpacity={0.34}
              strokeWidth={0.55}
              strokeDasharray="2.5 1.8"
            />
          </g>
        );
      })}

      {/* Drone Chassis Assembly centered at (cx, yCenter) */}
      <g transform={`translate(${cx}, ${yCenter})`}>
        {/* Subtle contact shadow ellipse */}
        <ellipse cx={0} cy={45} rx={42} ry={4.8} fill="url(#pcSoftShadow)" />

        {/* Inclined tubular landing gear with rubberized skids (trem de pouso tubular inclinado com patins) */}
        <path
          d="M -20,12 C -26,23 -32,34 -36,42 Q -37,45 -32,45 L -16,45 Q -13,45 -13,42.5"
          fill="none"
          stroke="#27272A"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 20,12 C 26,23 32,34 36,42 Q 37,45 32,45 L 16,45 Q 13,45 13,42.5"
          fill="none"
          stroke="#27272A"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x={-35} y={43.6} width={17} height={2.6} rx={1.2} fill="#18181B" />
        <rect x={18} y={43.6} width={17} height={2.6} rx={1.2} fill="#18181B" />
        <line x1={-31} y1={33} x2={31} y2={33} stroke="#52525B" strokeWidth={1.3} />

        {/* Tapered tubular arms with visible folding root hinges (dobradiça na raiz) */}
        {[
          { x0: -14, y0: -4, w0: 3.0, x1: -66, y1: -18, w1: 1.5, fill: '#3F3F46' },
          { x0: 14, y0: -4, w0: 3.0, x1: 66, y1: -18, w1: 1.5, fill: '#3F3F46' },
          { x0: -21, y0: 0, w0: 3.4, x1: -102, y1: -4, w1: 1.7, fill: '#27272A' },
          { x0: 21, y0: 0, w0: 3.4, x1: 102, y1: -4, w1: 1.7, fill: '#27272A' },
          { x0: -17, y0: 3, w0: 3.2, x1: -54, y1: 11, w1: 1.6, fill: '#27272A' },
          { x0: 17, y0: 3, w0: 3.2, x1: 54, y1: 11, w1: 1.6, fill: '#27272A' },
        ].map((arm, idx) => {
          const dx = arm.x1 - arm.x0;
          const dy = arm.y1 - arm.y0;
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len;
          const ny = dx / len;
          const p1 = `${(arm.x0 + nx * arm.w0).toFixed(1)},${(arm.y0 + ny * arm.w0).toFixed(1)}`;
          const p2 = `${(arm.x1 + nx * arm.w1).toFixed(1)},${(arm.y1 + ny * arm.w1).toFixed(1)}`;
          const p3 = `${(arm.x1 - nx * arm.w1).toFixed(1)},${(arm.y1 - ny * arm.w1).toFixed(1)}`;
          const p4 = `${(arm.x0 - nx * arm.w0).toFixed(1)},${(arm.y0 - ny * arm.w0).toFixed(1)}`;
          const hingeX = arm.x0 + dx * 0.14;
          const hingeY = arm.y0 + dy * 0.14;
          return (
            <g key={`hex-arm-${idx}`}>
              <polygon
                points={`${p1} ${p2} ${p3} ${p4}`}
                fill={arm.fill}
                stroke="#18181B"
                strokeWidth={0.7}
                strokeLinejoin="round"
              />
              {/* Arm folding root hinge knuckle & pivot pin */}
              <circle cx={hingeX} cy={hingeY} r={2.8} fill="#52525B" stroke="#18181B" strokeWidth={0.65} />
              <circle cx={hingeX} cy={hingeY} r={1} fill="#D97706" />
            </g>
          );
        })}

        {/* 6 Cylindrical Motor Pods, Vertical Nozzle Drop Struts, Central Hubs & 2-Blade Blur Propellers */}
        {motors.map((m, idx) => (
          <g key={`hex-m-${idx}`} transform={`translate(${m.mx}, ${m.my}) scale(${m.scale})`}>
            {/* Motion-blur elliptical rotor disc + 2-blade silhouette + central hub (cubo) */}
            <ellipse
              cx={0}
              cy={-8.5}
              rx={m.rx}
              ry={3.8}
              fill="#CBD5E1"
              fillOpacity={0.34}
              stroke="#94A3B8"
              strokeOpacity={0.55}
              strokeWidth={0.7}
            />
            <path
              d={`M ${-m.rx + 2},-8.5 Q -6,-10.6 -1.5,-8.8 L 1.5,-8.8 Q 6,-6.8 ${m.rx - 2},-8.5 Q 6,-10.1 1.5,-8.2 L -1.5,-8.2 Q -6,-6.5 ${-m.rx + 2},-8.5 Z`}
              fill="#27272A"
              fillOpacity={0.85}
            />
            <circle cx={0} cy={-8.5} r={2.4} fill="#18181B" stroke="#52525B" strokeWidth={0.6} />
            {/* Cylindrical motor bell & green pod casing */}
            <path d="M -5,-8 L 5,-8 L 5,-3.2 Q 0,-2.2 -5,-3.2 Z" fill="#18181B" />
            <path
              d="M -6.5,-3 Q 0,-4.4 6.5,-3 L 6.5,2.8 Q 0,4.2 -6.5,2.8 Z"
              fill="url(#pcGradGreen)"
              stroke="#1B5E20"
              strokeWidth={0.8}
            />
            {/* Short motor drop strut & discrete LED */}
            <line x1={0} y1={3.5} x2={0} y2={9.5} stroke="#27272A" strokeWidth={1.6} strokeLinecap="round" />
            <circle cx={0} cy={1.8} r={1.3} fill={m.led} />
          </g>
        ))}

        {/* Large Flattened-Teardrop Under-slung Tank (gota achatada) + Screw Cap + Translucent Side Level Strip + Lower Hose */}
        <path
          d="M -27,10 C -27,5.5 -19,5 -12,5 L 12,5 C 19,5 27,5.5 27,10 C 26.5,20 22,29 14,33 C 7,35.5 -7,35.5 -14,33 C -22,29 -26.5,20 -27,10 Z"
          fill="url(#pcGradTankWhite)"
          stroke="#3F3F46"
          strokeWidth={1.15}
        />
        <path d="M -12,9 Q -13,20 -10,32" fill="none" stroke="#CBD5E1" strokeWidth={1.1} />
        <path d="M 12,9 Q 13,20 10,32" fill="none" stroke="#CBD5E1" strokeWidth={1.1} />
        {/* Lateral translucent liquid level strip (nível translúcido lateral) */}
        <rect x={16.5} y={11} width={3} height={16} rx={1} fill="#E2E8F0" stroke="#3F3F46" strokeWidth={0.6} />
        <rect x={16.9} y={16.5} width={2.2} height={10} rx={0.6} fill="#2E7D32" fillOpacity={0.78} />
        {/* Knurled screw cap (tampa rosqueável) */}
        <rect x={-5.5} y={4.2} width={11} height={4} rx={1.1} fill="#18181B" />
        <line x1={-3} y1={4.2} x2={-3} y2={8.2} stroke="#52525B" strokeWidth={0.7} />
        <line x1={0} y1={4.2} x2={0} y2={8.2} stroke="#52525B" strokeWidth={0.7} />
        <line x1={3} y1={4.2} x2={3} y2={8.2} stroke="#52525B" strokeWidth={0.7} />

        {/* Small Pump & Inline Filter between tank & spray bar + Curved Hoses */}
        <path d="M 0,34.5 L 0,36.5" stroke="#18181B" strokeWidth={1.8} />
        <rect x={-7.5} y={35.2} width={6.5} height={4.2} rx={1} fill="#27272A" stroke="#18181B" strokeWidth={0.65} />
        <rect x={2.5} y={35.6} width={5.5} height={3.5} rx={0.9} fill="#3F3F46" stroke="#18181B" strokeWidth={0.65} />
        <path d="M -7.5,37.3 Q -22,38.5 -38,40" fill="none" stroke="#18181B" strokeWidth={1.25} />
        <path d="M 8,37.3 Q 22,38.5 38,40" fill="none" stroke="#18181B" strokeWidth={1.25} />

        {/* Compact Rounded Central Body (wider than tall) + Air Vents + Twin GNSS/RTK + Front Sensor */}
        <path
          d="M -29,2 C -28,-7 -20,-13 -10,-14 Q 0,-15.5 10,-14 C 20,-13 28,-7 29,2 C 28,7 22,8.5 14,8.5 L -14,8.5 C -22,8.5 -28,7 -29,2 Z"
          fill="url(#pcGradGreen)"
          stroke="#1B5E20"
          strokeWidth={1.05}
        />
        <path
          d="M -17,-11 C -8,-14.5 8,-14.5 17,-11 C 21,-7 20,1 12,4.5 Q 0,6.5 -12,4.5 C -20,1 -21,-7 -17,-11 Z"
          fill="#3F3F46"
          stroke="#18181B"
          strokeWidth={0.85}
        />
        {/* Cooling air vents (respiros) & small front obstacle/terrain sensor */}
        <line x1={-12} y1={-9.5} x2={-5} y2={-9.5} stroke="#18181B" strokeWidth={1.1} strokeLinecap="round" />
        <line x1={-11} y1={-7.5} x2={-6} y2={-7.5} stroke="#18181B" strokeWidth={1.1} strokeLinecap="round" />
        <line x1={5} y1={-9.5} x2={12} y2={-9.5} stroke="#18181B" strokeWidth={1.1} strokeLinecap="round" />
        <line x1={6} y1={-7.5} x2={11} y2={-7.5} stroke="#18181B" strokeWidth={1.1} strokeLinecap="round" />
        <ellipse cx={0} cy={1.8} rx={4.2} ry={2.4} fill="#0F172A" stroke="#18181B" strokeWidth={0.7} />
        <circle cx={0} cy={1.8} r={1.1} fill="#38BDF8" fillOpacity={0.75} />
        {/* Discrete front status LEDs */}
        <circle cx={-15.5} cy={2.5} r={1.1} fill="#F8FAFC" />
        <circle cx={15.5} cy={2.5} r={1.1} fill="#F8FAFC" />
        {/* Twin GNSS/RTK mushroom antennas */}
        <line x1={-10} y1={-12.5} x2={-10} y2={-19} stroke="#27272A" strokeWidth={1.3} />
        <ellipse cx={-10} cy={-20} rx={4.2} ry={1.7} fill="#18181B" />
        <line x1={10} y1={-12.5} x2={10} y2={-19} stroke="#27272A" strokeWidth={1.3} />
        <ellipse cx={10} cy={-20} rx={4.2} ry={1.7} fill="#18181B" />
      </g>

      {/* Proportional Lower Horizontal Spray Bar + Individual Nozzle Bodies & Colored Caps */}
      <line x1={xBarL} y1={yBar} x2={xBarR} y2={yBar} stroke="#27272A" strokeWidth={2.4} strokeLinecap="round" />
      <rect x={cx - 6} y={yBar - 3} width={12} height={6} rx={1} fill="#3F3F46" />
      {nozzleXs.map((nx, idx) => (
        <g key={`dn-tip-${idx}`}>
          <rect x={nx - 1.5} y={yBar + 0.5} width={3} height={3.5} fill="#27272A" />
          <polygon
            points={`${nx - 2.4},${yBar + 6.5} ${nx + 2.4},${yBar + 6.5} ${nx + 1.5},${yBar + 4} ${nx - 1.5},${yBar + 4}`}
            fill="#2E7D32"
            stroke="#1B5E20"
            strokeWidth={0.35}
          />
        </g>
      ))}
    </g>
  );
};

/**
 * 4. AUTOPROPELIDO — Sculpted Front Orthographic View
 * Prominent front green nose hood + dark trapezoidal grille + twin LED headlights,
 * panoramic dark-glass windshield with wiper + green roof + work lights + beacon + mirrors,
 * portal high-clearance axles, tall narrow chevron tires, access ladder, and trussed rear boom.
 */
export const SelfPropelledFront: React.FC<{
  cx: number;
  yGround: number;
  halfTrack: number;
  groundClearancePx: number;
  yNozzleTip: number;
  boomLeftX: number;
  boomRightX: number;
  nozzleCount: number;
  yCanopyTop: number;
  fanHalfWidth: number;
  highlightNozzles?: boolean;
  tireWidthPx?: number;
  hasCrushingRisk?: boolean;
}> = ({
  cx,
  yGround,
  halfTrack,
  groundClearancePx,
  yNozzleTip,
  boomLeftX,
  boomRightX,
  nozzleCount,
  yCanopyTop,
  fanHalfWidth,
  highlightNozzles,
  tireWidthPx,
  hasCrushingRisk = false,
}) => {
  const wheelW = Math.max(5, Math.min(36, tireWidthPx ?? 13.5));
  const wheelH = 48;
  const yAxleBridge = yGround - Math.max(26, Math.min(46, groundClearancePx + 12));
  const yChassisDeck = yAxleBridge - 8;
  const yHoodTop = yChassisDeck - 21;
  const yCabTop = yHoodTop - 32;

  return (
    <g>
      {/* Rear Boom behind machine (drawn first so machine foreground overlaps cleanly) */}
      <ParametricTrussedBoom
        cx={cx}
        xLeft={boomLeftX}
        xRight={boomRightX}
        yNozzleTip={yNozzleTip}
        yCanopyTop={yCanopyTop}
        nozzleCount={nozzleCount}
        fanHalfWidth={fanHalfWidth}
        highlightNozzles={highlightNozzles}
      />

      {/* Soft ground shadow under tires */}
      <ellipse cx={cx} cy={yGround + 1} rx={halfTrack + 22} ry={5.5} fill="url(#pcSoftShadow)" />

      {/* Domed dark-gray cylindrical tank shoulders + clean-water rinse tank peeking behind cab */}
      <path
        d={`
          M ${cx - 23.5},${yHoodTop + 3}
          C ${cx - 23.5},${yHoodTop - 9} ${cx - 12},${yHoodTop - 9} ${cx},${yHoodTop - 9}
          C ${cx + 12},${yHoodTop - 9} ${cx + 23.5},${yHoodTop - 9} ${cx + 23.5},${yHoodTop + 3}
          L ${cx + 23},${yChassisDeck} L ${cx - 23},${yChassisDeck} Z
        `}
        fill="url(#pcGradTankDark)"
        stroke="#27272A"
        strokeWidth={1}
      />
      <path d={`M ${cx - 4.5},${yHoodTop - 9} L ${cx - 3.5},${yHoodTop - 12.5} L ${cx + 3.5},${yHoodTop - 12.5} L ${cx + 4.5},${yHoodTop - 9} Z`} fill="#18181B" />
      <rect x={cx + 19} y={yChassisDeck - 13} width={7} height={11} rx={2} fill="url(#pcGradTankWhite)" stroke="#52525B" strokeWidth={0.75} />

      {/* Curved tubular side safety guardrails flanking platform */}
      <path
        d={`M ${cx - 28.5},${yChassisDeck} L ${cx - 28.5},${yHoodTop} Q ${cx - 28.5},${yHoodTop - 3.5} ${cx - 24},${yHoodTop - 3.5} L ${cx - 20},${yHoodTop - 3.5}`}
        fill="none"
        stroke="#2E7D32"
        strokeWidth={1.35}
      />
      <path
        d={`M ${cx + 28.5},${yChassisDeck} L ${cx + 28.5},${yHoodTop} Q ${cx + 28.5},${yHoodTop - 3.5} ${cx + 24},${yHoodTop - 3.5} L ${cx + 20},${yHoodTop - 3.5}`}
        fill="none"
        stroke="#2E7D32"
        strokeWidth={1.35}
      />

      {/* Open-rung inclined front access ladder (escada lateral vazada) */}
      <g>
        <line x1={cx - 22} y1={yChassisDeck + 2} x2={cx - 28} y2={yGround - 14} stroke="#2E7D32" strokeWidth={1.25} strokeLinecap="round" />
        <line x1={cx - 17} y1={yChassisDeck + 2} x2={cx - 22.5} y2={yGround - 14} stroke="#2E7D32" strokeWidth={1.25} strokeLinecap="round" />
        {[0.2, 0.42, 0.64, 0.86].map((t) => {
          const yR = yChassisDeck + 2 + t * (yGround - 14 - (yChassisDeck + 2));
          const xL = cx - 22 - t * 6;
          const xR = cx - 17 - t * 5.5;
          return <line key={`spf-rung-${t}`} x1={xL} y1={yR} x2={xR} y2={yR} stroke="#52525B" strokeWidth={1.05} />;
        })}
      </g>

      {/* Tapered axle bridge + inclined portal suspension legs (pernas de suspensão inclinadas) */}
      <path
        d={`
          M ${cx - Math.min(22, halfTrack * 0.65)},${yAxleBridge}
          L ${cx + Math.min(22, halfTrack * 0.65)},${yAxleBridge}
          L ${cx + Math.min(18, halfTrack * 0.52)},${yAxleBridge + 6.5}
          L ${cx - Math.min(18, halfTrack * 0.52)},${yAxleBridge + 6.5} Z
        `}
        fill="#3F3F46"
        stroke="#18181B"
        strokeWidth={0.95}
      />
      {[cx - halfTrack, cx + halfTrack].map((wx, idx) => {
        const dir = idx === 0 ? -1 : 1;
        const xTopIn = cx + dir * Math.min(14, halfTrack * 0.42);
        const xTopOut = cx + dir * Math.min(21, halfTrack * 0.62);
        const xBotIn = wx - dir * (wheelW * 0.42);
        const xBotOut = wx - dir * (wheelW * 0.08);
        const yHub = yGround - 24;
        const fenderSpan = Math.max(8.5, wheelW * 0.72);
        return (
          <g key={`spf-wheel-${idx}`}>
            <line
              x1={xTopIn}
              y1={yAxleBridge + 3}
              x2={wx - dir * (wheelW * 0.45)}
              y2={yHub - 8}
              stroke="#27272A"
              strokeWidth={2.2}
              strokeLinecap="round"
            />
            <polygon
              points={`${xTopIn},${yAxleBridge + 2} ${xTopOut},${yAxleBridge + 2} ${xBotOut},${yHub + 4} ${xBotIn},${yHub + 4}`}
              fill="#52525B"
              stroke="#18181B"
              strokeWidth={0.9}
              strokeLinejoin="round"
            />
            <ellipse cx={wx - dir * (wheelW * 0.38)} cy={yHub} rx={Math.max(2.2, wheelW * 0.24)} ry={12.5} fill="url(#pcGradMetal)" stroke="#27272A" strokeWidth={0.9} />
            <circle cx={wx - dir * (wheelW * 0.34)} cy={yHub - 6.5} r={1} fill="#3F3F46" />
            <circle cx={wx - dir * (wheelW * 0.34)} cy={yHub + 6.5} r={1} fill="#3F3F46" />
            <circle cx={wx - dir * (wheelW * 0.22)} cy={yHub} r={Math.min(4.2, wheelW * 0.32)} fill="#3F3F46" stroke="#18181B" strokeWidth={0.8} />
            <path
              d={`M ${wx - fenderSpan},${yGround - wheelH + 3.5} Q ${wx},${yGround - wheelH - 5.5} ${wx + fenderSpan},${yGround - wheelH + 3.5}`}
              fill="none"
              stroke="#2E7D32"
              strokeWidth={2.5}
              strokeLinecap="round"
            />
            <RearChevronTire deFrente cx={wx} yBottom={yGround} width={wheelW} height={wheelH} lugs={7} highlightOverlap={hasCrushingRisk} />
          </g>
        );
      })}

      {/* Chamfered green chassis front deck */}
      <path
        d={`
          M ${cx - 27},${yChassisDeck}
          L ${cx + 27},${yChassisDeck}
          L ${cx + 23},${yChassisDeck + 6.5}
          L ${cx - 23},${yChassisDeck + 6.5} Z
        `}
        fill="url(#pcGradGreen)"
        stroke="#1B5E20"
        strokeWidth={0.95}
      />

      {/* Sculpted Chamfered Green Front Nose Hood + Dark Trapezoidal Grille + Twin LED Headlights */}
      <path
        d={`
          M ${cx - 17},${yChassisDeck}
          L ${cx - 15},${yHoodTop + 5}
          Q ${cx},${yHoodTop - 2.5} ${cx + 15},${yHoodTop + 5}
          L ${cx + 17},${yChassisDeck} Z
        `}
        fill="url(#pcGradGreen)"
        stroke="#1B5E20"
        strokeWidth={1.1}
      />
      <path
        d={`M ${cx - 9.5},${yHoodTop + 5.5} L ${cx + 9.5},${yHoodTop + 5.5} L ${cx + 7.2},${yChassisDeck - 2} L ${cx - 7.2},${yChassisDeck - 2} Z`}
        fill="#1F2937"
        stroke="#18181B"
        strokeWidth={0.75}
      />
      <line x1={cx - 7.8} y1={yHoodTop + 9.5} x2={cx + 7.8} y2={yHoodTop + 9.5} stroke="#374151" strokeWidth={0.8} />
      <line x1={cx - 7.2} y1={yHoodTop + 13} x2={cx + 7.2} y2={yHoodTop + 13} stroke="#374151" strokeWidth={0.8} />
      <path d={`M ${cx - 14.5},${yHoodTop + 6.5} L ${cx - 10.5},${yHoodTop + 8.5} L ${cx - 11},${yHoodTop + 12} L ${cx - 15},${yHoodTop + 10} Z`} fill="#F8FAFC" />
      <path d={`M ${cx + 14.5},${yHoodTop + 6.5} L ${cx + 10.5},${yHoodTop + 8.5} L ${cx + 11},${yHoodTop + 12} L ${cx + 15},${yHoodTop + 10} Z`} fill="#F8FAFC" />

      {/* Panoramic Front Operator Cab + Wiper + Mirrors + Overhanging Green Roof Visor */}
      <path
        d={`
          M ${cx - 19},${yHoodTop + 4}
          L ${cx - 16.5},${yCabTop + 5}
          Q ${cx},${yCabTop - 0.5} ${cx + 16.5},${yCabTop + 5}
          L ${cx + 19},${yHoodTop + 4} Z
        `}
        fill="#27272A"
        stroke="#18181B"
        strokeWidth={0.95}
      />
      <path
        d={`M ${cx - 14.5},${yCabTop + 9} L ${cx + 14.5},${yCabTop + 9} L ${cx + 16.5},${yHoodTop + 2} L ${cx - 16.5},${yHoodTop + 2} Z`}
        fill="url(#pcGradGlass)"
        stroke="#0F172A"
        strokeWidth={0.8}
      />
      <line x1={cx - 10} y1={yCabTop + 11} x2={cx - 3} y2={yHoodTop} stroke="#94A3B8" strokeWidth={0.9} strokeOpacity={0.4} />
      {/* Front windshield wiper */}
      <line x1={cx} y1={yHoodTop + 2} x2={cx + 7} y2={yCabTop + 14} stroke="#52525B" strokeWidth={1.15} strokeLinecap="round" />
      {/* Green cab roof cap with overhanging visor lip + twin work lamps + beacon */}
      <path
        d={`
          M ${cx - 19.5},${yCabTop + 6}
          Q ${cx},${yCabTop - 2} ${cx + 19.5},${yCabTop + 6}
          L ${cx + 17},${yCabTop + 9.5}
          Q ${cx},${yCabTop + 7} ${cx - 17},${yCabTop + 9.5} Z
        `}
        fill="url(#pcGradGreen)"
        stroke="#1B5E20"
        strokeWidth={0.95}
      />
      <rect x={cx - 2.5} y={yCabTop - 3} width={5} height={3} rx={0.8} fill="#D97706" />
      <circle cx={cx - 12} cy={yCabTop + 7} r={1.4} fill="#F8FAFC" />
      <circle cx={cx + 12} cy={yCabTop + 7} r={1.4} fill="#F8FAFC" />
      {/* Side mirrors on swept stalks */}
      <path d={`M ${cx - 16.5},${yCabTop + 11} Q ${cx - 21},${yCabTop + 9} ${cx - 24.5},${yCabTop + 9}`} fill="none" stroke="#27272A" strokeWidth={1.15} />
      <rect x={cx - 27} y={yCabTop + 6} width={3} height={7.5} rx={0.8} fill="#27272A" />
      <path d={`M ${cx + 16.5},${yCabTop + 11} Q ${cx + 21},${yCabTop + 9} ${cx + 24.5},${yCabTop + 9}`} fill="none" stroke="#27272A" strokeWidth={1.15} />
      <rect x={cx + 24} y={yCabTop + 6} width={3} height={7.5} rx={0.8} fill="#27272A" />
    </g>
  );
};

/**
 * 5. TRATOR COM PULVERIZADOR MONTADO — Sculpted Front Orthographic View
 * Wide rear tractor drive tires flanking narrower front steered tires, sloped green tractor hood
 * with dark front grille + twin LED headlights, enclosed dark-glass cab + green roof, and rear boom.
 */
export const MountedTractorFront: React.FC<{
  cx: number;
  yGround: number;
  halfTrack: number;
  yNozzleTip: number;
  boomLeftX: number;
  boomRightX: number;
  nozzleCount: number;
  yCanopyTop: number;
  fanHalfWidth: number;
  highlightNozzles?: boolean;
  tireWidthPx?: number;
  hasCrushingRisk?: boolean;
  frontAxle?: EixoPx | null;
}> = ({
  cx,
  yGround,
  halfTrack,
  yNozzleTip,
  boomLeftX,
  boomRightX,
  nozzleCount,
  yCanopyTop,
  fanHalfWidth,
  highlightNozzles,
  tireWidthPx,
  hasCrushingRisk = false,
  frontAxle,
}) => {
  const rearW = Math.max(6, Math.min(38, tireWidthPx ?? 21));
  const rearH = 50;
  const frontW = frontAxle?.width ?? Math.max(4.5, Math.min(24, Math.round(rearW * 0.65)));
  const frontH = 34;
  const rearFenderSpan = Math.max(9, rearW * 0.65);
  const frontFenderSpan = Math.max(6.5, frontW * 0.65);
  const frontHalfTrack = frontAxle?.half ?? Math.max(15, halfTrack * 0.85);
  const yHoodBot = yGround - 25;
  const yHoodTop = yHoodBot - 26;
  const yCabTop = yHoodTop - 36;

  return (
    <g>
      {/* Rear boom behind tractor */}
      <ParametricTrussedBoom
        cx={cx}
        xLeft={boomLeftX}
        xRight={boomRightX}
        yNozzleTip={yNozzleTip}
        yCanopyTop={yCanopyTop}
        nozzleCount={nozzleCount}
        fanHalfWidth={fanHalfWidth}
        centerFrameHalfW={26}
        highlightNozzles={highlightNozzles}
      />

      {/* Soft ground shadow under tractor wheels */}
      <ellipse cx={cx} cy={yGround + 1} rx={halfTrack + 26} ry={5.8} fill="url(#pcSoftShadow)" />

      {/* Rear heavy drive tires peeking outboard of front wheels + wide curved green fenders */}
      {[cx - halfTrack, cx + halfTrack].map((wx, idx) => (
        <g key={`trf-rear-${idx}`}>
          <path
            d={`
              M ${wx - rearFenderSpan},${yGround - rearH + 7}
              Q ${wx},${yGround - rearH - 5.5} ${wx + rearFenderSpan},${yGround - rearH + 7}
              L ${wx + rearFenderSpan * 0.85},${yGround - rearH + 11}
              Q ${wx},${yGround - rearH - 0.5} ${wx - rearFenderSpan * 0.85},${yGround - rearH + 11} Z
            `}
            fill="url(#pcGradGreen)"
            stroke="#1B5E20"
            strokeWidth={0.95}
          />
          <RearChevronTire deFrente cx={wx} yBottom={yGround} width={rearW} height={rearH} lugs={7} highlightOverlap={hasCrushingRisk} />
        </g>
      ))}

      {/* Sculpted Front Axle Housing + Steered Narrower Front Tires & Fenders */}
      <path
        d={`
          M ${cx - frontHalfTrack},${yGround - 19}
          L ${cx - 8},${yGround - 21}
          L ${cx + 8},${yGround - 21}
          L ${cx + frontHalfTrack},${yGround - 19}
          L ${cx + frontHalfTrack},${yGround - 14}
          L ${cx - frontHalfTrack},${yGround - 14} Z
        `}
        fill="#3F3F46"
        stroke="#18181B"
        strokeWidth={0.9}
      />
      {[cx - frontHalfTrack, cx + frontHalfTrack].map((wx, idx) => (
        <g key={`trf-front-${idx}`}>
          <path
            d={`M ${wx - frontFenderSpan},${yGround - frontH + 2} Q ${wx},${yGround - frontH - 3.5} ${wx + frontFenderSpan},${yGround - frontH + 2}`}
            fill="none"
            stroke="#27272A"
            strokeWidth={2.2}
            strokeLinecap="round"
          />
          <RearChevronTire deFrente cx={wx} yBottom={yGround} width={frontW} height={frontH} lugs={6} highlightOverlap={Boolean(frontAxle?.risk)} />
        </g>
      ))}

      {/* Vertical exhaust stack & cylindrical air filter alongside cab front A-pillar */}
      <rect x={cx + 15.8} y={yCabTop + 8} width={2.8} height={yHoodTop - yCabTop} fill="#3F3F46" stroke="#18181B" strokeWidth={0.7} />
      <path d={`M ${cx + 17.2},${yCabTop + 8} Q ${cx + 17.2},${yCabTop + 2} ${cx + 20},${yCabTop + 1}`} fill="none" stroke="#3F3F46" strokeWidth={2.2} strokeLinecap="round" />
      <rect x={cx - 17.5} y={yHoodTop + 2} width={3.2} height={11} rx={1.2} fill="#27272A" stroke="#18181B" strokeWidth={0.65} />

      {/* Enclosed Tractor Cab rising behind tapered hood */}
      <path
        d={`
          M ${cx - 19.5},${yHoodTop + 6}
          L ${cx - 17},${yCabTop + 5}
          Q ${cx},${yCabTop - 0.5} ${cx + 17},${yCabTop + 5}
          L ${cx + 19.5},${yHoodTop + 6} Z
        `}
        fill="#27272A"
        stroke="#18181B"
        strokeWidth={1}
      />
      <path
        d={`M ${cx - 14.5},${yCabTop + 10} L ${cx + 14.5},${yCabTop + 10} L ${cx + 16},${yHoodTop + 4} L ${cx - 16},${yHoodTop + 4} Z`}
        fill="url(#pcGradGlass)"
        stroke="#0F172A"
        strokeWidth={0.8}
      />
      <line x1={cx - 9} y1={yCabTop + 12} x2={cx - 4} y2={yHoodTop + 2} stroke="#94A3B8" strokeWidth={0.9} strokeOpacity={0.4} />
      <line x1={cx} y1={yHoodTop + 4} x2={cx + 6} y2={yCabTop + 15} stroke="#52525B" strokeWidth={1.1} strokeLinecap="round" />
      {/* Green tractor cab roof with overhanging visor lip, work lights, beacon, & whip antenna */}
      <path
        d={`
          M ${cx - 20.5},${yCabTop + 6}
          Q ${cx},${yCabTop - 2} ${cx + 20.5},${yCabTop + 6}
          L ${cx + 18},${yCabTop + 10}
          Q ${cx},${yCabTop + 7.5} ${cx - 18},${yCabTop + 10} Z
        `}
        fill="url(#pcGradGreen)"
        stroke="#1B5E20"
        strokeWidth={0.95}
      />
      <line x1={cx + 11} y1={yCabTop + 2} x2={cx + 12} y2={yCabTop - 8} stroke="#52525B" strokeWidth={0.9} />
      <rect x={cx - 10} y={yCabTop - 2.8} width={4.5} height={3} rx={0.8} fill="#D97706" />
      <circle cx={cx - 13} cy={yCabTop + 7.5} r={1.4} fill="#F8FAFC" />
      <circle cx={cx + 13} cy={yCabTop + 7.5} r={1.4} fill="#F8FAFC" />
      {/* Side mirrors on swept stalks */}
      <path d={`M ${cx - 17},${yCabTop + 13} Q ${cx - 22},${yCabTop + 11} ${cx - 26},${yCabTop + 11}`} fill="none" stroke="#27272A" strokeWidth={1.15} />
      <rect x={cx - 28.5} y={yCabTop + 8} width={3} height={8} rx={0.8} fill="#27272A" />
      <path d={`M ${cx + 17},${yCabTop + 13} Q ${cx + 22},${yCabTop + 11} ${cx + 26},${yCabTop + 11}`} fill="none" stroke="#27272A" strokeWidth={1.15} />
      <rect x={cx + 25.5} y={yCabTop + 8} width={3} height={8} rx={0.8} fill="#27272A" />

      {/* Sculpted Tapered Green Tractor Front Hood + Trapezoidal Grille + Ballast Weight Stack */}
      <path
        d={`
          M ${cx - 15},${yHoodBot}
          L ${cx - 11.5},${yHoodTop + 4}
          Q ${cx},${yHoodTop - 1.5} ${cx + 11.5},${yHoodTop + 4}
          L ${cx + 15},${yHoodBot} Z
        `}
        fill="url(#pcGradGreen)"
        stroke="#1B5E20"
        strokeWidth={1.1}
      />
      <path
        d={`M ${cx - 8.5},${yHoodTop + 5.5} L ${cx + 8.5},${yHoodTop + 5.5} L ${cx + 6.8},${yHoodBot - 2} L ${cx - 6.8},${yHoodBot - 2} Z`}
        fill="#1F2937"
        stroke="#18181B"
        strokeWidth={0.75}
      />
      <line x1={cx - 7} y1={yHoodTop + 10} x2={cx + 7} y2={yHoodTop + 10} stroke="#374151" strokeWidth={0.85} />
      <line x1={cx - 6.5} y1={yHoodTop + 14.5} x2={cx + 6.5} y2={yHoodTop + 14.5} stroke="#374151" strokeWidth={0.85} />
      <path d={`M ${cx - 12.5},${yHoodTop + 8} L ${cx - 9},${yHoodTop + 9.5} L ${cx - 9.5},${yHoodTop + 12.5} L ${cx - 13},${yHoodTop + 11} Z`} fill="#F8FAFC" />
      <path d={`M ${cx + 12.5},${yHoodTop + 8} L ${cx + 9},${yHoodTop + 9.5} L ${cx + 9.5},${yHoodTop + 12.5} L ${cx + 13},${yHoodTop + 11} Z`} fill="#F8FAFC" />
      {/* Front cast ballast weight stack (contrapesos dianteiros) */}
      <path
        d={`M ${cx - 11.5},${yHoodBot - 1} L ${cx + 11.5},${yHoodBot - 1} L ${cx + 10},${yHoodBot + 5.5} L ${cx - 10},${yHoodBot + 5.5} Z`}
        fill="#3F3F46"
        stroke="#18181B"
        strokeWidth={0.9}
      />
      {[-6, -2, 2, 6].map((dx) => (
        <line key={dx} x1={cx + dx} y1={yHoodBot - 1} x2={cx + dx} y2={yHoodBot + 5.5} stroke="#18181B" strokeWidth={0.7} />
      ))}
    </g>
  );
};

/**
 * 6. DRONE PULVERIZADOR — Sculpted Side Profile (Facing RIGHT)
 */
export const SprayDroneSide: React.FC<{
  cx: number;
  yCenter: number;
  yCanopyTop: number;
  sideFanHalf: number;
  highlightFans?: boolean;
}> = ({ cx, yCenter, yCanopyTop, sideFanHalf, highlightFans = false }) => {
  const yBar = yCenter + 40;
  const xBarNozzle = cx - 10;

  return (
    <g>
      {/* Translucent mist cone from lower spray bar down to crop canopy */}
      <polygon
        className="nevoa"
        points={`${xBarNozzle},${yBar + 6} ${xBarNozzle - sideFanHalf},${yCanopyTop} ${xBarNozzle + sideFanHalf},${yCanopyTop}`}
        fill="#2E7D32"
        fillOpacity={highlightFans ? 0.2 : 0.12}
        stroke="#2E7D32"
        strokeOpacity={0.5}
        strokeWidth={0.8}
        strokeDasharray="2.5 2"
      />
      <polygon
        points={`${xBarNozzle},${yBar + 6} ${xBarNozzle - sideFanHalf * 0.42},${yCanopyTop} ${xBarNozzle + sideFanHalf * 0.42},${yCanopyTop}`}
        fill="#A5D6A7"
        fillOpacity={0.22}
      />

      <g transform={`translate(${cx}, ${yCenter})`}>
        {/* Subtle ground contact shadow */}
        <ellipse cx={0} cy={45} rx={38} ry={4.5} fill="url(#pcSoftShadow)" />

        {/* Inclined tubular landing gear with rubberized skids */}
        <path
          d="M -22,12 Q -29,28 -34,40 Q -35,44 -29,44 L 29,44 Q 35,44 34,40 Q 29,28 22,12"
          fill="none"
          stroke="#27272A"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x={-33} y={42.8} width={15} height={2.6} rx={1.2} fill="#18181B" />
        <rect x={18} y={42.8} width={15} height={2.6} rx={1.2} fill="#18181B" />
        <line x1={-27} y1={28} x2={27} y2={28} stroke="#52525B" strokeWidth={1.2} />

        {/* Tapered carbon arms with visible folding root hinges (dobradiça na raiz) */}
        {[
          { x0: -14, y0: -3, w0: 3.1, x1: -64, y1: -12, w1: 1.5, fill: '#3F3F46' },
          { x0: -2, y0: 0, w0: 3.0, x1: 0, y1: -11, w1: 1.6, fill: '#52525B' },
          { x0: 14, y0: 0, w0: 3.2, x1: 66, y1: -6, w1: 1.5, fill: '#27272A' },
        ].map((arm, idx) => {
          const dx = arm.x1 - arm.x0;
          const dy = arm.y1 - arm.y0;
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len;
          const ny = dx / len;
          const ptsStr = [
            `${(arm.x0 + nx * arm.w0).toFixed(1)},${(arm.y0 + ny * arm.w0).toFixed(1)}`,
            `${(arm.x1 + nx * arm.w1).toFixed(1)},${(arm.y1 + ny * arm.w1).toFixed(1)}`,
            `${(arm.x1 - nx * arm.w1).toFixed(1)},${(arm.y1 - ny * arm.w1).toFixed(1)}`,
            `${(arm.x0 - nx * arm.w0).toFixed(1)},${(arm.y0 - ny * arm.w0).toFixed(1)}`,
          ].join(' ');
          const hingeX = arm.x0 + dx * 0.14;
          const hingeY = arm.y0 + dy * 0.14;
          return (
            <g key={`sd-arm-${idx}`}>
              <polygon points={ptsStr} fill={arm.fill} stroke="#18181B" strokeWidth={0.65} />
              <circle cx={hingeX} cy={hingeY} r={2.5} fill="#52525B" stroke="#18181B" strokeWidth={0.6} />
              <circle cx={hingeX} cy={hingeY} r={0.9} fill="#D97706" />
            </g>
          );
        })}

        {/* 3 visible side cylindrical motor pods + central hub (cubo) + 2-blade rotor blur */}
        {[
          { mx: -64, my: -12, rx: 32, led: '#DC2626' },
          { mx: 0, my: -11, rx: 34, led: '#52525B' },
          { mx: 66, my: -6, rx: 32, led: '#2E7D32' },
        ].map((m, idx) => (
          <g key={`sd-m-${idx}`} transform={`translate(${m.mx}, ${m.my})`}>
            <ellipse
              cx={0}
              cy={-8.5}
              rx={m.rx}
              ry={3.4}
              fill="#CBD5E1"
              fillOpacity={0.35}
              stroke="#94A3B8"
              strokeOpacity={0.55}
              strokeWidth={0.7}
            />
            <path
              d={`M ${-m.rx + 2},-8.5 Q -5,-10.3 -1.5,-8.8 L 1.5,-8.8 Q 5,-6.9 ${m.rx - 2},-8.5 Q 5,-10 1.5,-8.2 L -1.5,-8.2 Q -5,-6.7 ${-m.rx + 2},-8.5 Z`}
              fill="#27272A"
              fillOpacity={0.85}
            />
            <circle cx={0} cy={-8.5} r={2.3} fill="#18181B" stroke="#52525B" strokeWidth={0.6} />
            <path d="M -4.8,-8 L 4.8,-8 L 4.8,-3.2 Q 0,-2.2 -4.8,-3.2 Z" fill="#18181B" />
            <path d="M -6,-3 Q 0,-4.4 6,-3 L 6,2.8 Q 0,4.2 -6,2.8 Z" fill="url(#pcGradGreen)" stroke="#1B5E20" strokeWidth={0.8} />
            <line x1={0} y1={3.5} x2={0} y2={8.5} stroke="#27272A" strokeWidth={1.5} strokeLinecap="round" />
            <circle cx={0} cy={1.8} r={1.3} fill={m.led} />
          </g>
        ))}

        {/* Flattened-teardrop white tank (gota achatada) + screw cap + lateral translucent level strip + pump & filter */}
        <path
          d="M -23,10 C -23,5.5 -16,5 -10,5 L 12,5 C 19,5 24,5.8 24,10 C 23.5,20 19,29 12,33 C 6,35.5 -8,35.5 -14,33 C -20,29 -23.5,20 -23,10 Z"
          fill="url(#pcGradTankWhite)"
          stroke="#3F3F46"
          strokeWidth={1.15}
        />
        <path d="M -9,9 Q -10,20 -7,32" fill="none" stroke="#CBD5E1" strokeWidth={1.1} />
        <path d="M 9,9 Q 10,20 7,32" fill="none" stroke="#CBD5E1" strokeWidth={1.1} />
        {/* Lateral translucent level strip (nível translúcido lateral) */}
        <rect x={-1.5} y={11} width={3.2} height={17} rx={1} fill="#E2E8F0" stroke="#3F3F46" strokeWidth={0.6} />
        <rect x={-1.1} y={17} width={2.4} height={10.5} rx={0.6} fill="#2E7D32" fillOpacity={0.78} />
        {/* Knurled screw cap */}
        <rect x={-5} y={4.2} width={10} height={3.8} rx={1} fill="#18181B" />
        {/* Small pump & inline filter + curved feed hose to spray bar */}
        <rect x={-8} y={35} width={7} height={4} rx={0.9} fill="#27272A" stroke="#18181B" strokeWidth={0.6} />
        <rect x={1} y={35.3} width={5.5} height={3.4} rx={0.8} fill="#3F3F46" stroke="#18181B" strokeWidth={0.6} />
        <path d="M -6,38.5 Q -12,40 -10,40.5" fill="none" stroke="#18181B" strokeWidth={1.35} />

        {/* Compact rounded aerodynamic body facing RIGHT + air vents + front sensor & LEDs */}
        <path
          d="M -27,2 C -26,-6 -18,-13 -7,-14 Q 4,-15.5 16,-13 C 25,-10 29,-4 29,2 C 27,6.5 22,7.5 14,7.5 L -16,7.5 C -23,7.5 -27,6 -27,2 Z"
          fill="url(#pcGradGreen)"
          stroke="#1B5E20"
          strokeWidth={1.05}
        />
        <path
          d="M -14,-12 C -6,-14.5 6,-14.5 14,-12 C 22,-8 23,-2 15,3 Q 2,5 -12,3 C -19,-1 -19,-8 -14,-12 Z"
          fill="#3F3F46"
          stroke="#18181B"
          strokeWidth={0.85}
        />
        {/* Cooling air vents (respiros) */}
        <line x1={-10} y1={-8} x2={-2} y2={-8} stroke="#18181B" strokeWidth={1.1} strokeLinecap="round" />
        <line x1={-10} y1={-5.5} x2={-2} y2={-5.5} stroke="#18181B" strokeWidth={1.1} strokeLinecap="round" />
        {/* Front obstacle/terrain sensor + discrete nav light */}
        <ellipse cx={26} cy={-0.5} rx={2.8} ry={2.1} fill="#0F172A" stroke="#18181B" strokeWidth={0.7} />
        <circle cx={26.4} cy={-0.5} r={0.95} fill="#38BDF8" fillOpacity={0.75} />
        <circle cx={22} cy={3.5} r={1} fill="#F8FAFC" />
        {/* Twin GNSS/RTK antennas */}
        <line x1={-12} y1={-13} x2={-12} y2={-19} stroke="#27272A" strokeWidth={1.3} />
        <ellipse cx={-12} cy={-20} rx={3.6} ry={1.5} fill="#18181B" />
        <line x1={6} y1={-13} x2={6} y2={-19} stroke="#27272A" strokeWidth={1.3} />
        <ellipse cx={6} cy={-20} rx={3.6} ry={1.5} fill="#18181B" />
      </g>

      {/* Rear/lower spray bar end-view + nozzle body + colored cap */}
      <rect x={xBarNozzle - 8} y={yBar - 2.5} width={14} height={5} rx={1} fill="#27272A" />
      <rect x={xBarNozzle - 2} y={yBar + 2.5} width={4} height={2.5} fill="#3F3F46" />
      <polygon
        points={`${xBarNozzle - 2.5},${yBar + 7} ${xBarNozzle + 2.5},${yBar + 7} ${xBarNozzle + 1.5},${yBar + 5} ${xBarNozzle - 1.5},${yBar + 5}`}
        fill="#2E7D32"
        stroke="#1B5E20"
        strokeWidth={0.35}
      />
    </g>
  );
};

/**
 * 7. DRONE PULVERIZADOR — Sculpted Top-Down Plan View (6 symmetric rotors + crop rows)
 * Forward travel direction UPWARD.
 */
export const SprayDroneTop: React.FC<{
  cx: number;
  yDrone: number;
  yBottom: number;
  swathHalfPx: number;
  atomizerCount: number;
  rowStepPx: number;
}> = ({ cx, yDrone, yBottom, swathHalfPx, atomizerCount, rowStepPx }) => {
  const safeSwathHalf = Math.max(44, Math.min(160, swathHalfPx));
  const xSwathL = cx - safeSwathHalf;
  const xSwathR = cx + safeSwathHalf;
  const xBarL = cx - safeSwathHalf * 0.72;
  const xBarR = cx + safeSwathHalf * 0.72;
  const yBar = yDrone + 14;
  const nozzleCount = Math.max(4, Math.min(12, atomizerCount <= 2 ? 6 : atomizerCount * 2));
  const nozzleXs = computeNozzlePositions(xBarL, xBarR, nozzleCount, 6);

  // Parallel crop plant rows aligned around centerline
  const rowXs = computeCropRowPositions(cx - 190, cx + 190, rowStepPx, cx);
  const rosetteR = Math.max(3.4, Math.min(5.8, rowStepPx * 0.25));
  const droneTopStep = nozzleXs.length > 1 ? nozzleXs[1] - nozzleXs[0] : 16;
  const droneTopWakeHalf = Math.min(Math.max(3.2, droneTopStep * 0.46), 10);

  // 6 symmetric radial arms around drone center (angles in deg from top/forward)
  const armAngles = [-145, -90, -35, 35, 90, 145];
  const armLen = 44;

  return (
    <g>
      {/* Bare earthy brown agricultural soil field bed */}
      <rect x={cx - 198} y={32} width={396} height={yBottom - 30} fill="#EAE3D4" fillOpacity={0.78} />

      {/* Parallel crop plant rows with true top-down 6–9 leaf rosettes */}
      {rowXs.map((rx, rIdx) => (
        <g key={`dtop-row-${rx}`}>
          <line x1={rx} y1={34} x2={rx} y2={yBottom} stroke="#C4B69F" strokeWidth={0.75} />
        </g>
      ))}
      <PlantasSuperior rowXs={rowXs} yBottom={yBottom} radius={rosetteR} />

      {/* Individual per-nozzle translucent spray plumes + swath edge lines (NO continuous green rectangle!) */}
      {nozzleXs.map((nx, idx) => {
        const outerRatio = (idx / Math.max(1, nozzleXs.length - 1)) * 2 - 1;
        const botCx = cx + outerRatio * safeSwathHalf * 0.88;
        return (
          <polygon
            key={`dt-wake-${idx}`}
            points={`${nx.toFixed(1)},${yBar + 2} ${(botCx - droneTopWakeHalf).toFixed(1)},${Math.min(yBottom, yBar + 34)} ${(botCx + droneTopWakeHalf).toFixed(1)},${Math.min(yBottom, yBar + 34)}`}
            fill="#2E7D32"
            fillOpacity={0.14}
            stroke="#2E7D32"
            strokeOpacity={0.34}
            strokeWidth={0.5}
          />
        );
      })}
      <line x1={xSwathL} y1={yBar} x2={xSwathL} y2={yBottom} stroke="#2E7D32" strokeWidth={1} strokeDasharray="4 2" />
      <line x1={xSwathR} y1={yBar} x2={xSwathR} y2={yBottom} stroke="#2E7D32" strokeWidth={1} strokeDasharray="4 2" />

      {/* Lower spray bar + green nozzles visible behind/under drone */}
      <line x1={xBarL} y1={yBar} x2={xBarR} y2={yBar} stroke="#27272A" strokeWidth={2.4} strokeLinecap="round" />
      {nozzleXs.map((nx, idx) => (
        <circle key={`dt-noz-${idx}`} cx={nx} cy={yBar + 1.5} r={2.2} fill="#2E7D32" stroke="#FFFFFF" strokeWidth={0.5} />
      ))}

      {/* Hexacopter Top-Down Frame & 6 Rotor Discs in clear readable hexagon */}
      <g transform={`translate(${cx}, ${yDrone})`}>
        {/* Subtle ground shadow below central drone footprint */}
        <ellipse cx={0} cy={4} rx={52} ry={24} fill="url(#pcSoftShadow)" />

        {armAngles.map((deg, idx) => {
          const rad = ((deg - 90) * Math.PI) / 180;
          const rx = Math.cos(rad);
          const ry = Math.sin(rad);
          const px = -ry;
          const py = rx;
          const x0 = rx * 11;
          const y0 = ry * 11;
          const mx = rx * armLen;
          const my = ry * armLen;
          const hx = rx * 14.5;
          const hy = ry * 14.5;
          return (
            <g key={`dt-arm-${idx}`}>
              {/* Tapered tubular radial arm + root folding hinge (dobradiça na raiz) */}
              <polygon
                points={`${(x0 + px * 2.8).toFixed(1)},${(y0 + py * 2.8).toFixed(1)} ${(mx + px * 1.4).toFixed(1)},${(my + py * 1.4).toFixed(1)} ${(mx - px * 1.4).toFixed(1)},${(my - py * 1.4).toFixed(1)} ${(x0 - px * 2.8).toFixed(1)},${(y0 - py * 2.8).toFixed(1)}`}
                fill="#27272A"
                stroke="#18181B"
                strokeWidth={0.65}
                strokeLinejoin="round"
              />
              <circle cx={hx} cy={hy} r={2.5} fill="#52525B" stroke="#18181B" strokeWidth={0.6} />
              <circle cx={hx} cy={hy} r={0.9} fill="#D97706" />
              {/* Motion-blur circular rotor disc + 2-blade silhouette + motor + hub */}
              <circle
                cx={mx}
                cy={my}
                r={17}
                fill="#CBD5E1"
                fillOpacity={0.32}
                stroke="#94A3B8"
                strokeOpacity={0.65}
                strokeWidth={0.8}
              />
              <ellipse
                cx={mx}
                cy={my}
                rx={15.5}
                ry={2.2}
                transform={`rotate(${deg + 25}, ${mx}, ${my})`}
                fill="#27272A"
                fillOpacity={0.75}
              />
              <circle cx={mx} cy={my} r={4.6} fill="url(#pcGradGreen)" stroke="#1B5E20" strokeWidth={0.8} />
              <circle cx={mx} cy={my} r={1.8} fill="#18181B" />
            </g>
          );
        })}

        {/* Compact Rounded Sculpted Green & Charcoal Central Body + Air Vents + Twin GNSS/RTK + Front Sensor */}
        <path
          d="M 0,-21 C 9,-20 15,-12 15,-2 C 15,10 11,17 0,19 C -11,17 -15,10 -15,-2 C -15,-12 -9,-20 0,-21 Z"
          fill="url(#pcGradGreen)"
          stroke="#1B5E20"
          strokeWidth={1.1}
        />
        <path
          d="M 0,-14 C 6,-13 9,-7 9,0 C 9,7 6,12 0,13 C -6,12 -9,7 -9,0 C -9,-7 -6,-13 0,-14 Z"
          fill="#3F3F46"
          stroke="#18181B"
          strokeWidth={0.85}
        />
        {/* Cooling air vents (respiros) */}
        <line x1={-4.5} y1={-8.5} x2={4.5} y2={-8.5} stroke="#18181B" strokeWidth={1.1} strokeLinecap="round" />
        <line x1={-4} y1={-6} x2={4} y2={-6} stroke="#18181B" strokeWidth={1.1} strokeLinecap="round" />
        {/* Small front obstacle sensor & twin GNSS/RTK mushrooms */}
        <rect x={-3} y={-21.5} width={6} height={2.5} rx={0.9} fill="#0F172A" stroke="#18181B" strokeWidth={0.5} />
        <circle cx={-6} cy={-1} r={2.8} fill="#18181B" />
        <circle cx={6} cy={-1} r={2.8} fill="#18181B" />
      </g>
    </g>
  );
};

