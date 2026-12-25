import React, { useId } from 'react';
import { computeNozzlePositions } from './EquipmentModels';
import { computeCropRowPositions, type EixoPx, hashUnit, linhasSobPneus, percurso } from './SvgPrimitives';

const ISO_GREENS = ['#2E7D32', '#388E3C', '#43A047', '#4CAF50', '#558B2F'] as const;

/**
 * Clean 3D-to-2D axonometric projection (30° isometric base):
 *   wx = machine right (+), left (-)
 *   wy = machine forward (+), rear (-)
 *   wz = vertical elevation above ground (+)
 * Camera looks from front-left-above so BOTH the front cab/hood and right/left side
 * plus the full perpendicular boom span cleanly without colliding or deforming.
 */
function isoProject(
  cx: number,
  cyGround: number,
  wx: number,
  wy: number,
  wz: number
): [number, number] {
  // True symmetric 30° isometric: cos30 ≈ 0.866, sin30 = 0.50 (kept 0.86 / 0.34 for wide boom fit inside 500×264)
  const px = cx + wx * 0.86 - wy * 0.72;
  const py = cyGround + wx * 0.24 + wy * 0.38 - wz;
  return [px, py];
}

/** Build a smooth closed SVG path from projected 3D points using quadratic/cubic feel or clean facet points */
function pts(coords: Array<[number, number]>): string {
  return coords.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
}

/** Smooth 3D lofted surface from back profile cross-section to front profile cross-section */
const IsoLoftedSection: React.FC<{
  cx: number;
  cy: number;
  profileA: Array<[number, number, number]>; // e.g. rear YZ ring (closed or open)
  profileB: Array<[number, number, number]>; // e.g. front YZ ring matching length
  capA?: boolean;
  capB?: boolean;
  capAFill?: string;
  capBFill?: string;
  bandFills: string[];
  stroke?: string;
}> = ({
  cx,
  cy,
  profileA,
  profileB,
  capA = false,
  capB = true,
  capAFill = '#256428',
  capBFill = '#2E7D32',
  bandFills,
  stroke = '#18181B',
}) => {
  const p = (x: number, y: number, z: number) => isoProject(cx, cy, x, y, z);
  const projA = profileA.map(([x, y, z]) => p(x, y, z));
  const projB = profileB.map(([x, y, z]) => p(x, y, z));

  return (
    <g>
      {capA && (
        <polygon points={pts(projA)} fill={capAFill} stroke={stroke} strokeWidth={0.85} strokeLinejoin="round" />
      )}
      {profileA.map((_, i) => {
        const j = (i + 1) % profileA.length;
        const quad = [projA[i], projA[j], projB[j], projB[i]];
        const fill = bandFills[i % bandFills.length];
        return (
          <polygon
            key={`loft-${i}`}
            points={pts(quad)}
            fill={fill}
            stroke={stroke}
            strokeWidth={0.75}
            strokeLinejoin="round"
          />
        );
      })}
      {capB && (
        <polygon points={pts(projB)} fill={capBFill} stroke={stroke} strokeWidth={0.85} strokeLinejoin="round" />
      )}
    </g>
  );
};

/** Horizontal cylindrical agricultural tank along Y axis with domed elliptical front/rear end caps & straps */
const IsoCylindricalTank: React.FC<{
  cx: number;
  cy: number;
  yRear: number;
  yFront: number;
  zCenter: number;
  rx: number;
  rz: number;
  bodyFill?: string;
  highlightFill?: string;
  shadowFill?: string;
  capFill?: string;
  withLid?: boolean;
}> = ({
  cx,
  cy,
  yRear,
  yFront,
  zCenter,
  rx,
  rz,
  bodyFill = '#9CA3AF',
  highlightFill = '#D1D5DB',
  shadowFill = '#6B7280',
  capFill = '#9CA3AF',
  withLid = true,
}) => {
  const p = (x: number, y: number, z: number) => isoProject(cx, cy, x, y, z);
  const segs = 16;
  const ringPts = (yPos: number, scale = 1) => {
    const out: Array<[number, number, number]> = [];
    for (let i = 0; i < segs; i++) {
      const a = (i * Math.PI * 2) / segs;
      out.push([Math.cos(a) * rx * scale, yPos, zCenter + Math.sin(a) * rz * scale]);
    }
    return out;
  };

  const rearRing = ringPts(yRear + 2.5);
  const frontRing = ringPts(yFront - 2.5);
  const frontDome = ringPts(yFront + 2.2, 0.72);
  const rearDome = ringPts(yRear - 2.0, 0.72);

  // Visible outer silhouette bridge from angle -30 deg to +150 deg (facing camera top/right/front)
  const indices = [13, 14, 15, 0, 1, 2, 3, 4, 5, 6, 7];
  const strapYs = [
    yRear + (yFront - yRear) * 0.28,
    yRear + (yFront - yRear) * 0.72,
  ];
  const lidY = (yRear + yFront) / 2;

  return (
    <g>
      {/* Rear domed end */}
      <polygon
        points={pts(rearDome.map(([x, y, z]) => p(x, y, z)))}
        fill={shadowFill}
        stroke="#27272A"
        strokeWidth={0.85}
      />
      {/* Cylindrical barrel curved strips */}
      {indices.slice(0, -1).map((idx, k) => {
        const next = indices[k + 1];
        const q = [
          p(...rearRing[idx]),
          p(...rearRing[next]),
          p(...frontRing[next]),
          p(...frontRing[idx]),
        ];
        const fill =
          idx >= 2 && idx <= 5
            ? highlightFill
            : idx >= 6 || idx === 13
              ? shadowFill
              : bodyFill;
        return (
          <polygon
            key={`cyl-${idx}`}
            points={pts(q)}
            fill={fill}
            stroke={fill}
            strokeWidth={0.5}
          />
        );
      })}
      {/* Crisp outer barrel outline */}
      <polyline
        points={pts([
          p(...rearRing[13]),
          p(...frontRing[13]),
        ])}
        fill="none"
        stroke="#27272A"
        strokeWidth={0.9}
      />
      <polyline
        points={pts([
          p(...rearRing[7]),
          p(...frontRing[7]),
        ])}
        fill="none"
        stroke="#27272A"
        strokeWidth={0.9}
      />
      {/* Retention straps wrapping over barrel */}
      {strapYs.map((sy, sIdx) => {
        const sPts = indices.map((idx) =>
          p(Math.cos((idx * Math.PI * 2) / segs) * (rx + 0.5), sy, zCenter + Math.sin((idx * Math.PI * 2) / segs) * (rz + 0.5))
        );
        return (
          <polyline
            key={`strap-${sIdx}`}
            points={pts(sPts)}
            fill="none"
            stroke="#27272A"
            strokeWidth={1.35}
            strokeLinecap="round"
          />
        );
      })}
      {/* Front domed elliptical cap */}
      <polygon
        points={pts(frontRing.map(([x, y, z]) => p(x, y, z)))}
        fill={capFill}
        stroke="#27272A"
        strokeWidth={0.9}
      />
      <polygon
        points={pts(frontDome.map(([x, y, z]) => p(x, y, z)))}
        fill={highlightFill}
        fillOpacity={0.55}
        stroke="#52525B"
        strokeWidth={0.65}
      />
      {/* Cylindrical top manhole hatch */}
      {withLid && (() => {
        const lidRing: Array<[number, number]> = [];
        const lidTop: Array<[number, number]> = [];
        for (let i = 0; i < 12; i++) {
          const a = (i * Math.PI * 2) / 12;
          lidRing.push(p(Math.cos(a) * 3.8, lidY + Math.sin(a) * 3.8, zCenter + rz - 0.5));
          lidTop.push(p(Math.cos(a) * 3.8, lidY + Math.sin(a) * 3.8, zCenter + rz + 2.2));
        }
        return (
          <g>
            <polygon points={pts(lidRing)} fill="#18181B" stroke="#18181B" strokeWidth={0.7} />
            <polygon points={pts(lidTop)} fill="#3F3F46" stroke="#18181B" strokeWidth={0.8} />
          </g>
        );
      })()}
    </g>
  );
};

