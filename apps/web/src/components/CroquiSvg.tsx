import React from 'react';
import {
  FanAngle,
  Language,
  NozzleIsoCode,
  OrthographicView,
  ScreenId,
  SprayerEquipmentType,
  TireWidthUnit,
} from '../types/calculator';
import type { TireClearanceCalcResult } from '../calc';
import { ISO_NOZZLE_PRESETS } from '../utils/calculations';
import {
  EquipmentSideProfile,
  MountedTractorFront,
  MountedTractorRear,
  SelfPropelledFront,
  SelfPropelledRear,
  SprayDroneHexacopter,
  SprayDroneSide,
  SprayDroneTop,
} from './croqui/EquipmentModels';
import {
  MountedTractorIsometric,
  SelfPropelledIsometric,
  SprayDroneIsometric,
} from './croqui/IsometricModels';
import {
  CadDimH,
  CadDimV,
  CadGridDefs,
  CalloutBadge,
  computeCropRowPositions,
  type EixoPx,
  CropCanopyRow,
  SprayFanWithDroplets,
  SprayerTopView,
  TrussedSprayBoom,
} from './croqui/SvgPrimitives';

export interface CroquiDimensions {
  /** Folga pneu x linha vinda de results.tireClearance; null quando falta dado (sem valor padrão). */
  tireClearance?: TireClearanceCalcResult | null;
  /** Folga do eixo dianteiro do trator; null quando falta dado. */
  frontTireClearance?: TireClearanceCalcResult | null;
  equipmentType?: SprayerEquipmentType;
  speedNum?: number | null;
  distanceNum?: number | null;
  applicationHours?: number | null;
  droneSpeedNum?: number | null;
  speedKmh?: string;
  nozzleSpacingM?: string;
  boomWidthM?: string;
  boomHeightM?: string;
  plantHeightM?: string;
  groundHeightM?: string;
  rowSpacingM?: string;
  trackWidthM?: string;
  targetVolumeLHa?: string;
  nozzleFlowLMin?: string;
  distanceM?: string;
  timeSec?: string;
  droneSwathM?: string;
  droneFlightHeightM?: string;
  droneSpeedKmh?: string;
  droneTargetVolLHa?: string;
  droneTankL?: string;
  tireWidthM?: string;
  // Numeric values driving real proportional geometry
  boomWidthNum?: number | null;
  boomHeightNum?: number | null;
  plantHeightNum?: number | null;
  nozzleSpacingNum?: number | null;
  trackWidthNum?: number | null;
  groundClearanceNum?: number | null;
  rowSpacingNum?: number | null;
  tireWidthNum?: number | null;
  tireWidthUnit?: TireWidthUnit;
  droneSwathNum?: number | null;
  droneFlightHeightNum?: number | null;
  droneAtomizersNum?: number | null;
}

interface CroquiSvgProps {
  screen: Exclude<ScreenId, 'report' | 'settings' | 'sources'>;
  lang: Language;
  activeField?: number | null;
  fanAngle?: FanAngle;
  nozzleIsoCode?: NozzleIsoCode;
  calView?: OrthographicView;
  dimensions?: CroquiDimensions;
  className?: string;
  /** Liga a animação: rodas girando e cenário passando, na velocidade informada. */
  emMovimento?: boolean;
}

/** Quatro passadas em ida e volta no talhão esquemático da Simulação. */
const ROTA_TALHAO = 'M26,33H242C262,33 262,67 242,67H26C6,67 6,101 26,101H242C262,101 262,135 242,135H26';

const clamp = (val: number, min: number, max: number) =>
  Math.max(min, Math.min(max, val));

