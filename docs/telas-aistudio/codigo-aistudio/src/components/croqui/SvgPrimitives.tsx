import React from 'react';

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
  const estW = Math.max(24, label.length * 4.8 + 8);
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
        fontSize="7.8"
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
        y={midY - 5.5}
        width={estW}
        height={11}
        fill="#FAFAFC"
        fillOpacity={0.92}
      />
      <text
        x={textX}
        y={midY + 2.8}
        textAnchor={labelSide === 'left' ? 'end' : 'start'}
        fontSize="7.4"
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

export const CropCanopyRow: React.FC<{
  ySoil: number;
  xStart?: number;
  xEnd?: number;
  step?: number;
  height?: number;
}> = ({ ySoil, xStart = 18, xEnd = 422, step = 22, height = 14 }) => {
  const plants: number[] = [];
  for (let x = xStart; x <= xEnd; x += step) {
    plants.push(x);
  }
  return (
    <g>
      {/* Layered soil horizon */}
      <rect
        x={xStart - 12}
        y={ySoil}
        width={xEnd - xStart + 24}
        height={10}
        fill="#ECE8DF"
      />
      <line
        x1={xStart - 12}
        y1={ySoil}
        x2={xEnd + 12}
        y2={ySoil}
        stroke="#78716C"
        strokeWidth={1.2}
      />
      {/* Soil clods / texture */}
      {plants.map((px, i) => (
        <circle
          key={`clod-${px}`}
          cx={px + (i % 2 === 0 ? 6 : -5)}
          cy={ySoil + 4.5}
          r={1.1}
          fill="#A8A29E"
        />
      ))}
      {/* Multi-leaf crop silhouettes */}
      {plants.map((px) => (
        <g key={px} transform={`translate(${px}, ${ySoil})`}>
          <line
            x1={0}
            y1={0}
            x2={0}
            y2={-height}
            stroke="#2F7D32"
            strokeWidth={1.3}
          />
          <path
            d={`M0,${-height * 0.45} Q${-5},${-height * 0.72} ${-8},${-height * 0.55} Q${-4},${-height * 0.35} 0,${-height * 0.45} Z`}
            fill="#2F7D32"
            fillOpacity={0.28}
            stroke="#2F7D32"
            strokeWidth={0.9}
          />
          <path
            d={`M0,${-height * 0.55} Q${5},${-height * 0.85} ${8},${-height * 0.65} Q${4},${-height * 0.45} 0,${-height * 0.55} Z`}
            fill="#2F7D32"
            fillOpacity={0.34}
            stroke="#2F7D32"
            strokeWidth={0.9}
          />
          <path
            d={`M0,${-height * 0.85} Q${-3},${-height * 1.1} ${-5},${-height * 0.95}`}
            fill="none"
            stroke="#2F7D32"
            strokeWidth={1}
          />
        </g>
      ))}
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
}> = ({
  cx,
  yFront,
  yBottom,
  halfTrack = 36,
  boomHalfWidth,
  nozzleCount = 11,
  rowStepPx = 22,
}) => {
  const yFrontAxle = yFront + 22;
  const yRearAxle = yFront + 74;
  const yBoom = yFront + 92;
  const xBoomL = cx - boomHalfWidth;
  const xBoomR = cx + boomHalfWidth;
  const xCenterL = cx - 26;
  const xCenterR = cx + 26;

  const rowXs: number[] = [];
  for (let x = cx - 165; x <= cx + 165; x += rowStepPx) {
    rowXs.push(x);
  }

  const nozzleXs: number[] = [];
  if (nozzleCount > 1) {
    const step = (boomHalfWidth * 2 - 12) / (nozzleCount - 1);
    for (let i = 0; i < nozzleCount; i++) {
      nozzleXs.push(xBoomL + 6 + i * step);
    }
  } else {
    nozzleXs.push(cx);
  }

  return (
    <g>
      {/* Parallel crop rows running in travel direction */}
      {rowXs.map((rx) => (
        <line
          key={`row-${rx}`}
          x1={rx}
          y1={14}
          x2={rx}
          y2={yBottom}
          stroke="#2F7D32"
          strokeOpacity={0.35}
          strokeWidth={2.2}
          strokeDasharray="6 3"
        />
      ))}

      {/* Shaded sprayed swath behind rear boom */}
      <rect
        x={xBoomL}
        y={yBoom}
        width={boomHalfWidth * 2}
        height={Math.max(12, yBottom - yBoom)}
        fill="#2F7D32"
        fillOpacity={0.14}
      />
      <line
        x1={xBoomL}
        y1={yBoom}
        x2={xBoomL}
        y2={yBottom}
        stroke="#2F7D32"
        strokeWidth={1}
        strokeDasharray="4 2"
      />
      <line
        x1={xBoomR}
        y1={yBoom}
        x2={xBoomR}
        y2={yBottom}
        stroke="#2F7D32"
        strokeWidth={1}
        strokeDasharray="4 2"
      />

      {/* Front & rear axle beams */}
      <line x1={cx - halfTrack} y1={yFrontAxle} x2={cx + halfTrack} y2={yFrontAxle} stroke="#52525B" strokeWidth={3.5} />
      <line x1={cx - halfTrack} y1={yRearAxle} x2={cx + halfTrack} y2={yRearAxle} stroke="#52525B" strokeWidth={3.5} />

      {/* 4 Agricultural row-crop wheels in plan view */}
      {[yFrontAxle, yRearAxle].map((ay, ai) =>
        [cx - halfTrack, cx + halfTrack].map((wx, wi) => (
          <g key={`top-wheel-${ai}-${wi}`}>
            <rect
              x={wx - 6}
              y={ay - 12}
              width={12}
              height={24}
              rx={2}
              fill="#27272A"
              stroke="#18181B"
              strokeWidth={1}
            />
            {[-7, -2, 3, 8].map((dy) => (
              <line
                key={dy}
                x1={wx - 4.5}
                y1={ay + dy}
                x2={wx + 4.5}
                y2={ay + dy}
                stroke="#52525B"
                strokeWidth={1.1}
              />
            ))}
          </g>
        ))
      )}

      {/* Main chassis rails */}
      <rect x={cx - 10} y={yFront + 6} width={20} height={82} rx={2} fill="#52525B" stroke="#27272A" strokeWidth={1} />

      {/* Tank (rear-mid) */}
      <rect
        x={cx - 19}
        y={yFront + 38}
        width={38}
        height={38}
        rx={3}
        fill="#FFFFFF"
        stroke="#27272A"
        strokeWidth={1.2}
      />
      <rect
        x={cx - 16}
        y={yFront + 41}
        width={32}
        height={32}
        rx={2}
        fill="#2F7D32"
        fillOpacity={0.16}
      />

      {/* Operator Cab (front) */}
      <rect
        x={cx - 15}
        y={yFront + 8}
        width={30}
        height={26}
        rx={3}
        fill="#FFFFFF"
        stroke="#27272A"
        strokeWidth={1.3}
      />
      <path
        d={`M ${cx - 12},${yFront + 16} Q ${cx},${yFront + 10} ${cx + 12},${yFront + 16} L ${cx + 12},${yFront + 22} L ${cx - 12},${yFront + 22} Z`}
        fill="#E2E8F0"
        stroke="#52525B"
        strokeWidth={0.8}
      />
      <rect x={cx - 3.5} y={yFront + 23} width={7} height={3.5} rx={0.8} fill="#D97706" />

      {/* Rear Boom Mast Hitch */}
      <rect x={cx - 12} y={yBoom - 6} width={24} height={7} fill="#71717A" stroke="#27272A" strokeWidth={1} />

      {/* Perpendicular Articulated Rear Boom */}
      <rect
        x={xBoomL}
        y={yBoom - 3}
        width={boomHalfWidth * 2}
        height={6}
        rx={1}
        fill="#E4E4E7"
        stroke="#27272A"
        strokeWidth={1.2}
      />
      <line x1={xBoomL} y1={yBoom + 3.5} x2={xBoomR} y2={yBoom + 3.5} stroke="#2F7D32" strokeWidth={1.3} />

      {/* Wing articulation hinges */}
      {[xCenterL, xCenterR].map((hx, idx) => (
        <rect
          key={`top-hinge-${idx}`}
          x={hx - 2.5}
          y={yBoom - 4.5}
          width={5}
          height={9}
          rx={1}
          fill="#27272A"
        />
      ))}

      {/* Nozzle stations along the boom */}
      {nozzleXs.map((nx, i) => (
        <circle
          key={`top-noz-${i}`}
          cx={nx}
          cy={yBoom + 3.5}
          r={2.2}
          fill={i === Math.floor(nozzleXs.length / 2) ? '#2F7D32' : '#3F3F46'}
          stroke="#FFFFFF"
          strokeWidth={0.5}
        />
      ))}
    </g>
  );
};