/** Isometric wheel rolling along Y axis (vertical disc in Y-Z plane extruded along X) with lugs & rim */
const IsoWheel: React.FC<{
  cx: number;
  cy: number;
  wxCenter: number;
  wyCenter: number;
  radius: number;
  width: number;
  rimRadius: number;
  fenderGreen?: boolean;
  fenderWide?: boolean;
  highlightOverlap?: boolean;
}> = ({
  cx,
  cy,
  wxCenter,
  wyCenter,
  radius,
  width,
  rimRadius,
  fenderGreen = false,
  fenderWide = false,
  highlightOverlap = false,
}) => {
  const p = (x: number, y: number, z: number) => isoProject(cx, cy, x, y, z);
  const xIn = wxCenter - width / 2;
  const xOut = wxCenter + width / 2;

  const ringPts = (xPos: number, r: number) => {
    const out: Array<[number, number]> = [];
    for (let i = 0; i < 18; i++) {
      const a = (i * Math.PI * 2) / 18;
      out.push(p(xPos, wyCenter + Math.cos(a) * r, radius + Math.sin(a) * r));
    }
    return out;
  };

  const outerRim = ringPts(xOut, radius);
  const innerRim = ringPts(xIn, radius);
  const hubRim = ringPts(xOut + 0.5, rimRadius);
  const centerHub = ringPts(xOut + 0.9, Math.max(2.6, rimRadius * 0.35));
  // Tread bridge polygon connecting top/front silhouette of inner & outer rings
  const bridge: Array<[number, number]> = [
    ...innerRim.slice(1, 11),
    ...outerRim.slice(1, 11).reverse(),
  ];

  // Arco da banda de rodagem visível, no sentido em que ela anda quando a máquina avança (180 graus)
  const arcoBanda = `M${innerRim.slice(1, 11).reverse().map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L')}`;
  // Plano lateral da roda (y para a frente, z para cima) levado para a tela: mesma projeção de isoProject
  const cubo = p(xOut + 0.7, wyCenter, radius);

  // Curved fender hugging upper arc of tire
  const fenderArc = (xPos: number, rOffset: number) => {
    const out: Array<[number, number]> = [];
    for (let i = 2; i <= 7; i++) {
      const a = (i * Math.PI) / 9;
      out.push(p(xPos, wyCenter + Math.cos(a) * (radius + rOffset), radius + Math.sin(a) * (radius + rOffset)));
    }
    return out;
  };

  return (
    <g>
      <polygon points={pts(innerRim)} fill="#09090B" stroke="#09090B" strokeWidth={0.7} />
      <polygon points={pts(bridge)} fill="#18181B" stroke="#09090B" strokeWidth={0.85} />
      {/* Garras da banda: correm sobre o arco visível do pneu, do alto para a frente */}
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <path
          key={`tb-${k}`}
          className="garra-iso"
          d={`M0,0L${(width * 0.86).toFixed(2)},${(width * 0.24).toFixed(2)}`}
          stroke="#71717A"
          strokeWidth={1.2}
          strokeLinecap="round"
          style={{ ...percurso(Math.PI * radius), '--k': k / 6, offsetPath: `path('${arcoBanda}')`, offsetDistance: `${(k / 6) * 100}%` } as React.CSSProperties}
        />
      ))}
      <polygon points={pts(outerRim)} fill="#27272A" stroke="#09090B" strokeWidth={1} />
      <polygon points={pts(hubRim)} fill="url(#pcGradMetal)" stroke="#27272A" strokeWidth={0.85} />
      <polygon points={pts(centerHub)} fill="#52525B" stroke="#18181B" strokeWidth={0.7} />
      <g transform={`matrix(-0.72, 0.38, 0, -1, ${cubo[0].toFixed(2)}, ${cubo[1].toFixed(2)})`}>
        <g className="roda roda-iso" style={percurso(2 * Math.PI * radius)}>
          {Array.from({ length: 12 }, (_, i) => (
            <path key={`lg-${i}`} d={`M${radius * 0.8},0H${radius * 0.98}`} transform={`rotate(${i * 30})`} stroke="#71717A" strokeWidth={1.3} />
          ))}
          {[0, 60, 120, 180, 240, 300].map((g) => (
            <g key={g} transform={`rotate(${g})`}>
              <circle cx={rimRadius * 0.75} cy={0} r={Math.max(1, rimRadius * 0.13)} fill="#3F3F46" />
              <circle cx={rimRadius * 0.4} cy={rimRadius * 0.23} r={0.75} fill="#18181B" />
            </g>
          ))}
          <path d={`M${rimRadius * 0.36},0H${rimRadius * 0.95}`} stroke="#27272A" strokeWidth={1} />
        </g>
      </g>
      {fenderGreen &&
        (fenderWide ? (
          <polygon
            points={pts([
              ...fenderArc(wxCenter - width * 0.48, 3.2),
              ...fenderArc(wxCenter + width * 0.35, 3.2).reverse(),
            ])}
            fill="url(#pcGradGreen)"
            stroke="#1B5E20"
            strokeWidth={0.9}
            strokeLinejoin="round"
          />
        ) : (
          <polyline
            points={pts(fenderArc(wxCenter, 3.4))}
            fill="none"
            stroke="#2E7D32"
            strokeWidth={2.5}
            strokeLinecap="round"
          />
        ))}
      {highlightOverlap && (
        <g>
          <polygon points={pts(bridge)} fill="#DC2626" fillOpacity={0.38} stroke="#DC2626" strokeWidth={1.1} />
          <polygon points={pts(outerRim)} fill="#DC2626" fillOpacity={0.36} stroke="#DC2626" strokeWidth={1.1} />
        </g>
      )}
    </g>
  );
};

/** Isometric ground bed + individual 3D botanical crop plants with oval veined leaves at distinct elevations */
const IsoCropField: React.FC<{
  cx: number;
  cy: number;
  rowStepPx: number;
  plantHeightPx: number;
  halfTrackPx: number;
  tireWidthPx?: number;
  hasCrushingRisk?: boolean;
  frontAxle?: EixoPx | null;
  /** Em movimento: deita as plantas depois do pneu que pega a linha. */
  anima?: boolean;
  /** Posição (para a frente) do primeiro pneu de cada eixo que passa na linha. */
  yTras?: number;
  yFrente?: number;
}> = ({ cx, cy, rowStepPx, plantHeightPx, halfTrackPx, tireWidthPx, hasCrushingRisk, frontAxle, anima = false, yTras = 28, yFrente = 27 }) => {
  const id = useId();
  const p = (x: number, y: number, z: number) => isoProject(cx, cy, x, y, z);
  // Terreno mais comprido atrás da máquina, para o rastro aparecer
  const TRAS = -118;
  const FRENTE = 75;
  const groundQuad = [p(-165, TRAS, 0), p(165, TRAS, 0), p(165, FRENTE, 0), p(-165, FRENTE, 0)];
  const rowXs = computeCropRowPositions(-138, 138, rowStepPx, 0, halfTrackPx);
  // Estações de plantio em laço: 3 plantas diferentes a cada 27 px, com folga à frente para o cenário correr
  const PASSO = 27;
  const REPETE = 3;
  const yStations = Array.from({ length: anima ? 7 + REPETE : 7 }, (_, i) => -108 + i * PASSO);
  const volta = p(0, -REPETE * PASSO, 0);
  const estiloCampo = { ...percurso(REPETE * PASSO), '--dx': `${(volta[0] - cx).toFixed(2)}px`, '--dy': `${(volta[1] - cy).toFixed(2)}px` } as React.CSSProperties;
  const baseH = Math.max(9, plantHeightPx);
  const maxSpan = Math.max(5.0, Math.min(10.5, rowStepPx * 0.35));
  const halfTw = tireWidthPx != null ? Math.max(2.0, tireWidthPx / 2) : 0;

  const eixos: EixoPx[] = [
    ...(tireWidthPx != null ? [{ half: halfTrackPx, width: halfTw * 2, risk: Boolean(hasCrushingRisk) }] : []),
    ...(frontAxle ? [frontAxle] : []),
  ];
  const overlappedIsoRows = linhasSobPneus(rowXs, 0, eixos);
  const tomba = new Map<number, number>();
  if (anima) {
    for (const rx of linhasSobPneus(rowXs, 0, eixos.slice(0, 1)).keys()) tomba.set(rx, yTras);
    if (frontAxle) for (const rx of linhasSobPneus(rowXs, 0, [frontAxle]).keys()) tomba.set(rx, yFrente);
  }

  const plantasDaLinha = (rx: number, rIdx: number, isOverlapped: boolean, deitada: boolean, avanco: number) =>
    yStations.map((ryRaw, pIdx) => {
              const seed = rIdx * 37 + (pIdx % REPETE) * 19 + 3;
              const ry = ryRaw + avanco + (rIdx % 2 === 0 ? -1.5 : 1.5) + (hashUnit(seed, 1) - 0.5) * 4;
              const hEmPe = Math.max(8, baseH * (0.88 + hashUnit(seed, 2) * 0.24));
              const h = deitada ? 2.2 : hEmPe;
              const leanX = (hashUnit(seed, 3) - 0.5) * 2.6;
              const leanY = deitada ? hEmPe * 0.8 : (hashUnit(seed, 4) - 0.5) * 2.6;
              const base = p(rx, ry, 0);
              const tip = p(rx + leanX, ry + leanY, h);
              const baseRot = hashUnit(seed, 5) * Math.PI * 2;
              const leafCount = 6 + Math.floor(hashUnit(seed, 6) * 3);

              const leaves = Array.from({ length: leafCount }, (_, i) => {
                const t = 0.22 + (i / (leafCount + 0.15)) * 0.7;
                const az = baseRot + i * 2.39996 + (hashUnit(seed, 10 + i) - 0.5) * 0.35;
                const leafLen = (deitada ? 1.05 : 1) * maxSpan * (1.04 - t * 0.25) * (0.78 + hashUnit(seed, 20 + i) * 0.34);
                const leafWid = leafLen * 0.56;
                const sx = rx + leanX * t;
                const sy = ry + leanY * t;
                const sz = h * t;
                const dx = Math.cos(az) * leafLen;
                const dy = Math.sin(az) * leafLen;
                const px = -Math.sin(az) * leafWid;
                const py = Math.cos(az) * leafWid;
                const lift = h * (0.04 + hashUnit(seed, 30 + i) * 0.11);

                const pBase = p(sx, sy, sz);
                const pTip = p(sx + dx, sy + dy, sz + lift);
                const pC1 = p(sx + dx * 0.45 + px, sy + dy * 0.45 + py, sz + lift * 0.85);
                const pC2 = p(sx + dx * 0.45 - px, sy + dy * 0.45 - py, sz + lift * 0.85);
                const pMid = p(sx + dx * 0.84, sy + dy * 0.84, sz + lift * 0.88);
                const fill = deitada ? (i % 2 === 0 ? '#7E8F3C' : '#5F7434') : ISO_GREENS[Math.floor(hashUnit(seed, 40 + i) * ISO_GREENS.length)];
                return { pBase, pTip, pC1, pC2, pMid, fill };
              });

              return (
                <g key={`iso-pl-${rIdx}-${pIdx}`} className={!anima || deitada ? undefined : pIdx < REPETE ? `sai-${pIdx}` : pIdx >= 7 ? `entra-${pIdx - 7}` : undefined}>
                  <ellipse
                    cx={base[0]}
                    cy={base[1]}
                    rx={maxSpan * 0.62}
                    ry={maxSpan * 0.32}
                    fill={isOverlapped && !anima ? '#EF4444' : '#D6CBB8'}
                    fillOpacity={isOverlapped ? 0.38 : 0.62}
                    stroke={isOverlapped && !anima ? '#DC2626' : 'none'}
                    strokeWidth={isOverlapped ? 0.8 : 0}
                  />
                  <polygon
                    points={`${(base[0] - 0.9).toFixed(1)},${base[1].toFixed(1)} ${(base[0] + 0.9).toFixed(1)},${base[1].toFixed(1)} ${(tip[0] + 0.3).toFixed(1)},${tip[1].toFixed(1)} ${(tip[0] - 0.3).toFixed(1)},${tip[1].toFixed(1)}`}
                    fill="#1B5E20"
                  />
                  {leaves.map((lf, li) => (
                    <g key={`ilf-${li}`}>
                      <path
                        d={`M ${lf.pBase[0].toFixed(1)},${lf.pBase[1].toFixed(1)} Q ${lf.pC1[0].toFixed(1)},${lf.pC1[1].toFixed(1)} ${lf.pTip[0].toFixed(1)},${lf.pTip[1].toFixed(1)} Q ${lf.pC2[0].toFixed(1)},${lf.pC2[1].toFixed(1)} ${lf.pBase[0].toFixed(1)},${lf.pBase[1].toFixed(1)} Z`}
                        fill={lf.fill}
                        fillOpacity={0.92}
                        stroke="#1B5E20"
                        strokeWidth={0.52}
                      />
                      <line
                        x1={lf.pBase[0]}
                        y1={lf.pBase[1]}
                        x2={lf.pMid[0]}
                        y2={lf.pMid[1]}
                        stroke="#1B5E20"
                        strokeWidth={0.35}
                        strokeOpacity={0.72}
                      />
                    </g>
                  ))}
                </g>
              );
    });

  return (
    <g>
      {/* Bare earthy brown agricultural soil ground plane */}
      <polygon points={pts(groundQuad)} fill="#EAE3D4" fillOpacity={0.78} stroke="#CFC4AE" strokeWidth={0.85} />

      {/* Wheel travel compacted soil lanes (pegada dos pneus na entrelinha) */}
      {eixos.map((e, eIdx) =>
        [-e.half, e.half].map((wx) => (
          <polygon
            key={`iso-wheel-lane-${eIdx}-${wx}`}
            points={pts([
              p(wx - e.width / 2, TRAS, 0),
              p(wx + e.width / 2, TRAS, 0),
              p(wx + e.width / 2, 75, 0),
              p(wx - e.width / 2, 75, 0),
            ])}
            fill={e.risk ? '#DC2626' : '#D1C3AB'}
            fillOpacity={e.risk ? (anima ? 0.14 : 0.28) : 0.7}
            stroke={e.risk ? '#DC2626' : '#B8A78F'}
            strokeWidth={e.risk ? 0.9 : 0.6}
          />
        ))
      )}

      {/* Planting furrow lines & individual 3D multi-leaf botanical plants */}
      {rowXs.map((rx, rIdx) => {
        const lineStart = p(rx, TRAS + 3, 0);
        const lineEnd = p(rx, FRENTE - 3, 0);
        // a planta é vertical na tela: cortar por x da base tira a que saiu do terreno sem decepar folha
        const xFrente = lineEnd[0];
        const xTras = lineStart[0];
        const isOverlapped = overlappedIsoRows.has(rx);
        // as duas linhas entre a câmera e o rastro ficam translúcidas para o amassamento aparecer
        const tampaRastro = !tomba.has(rx) && [rowXs[rIdx - 1], rowXs[rIdx - 2]].some((v) => v !== undefined && tomba.has(v));
        return (
          <g key={`iso-row-${rIdx}`} opacity={tampaRastro ? 0.28 : 1}>
            <line
              x1={lineStart[0]}
              y1={lineStart[1]}
              x2={lineEnd[0]}
              y2={lineEnd[1]}
              stroke={isOverlapped ? '#DC2626' : '#C4B69F'}
              strokeWidth={isOverlapped ? 1.6 : 0.75}
              strokeOpacity={isOverlapped ? 0.85 : 1}
            />
            {(tomba.has(rx) ? [false, true] : [false]).map((deitada) => {
              // na tela, a frente da máquina fica à esquerda: em pé antes do pneu, deitada depois dele
              const xPneu = tomba.has(rx) ? p(rx, tomba.get(rx)!, 0)[0] : xTras;
              const [x1, x2] = deitada ? [xPneu, xTras] : [xFrente, xPneu];
              return (
                <g key={String(deitada)} clipPath={`url(#${id}${rIdx}${deitada})`}>
                  <clipPath id={`${id}${rIdx}${deitada}`}>
                    <rect x={x1 - (deitada ? 0 : 3)} y={-100} width={Math.max(0, x2 - x1 + 3)} height={600} />
                  </clipPath>
                  <g className="cenario-iso" style={estiloCampo}>
                    {plantasDaLinha(rx, rIdx, isOverlapped, deitada, 0)}
                    {deitada && plantasDaLinha(rx, rIdx, isOverlapped, true, PASSO / 2)}
                  </g>
                </g>
              );
            })}
          </g>
        );
      })}
    </g>
  );
};