export const CroquiSvg: React.FC<CroquiSvgProps> = ({
  screen,
  lang,
  activeField,
  fanAngle = '110',
  nozzleIsoCode = '025',
  calView = 'front',
  dimensions = {},
  className,
  emMovimento = false,
}) => {
  const t = (pt: string, en: string) => (lang === 'pt' ? pt : en);

  const equipmentType: SprayerEquipmentType =
    dimensions.equipmentType ?? 'selfPropelled';

  const vStr = dimensions.speedKmh ? `v = ${dimensions.speedKmh}` : 'v (km/h)';
  const eStr = dimensions.nozzleSpacingM
    ? `e = ${dimensions.nozzleSpacingM}`
    : 'e (m)';
  const lStr = dimensions.boomWidthM
    ? `L = ${dimensions.boomWidthM}`
    : 'L (m)';
  const hAlvoStr = dimensions.boomHeightM
    ? `${t('h alvo', 'h target')} ${dimensions.boomHeightM}`
    : t('h alvo', 'h target');
  const hPlantaStr = dimensions.plantHeightM
    ? `${t('h planta', 'plant')} ${dimensions.plantHeightM}`
    : t('h planta', 'plant h');
  const hSoloStr = dimensions.groundHeightM
    ? `${t('h solo', 'ground')} ${dimensions.groundHeightM}`
    : t('h solo', 'ground');
  const rowStr = dimensions.rowSpacingM
    ? `${t('linha', 'row')} ${dimensions.rowSpacingM}`
    : t('E linha', 'row sp.');
  const trackStr = dimensions.trackWidthM
    ? `${t('Bitola', 'Track')} ${dimensions.trackWidthM}`
    : t('Bitola (m)', 'Track (m)');
  const targetStr = dimensions.targetVolumeLHa
    ? `${t('Alvo', 'Target')}: ${dimensions.targetVolumeLHa}`
    : t('Alvo: V (L/ha)', 'Target: V (L/ha)');

  // Numeric parametric drivers
  const boomM = clamp(dimensions.boomWidthNum ?? 24, 4, 60);
  const nozzleSpacingM = clamp(dimensions.nozzleSpacingNum ?? 0.5, 0.1, 1.5);
  const boomHeightM = clamp(dimensions.boomHeightNum ?? 0.5, 0.2, 1.5);
  const plantHeightM = clamp(dimensions.plantHeightNum ?? 0.8, 0.05, 4.0);
  const trackWidthM = clamp(dimensions.trackWidthNum ?? 2.8, 0.8, 5.0);
  const groundClearanceM = clamp(dimensions.groundClearanceNum ?? 1.6, 0.2, 3.5);
  const rowSpacingM = clamp(dimensions.rowSpacingNum ?? 0.5, 0.15, 3.0);

  // Mesma regra do motor (calculations.ts): n = round(L / e)
  const nozzleCount = Math.max(2, Math.round(boomM / nozzleSpacingM));

  // Tire width numeric parametric driver (m <-> cm conversion aware)
  const rawTireWidth =
    dimensions.tireWidthNum != null
      ? (dimensions.tireWidthUnit === 'cm'
          ? dimensions.tireWidthNum / 100
          : dimensions.tireWidthNum)
      : (equipmentType === 'mountedTractor' ? 0.42 : 0.38);
  const tireWidthM = clamp(rawTireWidth, 0.10, 1.20);
  const tireWidthPx = clamp(tireWidthM * 28, 4.5, 36);
  const tireClearance = dimensions.tireClearance ?? null;
  const tireRisk = tireClearance?.hasCrushingRisk ?? false;
  const ehTrator = equipmentType === 'mountedTractor';
  // Velocidade real na escala do desenho: 28 px/m nas vistas com plantas; em Velocidade, os 350 px da pista
  // valem a distância medida, e a travessia dura o tempo real. Na Simulação, 1 h de aplicação passa em 2 s.
  const mPorS = ((screen === 'droneSprayer' ? dimensions.droneSpeedNum : dimensions.speedNum) ?? 0) / 3.6;
  const pistaM = dimensions.distanceNum ?? 0;
  const pxPorSegundo = mPorS * (screen === 'speedCapacity' ? (pistaM > 0 ? 350 / pistaM : 0) : 28);
  const travessiaS = screen === 'operationSim' ? (dimensions.applicationHours ?? 0) * 2 : pxPorSegundo > 0 ? 350 / pxPorSegundo : 0;
  const anima = emMovimento && travessiaS > 0;
  const frontClearance = ehTrator ? dimensions.frontTireClearance ?? null : null;
  const eixoDianteiro = (escala: number): EixoPx | null =>
    frontClearance && {
      half: clamp((frontClearance.trackWidthM / 2) * 28, 12, 60) * escala,
      width: clamp(frontClearance.tireWidthM * 28, 4.5, 36) * escala,
      risk: frontClearance.hasCrushingRisk,
    };
  const algumRisco = tireRisk || Boolean(frontClearance?.hasCrushingRisk);
  const semDados = !tireClearance || (ehTrator && !frontClearance && !algumRisco);
  const fmt1 = (v: number) => v.toFixed(1).replace('.', lang === 'pt' ? ',' : '.');
  const minClearStr = tireClearance ? fmt1(tireClearance.actualMinClearanceCm) : '';
  const overlapStr = tireClearance ? fmt1(tireClearance.overlapCm) : '';
  const semFolga = t('Folga: dados incompletos', 'Clearance: incomplete data');
  const textoEixo = (c: TireClearanceCalcResult | null) =>
    !c
      ? t('sem dados', 'no data')
      : c.hasCrushingRisk
      ? t(`sobrepõe ${fmt1(c.overlapCm)} cm`, `overlaps ${fmt1(c.overlapCm)} cm`)
      : t(`folga ${fmt1(c.actualMinClearanceCm)} cm`, `clears ${fmt1(c.actualMinClearanceCm)} cm`);
  const folgaTrator =
    ehTrator && tireClearance
      ? `${algumRisco ? '⚠ ' : semDados ? '' : '✓ '}${t('Traseiro', 'Rear')}: ${textoEixo(tireClearance)} · ${t('Dianteiro', 'Front')}: ${textoEixo(frontClearance)}`
      : null;
  const tireStr = dimensions.tireWidthM
    ? `${t('Pneu', 'Tire')} ${dimensions.tireWidthM}`
    : t('Pneu (m)', 'Tire (m)');

  // Horizontal & Vertical SVG scaling inside viewBox="0 0 500 264"
  const CX = 250;
  const Y_GROUND = 224;
  // 9.5 px/m fits 18m (85.5 half), 24m (114 half), 30m (142.5 half) cleanly with side margin for CAD dims
  const rawBoomHalfPx = (boomM * 9.5) / 2;
  const boomOutOfScale = rawBoomHalfPx > 152;
  const boomHalfPx = clamp(rawBoomHalfPx, 42, 152);
  const boomLeftX = CX - boomHalfPx;
  const boomRightX = CX + boomHalfPx;

  const halfTrackPx = clamp((trackWidthM / 2) * 28, 18, 60);
  const groundClearancePx = clamp(groundClearanceM * 18, 12, 34);
  const rowStepPx = clamp(rowSpacingM * 28, 12, 60);

  // Vertical scale: 28 px/m -> plant 0.8m = 22px, boom 0.5m = 14px, boom 1.2m = 34px
  const plantHeightPx = clamp(plantHeightM * 28, 8, 54);
  const boomHeightPx = clamp(boomHeightM * 28, 9, 48);
  const yCanopyTop = Y_GROUND - plantHeightPx;
  const yNozzleTip = Math.max(66, yCanopyTop - boomHeightPx);

  const fanAngleDeg = Number(fanAngle) || 110;
  const mistHalfWidth = clamp(
    boomHeightPx * Math.tan((fanAngleDeg * Math.PI) / 360),
    7,
    22
  );

  const fanHalfWidthByAngle: Record<FanAngle, number> = {
    '65': 28,
    '80': 36,
    '110': 50,
    '120': 56,
  };
  const closeUpFanHalf = fanHalfWidthByAngle[fanAngle];
  const sideFanHalf = clamp(
    boomHeightPx * Math.tan((fanAngleDeg * Math.PI) / 360),
    10,
    30
  );
  const isoColorHex =
    nozzleIsoCode !== 'custom'
      ? ISO_NOZZLE_PRESETS[nozzleIsoCode].colorHex
      : '#2F7D32';
  const capStroke = nozzleIsoCode === '08' ? '#3F3F46' : '#1B4D1E';

  // Drone numeric parameters
  const droneSwathM = clamp(dimensions.droneSwathNum ?? 6, 1, 20);
  const droneFlightM = clamp(dimensions.droneFlightHeightNum ?? 3, 1, 30);
  const droneAtomizers = clamp(dimensions.droneAtomizersNum ?? 2, 1, 16);
  const droneSwathHalfPx = clamp(droneSwathM * 12.5, 42, 134);
  const droneFlightPx = clamp(droneFlightM * 18, 28, 94);
  const yDroneCanopyTop = Y_GROUND - clamp(plantHeightM * 24, 10, 34);
  const yDroneCenter = Math.max(46, yDroneCanopyTop - droneFlightPx - 44);
  const droneGroundVal =
    dimensions.droneFlightHeightNum != null
      ? dimensions.droneFlightHeightNum + (dimensions.plantHeightNum ?? plantHeightM)
      : null;
  const droneGroundStr =
    droneGroundVal !== null
      ? `${(Math.round(droneGroundVal * 100) / 100)
          .toFixed(2)
          .replace('.', lang === 'pt' ? ',' : '.')} m`
      : '';

  // Nozzle spacing CAD dim geometry (leftmost 2 nozzles above boom)
  const nozzleStepPx =
    nozzleCount > 1 ? (boomRightX - boomLeftX - 6) / (nozzleCount - 1) : 20;
  const nx0 = boomLeftX + 3;
  const nx1 = nx0 + nozzleStepPx;
  const ySpacingDim = yNozzleTip - 24;

  // Compute adjacent crop rows on the right margin for explicit row-spacing CAD dim
  const calRowXs = computeCropRowPositions(88, 412, rowStepPx, CX, halfTrackPx);
  const rightMarginRows = calRowXs.filter((rx) => rx >= CX + halfTrackPx + 18 && rx <= 406);
  const rowDimX1 = rightMarginRows.length >= 2 ? rightMarginRows[rightMarginRows.length - 2] : CX + halfTrackPx + 24;
  const rowDimX2 = rightMarginRows.length >= 2 ? rightMarginRows[rightMarginRows.length - 1] : rowDimX1 + rowStepPx;

  const droneRowXs = computeCropRowPositions(72, 428, rowStepPx, CX);
  const droneRightRows = droneRowXs.filter((rx) => rx >= CX + droneSwathHalfPx + 10 && rx <= 426);
  const droneRowDimX1 =
    droneRightRows.length >= 2
      ? droneRightRows[droneRightRows.length - 2]
      : Math.max(CX + droneSwathHalfPx + 12, 392);
  const droneRowDimX2 =
    droneRightRows.length >= 2
      ? droneRightRows[droneRightRows.length - 1]
      : Math.min(434, droneRowDimX1 + rowStepPx);

  const schematicCaption = boomOutOfScale
    ? t(
        'Barra > 32 m limitada; chassi/bitola/entrelinha em escala esquemática',
        'Boom > 32 m capped; chassis/track/row schematic scale'
      )
    : t(
        'Barra proporcional (9,5 px/m); bitola e entrelinha em escala ampliada',
        'Proportional boom (9.5 px/m); enlarged track/row scale'
      );

  const equipBadgeLabel =
    equipmentType === 'mountedTractor'
      ? t('TRATOR + MONTADO', 'MOUNTED TRACTOR')
      : t('AUTOPROPELIDO', 'SELF-PROPELLED');

  const rearViewMode = calView === 'front' || calView === 'rear';

  return (
    <svg
      viewBox="0 0 500 264"
      preserveAspectRatio="xMidYMid meet"
      className={`${
        className ??
        'w-full h-auto block select-none bg-[#FAFAFC] border border-[#E2E2E8] rounded-[2px]'
      } ${anima ? 'em-movimento' : ''}`}
      style={{ '--v': pxPorSegundo, '--travessia': `${travessiaS}s` } as React.CSSProperties}
      role="img"
      aria-label={t(
        'Croqui esquemático técnico de pulverização',
        'Technical agricultural spraying schematic diagram'
      )}
    >
      <CadGridDefs prefix="pc" />
      <rect width="500" height="264" fill="url(#pcCadGrid)" />

      {/* 1A. CALIBRAÇÃO — VISTAS FRONTAL (PRINCIPAL) E TRASEIRA (EXTRA) */}
      {screen === 'calibration' && rearViewMode && (
        <g>
          {/* Header tag */}
          <rect
            x={8}
            y={7}
            width={176}
            height={16}
            rx={2}
            fill="#FFFFFF"
            stroke="#D4D4DC"
            strokeWidth={0.8}
          />
          <text x={14} y={18} fontSize="7.4" fontWeight="700" fill="#27272A">
            {calView === 'front' ? t('VISTA FRONTAL', 'FRONT VIEW') : t('VISTA TRASEIRA', 'REAR VIEW')} · {equipBadgeLabel}
          </text>

          {/* Clearance & Crushing Risk Header Badge */}
          <g>
            <rect
              x={8}
              y={26}
              width={292}
              height={14}
              rx={2}
              fill={semDados ? '#F4F4F6' : algumRisco ? '#FEE2E2' : '#F0FDF4'}
              stroke={semDados ? '#A1A1AA' : algumRisco ? '#DC2626' : '#16A34A'}
              strokeWidth={0.85}
            />
            <text
              x={14}
              y={35.5}
              fontSize="6.5"
              fontWeight="700"
              fill={semDados ? '#555562' : algumRisco ? '#B91C1C' : '#15803D'}
            >
              {folgaTrator
                ? folgaTrator
                : !tireClearance
                ? semFolga
                : tireRisk
                ? t(
                    `⚠ AMASSAMENTO · Sobreposição (esq./dir.): ${overlapStr} cm`,
                    `⚠ CRUSHING RISK · Overlap (L/R): ${overlapStr} cm`
                  )
                : t(
                    `✓ Folga mín. real (esq./dir.): ${minClearStr} cm · Melhor desl. lateral`,
                    `✓ Min. clearance (L/R): ${minClearStr} cm · Best lateral shift`
                  )}
            </text>
          </g>

          {/* Soil horizon + individual botanical crop plants aligned so wheels sit in inter-rows */}
          <CropCanopyRow
            ySoil={Y_GROUND}
            xStart={88}
            xEnd={412}
            step={rowStepPx}
            height={plantHeightPx}
            cx={CX}
            alignTrackHalf={halfTrackPx}
            tireWidthPx={tireWidthPx}
            hasCrushingRisk={tireRisk}
            frontAxle={eixoDianteiro(1)}
          />

          {/* Equipment Front or Rear Chassis + Parametric Boom & Nozzles */}
          {calView === 'front' ? (
            equipmentType === 'mountedTractor' ? (
              <MountedTractorFront
                cx={CX}
                yGround={Y_GROUND}
                halfTrack={halfTrackPx}
                yNozzleTip={yNozzleTip}
                boomLeftX={boomLeftX}
                boomRightX={boomRightX}
                nozzleCount={nozzleCount}
                yCanopyTop={yCanopyTop}
                fanHalfWidth={mistHalfWidth}
                highlightNozzles={activeField === 1}
                tireWidthPx={tireWidthPx}
                hasCrushingRisk={tireRisk}
                frontAxle={eixoDianteiro(1)}
              />
            ) : (
              <SelfPropelledFront
                cx={CX}
                yGround={Y_GROUND}
                halfTrack={halfTrackPx}
                groundClearancePx={groundClearancePx}
                yNozzleTip={yNozzleTip}
                boomLeftX={boomLeftX}
                boomRightX={boomRightX}
                nozzleCount={nozzleCount}
                yCanopyTop={yCanopyTop}
                fanHalfWidth={mistHalfWidth}
                highlightNozzles={activeField === 1}
                tireWidthPx={tireWidthPx}
                hasCrushingRisk={tireRisk}
              />
            )
          ) : equipmentType === 'mountedTractor' ? (
            <MountedTractorRear
              cx={CX}
              yGround={Y_GROUND}
              halfTrack={halfTrackPx}
              yNozzleTip={yNozzleTip}
              boomLeftX={boomLeftX}
              boomRightX={boomRightX}
              nozzleCount={nozzleCount}
              yCanopyTop={yCanopyTop}
              fanHalfWidth={mistHalfWidth}
              highlightNozzles={activeField === 1}
              tireWidthPx={tireWidthPx}
              hasCrushingRisk={tireRisk}
            />
          ) : (
            <SelfPropelledRear
              cx={CX}
              yGround={Y_GROUND}
              halfTrack={halfTrackPx}
              groundClearancePx={groundClearancePx}
              yNozzleTip={yNozzleTip}
              boomLeftX={boomLeftX}
              boomRightX={boomRightX}
              nozzleCount={nozzleCount}
              yCanopyTop={yCanopyTop}
              fanHalfWidth={mistHalfWidth}
              highlightNozzles={activeField === 1}
              tireWidthPx={tireWidthPx}
              hasCrushingRisk={tireRisk}
            />
          )}

          {/* Top CAD Dimension: Full Boom Width L + Declared Nozzle Rule */}
          <CadDimH
            x1={boomLeftX}
            x2={boomRightX}
            y={56}
            anchorY1={yNozzleTip - 11}
            anchorY2={yNozzleTip - 11}
            label={`${lStr} · ${nozzleCount} ${t('bicos', 'nozzles')}`}
            active={activeField === 3}
          />

          {/* Nozzle-to-nozzle spacing e above leftmost boom wing (never crosses mist!) */}
          <g>
            <line
              x1={nx0}
              y1={yNozzleTip - 10}
              x2={nx0}
              y2={ySpacingDim - 4}
              stroke="#71717A"
              strokeWidth={0.75}
            />
            <line
              x1={nx1}
              y1={yNozzleTip - 10}
              x2={nx1}
              y2={ySpacingDim - 4}
              stroke="#71717A"
              strokeWidth={0.75}
            />
            {nozzleStepPx >= 18 ? (
              <line
                x1={nx0 + 1.5}
                y1={ySpacingDim}
                x2={nx1 - 1.5}
                y2={ySpacingDim}
                stroke={activeField === 3 ? '#2E7D32' : '#52525B'}
                strokeWidth={1.05}
                markerStart={activeField === 3 ? 'url(#pcArrowStartGreen)' : 'url(#pcArrowStartGray)'}
                markerEnd={activeField === 3 ? 'url(#pcArrowGreen)' : 'url(#pcArrowGray)'}
              />
            ) : (
              /* Clean outside-in CAD extension arrows for tight nozzle pitch */
              <g>
                <line
                  x1={nx0 - 12}
                  y1={ySpacingDim}
                  x2={nx0 - 1}
                  y2={ySpacingDim}
                  stroke={activeField === 3 ? '#2E7D32' : '#52525B'}
                  strokeWidth={1.05}
                  markerEnd={activeField === 3 ? 'url(#pcArrowGreen)' : 'url(#pcArrowGray)'}
                />
                <line
                  x1={nx1 + 12}
                  y1={ySpacingDim}
                  x2={nx1 + 1}
                  y2={ySpacingDim}
                  stroke={activeField === 3 ? '#2E7D32' : '#52525B'}
                  strokeWidth={1.05}
                  markerEnd={activeField === 3 ? 'url(#pcArrowGreen)' : 'url(#pcArrowGray)'}
                />
                <line
                  x1={nx0}
                  y1={ySpacingDim}
                  x2={nx1}
                  y2={ySpacingDim}
                  stroke={activeField === 3 ? '#2E7D32' : '#52525B'}
                  strokeWidth={0.9}
                />
              </g>
            )}
            <rect
              x={nx0 - 10}
              y={ySpacingDim - 14}
              width={66}
              height={11}
              fill="#FAFAFC"
              fillOpacity={0.92}
            />
            <text
              x={(nx0 + nx1) / 2}
              y={ySpacingDim - 5.5}
              textAnchor="middle"
              fontSize="7.4"
              fontWeight="700"
              fill={activeField === 3 ? '#15803D' : '#1A1A1A'}
            >
              {eStr}
            </text>
          </g>

          {/* Left Outside Vertical CAD Dim: Ground-to-Boom h solo (NEVER crosses mist) */}
          <CadDimV
            x={76}
            y1={yNozzleTip}
            y2={Y_GROUND}
            anchorX1={boomLeftX}
            anchorX2={88}
            label={hSoloStr}
            labelSide="left"
          />

          {/* Right Outside Vertical CAD Dims: h alvo & h planta (NEVER cross mist) */}
          <CadDimV
            x={424}
            y1={yNozzleTip}
            y2={yCanopyTop}
            anchorX1={boomRightX}
            anchorX2={412}
            label={hAlvoStr}
            labelSide="right"
          />
          <CadDimV
            x={424}
            y1={yCanopyTop}
            y2={Y_GROUND}
            anchorX1={412}
            anchorX2={412}
            label={hPlantaStr}
            labelSide="right"
          />

          {/* CAD Dim: Tire width Wp on left wheel footprint */}
          {(() => {
            const twX1 = CX - halfTrackPx - tireWidthPx / 2;
            const twX2 = CX - halfTrackPx + tireWidthPx / 2;
            const yTwDim = 234;
            return (
              <g>
                <line x1={twX1} y1={Y_GROUND} x2={twX1} y2={yTwDim + 2} stroke="#71717A" strokeWidth={0.7} />
                <line x1={twX2} y1={Y_GROUND} x2={twX2} y2={yTwDim + 2} stroke="#71717A" strokeWidth={0.7} />
                {tireWidthPx >= 16 ? (
                  <line
                    x1={twX1 + 1}
                    y1={yTwDim}
                    x2={twX2 - 1}
                    y2={yTwDim}
                    stroke="#52525B"
                    strokeWidth={1.0}
                    markerStart="url(#pcArrowStartGray)"
                    markerEnd="url(#pcArrowGray)"
                  />
                ) : (
                  <g>
                    <line x1={twX1 - 8} y1={yTwDim} x2={twX1 - 1} y2={yTwDim} stroke="#52525B" strokeWidth={1.0} markerEnd="url(#pcArrowGray)" />
                    <line x1={twX2 + 8} y1={yTwDim} x2={twX2 + 1} y2={yTwDim} stroke="#52525B" strokeWidth={1.0} markerEnd="url(#pcArrowGray)" />
                    <line x1={twX1} y1={yTwDim} x2={twX2} y2={yTwDim} stroke="#52525B" strokeWidth={0.85} />
                  </g>
                )}
                <rect
                  x={(twX1 + twX2) / 2 - 28}
                  y={yTwDim - 10}
                  width={56}
                  height={9.5}
                  fill="#FAFAFC"
                  fillOpacity={0.92}
                />
                <text
                  x={(twX1 + twX2) / 2}
                  y={yTwDim - 2.5}
                  textAnchor="middle"
                  fontSize="6.8"
                  fontWeight="700"
                  fill="#27272A"
                >
                  {tireStr}
                </text>
              </g>
            );
          })()}

          {/* Bottom CAD Dim: Track width (bitola) below soil line */}
          <CadDimH
            x1={CX - halfTrackPx}
            x2={CX + halfTrackPx}
            y={251}
            anchorY1={Y_GROUND}
            anchorY2={Y_GROUND}
            label={trackStr}
          />

          {/* Explicit Crop Row Spacing CAD Dim between two adjacent rows (below soil line, outside Bitola) */}
          <g>
            <line x1={rowDimX1} y1={Y_GROUND} x2={rowDimX1} y2={255} stroke="#71717A" strokeWidth={0.75} />
            <line x1={rowDimX2} y1={Y_GROUND} x2={rowDimX2} y2={255} stroke="#71717A" strokeWidth={0.75} />
            {rowDimX2 - rowDimX1 >= 22 ? (
              <line
                x1={rowDimX1 + 1.5}
                y1={251}
                x2={rowDimX2 - 1.5}
                y2={251}
                stroke="#52525B"
                strokeWidth={1.05}
                markerStart="url(#pcArrowStartGray)"
                markerEnd="url(#pcArrowGray)"
              />
            ) : (
              <g>
                <line x1={rowDimX1 - 10} y1={251} x2={rowDimX1 - 1} y2={251} stroke="#52525B" strokeWidth={1.05} markerEnd="url(#pcArrowGray)" />
                <line x1={rowDimX2 + 10} y1={251} x2={rowDimX2 + 1} y2={251} stroke="#52525B" strokeWidth={1.05} markerEnd="url(#pcArrowGray)" />
                <line x1={rowDimX1} y1={251} x2={rowDimX2} y2={251} stroke="#52525B" strokeWidth={0.9} />
              </g>
            )}
            <rect x={rowDimX1 - 14} y={247} width={Math.max(54, rowDimX2 - rowDimX1 + 28)} height={11} fill="#FAFAFC" fillOpacity={0.94} />
            <text x={(rowDimX1 + rowDimX2) / 2} y={255} textAnchor="middle" fontSize="8" fontWeight="700" fill="#1A1A1A">
              {rowStr}
            </text>
          </g>

          {/* Target application rate badge (top right) */}
          <rect
            x={386}
            y={7}
            width={106}
            height={18}
            rx={2}
            fill="#FFFFFF"
            stroke="#2E7D32"
            strokeWidth={1}
          />
          <text x={439} y={19} textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#1A1A1A">
            {targetStr}
          </text>

          {/* Non-scale chassis / rule declaration footer */}
          <text x={8} y={258} fontSize="6.7" fill="#6E6E7A">
            {schematicCaption}
          </text>

          {/* Callouts (no velocity arrow on Rear view!) */}
          <CalloutBadge x={CX - 46} y={yNozzleTip + 16} num={1} active={activeField === 1} leaderTo={[CX - 34, yNozzleTip + 2]} />
          <CalloutBadge x={nx1 + 26} y={ySpacingDim - 4} num={3} active={activeField === 3} leaderTo={[nx1 + 12, ySpacingDim]} />
          <CalloutBadge x={439} y={38} num={4} active={activeField === 4} leaderTo={[439, 25]} />
        </g>
      )}

      {/* 1B. CALIBRAÇÃO — VISTA LATERAL (PERFIL) */}
      {screen === 'calibration' && calView === 'side' && (
        <g>
          <rect
            x={8}
            y={7}
            width={176}
            height={16}
            rx={2}
            fill="#FFFFFF"
            stroke="#D4D4DC"
            strokeWidth={0.8}
          />
          <text x={14} y={18} fontSize="7.3" fontWeight="700" fill="#27272A">
            {t('VISTA LATERAL', 'SIDE VIEW')} · {equipBadgeLabel}
          </text>

          {/* Soil + proportional crop canopy */}
          <CropCanopyRow
            ySoil={Y_GROUND}
            xStart={14}
            xEnd={486}
            step={rowStepPx}
            height={plantHeightPx}
            rola
          />

          {/* Sculpted Side Profile facing RIGHT with dynamic nozzle height */}
          <EquipmentSideProfile
            equipmentType={equipmentType}
            xCenter={254}
            yGround={Y_GROUND}
            scale={1.06}
            yNozzleTip={yNozzleTip}
            yCanopyTop={yCanopyTop}
            sideFanHalf={sideFanHalf}
            highlightNozzle={activeField === 1}
          />

          {/* Horizontal forward velocity vector pointing RIGHT (front of machine) */}
          <line
            x1={276}
            y1={84}
            x2={382}
            y2={84}
            stroke="#2E7D32"
            strokeWidth={2}
            markerEnd="url(#pcArrowGreen)"
          />
          <rect x={288} y={67} width={84} height={13} fill="#FAFAFC" fillOpacity={0.92} />
          <text x={330} y={77} textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#15803D">
            {vStr}
          </text>

          {/* Left vertical CAD dimensions (outside spray fan!) */}
          <CadDimV
            x={72}
            y1={yNozzleTip}
            y2={Y_GROUND}
            anchorX1={178}
            anchorX2={178}
            label={hSoloStr}
            labelSide="left"
          />
          <CadDimV
            x={136}
            y1={yNozzleTip}
            y2={yCanopyTop}
            anchorX1={178}
            anchorX2={178}
            label={hAlvoStr}
            labelSide="left"
          />
          <CadDimV
            x={136}
            y1={yCanopyTop}
            y2={Y_GROUND}
            anchorX1={178}
            anchorX2={178}
            label={hPlantaStr}
            labelSide="left"
          />

          {/* Crop row spacing CAD dim on the right */}
          {!anima && <CadDimH
            x1={392}
            x2={392 + rowStepPx}
            y={yCanopyTop - 16}
            anchorY1={yCanopyTop}
            anchorY2={yCanopyTop}
            label={rowStr}
            labelPlacement="above"
          />}

          {/* Horizontal CAD dim: Rear spray boom position behind rear axle */}
          <CadDimH
            x1={182}
            x2={equipmentType === 'mountedTractor' ? 250 : 208}
            y={235}
            anchorY1={Y_GROUND}
            anchorY2={Y_GROUND}
            label={t('barra atrás do eixo (esquem.)', 'rear boom offset (schem.)')}
            labelPlacement="below"
          />

          {/* Target application rate box */}
          <rect
            x={386}
            y={7}
            width={106}
            height={18}
            rx={2}
            fill="#FFFFFF"
            stroke="#2E7D32"
            strokeWidth={1}
          />
          <text x={439} y={19} textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#1A1A1A">
            {targetStr}
          </text>

          <text x={8} y={258} fontSize="6.7" fill="#6E6E7A">
            {t(
              'Perfil esquemático; alturas de barra e cultura proporcionais às cotas',
              'Schematic profile; boom & crop heights proportional to dimensions'
            )}
          </text>

          <CalloutBadge x={156} y={yNozzleTip + 14} num={1} active={activeField === 1} leaderTo={[176, yNozzleTip]} />
          <CalloutBadge x={398} y={84} num={2} active={activeField === 2} />
          <CalloutBadge x={162} y={yNozzleTip - 28} num={3} active={activeField === 3} leaderTo={[178, yNozzleTip - 13]} />
          <CalloutBadge x={439} y={38} num={4} active={activeField === 4} leaderTo={[439, 25]} />
        </g>
      )}

      {/* 1C. CALIBRAÇÃO — VISTA SUPERIOR (PLANTA) */}
      {screen === 'calibration' && calView === 'top' && (
        <g>
          <rect
            x={8}
            y={7}
            width={196}
            height={16}
            rx={2}
            fill="#FFFFFF"
            stroke="#D4D4DC"
            strokeWidth={0.8}
          />
          <text x={14} y={18} fontSize="7.3" fontWeight="700" fill="#27272A">
            {t('VISTA SUPERIOR', 'TOP VIEW')} · {equipBadgeLabel}
          </text>

          <SprayerTopView
            cx={CX}
            yFront={72}
            yBottom={214}
            halfTrack={halfTrackPx}
            boomHalfWidth={boomHalfPx}
            nozzleCount={nozzleCount}
            rowStepPx={rowStepPx}
            equipmentType={equipmentType}
            tireWidthPx={tireWidthPx}
            hasCrushingRisk={tireRisk}
            frontAxle={eixoDianteiro(1)}
          />

          {/* Clearance & Crushing Risk Header Badge */}
          <g>
            <rect
              x={8}
              y={26}
              width={224}
              height={14}
              rx={2}
              fill={semDados ? '#F4F4F6' : algumRisco ? '#FEE2E2' : '#F0FDF4'}
              stroke={semDados ? '#A1A1AA' : algumRisco ? '#DC2626' : '#16A34A'}
              strokeWidth={0.85}
            />
            <text
              x={13}
              y={35.5}
              fontSize="6.3"
              fontWeight="700"
              fill={semDados ? '#555562' : algumRisco ? '#B91C1C' : '#15803D'}
            >
              {folgaTrator
                ? folgaTrator
                : !tireClearance
                ? semFolga
                : tireRisk
                ? t(
                    `⚠ AMASSAMENTO · Sobrep. (E/D): ${overlapStr} cm`,
                    `⚠ CRUSHING · Overlap (L/R): ${overlapStr} cm`
                  )
                : t(
                    `✓ Folga mín. (E/D): ${minClearStr} cm · Desl. lat.`,
                    `✓ Min. clear. (L/R): ${minClearStr} cm · Lat. shift`
                  )}
            </text>
          </g>

          {/* Forward velocity vector pointing UPWARD (front of travel, clear of Bitola dim) */}
          <line
            x1={CX}
            y1={36}
            x2={CX}
            y2={10}
            stroke="#2E7D32"
            strokeWidth={2}
            markerEnd="url(#pcArrowGreen)"
          />
          <rect x={CX + 8} y={14} width={82} height={13} fill="#FAFAFC" fillOpacity={0.92} />
          <text x={CX + 12} y={23.5} fontSize="8.2" fontWeight="700" fill="#15803D">
            {vStr}
          </text>

          {/* Boom width L & nozzle count CAD dim */}
          <CadDimH
            x1={boomLeftX}
            x2={boomRightX}
            y={234}
            anchorY1={168}
            anchorY2={168}
            label={`${lStr} · ${nozzleCount} ${t('bicos', 'nozzles')} (${eStr})`}
            active={activeField === 3}
          />

          {/* Track width dim clearly above front axle/hood */}
          <CadDimH
            x1={CX - halfTrackPx}
            x2={CX + halfTrackPx}
            y={58}
            anchorY1={82}
            anchorY2={82}
            label={trackStr}
            labelPlacement="above"
          />

          {/* CAD Dim: Tire width Wp on rear right wheel footprint */}
          <CadDimH
            x1={CX + halfTrackPx - tireWidthPx / 2}
            x2={CX + halfTrackPx + tireWidthPx / 2}
            y={248}
            anchorY1={214}
            anchorY2={214}
            label={tireStr}
            labelPlacement="below"
          />

          {/* Crop row spacing CAD dim across two adjacent rows on the right side */}
          {(() => {
            const topRows = computeCropRowPositions(CX - 190, CX + 190, rowStepPx, CX, halfTrackPx).filter(
              (rx) => rx >= CX + halfTrackPx + 24 && rx <= CX + 170
            );
            const rx1 = topRows.length >= 2 ? topRows[0] : CX + halfTrackPx + 30;
            const rx2 = topRows.length >= 2 ? topRows[1] : rx1 + rowStepPx;
            return (
              <g>
                <line x1={rx1} y1={72} x2={rx1} y2={112} stroke="#71717A" strokeWidth={0.75} />
                <line x1={rx2} y1={72} x2={rx2} y2={112} stroke="#71717A" strokeWidth={0.75} />
                {rx2 - rx1 >= 22 ? (
                  <line
                    x1={rx1 + 1.5}
                    y1={92}
                    x2={rx2 - 1.5}
                    y2={92}
                    stroke="#52525B"
                    strokeWidth={1.05}
                    markerStart="url(#pcArrowStartGray)"
                    markerEnd="url(#pcArrowGray)"
                  />
                ) : (
                  <g>
                    <line x1={rx1 - 10} y1={92} x2={rx1 - 1} y2={92} stroke="#52525B" strokeWidth={1.05} markerEnd="url(#pcArrowGray)" />
                    <line x1={rx2 + 10} y1={92} x2={rx2 + 1} y2={92} stroke="#52525B" strokeWidth={1.05} markerEnd="url(#pcArrowGray)" />
                    <line x1={rx1} y1={92} x2={rx2} y2={92} stroke="#52525B" strokeWidth={0.9} />
                  </g>
                )}
                <rect
                  x={(rx1 + rx2) / 2 - Math.max(30, (rx2 - rx1) / 2 + 16)}
                  y={76}
                  width={Math.max(60, rx2 - rx1 + 32)}
                  height={11}
                  fill="#FAFAFC"
                  fillOpacity={0.96}
                />
                <text x={(rx1 + rx2) / 2} y={84.5} textAnchor="middle" fontSize="8" fontWeight="700" fill="#1A1A1A">
                  {rowStr}
                </text>
              </g>
            );
          })()}

          {/* Target box */}
          <rect
            x={386}
            y={7}
            width={106}
            height={18}
            rx={2}
            fill="#FFFFFF"
            stroke="#2E7D32"
            strokeWidth={1}
          />
          <text x={439} y={19} textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#1A1A1A">
            {targetStr}
          </text>

          <text x={8} y={258} fontSize="6.7" fill="#6E6E7A">
            {schematicCaption}
          </text>

          <CalloutBadge x={CX - 22} y={23} num={2} active={activeField === 2} />
          <CalloutBadge x={CX + boomHalfPx * 0.58} y={148} num={3} active={activeField === 3} leaderTo={[CX + boomHalfPx * 0.58, 168]} />
          <CalloutBadge x={CX - boomHalfPx * 0.62} y={194} num={4} active={activeField === 4} />
        </g>
      )}

      {/* 1D. CALIBRAÇÃO — VISTA ISOMÉTRICA (APOIO VISUAL DINÂMICO, SEM COTA FINGINDO ESCALA) */}
      {screen === 'calibration' && calView === 'iso' && (
        <g>
          <rect
            x={8}
            y={7}
            width={264}
            height={16}
            rx={2}
            fill="#FFFFFF"
            stroke="#D4D4DC"
            strokeWidth={0.8}
          />
          <text x={14} y={18} fontSize="7.3" fontWeight="700" fill="#27272A">
            {t('VISTA ISOMÉTRICA (APOIO VISUAL)', 'ISOMETRIC VIEW (VISUAL)')} · {equipBadgeLabel}
          </text>

          {equipmentType === 'mountedTractor' ? (
            <MountedTractorIsometric
              cx={CX + 8}
              cyGround={Y_GROUND - 18}
              halfTrackPx={clamp(halfTrackPx * 0.85, 15, 51)}
              boomHalfPx={clamp(boomHalfPx * 0.92, 42, 138)}
              wzNozzle={plantHeightPx * 0.72 + boomHeightPx * 0.9}
              wzCanopy={plantHeightPx * 0.72}
              rowStepPx={clamp(rowStepPx * 0.85, 10, 51)}
              nozzleCount={nozzleCount}
              fanHalfWidth={mistHalfWidth}
              tireWidthPx={clamp(tireWidthPx * 0.85, 4.0, 31)}
              hasCrushingRisk={tireRisk}
              frontAxle={eixoDianteiro(0.85)}
            />
          ) : (
            <SelfPropelledIsometric
              cx={CX + 8}
              cyGround={Y_GROUND - 18}
              halfTrackPx={clamp(halfTrackPx * 0.85, 15, 51)}
              boomHalfPx={clamp(boomHalfPx * 0.92, 42, 138)}
              wzNozzle={plantHeightPx * 0.72 + boomHeightPx * 0.9}
              wzCanopy={plantHeightPx * 0.72}
              rowStepPx={clamp(rowStepPx * 0.85, 10, 51)}
              nozzleCount={nozzleCount}
              fanHalfWidth={mistHalfWidth}
              tireWidthPx={clamp(tireWidthPx * 0.85, 4.0, 31)}
              hasCrushingRisk={tireRisk}
            />
          )}

          {/* Visual parameter summary card (no fake CAD scale lines) */}
          <rect
            x={276}
            y={7}
            width={216}
            height={60}
            rx={2}
            fill="#FFFFFF"
            stroke={semDados ? '#A1A1AA' : algumRisco ? '#DC2626' : '#2E7D32'}
            strokeWidth={1}
          />
          <text x={282} y={18} fontSize="6.9" fontWeight="700" fill="#1A1A1A">
            {`${lStr} · ${nozzleCount} ${t('bicos', 'nozzles')} (${eStr})`}
          </text>
          <text x={282} y={29} fontSize="6.6" fill="#3F3F46">
            {`${hSoloStr} · ${hAlvoStr} · ${hPlantaStr}`}
          </text>
          <text x={282} y={40} fontSize="6.6" fill="#3F3F46">
            {`${trackStr} · ${rowStr} · ${tireStr}`}
          </text>
          <text
            x={282}
            y={51}
            fontSize="6.5"
            fontWeight="700"
            fill={semDados ? '#555562' : algumRisco ? '#DC2626' : '#15803D'}
          >
            {folgaTrator
              ? folgaTrator
              : !tireClearance
              ? semFolga
              : tireRisk
              ? t(`⚠ Sobreposição (E/D): ${overlapStr} cm · Risco de amassamento`, `⚠ Overlap (L/R): ${overlapStr} cm · Crushing risk`)
              : t(`✓ Folga mín. real (E/D): ${minClearStr} cm`, `✓ Actual min. clearance (L/R): ${minClearStr} cm`)}
          </text>
          <text x={282} y={61} fontSize="5.9" fill="#555562">
            {t('Hipótese: melhor deslocamento lateral (sem cota)', 'Hypothesis: best lateral shift (non-scaled)')}
          </text>

          <text x={8} y={258} fontSize="6.7" fill="#6E6E7A">
            {t(
              'Vista isométrica de apoio visual (elemento esquemático fora de escala; sem cota)',
              'Isometric visual support view (out-of-scale schematic element; no dimensions)'
            )}
          </text>
        </g>
      )}

      {/* 2. VELOCIDADE E CAPACIDADE (perfil lateral dinâmico para frente + pista) */}
      {screen === 'speedCapacity' && (
        <g>
          <CropCanopyRow ySoil={144} xStart={14} xEnd={486} step={rowStepPx} height={11} />
          <g className="travessia" style={{ '--de': `${44 - 218}px`, '--ate': `${394 - 218}px` } as React.CSSProperties}>
          <EquipmentSideProfile
            equipmentType={equipmentType}
            xCenter={218}
            yGround={144}
            scale={0.92}
            yNozzleTip={116}
            yCanopyTop={133}
            sideFanHalf={12}
          />
          </g>

          {/* Forward velocity arrow pointing RIGHT */}
          <line
            x1={296}
            y1={46}
            x2={382}
            y2={46}
            stroke="#2E7D32"
            strokeWidth={1.8}
            markerEnd="url(#pcArrowGreen)"
          />
          <text x={339} y={39} textAnchor="middle" fontSize="8" fontWeight="700" fill="#15803D">
            {vStr}
          </text>

          {/* Start & end stakes A - B */}
          <line x1={44} y1={118} x2={44} y2={156} stroke="#27272A" strokeWidth={1.8} />
          <polygon points="44,118 53,122 44,126" fill="#2E7D32" />
          <text x={36} y={118} fontSize="8" fontWeight="700" fill="#27272A">A</text>

          <line x1={394} y1={118} x2={394} y2={156} stroke="#27272A" strokeWidth={1.8} />
          <polygon points="394,118 403,122 394,126" fill="#2E7D32" />
          <text x={387} y={118} fontSize="8" fontWeight="700" fill="#27272A">B</text>

          <CadDimH
            x1={44}
            x2={394}
            y={162}
            label={
              dimensions.distanceM
                ? `${t('Pista medida', 'Course')} d = ${dimensions.distanceM}`
                : t('Pista medida d (m)', 'Measured course d (m)')
            }
            active={activeField === 1}
            labelPlacement="below"
          />

          {/* Stopwatch */}
          <g transform="translate(442, 62)">
            <rect x={-3} y={-17} width={6} height={3} fill="#3F3F46" />
            <circle cx={0} cy={0} r={14} fill="#FFFFFF" stroke="#27272A" strokeWidth={1.4} />
            <line className="ponteiro" x1={0} y1={0} x2={0} y2={-9} stroke="#2E7D32" strokeWidth={1.5} />
            <line x1={0} y1={0} x2={6} y2={3} stroke="#27272A" strokeWidth={1.2} />
            <text x={0} y={25} textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#27272A">
              {dimensions.timeSec ? `t = ${dimensions.timeSec}` : 't (s)'}
            </text>
          </g>

          {/* Lower panel: Top-down boom swath & headland turn efficiency */}
          <rect x={28} y={188} width={444} height={58} rx={2} fill="#FFFFFF" stroke="#D4D4DC" strokeWidth={1} />
          <rect
            x={46}
            y={195}
            width={340}
            height={18}
            fill="#2E7D32"
            fillOpacity={0.14}
            stroke="#2E7D32"
            strokeWidth={0.9}
            strokeDasharray="3 2"
          />
          <rect
            x={46}
            y={220}
            width={340}
            height={18}
            fill="#2E7D32"
            fillOpacity={0.07}
            stroke="#8C8C98"
            strokeWidth={0.8}
            strokeDasharray="3 2"
          />
          <line x1={142} y1={195} x2={142} y2={213} stroke="#2E7D32" strokeWidth={2.4} />
          <rect x={142} y={200} width={16} height={8} rx={1} fill="#3F3F46" />
          <line x1={162} y1={204} x2={216} y2={204} stroke="#2E7D32" strokeWidth={1.5} markerEnd="url(#pcArrowGreen)" />
          <text x={92} y={207} textAnchor="middle" fontSize="8" fontWeight="700" fill="#1A1A1A">
            {lStr}
          </text>

          <path
            d="M 386 204 C 424 204, 424 229, 386 229"
            fill="none"
            stroke="#52525B"
            strokeWidth={1.4}
            strokeDasharray="3 2"
            markerEnd="url(#pcArrowGray)"
          />
          <text x={428} y={220} fontSize="8" fontWeight="600" fill="#52525B">
            Ef%
          </text>

          <CalloutBadge x={312} y={162} num={1} active={activeField === 1} />
          <CalloutBadge x={410} y={48} num={2} active={activeField === 2} leaderTo={[428, 56]} />
          <CalloutBadge x={120} y={204} num={3} active={activeField === 3} />
          <CalloutBadge x={456} y={217} num={4} active={activeField === 4} />
        </g>
      )}

      {/* 3. BICOS — CLOSE-UP DETALHADO + BARRA */}
      {screen === 'nozzles' && (
        <g transform="translate(26, 16)">
          <rect x={14} y={14} width={176} height={192} rx={2} fill="#FFFFFF" stroke="#D4D4DC" strokeWidth={1} />
          <text x={102} y={28} textAnchor="middle" fontSize="7.4" fontWeight="700" fill="#52525B">
            {t('CORTE DO BICO LEQUE + MANÔMETRO', 'FLAT-FAN NOZZLE & GAUGE')}
          </text>

          <rect x={28} y={46} width={118} height={9} fill="#D4D4D8" stroke="#27272A" strokeWidth={1.1} />
          <line x1={30} y1={50.5} x2={144} y2={50.5} stroke="#2E7D32" strokeWidth={1.4} />

          <g transform="translate(148, 48)">
            <line x1={0} y1={4} x2={0} y2={16} stroke="#3F3F46" strokeWidth={2.5} />
            <circle cx={0} cy={0} r={16} fill="#FFFFFF" stroke="#27272A" strokeWidth={1.4} />
            <circle cx={0} cy={0} r={13} fill="#FAFAFC" stroke="#D4D4DC" strokeWidth={0.8} />
            {[-120, -60, 0, 60, 120].map((deg) => {
              const rad = ((deg - 90) * Math.PI) / 180;
              return (
                <line
                  key={deg}
                  x1={Math.cos(rad) * 9.5}
                  y1={Math.sin(rad) * 9.5}
                  x2={Math.cos(rad) * 12.5}
                  y2={Math.sin(rad) * 12.5}
                  stroke="#52525B"
                  strokeWidth={1}
                />
              );
            })}
            <line x1={0} y1={0} x2={7} y2={-6} stroke="#2E7D32" strokeWidth={1.6} />
            <circle cx={0} cy={0} r={2} fill="#27272A" />
            <text x={0} y={9} textAnchor="middle" fontSize="6" fontWeight="700" fill="#52525B">
              bar
            </text>
          </g>

          <rect x={76} y={55} width={24} height={24} fill="#E4E4E7" stroke="#27272A" strokeWidth={1.2} />
          <rect x={81} y={60} width={14} height={18} fill="#FFFFFF" stroke="#52525B" strokeWidth={0.9} />
          <line x1={81} y1={65} x2={95} y2={65} stroke="#8C8C98" strokeWidth={0.7} />
          <line x1={81} y1={70} x2={95} y2={70} stroke="#8C8C98" strokeWidth={0.7} />
          <line x1={81} y1={75} x2={95} y2={75} stroke="#8C8C98" strokeWidth={0.7} />

          <rect x={72} y={79} width={32} height={12} rx={1} fill={isoColorHex} stroke={capStroke} strokeWidth={1.1} />
          <line x1={78} y1={79} x2={78} y2={91} stroke={capStroke} strokeWidth={0.9} />
          <line x1={98} y1={79} x2={98} y2={91} stroke={capStroke} strokeWidth={0.9} />

          <rect x={81} y={91} width={14} height={8} fill="#3F3F46" stroke="#18181B" strokeWidth={1} />
          <ellipse cx={88} cy={99} rx={3} ry={1.2} fill="#18181B" />

          <SprayFanWithDroplets x={88} yTop={100} yBottom={186} halfWidth={closeUpFanHalf} highlight />
          <path
            d={`M ${88 - Math.round(closeUpFanHalf * 0.42)} 136 A 36 36 0 0 0 ${88 + Math.round(closeUpFanHalf * 0.42)} 136`}
            fill="none"
            stroke="#52525B"
            strokeWidth={0.9}
          />
          <text x={88} y={149} textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#256428">
            {fanAngle}°
          </text>
          <text x={36} y={74} fontSize="7" fill="#52525B">{t('Filtro', 'Strainer')}</text>
          <text x={36} y={88} fontSize="7" fill="#2E7D32" fontWeight="600">{t('Capa', 'Cap')}</text>
          <text x={36} y={99} fontSize="7" fill="#1A1A1A" fontWeight="600">{t('Ponta', 'Tip')}</text>

          <CropCanopyRow ySoil={196} xStart={202} xEnd={434} step={rowStepPx} height={13} />

          <line x1={210} y1={24} x2={210} y2={42} stroke="#52525B" strokeWidth={0.9} />
          <line x1={430} y1={24} x2={430} y2={42} stroke="#52525B" strokeWidth={0.9} />
          <line
            x1={213}
            y1={30}
            x2={427}
            y2={30}
            stroke="#52525B"
            strokeWidth={1.1}
            markerStart="url(#pcArrowStartGray)"
            markerEnd="url(#pcArrowGray)"
          />
          <text x={320} y={24} textAnchor="middle" fontSize="8" fontWeight="700" fill="#1A1A1A">
            {lStr} ({nozzleCount} {t('bicos', 'nozzles')})
          </text>

          <TrussedSprayBoom
            xStart={210}
            xEnd={430}
            yTop={48}
            height={10}
            nozzleXs={[234, 288, 342, 396]}
            sprayBottomY={186}
            fanHalfWidth={26}
            skipFanIndices={[2]}
            highlightIndex={2}
          />

          <line
            x1={236}
            y1={76}
            x2={286}
            y2={76}
            stroke="#52525B"
            strokeWidth={1}
            markerStart="url(#pcArrowStartGray)"
            markerEnd="url(#pcArrowGray)"
          />
          <text x={261} y={88} textAnchor="middle" fontSize="7.5" fontWeight="600" fill="#3F3F46">
            {eStr}
          </text>

          <line x1={212} y1={136} x2={270} y2={136} stroke="#2E7D32" strokeWidth={1.6} markerEnd="url(#pcArrowGreen)" />
          <text x={241} y={130} textAnchor="middle" fontSize="8" fontWeight="700" fill="#2E7D32">
            {vStr}
          </text>

          <g transform="translate(342, 69)">
            <polygon points="0,0 -7,26 7,26" fill="#2E7D32" fillOpacity={0.22} stroke="#2E7D32" strokeWidth={0.9} />
            <rect x={-11} y={26} width={22} height={28} fill="#FFFFFF" stroke="#27272A" strokeWidth={1.2} />
            <rect x={-10} y={36} width={20} height={17} fill="#2E7D32" fillOpacity={0.25} />
            <text x={0} y={64} textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#2E7D32">
              q_med
            </text>
          </g>

          <rect x={352} y={146} width={82} height={18} rx={2} fill="#FFFFFF" stroke="#52525B" strokeWidth={1} />
          <text x={393} y={158} textAnchor="middle" fontSize="7.3" fontWeight="700" fill="#1A1A1A">
            {targetStr}
          </text>

          <CalloutBadge x={393} y={133} num={1} active={activeField === 1} leaderTo={[393, 146]} />
          <CalloutBadge x={241} y={152} num={2} active={activeField === 2} />
          <CalloutBadge x={261} y={102} num={3} active={activeField === 3} />
          <CalloutBadge x={398} y={30} num={4} active={activeField === 4} />
          <CalloutBadge x={128} y={96} num={5} active={activeField === 5} leaderTo={[98, 95]} />
          <CalloutBadge x={174} y={72} num={6} active={activeField === 6} leaderTo={[158, 58]} />
          <CalloutBadge x={174} y={48} num={7} active={activeField === 7} leaderTo={[164, 48]} />
          <CalloutBadge x={376} y={109} num={8} active={activeField === 8} leaderTo={[353, 109]} />
        </g>
      )}

      {/* 4. DILUIÇÃO E TANQUE */}
      {screen === 'dilutionTank' && (
        <g transform="translate(30, 16)">
          <g transform="translate(24, 34)">
            <rect x={0} y={10} width={44} height={54} rx={3} fill="#FFFFFF" stroke="#2E7D32" strokeWidth={1.4} />
            <rect x={14} y={2} width={16} height={8} rx={1} fill="#2E7D32" />
            <rect x={2} y={34} width={40} height={28} rx={1.5} fill="#2E7D32" fillOpacity={0.22} />
            <text x={22} y={26} textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#1A1A1A">
              {t('DOSADOR', 'DOSER')}
            </text>
            <path d="M 44 26 L 108 42" stroke="#2E7D32" strokeWidth={1.6} strokeDasharray="3 2" markerEnd="url(#pcArrowGreen)" />
          </g>

          <g transform="translate(120, 14)">
            <path d="M 0 12 L 42 12 L 42 28" fill="none" stroke="#3F3F46" strokeWidth={3} />
            <rect x={14} y={6} width={12} height={12} rx={1} fill="#E4E4E7" stroke="#27272A" strokeWidth={1} />
            <line x1={12} y1={6} x2={28} y2={6} stroke="#2E7D32" strokeWidth={2} />
            <text x={-4} y={10} textAnchor="end" fontSize="7.5" fontWeight="600" fill="#52525B">
              {t('Água', 'Water')}
            </text>
          </g>

          <g transform="translate(116, 42)">
            <rect x={42} y={-8} width={36} height={8} rx={1.5} fill="#52525B" stroke="#27272A" strokeWidth={1.1} />
            <rect x={0} y={0} width={124} height={116} rx={6} fill="#FFFFFF" stroke="#27272A" strokeWidth={1.6} />
            <rect x={2} y={38} width={120} height={76} rx={4} fill="#2E7D32" fillOpacity={0.16} />
            <line x1={2} y1={38} x2={122} y2={38} stroke="#2E7D32" strokeWidth={1.4} />
            <line x1={58} y1={0} x2={58} y2={100} stroke="#3F3F46" strokeWidth={1.5} />
            <ellipse cx={58} cy={70} rx={18} ry={4} fill="#D4D4D8" stroke="#3F3F46" strokeWidth={1} />
            <ellipse cx={58} cy={98} rx={22} ry={5} fill="#D4D4D8" stroke="#3F3F46" strokeWidth={1} />
            <rect x={106} y={14} width={9} height={88} fill="#F4F4F5" stroke="#52525B" strokeWidth={0.9} />
            {[30, 50, 70, 90].map((gy) => (
              <line key={gy} x1={106} y1={gy} x2={115} y2={gy} stroke="#52525B" strokeWidth={0.8} />
            ))}
            <text x={58} y={24} textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#27272A">
              {t('TANQUE DE CALDA (L)', 'SPRAY TANK (L)')}
            </text>
          </g>

          <path d="M 174 158 L 174 176 L 236 176" fill="none" stroke="#27272A" strokeWidth={2.2} />
          <circle cx={246} cy={176} r={9} fill="#E4E4E7" stroke="#27272A" strokeWidth={1.3} />
          <circle cx={246} cy={176} r={3.5} fill="#2E7D32" />
          <text x={246} y={196} textAnchor="middle" fontSize="7.5" fontWeight="600" fill="#52525B">
            {t('Bomba', 'Pump')}
          </text>
          <path d="M 246 167 L 246 72 L 240 72" fill="none" stroke="#8C8C98" strokeWidth={1.2} strokeDasharray="3 2" />
          <path d="M 255 176 L 298 176 L 298 122 L 320 122" fill="none" stroke="#2E7D32" strokeWidth={1.8} markerEnd="url(#pcArrowGreen)" />

          <TrussedSprayBoom
            xStart={312}
            xEnd={422}
            yTop={114}
            height={8}
            nozzleXs={[328, 366, 404]}
            sprayBottomY={164}
            fanHalfWidth={18}
          />
          <CropCanopyRow ySoil={174} xStart={304} xEnd={426} step={20} height={11} />

          <g transform="translate(292, 24)">
            <rect x={0} y={0} width={128} height={68} rx={2} fill="#FFFFFF" stroke="#52525B" strokeWidth={1.2} />
            <line x1={0} y1={22} x2={128} y2={22} stroke="#E2E2E8" strokeWidth={1} />
            <line x1={0} y1={45} x2={128} y2={45} stroke="#E2E2E8" strokeWidth={1} />
            <line x1={42} y1={0} x2={42} y2={68} stroke="#E2E2E8" strokeWidth={1} />
            <line x1={85} y1={0} x2={85} y2={68} stroke="#E2E2E8" strokeWidth={1} />
            <rect x={16} y={24} width={96} height={20} fill="#FFFFFF" fillOpacity={0.92} />
            <text x={64} y={38} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#2E7D32">
              {t('ÁREA (ha)', 'AREA (ha)')}
            </text>
          </g>

          <CalloutBadge x={46} y={114} num={1} active={activeField === 1} leaderTo={[46, 98]} />
          <CalloutBadge x={366} y={196} num={2} active={activeField === 2} leaderTo={[366, 162]} />
          <CalloutBadge x={286} y={58} num={3} active={activeField === 3} />
          <CalloutBadge x={178} y={192} num={4} active={activeField === 4} leaderTo={[178, 158]} />
        </g>
      )}

      {/* 5. CLIMA E DELTA T */}
      {screen === 'weatherDeltaT' && (
        <g transform="translate(30, 16)">
          <g transform="translate(36, 18)">
            <rect x={0} y={0} width={174} height={94} rx={2} fill="#FFFFFF" stroke="#D4D4DC" strokeWidth={1} />
            <line x1={82} y1={22} x2={82} y2={84} stroke="#3F3F46" strokeWidth={2} />
            <line x1={82} y1={68} x2={68} y2={88} stroke="#52525B" strokeWidth={1.3} />
            <line x1={82} y1={68} x2={96} y2={88} stroke="#52525B" strokeWidth={1.3} />
            <line x1={46} y1={34} x2={122} y2={34} stroke="#3F3F46" strokeWidth={1.5} />

            <g transform="translate(48, 36)">
              {[0, 5, 10, 15, 20].map((py) => (
                <rect key={py} x={-10} y={py} width={20} height={3} rx={1} fill="#E4E4E7" stroke="#52525B" strokeWidth={0.7} />
              ))}
              <text x={0} y={35} textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#1A1A1A">
                T (°C) / UR%
              </text>
            </g>

            <g transform="translate(122, 22)">
              <line x1={0} y1={0} x2={0} y2={12} stroke="#3F3F46" strokeWidth={1.2} />
              <line x1={-12} y1={2} x2={12} y2={2} stroke="#3F3F46" strokeWidth={1.1} />
              <circle cx={-12} cy={2} r={3} fill="#2E7D32" />
              <circle cx={12} cy={2} r={3} fill="#2E7D32" />
              <circle cx={0} cy={-2} r={2.5} fill="#52525B" />
              <text x={0} y={24} textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#2E7D32">
                {t('Vento', 'Wind')}
              </text>
            </g>

            <rect x={14} y={76} width={146} height={14} rx={1} fill="#F6F6F8" stroke="#E2E2E8" strokeWidth={0.8} />
            <text x={87} y={86} textAnchor="middle" fontSize="7.5" fontWeight="600" fill="#3F3F46">
              ΔT = T − Tw  (P = f(alt.))
            </text>
          </g>

          <g transform="translate(222, 22)">
            <path d="M0,16 L84,16 C96,16 96,6 86,6" fill="none" stroke="#52525B" strokeWidth={1.3} />
            <path d="M8,28 L94,28 C106,28 106,38 96,38" fill="none" stroke="#52525B" strokeWidth={1.3} />
            <line x1={0} y1={22} x2={72} y2={22} stroke="#2E7D32" strokeWidth={1.6} markerEnd="url(#pcArrowGreen)" />
          </g>

          <g transform="translate(332, 18)">
            <rect x={0} y={0} width={92} height={74} rx={2} fill="#FFFFFF" stroke="#D4D4DC" strokeWidth={1} />
            <polygon points="8,62 32,26 52,40 74,18 86,62" fill="#ECE8DF" stroke="#52525B" strokeWidth={1.2} />
            <line x1={74} y1={18} x2={74} y2={62} stroke="#2E7D32" strokeWidth={1.2} strokeDasharray="2 1.5" />
            <text x={46} y={12} textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#1A1A1A">
              {t('Altitude (m)', 'Altitude (m)')}
            </text>
          </g>

          <TrussedSprayBoom
            xStart={36}
            xEnd={404}
            yTop={124}
            height={9}
            nozzleXs={[84, 166, 248, 330]}
            sprayBottomY={184}
            fanHalfWidth={34}
          />
          <circle cx={292} cy={146} r={1.3} fill="#D97706" fillOpacity={0.7} />
          <circle cx={306} cy={142} r={1.1} fill="#D97706" fillOpacity={0.6} />
          <circle cx={376} cy={150} r={1.3} fill="#D97706" fillOpacity={0.7} />
          <circle cx={392} cy={144} r={1.1} fill="#D97706" fillOpacity={0.6} />

          <CropCanopyRow ySoil={194} xStart={14} xEnd={426} step={22} height={14} />

          <CalloutBadge x={24} y={56} num={1} active={activeField === 1} leaderTo={[62, 56]} />
          <CalloutBadge x={106} y={56} num={2} active={activeField === 2} leaderTo={[88, 56]} />
          <CalloutBadge x={264} y={66} num={3} active={activeField === 3} leaderTo={[252, 46]} />
          <CalloutBadge x={378} y={102} num={4} active={activeField === 4} leaderTo={[378, 86]} />
        </g>
      )}

      {/* 6. SIMULAÇÃO DA OPERAÇÃO */}
      {screen === 'operationSim' && (
        <g transform="translate(30, 16)">
          <g transform="translate(16, 44)">
            <rect x={0} y={0} width={92} height={54} rx={2} fill="#FFFFFF" stroke="#27272A" strokeWidth={1.3} />
            <rect x={6} y={7} width={54} height={28} rx={2} fill="#2E7D32" fillOpacity={0.14} stroke="#2E7D32" strokeWidth={1} />
            <text x={33} y={24} textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#2E7D32">
              {t('APOIO', 'NURSE')}
            </text>
            <rect x={64} y={13} width={22} height={22} rx={1} fill="#E4E4E7" stroke="#27272A" strokeWidth={1} />
            <circle cx={20} cy={54} r={6} fill="#3F3F46" />
            <circle cx={72} cy={54} r={6} fill="#3F3F46" />
            <text x={46} y={72} textAnchor="middle" fontSize="7.5" fontWeight="600" fill="#3F3F46">
              {t('Reabastecimento', 'Refill point')}
            </text>
          </g>

          <path
            d="M 108 66 C 134 66, 134 86, 152 86"
            fill="none"
            stroke="#2E7D32"
            strokeWidth={1.6}
            strokeDasharray="3 2"
            markerEnd="url(#pcArrowGreen)"
          />

          <g transform="translate(154, 18)">
            <rect x={0} y={0} width={268} height={178} rx={2} fill="#FFFFFF" stroke="#27272A" strokeWidth={1.4} />
            <rect x={2} y={2} width={24} height={174} fill="#F4F4F5" />
            <rect x={242} y={2} width={24} height={174} fill="#F4F4F5" />
            <line x1={26} y1={2} x2={26} y2={176} stroke="#D4D4DC" strokeWidth={1} strokeDasharray="3 2" />
            <line x1={242} y1={2} x2={242} y2={176} stroke="#D4D4DC" strokeWidth={1} strokeDasharray="3 2" />

            {[24, 42, 60, 78, 96, 114, 132, 150, 166].map((ry) => (
              <line key={ry} x1={28} y1={ry} x2={240} y2={ry} stroke="#E4E4E7" strokeWidth={1} />
            ))}

            {anima && (
              <g clipPath="url(#pcTalhaoAplicado)">
                {/* Só dentro das passadas: na manobra de cabeceira não há aplicação */}
                <clipPath id="pcTalhaoAplicado"><rect x={26} y={2} width={216} height={174} /></clipPath>
                <path d={ROTA_TALHAO} pathLength={1} className="faixa-aplicada" fill="none" stroke="#2E7D32" strokeOpacity={0.3} strokeWidth={26} />
              </g>
            )}
            <rect x={26} y={20} width={216} height={26} fill="#2E7D32" fillOpacity={anima ? 0 : 0.14} stroke="#2E7D32" strokeWidth={0.8} strokeDasharray="3 2" />
            <rect x={26} y={54} width={216} height={26} fill="#2E7D32" fillOpacity={anima ? 0 : 0.14} stroke="#2E7D32" strokeWidth={0.8} strokeDasharray="3 2" />
            <rect x={26} y={88} width={216} height={26} fill="#F6F6F8" fillOpacity={anima ? 0 : 1} stroke="#A1A1AA" strokeWidth={0.8} strokeDasharray="3 2" />
            <rect x={26} y={122} width={216} height={26} fill="#F6F6F8" fillOpacity={anima ? 0 : 1} stroke="#A1A1AA" strokeWidth={0.8} strokeDasharray="3 2" />

            <path d="M 242 33 C 260 33, 260 67, 242 67" fill="none" stroke="#52525B" strokeWidth={1.2} markerEnd="url(#pcArrowGray)" />
            <path d="M 26 67 C 8 67, 8 101, 26 101" fill="none" stroke="#52525B" strokeWidth={1.2} strokeDasharray="2 2" />

            {anima && (
              <g className="maquina-rota" style={{ offsetPath: `path('${ROTA_TALHAO}')` }}>
                <line x1={-12} y1={-13} x2={-12} y2={13} stroke="#2E7D32" strokeWidth={2.6} />
                <rect x={-12} y={-7} width={24} height={14} rx={2} fill="#FFFFFF" stroke="#27272A" strokeWidth={1.3} />
                <rect x={-8} y={-4} width={11} height={8} rx={1} fill="#2E7D32" fillOpacity={0.28} />
              </g>
            )}
            {!anima && <g transform="translate(106, 67)">
              <line x1={0} y1={-14} x2={0} y2={14} stroke="#2E7D32" strokeWidth={2.6} />
              <rect x={0} y={-7} width={24} height={14} rx={2} fill="#FFFFFF" stroke="#27272A" strokeWidth={1.3} />
              <rect x={4} y={-4} width={11} height={8} rx={1} fill="#2E7D32" fillOpacity={0.28} />
              <line x1={27} y1={0} x2={68} y2={0} stroke="#2E7D32" strokeWidth={1.6} markerEnd="url(#pcArrowGreen)" />
              <text x={48} y={-6} textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#2E7D32">
                Ce (ha/h)
              </text>
            </g>}

            <text x={228} y={14} textAnchor="end" fontSize="8" fontWeight="700" fill="#1A1A1A">
              {t('Talhão (ha)', 'Field (ha)')}
            </text>
            <text x={134} y={168} textAnchor="middle" fontSize="8" fontWeight="600" fill="#52525B">
              {t('Volume de calda (L/ha)', 'Spray volume (L/ha)')}
            </text>
          </g>

          <CalloutBadge x={402} y={32} num={1} active={activeField === 1} />
          <CalloutBadge x={208} y={184} num={2} active={activeField === 2} />
          <CalloutBadge x={264} y={114} num={3} active={activeField === 3} leaderTo={[268, 92]} />
          <CalloutBadge x={346} y={85} num={4} active={activeField === 4} />
          <CalloutBadge x={62} y={144} num={5} active={activeField === 5} leaderTo={[62, 122]} />
        </g>
      )}

      {/* 7. DRONE PULVERIZADOR — HEXACÓPTERO 6 ROTORES (FRONTAL, LATERAL, SUPERIOR, ISOMÉTRICA) */}
      {screen === 'droneSprayer' && (calView === 'front' || calView === 'rear') && (
        <g>
          {/* Header tag */}
          <rect
            x={8}
            y={7}
            width={168}
            height={16}
            rx={2}
            fill="#FFFFFF"
            stroke="#D4D4DC"
            strokeWidth={0.8}
          />
          <text x={14} y={18} fontSize="7.3" fontWeight="700" fill="#27272A">
            {t('RPA HEXACÓPTERO · VISTA FRONTAL', 'HEXACOPTER RPA · FRONT VIEW')}
          </text>

          {/* Soil horizon + individual botanical crop plants */}
          <CropCanopyRow
            ySoil={Y_GROUND}
            xStart={72}
            xEnd={428}
            step={rowStepPx}
            height={clamp(plantHeightM * 24, 10, 34)}
            cx={CX}
          />

          {/* Sculpted 6-rotor Hexacopter scaled to swath & flight height */}
          <SprayDroneHexacopter
            cx={CX}
            yCenter={yDroneCenter}
            swathHalfPx={droneSwathHalfPx}
            yCanopyTop={yDroneCanopyTop}
            atomizerCount={droneAtomizers}
            highlightFans={activeField === 3}
          />

          {/* Flight speed CAD badge (frontal view — no sideways arrow) */}
          <rect
            x={8}
            y={30}
            width={88}
            height={17}
            rx={2}
            fill="#FFFFFF"
            stroke="#2E7D32"
            strokeWidth={0.9}
          />
          <text x={52} y={41.5} textAnchor="middle" fontSize="7.6" fontWeight="700" fill="#15803D">
            {dimensions.droneSpeedKmh ? `v = ${dimensions.droneSpeedKmh}` : 'v (km/h)'}
          </text>

          {/* Left Outside Vertical CAD Dim: h solo (voo + planta) */}
          <CadDimV
            x={64}
            y1={yDroneCenter + 40}
            y2={Y_GROUND}
            anchorX1={CX - droneSwathHalfPx * 0.72}
            anchorX2={72}
            label={`${t('h solo', 'ground')} ${droneGroundStr}`}
            labelSide="left"
          />

          {/* Right Outside Vertical CAD Dims: Flight height above canopy & Plant height */}
          <CadDimV
            x={430}
            y1={yDroneCenter + 40}
            y2={yDroneCanopyTop}
            anchorX1={CX + droneSwathHalfPx * 0.72}
            anchorX2={412}
            label={
              dimensions.droneFlightHeightM
                ? `${t('h voo', 'flight h')} ${dimensions.droneFlightHeightM}`
                : t('h voo (m)', 'flight h')
            }
            labelSide="right"
          />
          <CadDimV
            x={430}
            y1={yDroneCanopyTop}
            y2={Y_GROUND}
            anchorX1={412}
            anchorX2={412}
            label={hPlantaStr}
            labelSide="right"
          />

          {/* Bottom CAD Dim: Effective Swath Width */}
          <CadDimH
            x1={CX - droneSwathHalfPx}
            x2={CX + droneSwathHalfPx}
            y={243}
            anchorY1={yDroneCanopyTop}
            anchorY2={yDroneCanopyTop}
            label={
              dimensions.droneSwathM
                ? `${t('Faixa efetiva', 'Swath')} = ${dimensions.droneSwathM}`
                : t('Faixa efetiva (m)', 'Effective swath (m)')
            }
            active={activeField === 3}
          />

          {/* Explicit Crop Row Spacing CAD Dim (right of swath) */}
          <g>
            <line x1={droneRowDimX1} y1={Y_GROUND} x2={droneRowDimX1} y2={247} stroke="#71717A" strokeWidth={0.75} />
            <line x1={droneRowDimX2} y1={Y_GROUND} x2={droneRowDimX2} y2={247} stroke="#71717A" strokeWidth={0.75} />
            {droneRowDimX2 - droneRowDimX1 >= 22 ? (
              <line
                x1={droneRowDimX1 + 1.5}
                y1={243}
                x2={droneRowDimX2 - 1.5}
                y2={243}
                stroke="#52525B"
                strokeWidth={1.05}
                markerStart="url(#pcArrowStartGray)"
                markerEnd="url(#pcArrowGray)"
              />
            ) : (
              <g>
                <line x1={droneRowDimX1 - 10} y1={243} x2={droneRowDimX1 - 1} y2={243} stroke="#52525B" strokeWidth={1.05} markerEnd="url(#pcArrowGray)" />
                <line x1={droneRowDimX2 + 10} y1={243} x2={droneRowDimX2 + 1} y2={243} stroke="#52525B" strokeWidth={1.05} markerEnd="url(#pcArrowGray)" />
                <line x1={droneRowDimX1} y1={243} x2={droneRowDimX2} y2={243} stroke="#52525B" strokeWidth={0.9} />
              </g>
            )}
            <rect x={droneRowDimX1 - 14} y={248} width={Math.max(54, droneRowDimX2 - droneRowDimX1 + 28)} height={11} fill="#FAFAFC" fillOpacity={0.94} />
            <text x={(droneRowDimX1 + droneRowDimX2) / 2} y={256} textAnchor="middle" fontSize="8" fontWeight="700" fill="#1A1A1A">
              {rowStr}
            </text>
          </g>

          {/* Target volume + tank capacity badges (top-right) */}
          <rect
            x={368}
            y={7}
            width={124}
            height={18}
            rx={2}
            fill="#FFFFFF"
            stroke="#2E7D32"
            strokeWidth={1}
          />
          <text x={430} y={19} textAnchor="middle" fontSize="7.3" fontWeight="700" fill="#1A1A1A">
            {dimensions.droneTargetVolLHa
              ? `${t('Alvo', 'Target')}: ${dimensions.droneTargetVolLHa}`
              : t('Alvo: V (L/ha)', 'Target: V (L/ha)')}
          </text>

          <text x={8} y={258} fontSize="6.7" fill="#6E6E7A">
            {t(
              'Drone esquemático (6 rotores); altura de voo e faixa efetiva proporcionais às cotas',
              'Schematic 6-rotor drone; flight height & swath proportional to dimensions'
            )}
          </text>

          {/* Callouts 1..4 */}
          <CalloutBadge x={430} y={38} num={1} active={activeField === 1} leaderTo={[430, 25]} />
          <CalloutBadge x={110} y={38.5} num={2} active={activeField === 2} leaderTo={[96, 38.5]} />
          <CalloutBadge x={CX - droneSwathHalfPx + 18} y={243} num={3} active={activeField === 3} />
          <CalloutBadge x={CX - 46} y={yDroneCenter + 22} num={4} active={activeField === 4} leaderTo={[CX - 25, yDroneCenter + 22]} />
        </g>
      )}

      {screen === 'droneSprayer' && calView === 'side' && (
        <g>
          <rect x={8} y={7} width={172} height={16} rx={2} fill="#FFFFFF" stroke="#D4D4DC" strokeWidth={0.8} />
          <text x={14} y={18} fontSize="7.3" fontWeight="700" fill="#27272A">
            {t('RPA HEXACÓPTERO · VISTA LATERAL', 'HEXACOPTER RPA · SIDE VIEW')}
          </text>

          <CropCanopyRow
            ySoil={Y_GROUND}
            xStart={18}
            xEnd={482}
            step={rowStepPx}
            height={clamp(plantHeightM * 24, 10, 34)}
            rola
          />

          <SprayDroneSide
            cx={250}
            yCenter={yDroneCenter}
            yCanopyTop={yDroneCanopyTop}
            sideFanHalf={clamp(droneFlightPx * 0.45, 16, 36)}
            highlightFans={activeField === 3}
          />

          {/* Forward velocity vector pointing RIGHT */}
          <line x1={328} y1={62} x2={416} y2={62} stroke="#2E7D32" strokeWidth={2} markerEnd="url(#pcArrowGreen)" />
          <rect x={334} y={45} width={76} height={13} fill="#FAFAFC" fillOpacity={0.92} />
          <text x={372} y={54.5} textAnchor="middle" fontSize="8.3" fontWeight="700" fill="#15803D">
            {dimensions.droneSpeedKmh ? `v = ${dimensions.droneSpeedKmh}` : 'v (km/h)'}
          </text>

          {/* Left vertical CAD dims: h voo, h planta, h solo */}
          <CadDimV
            x={76}
            y1={yDroneCenter + 40}
            y2={Y_GROUND}
            anchorX1={240}
            anchorX2={240}
            label={`${t('h solo', 'ground')} ${droneGroundStr}`}
            labelSide="left"
          />
          <CadDimV
            x={146}
            y1={yDroneCenter + 40}
            y2={yDroneCanopyTop}
            anchorX1={240}
            anchorX2={240}
            label={
              dimensions.droneFlightHeightM
                ? `${t('h voo', 'flight h')} ${dimensions.droneFlightHeightM}`
                : t('h voo (m)', 'flight h')
            }
            labelSide="left"
          />
          <CadDimV
            x={146}
            y1={yDroneCanopyTop}
            y2={Y_GROUND}
            anchorX1={240}
            anchorX2={240}
            label={hPlantaStr}
            labelSide="left"
          />

          {/* Bottom CAD dim: schematic spray bar offset behind drone CG */}
          <CadDimH
            x1={240}
            x2={250}
            y={235}
            anchorY1={yDroneCenter + 46}
            anchorY2={yDroneCenter + 42}
            label={t('barra atrás CG (esquem.)', 'rear bar offset (schem.)')}
            labelPlacement="below"
          />

          <rect x={368} y={7} width={124} height={18} rx={2} fill="#FFFFFF" stroke="#2E7D32" strokeWidth={1} />
          <text x={430} y={19} textAnchor="middle" fontSize="7.3" fontWeight="700" fill="#1A1A1A">
            {dimensions.droneTargetVolLHa ? `${t('Alvo', 'Target')}: ${dimensions.droneTargetVolLHa}` : t('Alvo: V (L/ha)', 'Target: V (L/ha)')}
          </text>

          <text x={8} y={258} fontSize="6.7" fill="#6E6E7A">
            {t('Perfil esquemático do drone; altura de voo proporcional à cota', 'Schematic drone profile; flight height proportional to dimension')}
          </text>

          <CalloutBadge x={430} y={36} num={1} active={activeField === 1} leaderTo={[430, 25]} />
          <CalloutBadge x={432} y={62} num={2} active={activeField === 2} />
          <CalloutBadge x={204} y={yDroneCenter + 22} num={4} active={activeField === 4} leaderTo={[228, yDroneCenter + 22]} />
        </g>
      )}

      {screen === 'droneSprayer' && calView === 'top' && (
        <g>
          <rect x={8} y={7} width={196} height={16} rx={2} fill="#FFFFFF" stroke="#D4D4DC" strokeWidth={0.8} />
          <text x={14} y={18} fontSize="7.3" fontWeight="700" fill="#27272A">
            {t('RPA HEXACÓPTERO · VISTA SUPERIOR', 'HEXACOPTER RPA · TOP VIEW')}
          </text>

          <SprayDroneTop
            cx={CX}
            yDrone={104}
            yBottom={214}
            swathHalfPx={droneSwathHalfPx}
            atomizerCount={droneAtomizers}
            rowStepPx={rowStepPx}
          />

          {/* Forward velocity vector pointing UPWARD */}
          <line x1={CX} y1={52} x2={CX} y2={14} stroke="#2E7D32" strokeWidth={2} markerEnd="url(#pcArrowGreen)" />
          <rect x={CX + 8} y={18} width={86} height={13} fill="#FAFAFC" fillOpacity={0.92} />
          <text x={CX + 12} y={27.5} fontSize="8.2" fontWeight="700" fill="#15803D">
            {dimensions.droneSpeedKmh ? `v = ${dimensions.droneSpeedKmh}` : 'v (km/h)'}
          </text>

          {/* Swath width + atomizers CAD dim */}
          <CadDimH
            x1={CX - droneSwathHalfPx}
            x2={CX + droneSwathHalfPx}
            y={234}
            anchorY1={118}
            anchorY2={118}
            label={`${
              dimensions.droneSwathM
                ? `${t('Faixa', 'Swath')} = ${dimensions.droneSwathM}`
                : t('Faixa efetiva', 'Effective swath')
            } · ${Math.max(4, Math.min(12, droneAtomizers <= 2 ? 6 : droneAtomizers * 2))} ${t('bicos', 'nozzles')}`}
            active={activeField === 3}
          />

          {/* Crop row spacing CAD dim across two adjacent rows on the right side */}
          {(() => {
            const topRows = computeCropRowPositions(CX - 190, CX + 190, rowStepPx, CX).filter(
              (rx) => rx >= CX + 44 && rx <= CX + 178
            );
            const rx1 = topRows.length >= 2 ? topRows[0] : CX + 64;
            const rx2 = topRows.length >= 2 ? topRows[1] : rx1 + rowStepPx;
            return (
              <g>
                <line x1={rx1} y1={134} x2={rx1} y2={176} stroke="#71717A" strokeWidth={0.75} />
                <line x1={rx2} y1={134} x2={rx2} y2={176} stroke="#71717A" strokeWidth={0.75} />
                {rx2 - rx1 >= 22 ? (
                  <line
                    x1={rx1 + 1.5}
                    y1={155}
                    x2={rx2 - 1.5}
                    y2={155}
                    stroke="#52525B"
                    strokeWidth={1.05}
                    markerStart="url(#pcArrowStartGray)"
                    markerEnd="url(#pcArrowGray)"
                  />
                ) : (
                  <g>
                    <line x1={rx1 - 10} y1={155} x2={rx1 - 1} y2={155} stroke="#52525B" strokeWidth={1.05} markerEnd="url(#pcArrowGray)" />
                    <line x1={rx2 + 10} y1={155} x2={rx2 + 1} y2={155} stroke="#52525B" strokeWidth={1.05} markerEnd="url(#pcArrowGray)" />
                    <line x1={rx1} y1={155} x2={rx2} y2={155} stroke="#52525B" strokeWidth={0.9} />
                  </g>
                )}
                <rect
                  x={(rx1 + rx2) / 2 - Math.max(30, (rx2 - rx1) / 2 + 16)}
                  y={138}
                  width={Math.max(60, rx2 - rx1 + 32)}
                  height={11}
                  fill="#FAFAFC"
                  fillOpacity={0.96}
                />
                <text x={(rx1 + rx2) / 2} y={146.5} textAnchor="middle" fontSize="8" fontWeight="700" fill="#1A1A1A">
                  {rowStr}
                </text>
              </g>
            );
          })()}

          <rect x={368} y={7} width={124} height={18} rx={2} fill="#FFFFFF" stroke="#2E7D32" strokeWidth={1} />
          <text x={430} y={19} textAnchor="middle" fontSize="7.3" fontWeight="700" fill="#1A1A1A">
            {dimensions.droneTargetVolLHa ? `${t('Alvo', 'Target')}: ${dimensions.droneTargetVolLHa}` : t('Alvo: V (L/ha)', 'Target: V (L/ha)')}
          </text>

          <text x={8} y={258} fontSize="6.7" fill="#6E6E7A">
            {t('Planta esquemática; faixa efetiva e fileiras proporcionais às cotas', 'Schematic top view; effective swath & crop rows proportional to dimensions')}
          </text>

          <CalloutBadge x={CX - 22} y={28} num={2} active={activeField === 2} />
          <CalloutBadge x={CX - droneSwathHalfPx + 18} y={234} num={3} active={activeField === 3} />
        </g>
      )}

      {screen === 'droneSprayer' && calView === 'iso' && (
        <g>
          <rect x={8} y={7} width={210} height={16} rx={2} fill="#FFFFFF" stroke="#D4D4DC" strokeWidth={0.8} />
          <text x={14} y={18} fontSize="7.3" fontWeight="700" fill="#27272A">
            {t('RPA HEXACÓPTERO · ISOMÉTRICA (VISUAL)', 'HEXACOPTER RPA · ISOMETRIC')}
          </text>

          <SprayDroneIsometric
            cx={CX + 8}
            cyGround={Y_GROUND - 18}
            swathHalfPx={droneSwathHalfPx}
            wzDrone={clamp(plantHeightM * 22, 10, 32) + clamp(droneFlightM * 16, 28, 86)}
            wzCanopy={clamp(plantHeightM * 22, 10, 32)}
            rowStepPx={rowStepPx}
            atomizerCount={droneAtomizers}
          />

          <rect x={352} y={7} width={140} height={42} rx={2} fill="#FFFFFF" stroke="#2E7D32" strokeWidth={0.95} />
          <text x={360} y={19} fontSize="7.4" fontWeight="700" fill="#1A1A1A">
            {dimensions.droneSwathM ? `${t('Faixa', 'Swath')}: ${dimensions.droneSwathM}` : t('Faixa efetiva', 'Swath')}
          </text>
          <text x={360} y={31} fontSize="7.2" fill="#3F3F46">
            {dimensions.droneFlightHeightM ? `${t('h voo', 'flight h')}: ${dimensions.droneFlightHeightM}` : t('h voo', 'flight h')}
            {dimensions.droneSpeedKmh ? ` · ${dimensions.droneSpeedKmh}` : ''}
          </text>
          <text x={360} y={42} fontSize="7.2" fill="#3F3F46">
            {dimensions.droneTargetVolLHa ? `${t('Alvo', 'Target')}: ${dimensions.droneTargetVolLHa}` : ''}
          </text>

          <text x={8} y={258} fontSize="6.7" fill="#6E6E7A">
            {t(
              'Vista isométrica de apoio visual (faixa e altura de voo proporcionais; sem escala de cota)',
              'Isometric visual support view (proportional swath & flight height; non-scaled)'
            )}
          </text>
        </g>
      )}

      {/* 8. UNIFORMIDADE E GOTAS (PAPEL SENSÍVEL + LUPA 1 CM²) */}
      {screen === 'dropletUniformity' && (
        <g transform="translate(30, 16)">
          <CropCanopyRow ySoil={210} xStart={14} xEnd={286} step={24} height={28} />

          <TrussedSprayBoom
            xStart={22}
            xEnd={274}
            yTop={34}
            height={10}
            nozzleXs={[54, 118, 182, 246]}
            sprayBottomY={156}
            fanHalfWidth={26}
          />
          <text x={148} y={25} textAnchor="middle" fontSize="8" fontWeight="700" fill="#52525B">
            {t('BARRA E PONTOS DE AMOSTRAGEM', 'BOOM & SAMPLING STATIONS')}
          </text>

          {[
            { cx: 54, cy: 170, label: 'A1', spots: [[-5, -3, 1.3], [2, -4, 1.0], [5, 2, 1.4], [-2, 3, 0.9], [0, 0, 1.2]] },
            { cx: 118, cy: 184, label: 'A2', spots: [[-4, -2, 1.1], [3, -3, 1.3], [-1, 3, 1.0], [5, 3, 0.9]] },
            { cx: 182, cy: 168, label: 'A3', spots: [[-6, -3, 1.4], [-1, -4, 1.2], [4, -2, 1.1], [-3, 2, 1.3], [3, 3, 1.5], [0, 0, 1.0]] },
            { cx: 246, cy: 186, label: 'A4', spots: [[-4, -2, 1.0], [2, -1, 1.2], [-2, 3, 1.1], [4, 3, 0.9]] },
          ].map((card) => (
            <g key={card.label} transform={`translate(${card.cx}, ${card.cy})`}>
              <line x1={0} y1={8} x2={0} y2={210 - card.cy} stroke="#52525B" strokeWidth={1.2} />
              <rect x={-13} y={-8} width={26} height={16} rx={1} fill="#FEF08A" stroke="#A16207" strokeWidth={1.1} />
              <rect x={-15} y={-2.5} width={3.5} height={5} rx={0.5} fill="#3F3F46" />
              {card.spots.map(([sx, sy, sr], idx) => (
                <circle key={idx} cx={sx} cy={sy} r={sr} fill="#1D4ED8" />
              ))}
              <rect x={-9} y={-20} width={18} height={10} rx={1} fill="#FFFFFF" stroke="#D4D4DC" strokeWidth={0.7} />
              <text x={0} y={-12.5} textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#1A1A1A">
                {card.label}
              </text>
            </g>
          ))}

          <line x1={195} y1={162} x2={302} y2={58} stroke="#2E7D32" strokeWidth={1} strokeDasharray="3 2" />
          <line x1={195} y1={174} x2={302} y2={150} stroke="#2E7D32" strokeWidth={1} strokeDasharray="3 2" />

          <rect x={292} y={14} width={136} height={202} rx={2} fill="#FFFFFF" stroke="#D4D4DC" strokeWidth={1} />
          <text x={360} y={28} textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#52525B">
            {t('LUPA · QUADRO 1 cm²', 'MAGNIFIER · 1 cm² GRID')}
          </text>

          <line x1={392} y1={142} x2={418} y2={172} stroke="#27272A" strokeWidth={5.5} strokeLinecap="round" />
          <line x1={392} y1={142} x2={418} y2={172} stroke="#52525B" strokeWidth={2.5} strokeLinecap="round" />

          <circle cx={360} cy={104} r={54} fill="#FEF9C3" stroke="#27272A" strokeWidth={3} />
          <circle cx={360} cy={104} r={50} fill="#FEF08A" stroke="#A16207" strokeWidth={0.9} />

          <g transform="translate(332, 76)">
            <rect x={0} y={0} width={56} height={56} fill="#FEF08A" stroke="#2E7D32" strokeWidth={1.3} />
            {[14, 28, 42].map((gPos) => (
              <g key={gPos}>
                <line x1={gPos} y1={0} x2={gPos} y2={56} stroke="#CA8A04" strokeWidth={0.6} strokeOpacity={0.6} />
                <line x1={0} y1={gPos} x2={56} y2={gPos} stroke="#CA8A04" strokeWidth={0.6} strokeOpacity={0.6} />
              </g>
            ))}

            {[
              [8, 9, 2.2],
              [19, 7, 1.6],
              [33, 10, 2.8],
              [48, 8, 1.9],
              [11, 22, 3.1],
              [24, 19, 1.7],
              [38, 24, 2.4],
              [49, 21, 1.5],
              [7, 36, 1.8],
              [21, 34, 2.9],
              [34, 38, 2.1],
              [46, 35, 3.2],
              [12, 48, 2.3],
              [27, 49, 1.8],
              [41, 47, 2.6],
              [51, 50, 1.5],
            ].map(([dx, dy, dr], i) => (
              <circle key={`spot-${i}`} cx={dx} cy={dy} r={dr} fill="#1D4ED8" stroke="#1E3A8A" strokeWidth={0.4} />
            ))}
          </g>

          <text x={360} y={175} textAnchor="middle" fontSize="8" fontWeight="700" fill="#1A1A1A">
            {t('Área analisada: 1 cm²', 'Analyzed area: 1 cm²')}
          </text>
          <text x={360} y={187} textAnchor="middle" fontSize="7" fill="#52525B">
            {t('Manchas azuis / cobertura %', 'Blue spots / coverage %')}
          </text>
          <rect x={302} y={194} width={116} height={15} rx={1.5} fill="#F6F6F8" stroke="#E2E2E8" strokeWidth={0.8} />
          <text x={360} y={204.5} textAnchor="middle" fontSize="7" fontWeight="600" fill="#2E7D32">
            {t('Densidade = N / Área', 'Density = N / Area')}
          </text>

          <CalloutBadge x={36} y={170} num={1} active={activeField === 1} />
          <CalloutBadge x={315} y={88} num={2} active={activeField === 2} leaderTo={[343, 98]} />
          <CalloutBadge x={315} y={136} num={3} active={activeField === 3} leaderTo={[332, 132]} />
          <CalloutBadge x={392} y={64} num={4} active={activeField === 4} leaderTo={[378, 86]} />
        </g>
      )}
    </svg>
  );
};