/** Isometric rear spray boom + nozzles + crisp individual translucent 3D mist cones */
const IsoBoomAssembly: React.FC<{
  cx: number;
  cy: number;
  wyBoom: number;
  boomHalfWx: number;
  wzNozzle: number;
  wzCanopy: number;
  nozzleCount: number;
  fanHalfWidth: number;
}> = ({
  cx,
  cy,
  wyBoom,
  boomHalfWx,
  wzNozzle,
  wzCanopy,
  nozzleCount,
  fanHalfWidth,
}) => {
  const p = (x: number, y: number, z: number) => isoProject(cx, cy, x, y, z);
  const xL = -boomHalfWx;
  const xR = boomHalfWx;
  const shownNozzles = Math.min(28, nozzleCount);
  const nozzleWxs = computeNozzlePositions(xL, xR, shownNozzles, 4);
  const isoPitch = shownNozzles > 1 ? (boomHalfWx * 2 - 8) / (shownNozzles - 1) : 14;
  const isoFanHalf = Math.min(Math.max(2.6, fanHalfWidth * 0.4), Math.max(3.0, isoPitch * 0.52));

  const pB0 = p(xL, wyBoom, wzNozzle + 4);
  const pB1 = p(xR, wyBoom, wzNozzle + 4);
  const pT0 = p(xL, wyBoom, wzNozzle + 8.5);
  const pT1 = p(xR, wyBoom, wzNozzle + 8.5);
  const pC0 = p(-20, wyBoom, wzNozzle + 12.5);
  const pC1 = p(20, wyBoom, wzNozzle + 12.5);

  return (
    <g>
      {nozzleWxs.map((nx, idx) => {
        const tip = p(nx, wyBoom, wzNozzle);
        const cL = p(nx - isoFanHalf, wyBoom, wzCanopy);
        const cR = p(nx + isoFanHalf, wyBoom, wzCanopy);
        return (
          <polygon
            key={`iso-mist-${idx}`}
            points={`${tip[0].toFixed(1)},${tip[1].toFixed(1)} ${cL[0].toFixed(1)},${cL[1].toFixed(1)} ${cR[0].toFixed(1)},${cR[1].toFixed(1)}`}
            fill="#2E7D32"
            fillOpacity={0.18}
            stroke="#2E7D32"
            strokeOpacity={0.44}
            strokeWidth={0.55}
          />
        );
      })}
      {/* Tapered trussed boom frame + center lift cylinder + truss hoses + tapered breakaway tips */}
      <polygon points={pts([pC0, pC1, pB1, pB0])} fill="#2E7D32" fillOpacity={0.14} />
      <line x1={pB0[0]} y1={pB0[1]} x2={pB1[0]} y2={pB1[1]} stroke="#1B5E20" strokeWidth={2} />
      <line x1={pT0[0]} y1={pT0[1]} x2={pC0[0]} y2={pC0[1]} stroke="#2E7D32" strokeWidth={1.3} />
      <line x1={pC0[0]} y1={pC0[1]} x2={pC1[0]} y2={pC1[1]} stroke="#2E7D32" strokeWidth={1.3} />
      <line x1={pC1[0]} y1={pC1[1]} x2={pT1[0]} y2={pT1[1]} stroke="#2E7D32" strokeWidth={1.3} />
      {/* Center hydraulic lift cylinder & routed hoses */}
      {(() => {
        const cylBot = p(0, wyBoom, wzNozzle + 4);
        const cylTop = p(0, wyBoom, wzNozzle + 13);
        const hoseL0 = p(-12, wyBoom, wzNozzle + 10);
        const hoseL1 = p(-boomHalfWx * 0.45, wyBoom, wzNozzle + 5);
        const hoseR0 = p(12, wyBoom, wzNozzle + 10);
        const hoseR1 = p(boomHalfWx * 0.45, wyBoom, wzNozzle + 5);
        const tipLOut = p(xL - 4.5, wyBoom, wzNozzle + 5.5);
        const tipROut = p(xR + 4.5, wyBoom, wzNozzle + 5.5);
        return (
          <g>
            <line x1={cylBot[0]} y1={cylBot[1]} x2={cylTop[0]} y2={cylTop[1]} stroke="url(#pcGradMetal)" strokeWidth={2.2} strokeLinecap="round" />
            <line x1={hoseL0[0]} y1={hoseL0[1]} x2={hoseL1[0]} y2={hoseL1[1]} stroke="#18181B" strokeWidth={0.85} />
            <line x1={hoseR0[0]} y1={hoseR0[1]} x2={hoseR1[0]} y2={hoseR1[1]} stroke="#18181B" strokeWidth={0.85} />
            <polygon points={pts([pT0, tipLOut, pB0])} fill="#3F3F46" stroke="#18181B" strokeWidth={0.7} />
            <polygon points={pts([pT1, tipROut, pB1])} fill="#3F3F46" stroke="#18181B" strokeWidth={0.7} />
          </g>
        );
      })()}
      {/* Truss diagonals */}
      {[-0.75, -0.45, -0.2, 0.2, 0.45, 0.75].map((frac, idx) => {
        const wx = frac * boomHalfWx;
        const zTop = wzNozzle + (Math.abs(wx) <= 20 ? 12.5 : 8.5 + (1 - (Math.abs(wx) - 20) / Math.max(10, boomHalfWx - 20)) * 4);
        const pb = p(wx, wyBoom, wzNozzle + 4);
        const pt = p(wx, wyBoom, zTop);
        return <line key={`ibay-${idx}`} x1={pb[0]} y1={pb[1]} x2={pt[0]} y2={pt[1]} stroke="#1B5E20" strokeWidth={0.85} />;
      })}
      {nozzleWxs.map((nx, idx) => {
        const body = p(nx, wyBoom, wzNozzle + 2);
        const tip = p(nx, wyBoom, wzNozzle);
        return (
          <g key={`iso-noz-${idx}`}>
            <line x1={body[0]} y1={body[1]} x2={tip[0]} y2={tip[1]} stroke="#18181B" strokeWidth={1.3} />
            <circle cx={tip[0]} cy={tip[1]} r={1.65} fill="#2E7D32" stroke="#1B5E20" strokeWidth={0.45} />
          </g>
        );
      })}
    </g>
  );
};

/**
 * ISOMÉTRICO 1: AUTOPROPELIDO (contorno esculpido, zero caixa sobre caixa)
 * Tanque cilíndrico com pontas elípticas + cintas, cabine com vidro inclinado e aba de teto,
 * capô frontal chanfrado, pernas de suspensão inclinadas, plataforma, guarda-corpo e escada.
 */
export const SelfPropelledIsometric: React.FC<{
  cx: number;
  cyGround: number;
  halfTrackPx: number;
  boomHalfPx: number;
  wzNozzle: number;
  wzCanopy: number;
  rowStepPx: number;
  nozzleCount: number;
  fanHalfWidth: number;
  tireWidthPx?: number;
  hasCrushingRisk?: boolean;
  anima?: boolean;
}> = ({
  cx,
  cyGround,
  halfTrackPx,
  boomHalfPx,
  wzNozzle,
  wzCanopy,
  rowStepPx,
  nozzleCount,
  fanHalfWidth,
  tireWidthPx,
  hasCrushingRisk,
  anima = false,
}) => {
  const p = (x: number, y: number, z: number) => isoProject(cx, cyGround, x, y, z);
  const ht = halfTrackPx;
  const isoTireW = Math.max(4.0, Math.min(31, tireWidthPx ?? 10));
  const chassisY = [-38, 38] as const;

  // Inclined high-clearance suspension struts connecting chassis frame (±11) to wheel hubs (±ht)
  const drawSuspensionStrut = (sideSign: -1 | 1, wy: number) => {
    const topInner = p(sideSign * 11, wy, 29);
    const botHub = p(sideSign * (ht - 2), wy, 16);
    const upperArm = p(sideSign * (ht - 3), wy + (wy > 0 ? -4 : 4), 24);
    return (
      <g key={`sp-strut-${sideSign}-${wy}`}>
        <line x1={topInner[0]} y1={topInner[1]} x2={botHub[0]} y2={botHub[1]} stroke="#3F3F46" strokeWidth={3.2} strokeLinecap="round" />
        <line x1={topInner[0]} y1={topInner[1] + 2} x2={upperArm[0]} y2={upperArm[1]} stroke="#27272A" strokeWidth={1.8} strokeLinecap="round" />
      </g>
    );
  };

  return (
    <g>
      <IsoCropField
        cx={cx}
        cy={cyGround}
        rowStepPx={rowStepPx}
        plantHeightPx={wzCanopy}
        halfTrackPx={ht}
        tireWidthPx={tireWidthPx}
        hasCrushingRisk={hasCrushingRisk}
        anima={anima}
        yTras={28}
        yFrente={28}
      />
      {/* Soft contact shadow beneath sprayer footprint */}
      <ellipse cx={p(0, 0, 0)[0]} cy={p(0, 0, 0)[1] + 2} rx={ht + 18} ry={16} fill="url(#pcSoftShadow)" />

      {/* Left wheels + inclined left suspension legs */}
      <IsoWheel cx={cx} cy={cyGround} wxCenter={-ht} wyCenter={-28} radius={16} width={isoTireW} rimRadius={9.5} fenderGreen highlightOverlap={Boolean(hasCrushingRisk)} />
      <IsoWheel cx={cx} cy={cyGround} wxCenter={-ht} wyCenter={28} radius={16} width={isoTireW} rimRadius={9.5} fenderGreen highlightOverlap={Boolean(hasCrushingRisk)} />
      {drawSuspensionStrut(-1, -28)}
      {drawSuspensionStrut(-1, 28)}

      {/* Rear articulated trussed boom */}
      <IsoBoomAssembly
        cx={cx}
        cy={cyGround}
        wyBoom={-47}
        boomHalfWx={boomHalfPx}
        wzNozzle={wzNozzle}
        wzCanopy={wzCanopy}
        nozzleCount={nozzleCount}
        fanHalfWidth={fanHalfWidth}
      />

      {/* Tapered high-clearance chassis rail deck (chamfered flanks) */}
      <IsoLoftedSection
        cx={cx}
        cy={cyGround}
        profileA={[
          [-15, chassisY[0], 27],
          [15, chassisY[0], 27],
          [17, chassisY[0], 31],
          [-17, chassisY[0], 31],
        ]}
        profileB={[
          [-14, chassisY[1], 27],
          [14, chassisY[1], 27],
          [16, chassisY[1], 31],
          [-16, chassisY[1], 31],
        ]}
        bandFills={['#1B5E20', '#256428', '#2E7D32', '#1B5E20']}
        capBFill="#256428"
      />

      {/* Rear parallelogram boom mount linkage & rear engine bay w/ ventilated grille & discrete exhaust */}
      <line x1={p(-7, -38, 30)[0]} y1={p(-7, -38, 30)[1]} x2={p(-7, -47, wzNozzle + 7)[0]} y2={p(-7, -47, wzNozzle + 7)[1]} stroke="#27272A" strokeWidth={1.8} />
      <line x1={p(7, -38, 30)[0]} y1={p(7, -38, 30)[1]} x2={p(7, -47, wzNozzle + 7)[0]} y2={p(7, -47, wzNozzle + 7)[1]} stroke="#27272A" strokeWidth={1.8} />
      {(() => {
        const engBox = [p(6, -38, 31), p(14, -38, 31), p(14, -33, 41), p(6, -33, 41)];
        const exhBot = p(12, -35, 38);
        const exhTop = p(12, -35, 49);
        return (
          <g>
            <polygon points={pts(engBox)} fill="#1F2937" stroke="#18181B" strokeWidth={0.75} />
            <line x1={exhBot[0]} y1={exhBot[1]} x2={exhTop[0]} y2={exhTop[1]} stroke="#3F3F46" strokeWidth={1.9} strokeLinecap="round" />
          </g>
        );
      })()}

      {/* Sculpted dark-gray horizontal cylindrical tank with elliptical caps + sight level gauge + clean-water rinse tank */}
      <IsoCylindricalTank
        cx={cx}
        cy={cyGround}
        yRear={-33}
        yFront={4}
        zCenter={41}
        rx={14.5}
        rz={11}
        bodyFill="#6B7280"
        highlightFill="#9CA3AF"
        shadowFill="#4B5563"
        capFill="#6B7280"
        withLid
      />
      {(() => {
        const gBot = p(13.8, 0, 35);
        const gTop = p(13.8, 0, 46);
        const rinse = [p(13, 6, 31), p(16.5, 6, 31), p(16.5, 11, 38), p(13, 11, 38)];
        return (
          <g>
            <line x1={gBot[0]} y1={gBot[1]} x2={gTop[0]} y2={gTop[1]} stroke="#E2E8F0" strokeWidth={2.2} strokeLinecap="round" />
            <polygon points={pts(rinse)} fill="url(#pcGradTankWhite)" stroke="#52525B" strokeWidth={0.7} />
          </g>
        );
      })()}

      {/* Left-side walkway platform guardrail (visible far side) */}
      <polyline
        points={pts([
          p(-17, -33, 31),
          p(-17, -33, 49),
          p(-17, 5, 49),
          p(-17, 5, 31),
        ])}
        fill="none"
        stroke="#2E7D32"
        strokeWidth={1.25}
        strokeLinejoin="round"
      />

      {/* Sculpted sloped front nose hood (tapered, chamfered flanks, dark grille) */}
      <IsoLoftedSection
        cx={cx}
        cy={cyGround}
        profileA={[
          [-12, 26, 31],
          [12, 26, 31],
          [13, 26, 40],
          [9.5, 26, 46],
          [-9.5, 26, 46],
          [-13, 26, 40],
        ]}
        profileB={[
          [-9, 44, 31],
          [9, 44, 31],
          [10.5, 44, 38],
          [7, 44, 42],
          [-7, 44, 42],
          [-10.5, 44, 38],
        ]}
        bandFills={['#1B5E20', '#256428', '#2E7D32', '#43A047', '#2E7D32', '#1B5E20']}
        capBFill="#2E7D32"
      />
      {/* Front intake grille & headlights */}
      {(() => {
        const g = [p(-6.5, 44.3, 32), p(6.5, 44.3, 32), p(5.5, 44.3, 40), p(-5.5, 44.3, 40)];
        const hlL = [p(-9.5, 44.3, 35.5), p(-7, 44.3, 36.2), p(-7.2, 44.3, 39), p(-9.7, 44.3, 38.2)];
        const hlR = [p(7, 44.3, 36.2), p(9.5, 44.3, 35.5), p(9.7, 44.3, 38.2), p(7.2, 44.3, 39)];
        return (
          <g>
            <polygon points={pts(g)} fill="#1F2937" stroke="#18181B" strokeWidth={0.7} />
            <polygon points={pts(hlL)} fill="#F8FAFC" />
            <polygon points={pts(hlR)} fill="#F8FAFC" />
          </g>
        );
      })()}

      {/* Sloped panoramic operator cab (narrower top, forward-raked windshield, almost black-bluish glass + wiper) */}
      <IsoLoftedSection
        cx={cx}
        cy={cyGround}
        profileA={[
          [-12.5, 6, 31],
          [12.5, 6, 31],
          [10.5, 9, 63],
          [-10.5, 9, 63],
        ]}
        profileB={[
          [-12, 26, 31],
          [12, 26, 31],
          [10.5, 30, 63],
          [-10.5, 30, 63],
        ]}
        bandFills={['#18181B', '#27272A', '#0F172A', '#27272A']}
        capBFill="#0F172A"
      />
      {/* Tinted side cab window + sloped panoramic front windshield + wiper */}
      {(() => {
        const fw = [p(-8.8, 27.2, 39), p(8.8, 27.2, 39), p(8.2, 30.2, 60.5), p(-8.2, 30.2, 60.5)];
        const sw = [p(12.2, 9, 36), p(12.1, 24, 36), p(10.7, 27.8, 59.5), p(10.7, 11.5, 59.5)];
        const wp0 = p(0, 27.5, 39);
        const wp1 = p(3.5, 29.8, 54);
        return (
          <g>
            <polygon points={pts(fw)} fill="url(#pcGradGlass)" stroke="#0F172A" strokeWidth={0.75} />
            <polygon points={pts(sw)} fill="url(#pcGradGlass)" stroke="#0F172A" strokeWidth={0.75} />
            <line x1={wp0[0]} y1={wp0[1]} x2={wp1[0]} y2={wp1[1]} stroke="#52525B" strokeWidth={1.1} strokeLinecap="round" />
          </g>
        );
      })()}
      {/* Sculpted curved green cab roof with overhanging front visor brow (aba) + work lights */}
      <IsoLoftedSection
        cx={cx}
        cy={cyGround}
        profileA={[
          [-11.8, 7, 62.5],
          [11.8, 7, 62.5],
          [10, 7, 66.5],
          [-10, 7, 66.5],
        ]}
        profileB={[
          [-12.2, 34, 62.2],
          [12.2, 34, 62.2],
          [10, 32, 66.2],
          [-10, 32, 66.2],
        ]}
        bandFills={['#1B5E20', '#2E7D32', '#43A047', '#2E7D32']}
        capBFill="#2E7D32"
      />
      {/* Roof beacon + twin LED brow lights + side mirror arm */}
      {(() => {
        const b = p(0, 20, 68);
        const l1 = p(-7, 33.8, 63.8);
        const l2 = p(7, 33.8, 63.8);
        const mirRoot = p(11.4, 27, 55);
        const mirTip = p(16.5, 29, 55);
        return (
          <g>
            <circle cx={b[0]} cy={b[1]} r={2.2} fill="#D97706" stroke="#18181B" strokeWidth={0.6} />
            <circle cx={l1[0]} cy={l1[1]} r={1.3} fill="#F8FAFC" />
            <circle cx={l2[0]} cy={l2[1]} r={1.3} fill="#F8FAFC" />
            <line x1={mirRoot[0]} y1={mirRoot[1]} x2={mirTip[0]} y2={mirTip[1]} stroke="#27272A" strokeWidth={1.1} />
            <rect x={mirTip[0] - 1.5} y={mirTip[1] - 3} width={3} height={6} rx={0.8} fill="#27272A" />
          </g>
        );
      })()}

      {/* Right-side foreground guardrail + open-rung inclined access ladder */}
      <polyline
        points={pts([
          p(17, -33, 31),
          p(17, -33, 49),
          p(17, 5, 49),
          p(17, 5, 31),
        ])}
        fill="none"
        stroke="#2E7D32"
        strokeWidth={1.35}
        strokeLinejoin="round"
      />
      {(() => {
        const rA0 = p(16, 6, 31);
        const rA1 = p(19, 10, 11);
        const rB0 = p(16, 12, 31);
        const rB1 = p(19, 16, 11);
        return (
          <g>
            <line x1={rA0[0]} y1={rA0[1]} x2={rA1[0]} y2={rA1[1]} stroke="#2E7D32" strokeWidth={1.3} strokeLinecap="round" />
            <line x1={rB0[0]} y1={rB0[1]} x2={rB1[0]} y2={rB1[1]} stroke="#2E7D32" strokeWidth={1.3} strokeLinecap="round" />
            {[0.28, 0.54, 0.8].map((t) => {
              const s0 = p(16 + 3 * t, 6 + 4 * t, 31 - 20 * t);
              const s1 = p(16 + 3 * t, 12 + 4 * t, 31 - 20 * t);
              return <line key={t} x1={s0[0]} y1={s0[1]} x2={s1[0]} y2={s1[1]} stroke="#52525B" strokeWidth={1.1} />;
            })}
          </g>
        );
      })()}

      {/* Right foreground wheels + inclined right suspension legs */}
      {drawSuspensionStrut(1, -28)}
      {drawSuspensionStrut(1, 28)}
      <IsoWheel cx={cx} cy={cyGround} wxCenter={ht} wyCenter={-28} radius={16} width={isoTireW} rimRadius={9.5} fenderGreen highlightOverlap={Boolean(hasCrushingRisk)} />
      <IsoWheel cx={cx} cy={cyGround} wxCenter={ht} wyCenter={28} radius={16} width={isoTireW} rimRadius={9.5} fenderGreen highlightOverlap={Boolean(hasCrushingRisk)} />
    </g>
  );
};

/**
 * ISOMÉTRICO 2: TRATOR COM PULVERIZADOR MONTADO NO TERCEIRO PONTO
 * Trator agrícola com capô afunilado, cabine com vidro inclinado e aba de teto, para-lamas curvos
 * sobre pneus traseiros largos, e atrás o implemento montado no terceiro ponto com torre triangular,
 * braços inferiores, terceiro ponto, tanque arredondado na estrutura, bomba e barra treliçada.
 */
export const MountedTractorIsometric: React.FC<{
  cx: number;
  cyGround: number;
  halfTrackPx: number;
  boomHalfPx: number;
  wzNozzle: number;
  wzCanopy: number;
  rowStepPx: number;
  nozzleCount: number;
  fanHalfWidth: number;
  tireWidthPx?: number;
  hasCrushingRisk?: boolean;
  anima?: boolean;
  frontAxle?: EixoPx | null;
}> = ({
  cx,
  cyGround,
  halfTrackPx,
  boomHalfPx,
  wzNozzle,
  wzCanopy,
  rowStepPx,
  nozzleCount,
  fanHalfWidth,
  tireWidthPx,
  hasCrushingRisk,
  anima = false,
  frontAxle,
}) => {
  const p = (x: number, y: number, z: number) => isoProject(cx, cyGround, x, y, z);
  const ht = halfTrackPx;
  const isoRearW = Math.max(4.5, Math.min(33, tireWidthPx ?? 12));
  const isoFrontW = frontAxle?.width ?? Math.max(3.5, Math.min(20, Math.round(isoRearW * 0.65)));
  const frontHt = frontAxle?.half ?? Math.max(14, ht * 0.85);

  return (
    <g>
      <IsoCropField
        cx={cx}
        cy={cyGround}
        rowStepPx={rowStepPx}
        plantHeightPx={wzCanopy}
        halfTrackPx={ht}
        tireWidthPx={tireWidthPx}
        hasCrushingRisk={hasCrushingRisk}
        frontAxle={frontAxle}
        anima={anima}
        yTras={-15}
        yFrente={27}
      />
      {/* Soft contact shadow beneath tractor & implement */}
      <ellipse cx={p(0, -4, 0)[0]} cy={p(0, -4, 0)[1] + 2} rx={ht + 22} ry={17} fill="url(#pcSoftShadow)" />

      {/* Left tractor wheels (far side) with curved rear fender */}
      <IsoWheel cx={cx} cy={cyGround} wxCenter={-ht} wyCenter={-15} radius={18.5} width={isoRearW} rimRadius={11} fenderGreen fenderWide highlightOverlap={Boolean(hasCrushingRisk)} />
      <IsoWheel cx={cx} cy={cyGround} wxCenter={-frontHt} wyCenter={27} radius={11.5} width={isoFrontW} rimRadius={6.5} highlightOverlap={Boolean(frontAxle?.risk)} />

      {/* Rear Boom on implement lift mast */}
      <IsoBoomAssembly
        cx={cx}
        cy={cyGround}
        wyBoom={-55}
        boomHalfWx={boomHalfPx}
        wzNozzle={wzNozzle}
        wzCanopy={wzCanopy}
        nozzleCount={nozzleCount}
        fanHalfWidth={fanHalfWidth}
      />

      {/* === IMPLEMENTO MONTADO NO 3º PONTO (braços, estabilizadores, torre triangular, cardã protegido, bomba PTO, filtro, comando & manômetro) === */}
      {(() => {
        const hitchAxleL = p(-9, -15, 16);
        const hitchAxleR = p(9, -15, 16);
        const hitchPinL = p(-12, -32, 17);
        const hitchPinR = p(12, -32, 17);
        const tractorTopRock = p(0, -17, 30);
        const towerApex = p(0, -32, 41);
        const cradleRearL = p(-15, -48, 17);
        const cradleRearR = p(15, -48, 17);
        const ptoStart = p(0, -18, 16);
        const pumpPos = p(0, -30, 16);
        const filtPos = p(8, -33, 18);
        const gaugePos = p(12, -36, 21);
        return (
          <g>
            {/* Lower 3-point draft arms + lateral stabilizers (estabilizadores) */}
            <line x1={hitchAxleL[0]} y1={hitchAxleL[1]} x2={hitchPinL[0]} y2={hitchPinL[1]} stroke="#27272A" strokeWidth={2.5} strokeLinecap="round" />
            <line x1={hitchAxleR[0]} y1={hitchAxleR[1]} x2={hitchPinR[0]} y2={hitchPinR[1]} stroke="#27272A" strokeWidth={2.5} strokeLinecap="round" />
            <line x1={hitchAxleR[0] + 4} y1={hitchAxleR[1]} x2={hitchPinR[0] - 2} y2={hitchPinR[1]} stroke="#52525B" strokeWidth={1.3} />
            {/* Triangular A-frame 3-point hitch tower */}
            <polygon
              points={pts([hitchPinL, hitchPinR, towerApex])}
              fill="none"
              stroke="#2E7D32"
              strokeWidth={2.1}
              strokeLinejoin="round"
            />
            {/* Central upper top link (terceiro ponto) */}
            <line x1={tractorTopRock[0]} y1={tractorTopRock[1]} x2={towerApex[0]} y2={towerApex[1]} stroke="#18181B" strokeWidth={2.2} strokeLinecap="round" />
            <circle cx={tractorTopRock[0]} cy={tractorTopRock[1]} r={1.8} fill="#D97706" />
            <circle cx={towerApex[0]} cy={towerApex[1]} r={1.9} fill="#D97706" />
            {/* Implement tubular green cradle */}
            <polygon
              points={pts([hitchPinL, hitchPinR, cradleRearR, cradleRearL])}
              fill="#2E7D32"
              fillOpacity={0.28}
              stroke="#1B5E20"
              strokeWidth={1.6}
              strokeLinejoin="round"
            />
            {/* Shielded PTO cardan shaft (amber shield) + PTO pump + filter + valve manifold & pressure gauge */}
            <line x1={ptoStart[0]} y1={ptoStart[1]} x2={pumpPos[0]} y2={pumpPos[1]} stroke="#F59E0B" strokeWidth={2.6} />
            <circle cx={pumpPos[0]} cy={pumpPos[1]} r={3.3} fill="#3F3F46" stroke="#18181B" strokeWidth={0.9} />
            <rect x={filtPos[0] - 2} y={filtPos[1] - 2} width={4} height={4} rx={0.8} fill="#27272A" stroke="#18181B" strokeWidth={0.6} />
            <circle cx={gaugePos[0]} cy={gaugePos[1]} r={2.2} fill="#F8FAFC" stroke="#18181B" strokeWidth={0.7} />
            <line x1={pumpPos[0]} y1={pumpPos[1]} x2={filtPos[0]} y2={filtPos[1]} stroke="#18181B" strokeWidth={1.1} />
          </g>
        );
      })()}

      {/* Mounted implement rounded dark-gray tank + sight level gauge + clean-water rinse tank */}
      <IsoCylindricalTank
        cx={cx}
        cy={cyGround}
        yRear={-48}
        yFront={-32}
        zCenter={29}
        rx={15.5}
        rz={10.5}
        bodyFill="#6B7280"
        highlightFill="#9CA3AF"
        shadowFill="#4B5563"
        capFill="#6B7280"
        withLid
      />
      {(() => {
        const gBot = p(14.5, -40, 23);
        const gTop = p(14.5, -40, 34);
        const cw = [p(13, -46, 18), p(17, -46, 18), p(17, -38, 25), p(13, -38, 25)];
        return (
          <g>
            <line x1={gBot[0]} y1={gBot[1]} x2={gTop[0]} y2={gTop[1]} stroke="#E2E8F0" strokeWidth={2} strokeLinecap="round" />
            <polygon points={pts(cw)} fill="url(#pcGradTankWhite)" stroke="#52525B" strokeWidth={0.7} />
          </g>
        );
      })()}
      {/* Implement protective upper steel guard bars & rear boom mast */}
      <polyline
        points={pts([p(-15, -48, 17), p(-15, -48, 38), p(-9, -48, 41)])}
        fill="none"
        stroke="#2E7D32"
        strokeWidth={1.4}
      />
      <polyline
        points={pts([p(15, -48, 17), p(15, -48, 38), p(9, -48, 41)])}
        fill="none"
        stroke="#2E7D32"
        strokeWidth={1.4}
      />
      <line x1={p(-6, -48, 18)[0]} y1={p(-6, -48, 18)[1]} x2={p(-6, -55, wzNozzle + 7)[0]} y2={p(-6, -55, wzNozzle + 7)[1]} stroke="#2E7D32" strokeWidth={1.8} />
      <line x1={p(6, -48, 18)[0]} y1={p(6, -48, 18)[1]} x2={p(6, -55, wzNozzle + 7)[0]} y2={p(6, -55, wzNozzle + 7)[1]} stroke="#2E7D32" strokeWidth={1.8} />

      {/* === TRATOR AGRÍCOLA === */}
      {/* Tractor lower chassis spine & front ballast counterweight stack (contrapesos dianteiros) */}
      <IsoLoftedSection
        cx={cx}
        cy={cyGround}
        profileA={[[-6, -15, 16], [6, -15, 16], [6, -15, 23], [-6, -15, 23]]}
        profileB={[[-5, 39, 14], [5, 39, 14], [5, 39, 21], [-5, 39, 21]]}
        bandFills={['#27272A', '#3F3F46', '#27272A', '#18181B']}
        capBFill="#3F3F46"
      />
      {/* Fuel tank & cab access steps under right cab sill */}
      {(() => {
        const ft = [p(11, -3, 16), p(12, 4, 16), p(12, 4, 24), p(11, -3, 24)];
        const st1 = p(13, 0, 13);
        const st2 = p(13, 3, 13);
        return (
          <g>
            <polygon points={pts(ft)} fill="#18181B" stroke="#09090B" strokeWidth={0.7} />
            <line x1={st1[0]} y1={st1[1]} x2={st2[0]} y2={st2[1]} stroke="#E4E4E7" strokeWidth={1.3} />
          </g>
        );
      })()}
      {/* Sculpted Tapered Tractor Hood (afunilado para frente, capô verde + grade lateral escura) */}
      <IsoLoftedSection
        cx={cx}
        cy={cyGround}
        profileA={[
          [-8.5, 4, 21],
          [8.5, 4, 21],
          [9.5, 4, 32],
          [6.5, 4, 37],
          [-6.5, 4, 37],
          [-9.5, 4, 32],
        ]}
        profileB={[
          [-6.5, 36, 19],
          [6.5, 36, 19],
          [7.5, 36, 27],
          [4.5, 36, 31],
          [-4.5, 36, 31],
          [-7.5, 36, 27],
        ]}
        bandFills={['#1B5E20', '#256428', '#2E7D32', '#43A047', '#2E7D32', '#1B5E20']}
        capBFill="#2E7D32"
      />
      {/* Front grille, headlights, cylindrical air pre-cleaner & vertical exhaust stack */}
      {(() => {
        const gr = [p(-5.2, 36.3, 20.5), p(5.2, 36.3, 20.5), p(4.5, 36.3, 28.5), p(-4.5, 36.3, 28.5)];
        const sideGr = [p(8.8, 12, 23), p(7.9, 29, 21.5), p(7.8, 29, 28), p(8.8, 12, 31.5)];
        const exh0 = p(11, 5, 32);
        const exh1 = p(11, 5, 62);
        const airF = p(-9.8, 7, 36);
        return (
          <g>
            <polygon points={pts(gr)} fill="#1F2937" stroke="#18181B" strokeWidth={0.7} />
            <polygon points={pts(sideGr)} fill="#27272A" stroke="#18181B" strokeWidth={0.65} />
            <circle cx={p(-6, 36.4, 24.5)[0]} cy={p(-6, 36.4, 24.5)[1]} r={1.3} fill="#F8FAFC" />
            <circle cx={p(6, 36.4, 24.5)[0]} cy={p(6, 36.4, 24.5)[1]} r={1.3} fill="#F8FAFC" />
            <line x1={exh0[0]} y1={exh0[1]} x2={exh1[0]} y2={exh1[1]} stroke="#3F3F46" strokeWidth={2.1} strokeLinecap="round" />
            <rect x={airF[0] - 1.5} y={airF[1] - 5} width={3} height={9} rx={1} fill="#27272A" stroke="#18181B" strokeWidth={0.6} />
          </g>
        );
      })()}

      {/* Sloped Enclosed Tractor Cab above rear axle (narrower roof, raked glass, thin pillars) */}
      <IsoLoftedSection
        cx={cx}
        cy={cyGround}
        profileA={[
          [-13, -19, 22],
          [13, -19, 22],
          [10.8, -17, 59],
          [-10.8, -17, 59],
        ]}
        profileB={[
          [-12, 4, 22],
          [12, 4, 22],
          [10.8, 6.5, 59],
          [-10.8, 6.5, 59],
        ]}
        bandFills={['#18181B', '#27272A', '#0F172A', '#27272A']}
        capBFill="#0F172A"
      />
      {/* Front & side tractor cab windows (almost black-bluish glass) */}
      {(() => {
        const fw = [p(-9.2, 4.9, 36), p(9.2, 4.9, 36), p(8.8, 6.8, 56.5), p(-8.8, 6.8, 56.5)];
        const sw = [p(12.2, -16.5, 31), p(12.1, 2, 31), p(10.9, 4.5, 56), p(10.9, -15, 56)];
        return (
          <g>
            <polygon points={pts(fw)} fill="url(#pcGradGlass)" stroke="#0F172A" strokeWidth={0.75} />
            <polygon points={pts(sw)} fill="url(#pcGradGlass)" stroke="#0F172A" strokeWidth={0.75} />
          </g>
        );
      })()}
      {/* Sculpted curved green tractor cab roof with front overhang visor (aba), beacon & antenna */}
      <IsoLoftedSection
        cx={cx}
        cy={cyGround}
        profileA={[
          [-12.2, -19.5, 58.5],
          [12.2, -19.5, 58.5],
          [10.5, -19, 62.5],
          [-10.5, -19, 62.5],
        ]}
        profileB={[
          [-12.5, 10, 58.5],
          [12.5, 10, 58.5],
          [10.5, 8.5, 62.5],
          [-10.5, 8.5, 62.5],
        ]}
        bandFills={['#1B5E20', '#2E7D32', '#43A047', '#2E7D32']}
        capBFill="#2E7D32"
      />
      {(() => {
        const ant0 = p(9, -14, 62.5);
        const ant1 = p(9, -14, 71);
        const b = p(-7, 2, 64);
        const mirR0 = p(11.4, 4, 52);
        const mirR1 = p(16.5, 6.5, 52);
        const tailR = p(ht + 1, -24, 34);
        return (
          <g>
            <line x1={ant0[0]} y1={ant0[1]} x2={ant1[0]} y2={ant1[1]} stroke="#52525B" strokeWidth={0.9} />
            <circle cx={b[0]} cy={b[1]} r={2} fill="#D97706" stroke="#18181B" strokeWidth={0.5} />
            <line x1={mirR0[0]} y1={mirR0[1]} x2={mirR1[0]} y2={mirR1[1]} stroke="#27272A" strokeWidth={1.1} />
            <rect x={mirR1[0] - 1.5} y={mirR1[1] - 3} width={3} height={6} rx={0.8} fill="#27272A" />
            {/* Red rear tail light on fender */}
            <rect x={tailR[0] - 1.5} y={tailR[1] - 1} width={3.2} height={1.8} rx={0.5} fill="#DC2626" />
          </g>
        );
      })()}

      {/* Right foreground wide tractor drive wheel with wide curved green fender + small steered front wheel */}
      <IsoWheel cx={cx} cy={cyGround} wxCenter={ht} wyCenter={-15} radius={18.5} width={isoRearW} rimRadius={11} fenderGreen fenderWide highlightOverlap={Boolean(hasCrushingRisk)} />
      <IsoWheel cx={cx} cy={cyGround} wxCenter={frontHt} wyCenter={27} radius={11.5} width={isoFrontW} rimRadius={6.5} highlightOverlap={Boolean(frontAxle?.risk)} />
    </g>
  );
};

/**
 * ISOMÉTRICO 3: DRONE PULVERIZADOR HEXACÓPTERO (zero caixa quadrada!)
 * Corpo central compacto e arredondado/facetado, 6 braços afunilados saindo em ângulo,
 * motores cilíndricos com hélices em borrão elíptico, tanque grande sob o corpo com fundo curvo e tampa,
 * trem de pouso tubular curvo com pés horizontais e barra de bicos sob o tanque.
 */
export const SprayDroneIsometric: React.FC<{
  cx: number;
  cyGround: number;
  swathHalfPx: number;
  wzDrone: number;
  wzCanopy: number;
  rowStepPx: number;
  atomizerCount: number;
}> = ({
  cx,
  cyGround,
  swathHalfPx,
  wzDrone,
  wzCanopy,
  rowStepPx,
  atomizerCount,
}) => {
  const p = (x: number, y: number, z: number) => isoProject(cx, cyGround, x, y, z);
  const safeSwathHalf = Math.max(42, Math.min(148, swathHalfPx));
  const barHalf = safeSwathHalf * 0.7;
  const nozzleCount = Math.max(4, Math.min(12, atomizerCount <= 2 ? 6 : atomizerCount * 2));
  const nozzleWxs = computeNozzlePositions(-barHalf, barHalf, nozzleCount, 4);
  const fanBottomHalf = Math.min(
    (safeSwathHalf * 0.22) / Math.max(1, nozzleCount / 6),
    (safeSwathHalf / Math.max(2, nozzleCount - 1)) * 1.02
  );

  // 6 symmetric radial arms with armLen=56 so front arms frame the white belly tank without blocking it
  const armAnglesDeg = [-150, -90, -30, 30, 90, 150];
  const armDepth = (deg: number) => {
    const rad = (deg * Math.PI) / 180;
    return Math.cos(rad) * 0.24 + Math.sin(rad) * 0.38;
  };
  const armLen = 56;

  // Curved tubular landing skid coordinates (arched legs + horizontal ground-contact feet)
  const buildSkid = (xPos: number) => {
    const legFTop = p(xPos * 0.72, 9, wzDrone - 9);
    const legFMid = p(xPos * 0.96, 15, wzDrone - 18);
    const footF = p(xPos, 21, wzDrone - 26);
    const footR = p(xPos, -21, wzDrone - 26);
    const legRMid = p(xPos * 0.96, -15, wzDrone - 18);
    const legRTop = p(xPos * 0.72, -9, wzDrone - 9);
    return { legFTop, legFMid, footF, footR, legRMid, legRTop };
  };

  const leftSkid = buildSkid(-17);
  const rightSkid = buildSkid(17);
  const barP0 = p(-barHalf, -8, wzDrone - 25);
  const barP1 = p(barHalf, -8, wzDrone - 25);

  // Helper to build rounded octagonal ring around (0,0,z)
  const shellRing = (rx: number, ry: number, z: number) => {
    const out: Array<[number, number]> = [];
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI * 2) / 12;
      out.push(p(Math.cos(a) * rx, Math.sin(a) * ry, z));
    }
    return out;
  };

  return (
    <g>
      <IsoCropField cx={cx} cy={cyGround} rowStepPx={rowStepPx} plantHeightPx={wzCanopy} halfTrackPx={0} />
      {/* Soft contact shadow beneath airborne drone footprint */}
      <ellipse cx={p(0, 0, wzCanopy)[0]} cy={p(0, 0, wzCanopy)[1]} rx={42} ry={13} fill="url(#pcSoftShadow)" />

      {/* Translucent 3D mist cones from spray bar down to canopy */}
      {nozzleWxs.map((nx, idx) => {
        const ratio = (idx / Math.max(1, nozzleWxs.length - 1)) * 2 - 1;
        const tip = p(nx, -8, wzDrone - 27);
        const botX = ratio * safeSwathHalf;
        const cL = p(botX - fanBottomHalf, -8, wzCanopy);
        const cR = p(botX + fanBottomHalf, -8, wzCanopy);
        return (
          <polygon
            key={`id-mist-${idx}`}
            points={`${tip[0]},${tip[1]} ${cL[0]},${cL[1]} ${cR[0]},${cR[1]}`}
            fill="#2E7D32"
            fillOpacity={0.18}
            stroke="#2E7D32"
            strokeOpacity={0.42}
            strokeWidth={0.55}
          />
        );
      })}

      {/* Far-side curved landing skid */}
      <path
        d={`M ${leftSkid.legRTop[0]},${leftSkid.legRTop[1]} Q ${leftSkid.legRMid[0]},${leftSkid.legRMid[1]} ${leftSkid.footR[0]},${leftSkid.footR[1]} L ${leftSkid.footF[0]},${leftSkid.footF[1]} Q ${leftSkid.legFMid[0]},${leftSkid.legFMid[1]} ${leftSkid.legFTop[0]},${leftSkid.legFTop[1]}`}
        fill="none"
        stroke="#27272A"
        strokeWidth={2.3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Lower spray bar & nozzles with colored caps under tank */}
      <line x1={barP0[0]} y1={barP0[1]} x2={barP1[0]} y2={barP1[1]} stroke="#27272A" strokeWidth={2.2} strokeLinecap="round" />
      {nozzleWxs.map((nx, idx) => {
        const topP = p(nx, -8, wzDrone - 25);
        const tip = p(nx, -8, wzDrone - 27.5);
        return (
          <g key={`id-noz-${idx}`}>
            <line x1={topP[0]} y1={topP[1]} x2={tip[0]} y2={tip[1]} stroke="#18181B" strokeWidth={1.3} />
            <circle cx={tip[0]} cy={tip[1]} r={1.8} fill="#2E7D32" stroke="#1B5E20" strokeWidth={0.45} />
          </g>
        );
      })}

      {/* Large curved-bottom flattened-teardrop white tank + screw cap + translucent side level strip + pump & filter + curved hoses */}
      <IsoCylindricalTank
        cx={cx}
        cy={cyGround}
        yRear={-12}
        yFront={12}
        zCenter={wzDrone - 15}
        rx={15}
        rz={9.5}
        bodyFill="#F1F5F9"
        highlightFill="#FFFFFF"
        shadowFill="#CBD5E1"
        capFill="#E2E8F0"
        withLid
      />
      {/* Lateral translucent liquid level strip + lower pump + inline filter + curved feed hoses */}
      {(() => {
        const lvlBot = p(14.2, 0, wzDrone - 20);
        const lvlTop = p(14.2, 0, wzDrone - 10);
        const pm = p(0, 0, wzDrone - 24.5);
        const flt = p(6, -3, wzDrone - 24.5);
        const hoseL = p(-12, -8, wzDrone - 25);
        const hoseR = p(12, -8, wzDrone - 25);
        return (
          <g>
            <line x1={lvlBot[0]} y1={lvlBot[1]} x2={lvlTop[0]} y2={lvlTop[1]} stroke="#2E7D32" strokeWidth={2.2} strokeLinecap="round" />
            <ellipse cx={pm[0]} cy={pm[1]} rx={5.2} ry={2.8} fill="#27272A" stroke="#18181B" strokeWidth={0.8} />
            <rect x={flt[0] - 2.2} y={flt[1] - 1.5} width={4.4} height={3} rx={0.7} fill="#3F3F46" stroke="#18181B" strokeWidth={0.6} />
            <path d={`M ${pm[0] - 4},${pm[1] + 1} Q ${(pm[0] + hoseL[0]) * 0.5},${pm[1] + 4} ${hoseL[0]},${hoseL[1]}`} fill="none" stroke="#18181B" strokeWidth={1.15} />
            <path d={`M ${flt[0] + 2},${flt[1] + 1} Q ${(flt[0] + hoseR[0]) * 0.5},${flt[1] + 4} ${hoseR[0]},${hoseR[1]}`} fill="none" stroke="#18181B" strokeWidth={1.15} />
          </g>
        );
      })()}

      {/* Near-side curved landing skid with horizontal ground foot */}
      <path
        d={`M ${rightSkid.legRTop[0]},${rightSkid.legRTop[1]} Q ${rightSkid.legRMid[0]},${rightSkid.legRMid[1]} ${rightSkid.footR[0]},${rightSkid.footR[1]} L ${rightSkid.footF[0]},${rightSkid.footF[1]} Q ${rightSkid.legFMid[0]},${rightSkid.legFMid[1]} ${rightSkid.legFTop[0]},${rightSkid.legFTop[1]}`}
        fill="none"
        stroke="#27272A"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Cross skid tie bar */}
      <line x1={leftSkid.footR[0]} y1={leftSkid.footR[1]} x2={rightSkid.footR[0]} y2={rightSkid.footR[1]} stroke="#3F3F46" strokeWidth={1.1} />

      {/* Rear/left arms (depth < 0, drawn behind central canopy) */}
      {[...armAnglesDeg]
        .filter((d) => armDepth(d) < 0)
        .sort((a, b) => armDepth(a) - armDepth(b))
        .map((deg, idx) => {
          const rad = (deg * Math.PI) / 180;
          const rx = Math.cos(rad);
          const ry = Math.sin(rad);
          const px = -ry;
          const py = rx;
          const rootL = p(rx * 13 + px * 3.1, ry * 13 + py * 3.1, wzDrone - 1);
          const rootR = p(rx * 13 - px * 3.1, ry * 13 - py * 3.1, wzDrone - 1);
          const tipL = p(rx * armLen + px * 1.4, ry * armLen + py * 1.4, wzDrone + 1);
          const tipR = p(rx * armLen - px * 1.4, ry * armLen - py * 1.4, wzDrone + 1);
          const hinge = p(rx * 15, ry * 15, wzDrone - 0.5);
          const pod = p(rx * armLen, ry * armLen, wzDrone + 1);
          const legFoot = p(rx * armLen, ry * armLen, wzDrone - 6);
          const disc = p(rx * armLen, ry * armLen, wzDrone + 5.5);
          return (
            <g key={`id-rarm-${idx}`}>
              <line x1={pod[0]} y1={pod[1]} x2={legFoot[0]} y2={legFoot[1]} stroke="#27272A" strokeWidth={1.4} strokeLinecap="round" />
              <polygon points={pts([rootL, tipL, tipR, rootR])} fill="#3F3F46" stroke="#18181B" strokeWidth={0.75} strokeLinejoin="round" />
              <circle cx={hinge[0]} cy={hinge[1]} r={2.2} fill="#52525B" stroke="#18181B" strokeWidth={0.55} />
              <ellipse cx={pod[0]} cy={pod[1] + 2} rx={4.4} ry={2.4} fill="#1B5E20" stroke="#18181B" strokeWidth={0.6} />
              <rect x={pod[0] - 4.4} y={pod[1] - 2.2} width={8.8} height={4.2} fill="#2E7D32" />
              <ellipse cx={pod[0]} cy={pod[1] - 2.2} rx={4.4} ry={2.1} fill="#43A047" stroke="#1B5E20" strokeWidth={0.6} />
              <ellipse cx={pod[0]} cy={pod[1] - 3.6} rx={3.3} ry={1.5} fill="#18181B" />
              <ellipse cx={disc[0]} cy={disc[1]} rx={16.5} ry={6.2} fill="#CBD5E1" fillOpacity={0.34} stroke="#94A3B8" strokeOpacity={0.65} strokeWidth={0.7} />
              <line x1={disc[0] - 14} y1={disc[1] - 1.3} x2={disc[0] + 14} y2={disc[1] + 1.3} stroke="#27272A" strokeWidth={1.5} strokeOpacity={0.78} />
              <circle cx={disc[0]} cy={disc[1]} r={1.8} fill="#18181B" />
            </g>
          );
        })}

      {/* Compact, rounded aerodynamic central drone body + air vents + front sensor + GNSS/RTK */}
      {(() => {
        const lowerDeck = shellRing(16.5, 19.5, wzDrone - 4.5);
        const midRim = shellRing(18, 21, wzDrone);
        const upperDome = shellRing(11.5, 14, wzDrone + 5.8);
        const spineCap = shellRing(6, 9, wzDrone + 7.4);
        const rtkL = p(-5.5, 3, wzDrone + 10);
        const rtkR = p(5.5, 3, wzDrone + 10);
        const rtkStemL = p(-5.5, 3, wzDrone + 6.5);
        const rtkStemR = p(5.5, 3, wzDrone + 6.5);
        const ventA0 = p(-4, 6, wzDrone + 6.5);
        const ventA1 = p(4, 6, wzDrone + 6.5);
        const sens = p(0, 20.2, wzDrone - 1);
        return (
          <g>
            <polygon points={pts(lowerDeck)} fill="#27272A" stroke="#18181B" strokeWidth={0.85} />
            <polygon points={pts(midRim)} fill="#3F3F46" stroke="#18181B" strokeWidth={0.9} />
            <polygon points={pts(upperDome)} fill="url(#pcGradGreen)" stroke="#1B5E20" strokeWidth={0.9} />
            <polygon points={pts(spineCap)} fill="#43A047" stroke="#1B5E20" strokeWidth={0.75} />
            <line x1={ventA0[0]} y1={ventA0[1]} x2={ventA1[0]} y2={ventA1[1]} stroke="#18181B" strokeWidth={1.1} strokeLinecap="round" />
            <ellipse cx={sens[0]} cy={sens[1]} rx={2.5} ry={1.6} fill="#0F172A" stroke="#18181B" strokeWidth={0.6} />
            <circle cx={sens[0]} cy={sens[1]} r={0.8} fill="#38BDF8" fillOpacity={0.8} />
            <line x1={rtkStemL[0]} y1={rtkStemL[1]} x2={rtkL[0]} y2={rtkL[1]} stroke="#27272A" strokeWidth={1.2} />
            <ellipse cx={rtkL[0]} cy={rtkL[1]} rx={2.5} ry={1.2} fill="#18181B" />
            <line x1={rtkStemR[0]} y1={rtkStemR[1]} x2={rtkR[0]} y2={rtkR[1]} stroke="#27272A" strokeWidth={1.2} />
            <ellipse cx={rtkR[0]} cy={rtkR[1]} rx={2.5} ry={1.2} fill="#18181B" />
          </g>
        );
      })()}

      {/* Front/right arms (depth >= 0) + root hinges + cylindrical green motor pods + elliptical rotor blur */}
      {[...armAnglesDeg]
        .filter((d) => armDepth(d) >= 0)
        .sort((a, b) => armDepth(a) - armDepth(b))
        .map((deg, idx) => {
          const rad = (deg * Math.PI) / 180;
          const rx = Math.cos(rad);
          const ry = Math.sin(rad);
          const px = -ry;
          const py = rx;
          const rootL = p(rx * 13 + px * 3.1, ry * 13 + py * 3.1, wzDrone - 1);
          const rootR = p(rx * 13 - px * 3.1, ry * 13 - py * 3.1, wzDrone - 1);
          const tipL = p(rx * armLen + px * 1.4, ry * armLen + py * 1.4, wzDrone + 1);
          const tipR = p(rx * armLen - px * 1.4, ry * armLen - py * 1.4, wzDrone + 1);
          const hinge = p(rx * 15, ry * 15, wzDrone - 0.5);
          const pod = p(rx * armLen, ry * armLen, wzDrone + 1);
          const legFoot = p(rx * armLen, ry * armLen, wzDrone - 6);
          const disc = p(rx * armLen, ry * armLen, wzDrone + 5.5);
          return (
            <g key={`id-farm-${idx}`}>
              <line x1={pod[0]} y1={pod[1]} x2={legFoot[0]} y2={legFoot[1]} stroke="#27272A" strokeWidth={1.4} strokeLinecap="round" />
              <polygon points={pts([rootL, tipL, tipR, rootR])} fill="#27272A" stroke="#18181B" strokeWidth={0.8} strokeLinejoin="round" />
              <circle cx={hinge[0]} cy={hinge[1]} r={2.2} fill="#52525B" stroke="#18181B" strokeWidth={0.55} />
              <ellipse cx={pod[0]} cy={pod[1] + 2} rx={4.4} ry={2.4} fill="#1B5E20" stroke="#18181B" strokeWidth={0.6} />
              <rect x={pod[0] - 4.4} y={pod[1] - 2.2} width={8.8} height={4.2} fill="#2E7D32" />
              <ellipse cx={pod[0]} cy={pod[1] - 2.2} rx={4.4} ry={2.1} fill="#43A047" stroke="#1B5E20" strokeWidth={0.6} />
              <ellipse cx={pod[0]} cy={pod[1] - 3.6} rx={3.3} ry={1.5} fill="#18181B" />
              <ellipse cx={disc[0]} cy={disc[1]} rx={16.5} ry={6.2} fill="#CBD5E1" fillOpacity={0.34} stroke="#94A3B8" strokeOpacity={0.65} strokeWidth={0.7} />
              <line x1={disc[0] - 14} y1={disc[1] - 1.3} x2={disc[0] + 14} y2={disc[1] + 1.3} stroke="#27272A" strokeWidth={1.5} strokeOpacity={0.78} />
              <circle cx={disc[0]} cy={disc[1]} r={1.8} fill="#18181B" />
            </g>
          );
        })}
    </g>
  );
};

