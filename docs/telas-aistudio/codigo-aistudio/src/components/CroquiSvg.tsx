import React from 'react';
import {
  FanAngle,
  Language,
  NozzleIsoCode,
  OrthographicView,
  ScreenId,
} from '../types/calculator';
import { ISO_NOZZLE_PRESETS } from '../utils/calculations';
import {
  CadDimH,
  CadDimV,
  CadGridDefs,
  CalloutBadge,
  CropCanopyRow,
  SprayFanWithDroplets,
  SprayerMachineProfile,
  SprayerRearChassis,
  SprayerTopView,
  TrussedSprayBoom,
} from './croqui/SvgPrimitives';

export interface CroquiDimensions {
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
}

interface CroquiSvgProps {
  screen: Exclude<ScreenId, 'report' | 'settings' | 'sources'>;
  lang: Language;
  activeField?: number | null;
  fanAngle?: FanAngle;
  nozzleIsoCode?: NozzleIsoCode;
  calView?: OrthographicView;
  dimensions?: CroquiDimensions;
}

export const CroquiSvg: React.FC<CroquiSvgProps> = ({
  screen,
  lang,
  activeField,
  fanAngle = '110',
  nozzleIsoCode = '025',
  calView = 'side',
  dimensions = {},
}) => {
  const t = (pt: string, en: string) => (lang === 'pt' ? pt : en);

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
    ? `${t('planta', 'plant')} ${dimensions.plantHeightM}`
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

  const fanHalfWidthByAngle: Record<FanAngle, number> = {
    '65': 28,
    '80': 36,
    '110': 50,
    '120': 56,
  };
  const closeUpFanHalf = fanHalfWidthByAngle[fanAngle];
  const sideFanHalf = Math.round(closeUpFanHalf * 0.45);
  const isoColorHex =
    nozzleIsoCode !== 'custom'
      ? ISO_NOZZLE_PRESETS[nozzleIsoCode].colorHex
      : '#2F7D32';
  const capStroke = nozzleIsoCode === '08' ? '#3F3F46' : '#1B4D1E';

  return (
    <svg
      viewBox="0 0 440 230"
      className="w-full h-auto block select-none bg-[#FAFAFC] border border-[#E2E2E8] rounded-[2px]"
      role="img"
      aria-label={t(
        'Croqui esquemático técnico de pulverização',
        'Technical agricultural spraying schematic diagram'
      )}
    >
      <CadGridDefs prefix="pc" />
      <rect width="440" height="230" fill="url(#pcCadGrid)" />

      {/* 1. CALIBRAÇÃO — VISTAS ORTOGRÁFICAS COERENTES (Lateral | Traseira | Superior) */}
      {screen === 'calibration' && calView === 'side' && (
        <g>
          {/* View label */}
          <rect
            x={8}
            y={8}
            width={118}
            height={16}
            rx={2}
            fill="#FFFFFF"
            stroke="#D4D4DC"
            strokeWidth={0.8}
          />
          <text x={14} y={19} fontSize="7.5" fontWeight="700" fill="#3F3F46">
            {t('VISTA LATERAL (PERFIL)', 'SIDE VIEW (PROFILE)')}
          </text>

          {/* Soil + crop plants (canopy top y=186, soil y=212) */}
          <CropCanopyRow ySoil={212} xStart={14} xEnd={426} step={24} height={26} />

          {/* Self-propelled sprayer facing RIGHT (cab front right, rear mast left — no lateral boom) */}
          <SprayerMachineProfile
            x={174}
            y={100}
            scale={1.0}
            facing="right"
            tankLabel={t('CALDA', 'MIX')}
          />

          {/* Rear boom support arm in profile + single end-view nozzle + spray fan (no lateral wing!) */}
          <line x1={154} y1={138} x2={182} y2={138} stroke="#3F3F46" strokeWidth={2.2} />
          <line x1={154} y1={144} x2={182} y2={144} stroke="#27272A" strokeWidth={2} />
          <rect x={151} y={136} width={7} height={11} rx={1} fill="#52525B" stroke="#18181B" strokeWidth={0.8} />
          {/* Single nozzle tip in side profile */}
          <rect x={152} y={147} width={5} height={5.5} fill="#2F7D32" stroke="#18181B" strokeWidth={0.6} />
          <rect x={151.3} y={152.5} width={6.4} height={3} rx={0.5} fill="#256428" />
          {/* Side profile spray fan to canopy top (y=186) */}
          <SprayFanWithDroplets
            x={154.5}
            yTop={155.5}
            yBottom={186}
            halfWidth={sideFanHalf}
            highlight={activeField === 1}
          />

          {/* Horizontal forward velocity vector pointing to FRONT (RIGHT) */}
          <line
            x1={226}
            y1={78}
            x2={326}
            y2={78}
            stroke="#2F7D32"
            strokeWidth={2}
            markerEnd="url(#pcArrowGreen)"
          />
          <rect x={236} y={61} width={84} height={13} fill="#FAFAFC" fillOpacity={0.92} />
          <text
            x={278}
            y={71}
            textAnchor="middle"
            fontSize="8.5"
            fontWeight="700"
            fill="#15803D"
          >
            {vStr}
          </text>

          {/* Vertical CAD dimensions: ground-to-boom, boom-to-target, plant height */}
          <CadDimV
            x={64}
            y1={155.5}
            y2={212}
            anchorX1={151}
            anchorX2={151}
            label={hSoloStr}
            labelSide="left"
          />
          <CadDimV
            x={124}
            y1={155.5}
            y2={186}
            anchorX1={151}
            anchorX2={151}
            label={hAlvoStr}
            labelSide="left"
          />
          <CadDimV
            x={124}
            y1={186}
            y2={212}
            anchorX1={151}
            anchorX2={151}
            label={hPlantaStr}
            labelSide="left"
          />

          {/* Crop row spacing CAD dim between two crop rows on the right */}
          <CadDimH
            x1={350}
            x2={398}
            y={170}
            anchorY1={186}
            anchorY2={186}
            label={rowStr}
            labelPlacement="above"
          />

          {/* Target application rate box (4) */}
          <rect
            x={324}
            y={14}
            width={106}
            height={22}
            rx={2}
            fill="#FFFFFF"
            stroke="#2F7D32"
            strokeWidth={1.1}
          />
          <text
            x={377}
            y={28}
            textAnchor="middle"
            fontSize="8"
            fontWeight="700"
            fill="#1A1A1A"
          >
            {targetStr}
          </text>

          {/* Callouts 1..4 */}
          <CalloutBadge x={175} y={170} num={1} active={activeField === 1} leaderTo={[156, 154]} />
          <CalloutBadge x={342} y={78} num={2} active={activeField === 2} />
          <CalloutBadge x={154.5} y={118} num={3} active={activeField === 3} leaderTo={[154.5, 136]} />
          <CalloutBadge x={377} y={52} num={4} active={activeField === 4} leaderTo={[377, 36]} />
        </g>
      )}

      {screen === 'calibration' && calView === 'rear' && (
        <g>
          {/* View label */}
          <rect
            x={8}
            y={8}
            width={100}
            height={16}
            rx={2}
            fill="#FFFFFF"
            stroke="#D4D4DC"
            strokeWidth={0.8}
          />
          <text x={14} y={19} fontSize="7.5" fontWeight="700" fill="#3F3F46">
            {t('VISTA TRASEIRA', 'REAR VIEW')}
          </text>

          {/* Soil + crop plants */}
          <CropCanopyRow ySoil={204} xStart={68} xEnd={354} step={22} height={22} />

          {/* Symmetric Rear Chassis + Full Articulated Lateral Boom */}
          <SprayerRearChassis
            cx={208}
            yGround={204}
            halfTrack={36}
            yBoomTop={136}
            boomHalfWidth={140}
            nozzleXs={[80, 112, 144, 176, 208, 240, 272, 304, 336]}
            yCanopyTop={182}
            fanHalfWidth={22}
          />

          {/* Top CAD Dimension: Full Boom Width L */}
          <CadDimH
            x1={68}
            x2={348}
            y={36}
            anchorY1={136}
            anchorY2={136}
            label={lStr}
            active={activeField === 3}
          />

          {/* Nozzle-to-nozzle spacing e between left tips */}
          <CadDimH
            x1={112}
            x2={144}
            y={104}
            anchorY1={136}
            anchorY2={136}
            label={eStr}
            active={activeField === 3}
            labelPlacement="above"
          />

          {/* Track width (bitola) CAD dim below wheels */}
          <CadDimH
            x1={172}
            x2={244}
            y={219}
            anchorY1={204}
            anchorY2={204}
            label={trackStr}
          />

          {/* Vertical CAD dims: left h_solo, right h_alvo + h_planta */}
          <CadDimV
            x={56}
            y1={155}
            y2={204}
            anchorX1={80}
            anchorX2={80}
            label={hSoloStr}
            labelSide="left"
          />
          <CadDimV
            x={362}
            y1={155}
            y2={182}
            anchorX1={336}
            anchorX2={336}
            label={hAlvoStr}
            labelSide="right"
          />
          <CadDimV
            x={362}
            y1={182}
            y2={204}
            anchorX1={336}
            anchorX2={336}
            label={hPlantaStr}
            labelSide="right"
          />

          {/* Target application rate badge */}
          <rect
            x={328}
            y={8}
            width={102}
            height={18}
            rx={2}
            fill="#FFFFFF"
            stroke="#2F7D32"
            strokeWidth={1}
          />
          <text x={379} y={20} textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#1A1A1A">
            {targetStr}
          </text>

          {/* Callouts */}
          <CalloutBadge x={208} y={170} num={1} active={activeField === 1} leaderTo={[208, 155]} />
          <CalloutBadge x={128} y={76} num={3} active={activeField === 3} leaderTo={[128, 102]} />
        </g>
      )}

      {screen === 'calibration' && calView === 'top' && (
        <g>
          {/* View label */}
          <rect
            x={8}
            y={8}
            width={118}
            height={16}
            rx={2}
            fill="#FFFFFF"
            stroke="#D4D4DC"
            strokeWidth={0.8}
          />
          <text x={14} y={19} fontSize="7.5" fontWeight="700" fill="#3F3F46">
            {t('VISTA SUPERIOR (PLANTA)', 'TOP VIEW (PLAN)')}
          </text>

          {/* Top-down Sprayer moving UPWARD + Boom + Shaded Swath + Crop Rows */}
          <SprayerTopView
            cx={212}
            yFront={52}
            yBottom={202}
            halfTrack={36}
            boomHalfWidth={136}
            nozzleCount={11}
            rowStepPx={22}
          />

          {/* Forward velocity vector pointing UPWARD */}
          <line
            x1={212}
            y1={56}
            x2={212}
            y2={18}
            stroke="#2F7D32"
            strokeWidth={2}
            markerEnd="url(#pcArrowGreen)"
          />
          <rect x={220} y={24} width={78} height={13} fill="#FAFAFC" fillOpacity={0.92} />
          <text x={223} y={33} fontSize="8.2" fontWeight="700" fill="#15803D">
            {vStr}
          </text>

          {/* Boom width & pass swath width CAD dim */}
          <CadDimH
            x1={76}
            x2={348}
            y={215}
            anchorY1={148}
            anchorY2={148}
            label={`${lStr} (${t('faixa/passada', 'swath')})`}
            active={activeField === 3}
          />

          {/* Crop row spacing CAD dim on the right */}
          <CadDimH
            x1={355}
            x2={377}
            y={94}
            anchorY1={76}
            anchorY2={76}
            label={rowStr}
            labelPlacement="above"
          />

          {/* Target box */}
          <rect
            x={328}
            y={8}
            width={102}
            height={18}
            rx={2}
            fill="#FFFFFF"
            stroke="#2F7D32"
            strokeWidth={1}
          />
          <text x={379} y={20} textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#1A1A1A">
            {targetStr}
          </text>

          {/* Callouts */}
          <CalloutBadge x={196} y={32} num={2} active={activeField === 2} />
          <CalloutBadge x={286} y={130} num={3} active={activeField === 3} leaderTo={[286, 144]} />
          <CalloutBadge x={126} y={176} num={4} active={activeField === 4} />
        </g>
      )}

      {/* 2. VELOCIDADE E CAPACIDADE (vista lateral alinhada para frente + pista) */}
      {screen === 'speedCapacity' && (
        <g>
          {/* Upper panel: Side profile measured track with big agricultural sprayer wheels facing RIGHT */}
          <CropCanopyRow ySoil={132} xStart={14} xEnd={426} step={24} height={11} />
          <SprayerMachineProfile x={136} y={22} scale={0.96} facing="right" />

          {/* Forward velocity arrow pointing RIGHT (front of cab) */}
          <line
            x1={258}
            y1={42}
            x2={336}
            y2={42}
            stroke="#2F7D32"
            strokeWidth={1.8}
            markerEnd="url(#pcArrowGreen)"
          />
          <text x={297} y={35} textAnchor="middle" fontSize="8" fontWeight="700" fill="#15803D">
            {vStr}
          </text>

          {/* Start & end track stakes A - B (1) */}
          <line x1={38} y1={108} x2={38} y2={146} stroke="#27272A" strokeWidth={1.8} />
          <polygon points="38,108 47,112 38,116" fill="#2F7D32" />
          <text x={31} y={108} fontSize="8" fontWeight="700" fill="#27272A">A</text>

          <line x1={356} y1={108} x2={356} y2={146} stroke="#27272A" strokeWidth={1.8} />
          <polygon points="356,108 365,112 356,116" fill="#2F7D32" />
          <text x={350} y={108} fontSize="8" fontWeight="700" fill="#27272A">B</text>

          <CadDimH
            x1={38}
            x2={356}
            y={150}
            label={
              dimensions.distanceM
                ? `${t('Pista medida', 'Course')} d = ${dimensions.distanceM}`
                : t('Pista medida d (m)', 'Measured course d (m)')
            }
            active={activeField === 1}
            labelPlacement="below"
          />

          {/* Stopwatch (2) */}
          <g transform="translate(396, 56)">
            <rect x={-3} y={-17} width={6} height={3} fill="#3F3F46" />
            <circle cx={0} cy={0} r={13} fill="#FFFFFF" stroke="#27272A" strokeWidth={1.4} />
            <line x1={0} y1={0} x2={0} y2={-8} stroke="#2F7D32" strokeWidth={1.5} />
            <line x1={0} y1={0} x2={6} y2={3} stroke="#27272A" strokeWidth={1.2} />
            <text x={0} y={24} textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#27272A">
              {dimensions.timeSec ? `t = ${dimensions.timeSec}` : 't (s)'}
            </text>
          </g>

          {/* Lower panel: Top-down boom swath (3) & headland turn efficiency (4) */}
          <rect
            x={26}
            y={170}
            width={388}
            height={50}
            rx={2}
            fill="#FFFFFF"
            stroke="#D4D4DC"
            strokeWidth={1}
          />
          <rect
            x={42}
            y={176}
            width={296}
            height={16}
            fill="#2F7D32"
            fillOpacity={0.14}
            stroke="#2F7D32"
            strokeWidth={0.9}
            strokeDasharray="3 2"
          />
          <rect
            x={42}
            y={198}
            width={296}
            height={16}
            fill="#2F7D32"
            fillOpacity={0.07}
            stroke="#8C8C98"
            strokeWidth={0.8}
            strokeDasharray="3 2"
          />
          {/* Boom swath dimension */}
          <line x1={122} y1={176} x2={122} y2={192} stroke="#2F7D32" strokeWidth={2.4} />
          <rect x={122} y={180} width={16} height={8} rx={1} fill="#3F3F46" />
          <line x1={142} y1={184} x2={188} y2={184} stroke="#2F7D32" strokeWidth={1.5} markerEnd="url(#pcArrowGreen)" />
          <text x={78} y={187} textAnchor="middle" fontSize="8" fontWeight="700" fill="#1A1A1A">
            {lStr}
          </text>

          {/* Headland turn arc (4) */}
          <path
            d="M 338 184 C 374 184, 374 206, 338 206"
            fill="none"
            stroke="#52525B"
            strokeWidth={1.4}
            strokeDasharray="3 2"
            markerEnd="url(#pcArrowGray)"
          />
          <text x={378} y={198} fontSize="8" fontWeight="600" fill="#52525B">
            Ef%
          </text>

          <CalloutBadge x={280} y={150} num={1} active={activeField === 1} />
          <CalloutBadge x={366} y={44} num={2} active={activeField === 2} leaderTo={[382, 50]} />
          <CalloutBadge x={104} y={184} num={3} active={activeField === 3} />
          <CalloutBadge x={402} y={195} num={4} active={activeField === 4} />
        </g>
      )}

      {/* 3. BICOS — CLOSE-UP DETALHADO + BARRA */}
      {screen === 'nozzles' && (
        <g transform="translate(0, 7)">
          {/* LEFT: Professional Close-up of Flat-Fan Nozzle Assembly + Pressure Gauge */}
          <rect
            x={14}
            y={14}
            width={176}
            height={188}
            rx={2}
            fill="#FFFFFF"
            stroke="#D4D4DC"
            strokeWidth={1}
          />
          <text
            x={102}
            y={28}
            textAnchor="middle"
            fontSize="8"
            fontWeight="700"
            fill="#52525B"
          >
            {t('CORTE DO BICO LEQUE + MANÔMETRO', 'FLAT-FAN NOZZLE & GAUGE')}
          </text>

          {/* Supply tube to nozzle */}
          <rect x={28} y={46} width={118} height={9} fill="#D4D4D8" stroke="#27272A" strokeWidth={1.1} />
          <line x1={30} y1={50.5} x2={144} y2={50.5} stroke="#2F7D32" strokeWidth={1.4} />

          {/* Pressure Gauge (6, 7) */}
          <g transform="translate(148, 48)">
            <line x1={0} y1={4} x2={0} y2={16} stroke="#3F3F46" strokeWidth={2.5} />
            <circle cx={0} cy={0} r={16} fill="#FFFFFF" stroke="#27272A" strokeWidth={1.4} />
            <circle cx={0} cy={0} r={13} fill="#FAFAFC" stroke="#D4D4DC" strokeWidth={0.8} />
            {/* Scale ticks */}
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
            <line x1={0} y1={0} x2={7} y2={-6} stroke="#2F7D32" strokeWidth={1.6} />
            <circle cx={0} cy={0} r={2} fill="#27272A" />
            <text x={0} y={9} textAnchor="middle" fontSize="6" fontWeight="700" fill="#52525B">
              bar
            </text>
          </g>

          {/* Nozzle Body (corpo) */}
          <rect x={76} y={55} width={24} height={24} fill="#E4E4E7" stroke="#27272A" strokeWidth={1.2} />
          {/* Internal mesh strainer (filtro) */}
          <rect x={81} y={60} width={14} height={18} fill="#FFFFFF" stroke="#52525B" strokeWidth={0.9} />
          <line x1={81} y1={65} x2={95} y2={65} stroke="#8C8C98" strokeWidth={0.7} />
          <line x1={81} y1={70} x2={95} y2={70} stroke="#8C8C98" strokeWidth={0.7} />
          <line x1={81} y1={75} x2={95} y2={75} stroke="#8C8C98" strokeWidth={0.7} />

          {/* Bayonet Cap / Nut (capa/porca) — reflects ISO tip color */}
          <rect x={72} y={79} width={32} height={12} rx={1} fill={isoColorHex} stroke={capStroke} strokeWidth={1.1} />
          <line x1={78} y1={79} x2={78} y2={91} stroke={capStroke} strokeWidth={0.9} />
          <line x1={98} y1={79} x2={98} y2={91} stroke={capStroke} strokeWidth={0.9} />

          {/* Flat-fan tip (ponta leque) */}
          <rect x={81} y={91} width={14} height={8} fill="#3F3F46" stroke="#18181B" strokeWidth={1} />
          <ellipse cx={88} cy={99} rx={3} ry={1.2} fill="#18181B" />

          {/* Detailed spray angle (dynamic 65°/80°/110°/120°) with droplets */}
          <SprayFanWithDroplets x={88} yTop={100} yBottom={184} halfWidth={closeUpFanHalf} highlight />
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
          <text x={36} y={88} fontSize="7" fill="#2F7D32" fontWeight="600">{t('Capa', 'Cap')}</text>
          <text x={36} y={99} fontSize="7" fill="#1A1A1A" fontWeight="600">{t('Ponta', 'Tip')}</text>

          {/* RIGHT: Boom Section, Spacing, Width & Used Tip Cup */}
          <CropCanopyRow ySoil={194} xStart={202} xEnd={426} step={22} height={13} />

          {/* Boom width span (4) */}
          <line x1={210} y1={24} x2={210} y2={42} stroke="#52525B" strokeWidth={0.9} />
          <line x1={420} y1={24} x2={420} y2={42} stroke="#52525B" strokeWidth={0.9} />
          <line
            x1={213}
            y1={30}
            x2={417}
            y2={30}
            stroke="#52525B"
            strokeWidth={1.1}
            markerStart="url(#pcArrowStartGray)"
            markerEnd="url(#pcArrowGray)"
          />
          <text x={315} y={24} textAnchor="middle" fontSize="8" fontWeight="700" fill="#1A1A1A">
            {t('Largura da barra L (m)', 'Boom width W (m)')}
          </text>

          <TrussedSprayBoom
            xStart={210}
            xEnd={420}
            yTop={48}
            height={10}
            nozzleXs={[234, 286, 338, 390]}
            sprayBottomY={184}
            fanHalfWidth={26}
            skipFanIndices={[2]}
            highlightIndex={2}
          />

          {/* Spacing e (3) */}
          <line
            x1={236}
            y1={76}
            x2={284}
            y2={76}
            stroke="#52525B"
            strokeWidth={1}
            markerStart="url(#pcArrowStartGray)"
            markerEnd="url(#pcArrowGray)"
          />
          <text x={260} y={88} textAnchor="middle" fontSize="7.5" fontWeight="600" fill="#3F3F46">
            e (m)
          </text>

          {/* Speed arrow (2) */}
          <line x1={212} y1={134} x2={270} y2={134} stroke="#2F7D32" strokeWidth={1.6} markerEnd="url(#pcArrowGreen)" />
          <text x={241} y={128} textAnchor="middle" fontSize="8" fontWeight="700" fill="#2F7D32">
            v (km/h)
          </text>

          {/* Inspected used nozzle collection beaker (8) */}
          <g transform="translate(338, 69)">
            <polygon points="0,0 -7,26 7,26" fill="#2F7D32" fillOpacity={0.22} stroke="#2F7D32" strokeWidth={0.9} />
            <rect x={-11} y={26} width={22} height={28} fill="#FFFFFF" stroke="#27272A" strokeWidth={1.2} />
            <rect x={-10} y={36} width={20} height={17} fill="#2F7D32" fillOpacity={0.25} />
            <text x={0} y={64} textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#2F7D32">
              q_med
            </text>
          </g>

          {/* Target volume box (1) */}
          <rect x={346} y={144} width={78} height={18} rx={2} fill="#FFFFFF" stroke="#52525B" strokeWidth={1} />
          <text x={385} y={156} textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#1A1A1A">
            {t('Alvo: L/ha', 'Target: L/ha')}
          </text>

          {/* Callouts 1..8 */}
          <CalloutBadge x={385} y={132} num={1} active={activeField === 1} leaderTo={[385, 144]} />
          <CalloutBadge x={241} y={150} num={2} active={activeField === 2} />
          <CalloutBadge x={260} y={102} num={3} active={activeField === 3} />
          <CalloutBadge x={392} y={30} num={4} active={activeField === 4} />
          <CalloutBadge x={128} y={96} num={5} active={activeField === 5} leaderTo={[98, 95]} />
          <CalloutBadge x={148} y={22} num={6} active={activeField === 6} leaderTo={[148, 32]} />
          <CalloutBadge x={174} y={48} num={7} active={activeField === 7} leaderTo={[164, 48]} />
          <CalloutBadge x={372} y={109} num={8} active={activeField === 8} leaderTo={[349, 109]} />
        </g>
      )}

      {/* 4. DILUIÇÃO E TANQUE */}
      {screen === 'dilutionTank' && (
        <g transform="translate(0, 7)">
          {/* Product Dosing Inductor / Chemical Jug (1) */}
          <g transform="translate(24, 34)">
            <rect x={0} y={10} width={44} height={54} rx={3} fill="#FFFFFF" stroke="#2F7D32" strokeWidth={1.4} />
            <rect x={14} y={2} width={16} height={8} rx={1} fill="#2F7D32" />
            <rect x={2} y={34} width={40} height={28} rx={1.5} fill="#2F7D32" fillOpacity={0.22} />
            <text x={22} y={26} textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#1A1A1A">
              {t('DOSADOR', 'DOSER')}
            </text>
            <path d="M 44 26 L 108 42" stroke="#2F7D32" strokeWidth={1.6} strokeDasharray="3 2" markerEnd="url(#pcArrowGreen)" />
          </g>

          {/* Clean Water Inlet Pipe & Valve */}
          <g transform="translate(120, 14)">
            <path d="M 0 12 L 42 12 L 42 28" fill="none" stroke="#3F3F46" strokeWidth={3} />
            <rect x={14} y={6} width={12} height={12} rx={1} fill="#E4E4E7" stroke="#27272A" strokeWidth={1} />
            <line x1={12} y1={6} x2={28} y2={6} stroke="#2F7D32" strokeWidth={2} />
            <text x={-4} y={10} textAnchor="end" fontSize="7.5" fontWeight="600" fill="#52525B">
              {t('Água', 'Water')}
            </text>
          </g>

          {/* Main Mixing Tank Cutaway (4) */}
          <g transform="translate(116, 42)">
            {/* Top manhole lid (tampa) */}
            <rect x={42} y={-8} width={36} height={8} rx={1.5} fill="#52525B" stroke="#27272A" strokeWidth={1.1} />
            {/* Tank shell */}
            <rect x={0} y={0} width={124} height={116} rx={6} fill="#FFFFFF" stroke="#27272A" strokeWidth={1.6} />
            {/* Liquid inside */}
            <rect x={2} y={38} width={120} height={76} rx={4} fill="#2F7D32" fillOpacity={0.16} />
            <line x1={2} y1={38} x2={122} y2={38} stroke="#2F7D32" strokeWidth={1.4} />
            {/* Agitator shaft & dual impeller blades */}
            <line x1={58} y1={0} x2={58} y2={100} stroke="#3F3F46" strokeWidth={1.5} />
            <ellipse cx={58} cy={70} rx={18} ry={4} fill="#D4D4D8" stroke="#3F3F46" strokeWidth={1} />
            <ellipse cx={58} cy={98} rx={22} ry={5} fill="#D4D4D8" stroke="#3F3F46" strokeWidth={1} />
            {/* Sight gauge */}
            <rect x={106} y={14} width={9} height={88} fill="#F4F4F5" stroke="#52525B" strokeWidth={0.9} />
            {[30, 50, 70, 90].map((gy) => (
              <line key={gy} x1={106} y1={gy} x2={115} y2={gy} stroke="#52525B" strokeWidth={0.8} />
            ))}
            <text x={58} y={24} textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#27272A">
              {t('TANQUE DE CALDA (L)', 'SPRAY TANK (L)')}
            </text>
          </g>

          {/* Bottom Suction Pump & Recirculation Hoses */}
          <path d="M 174 158 L 174 176 L 236 176" fill="none" stroke="#27272A" strokeWidth={2.2} />
          <circle cx={246} cy={176} r={9} fill="#E4E4E7" stroke="#27272A" strokeWidth={1.3} />
          <circle cx={246} cy={176} r={3.5} fill="#2F7D32" />
          <text x={246} y={196} textAnchor="middle" fontSize="7.5" fontWeight="600" fill="#52525B">
            {t('Bomba', 'Pump')}
          </text>
          {/* Recirculation hose back to tank */}
          <path d="M 246 167 L 246 72 L 240 72" fill="none" stroke="#8C8C98" strokeWidth={1.2} strokeDasharray="3 2" />
          {/* Boom supply line (2) */}
          <path d="M 255 176 L 298 176 L 298 122 L 320 122" fill="none" stroke="#2F7D32" strokeWidth={1.8} markerEnd="url(#pcArrowGreen)" />

          {/* Boom section delivering spray volume (2) */}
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

          {/* Field Area Grid Block (3) */}
          <g transform="translate(292, 24)">
            <rect x={0} y={0} width={128} height={68} rx={2} fill="#FFFFFF" stroke="#52525B" strokeWidth={1.2} />
            <line x1={0} y1={22} x2={128} y2={22} stroke="#E2E2E8" strokeWidth={1} />
            <line x1={0} y1={45} x2={128} y2={45} stroke="#E2E2E8" strokeWidth={1} />
            <line x1={42} y1={0} x2={42} y2={68} stroke="#E2E2E8" strokeWidth={1} />
            <line x1={85} y1={0} x2={85} y2={68} stroke="#E2E2E8" strokeWidth={1} />
            <rect x={16} y={24} width={96} height={20} fill="#FFFFFF" fillOpacity={0.92} />
            <text x={64} y={38} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#2F7D32">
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
        <g transform="translate(0, 7)">
          {/* Weather Station Mast + Radiation Shielded Thermo-Hygrometer (1, 2) + Anemometer (3) */}
          <g transform="translate(36, 18)">
            <rect x={0} y={0} width={174} height={94} rx={2} fill="#FFFFFF" stroke="#D4D4DC" strokeWidth={1} />
            {/* Mast & tripod */}
            <line x1={82} y1={22} x2={82} y2={84} stroke="#3F3F46" strokeWidth={2} />
            <line x1={82} y1={68} x2={68} y2={88} stroke="#52525B" strokeWidth={1.3} />
            <line x1={82} y1={68} x2={96} y2={88} stroke="#52525B" strokeWidth={1.3} />
            {/* Crossarm */}
            <line x1={46} y1={34} x2={122} y2={34} stroke="#3F3F46" strokeWidth={1.5} />

            {/* Radiation shield (Gill plates) for T & RH */}
            <g transform="translate(48, 36)">
              {[0, 5, 10, 15, 20].map((py) => (
                <rect key={py} x={-10} y={py} width={20} height={3} rx={1} fill="#E4E4E7" stroke="#52525B" strokeWidth={0.7} />
              ))}
              <text x={0} y={35} textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#1A1A1A">
                T (°C) / UR%
              </text>
            </g>

            {/* 3-cup anemometer & wind vane */}
            <g transform="translate(122, 22)">
              <line x1={0} y1={0} x2={0} y2={12} stroke="#3F3F46" strokeWidth={1.2} />
              <line x1={-12} y1={2} x2={12} y2={2} stroke="#3F3F46" strokeWidth={1.1} />
              <circle cx={-12} cy={2} r={3} fill="#2F7D32" />
              <circle cx={12} cy={2} r={3} fill="#2F7D32" />
              <circle cx={0} cy={-2} r={2.5} fill="#52525B" />
              <text x={0} y={24} textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#2F7D32">
                {t('Vento', 'Wind')}
              </text>
            </g>

            {/* Dry-bulb & Wet-bulb psychrometer readout */}
            <rect x={14} y={76} width={146} height={14} rx={1} fill="#F6F6F8" stroke="#E2E2E8" strokeWidth={0.8} />
            <text x={87} y={86} textAnchor="middle" fontSize="7.5" fontWeight="600" fill="#3F3F46">
              ΔT = T − Tw  (P = f(alt.))
            </text>
          </g>

          {/* Wind Streamlines & Evaporation Cloud over Boom */}
          <g transform="translate(222, 22)">
            <path d="M0,16 L84,16 C96,16 96,6 86,6" fill="none" stroke="#52525B" strokeWidth={1.3} />
            <path d="M8,28 L94,28 C106,28 106,38 96,38" fill="none" stroke="#52525B" strokeWidth={1.3} />
            <line x1={0} y1={22} x2={72} y2={22} stroke="#2F7D32" strokeWidth={1.6} markerEnd="url(#pcArrowGreen)" />
          </g>

          {/* Altitude / Barometric Elevation Profile (4) */}
          <g transform="translate(332, 18)">
            <rect x={0} y={0} width={92} height={74} rx={2} fill="#FFFFFF" stroke="#D4D4DC" strokeWidth={1} />
            <polygon points="8,62 32,26 52,40 74,18 86,62" fill="#ECE8DF" stroke="#52525B" strokeWidth={1.2} />
            <line x1={74} y1={18} x2={74} y2={62} stroke="#2F7D32" strokeWidth={1.2} strokeDasharray="2 1.5" />
            <text x={46} y={12} textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#1A1A1A">
              {t('Altitude (m)', 'Altitude (m)')}
            </text>
          </g>

          {/* Boom & droplet evaporation / deposition zone */}
          <TrussedSprayBoom
            xStart={36}
            xEnd={404}
            yTop={124}
            height={9}
            nozzleXs={[84, 166, 248, 330]}
            sprayBottomY={184}
            fanHalfWidth={34}
          />
          {/* Drifting / evaporating fine droplets */}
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
        <g transform="translate(0, 7)">
          {/* Nurse Truck / Refill Point at Headland (5) */}
          <g transform="translate(16, 44)">
            <rect x={0} y={0} width={92} height={54} rx={2} fill="#FFFFFF" stroke="#27272A" strokeWidth={1.3} />
            <rect x={6} y={7} width={54} height={28} rx={2} fill="#2F7D32" fillOpacity={0.14} stroke="#2F7D32" strokeWidth={1} />
            <text x={33} y={24} textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#2F7D32">
              {t('APOIO', 'NURSE')}
            </text>
            {/* Cab */}
            <rect x={64} y={13} width={22} height={22} rx={1} fill="#E4E4E7" stroke="#27272A" strokeWidth={1} />
            <circle cx={20} cy={54} r={6} fill="#3F3F46" />
            <circle cx={72} cy={54} r={6} fill="#3F3F46" />
            <text x={46} y={72} textAnchor="middle" fontSize="7.5" fontWeight="600" fill="#3F3F46">
              {t('Reabastecimento', 'Refill point')}
            </text>
          </g>

          {/* Transfer hose to headland */}
          <path
            d="M 108 66 C 134 66, 134 86, 152 86"
            fill="none"
            stroke="#2F7D32"
            strokeWidth={1.6}
            strokeDasharray="3 2"
            markerEnd="url(#pcArrowGreen)"
          />

          {/* Aerial Field Block (1) with Crop Rows, Headlands & Swaths */}
          <g transform="translate(154, 18)">
            <rect x={0} y={0} width={268} height={178} rx={2} fill="#FFFFFF" stroke="#27272A" strokeWidth={1.4} />
            {/* Headland bands (cabeceiras) */}
            <rect x={2} y={2} width={24} height={174} fill="#F4F4F5" />
            <rect x={242} y={2} width={24} height={174} fill="#F4F4F5" />
            <line x1={26} y1={2} x2={26} y2={176} stroke="#D4D4DC" strokeWidth={1} strokeDasharray="3 2" />
            <line x1={242} y1={2} x2={242} y2={176} stroke="#D4D4DC" strokeWidth={1} strokeDasharray="3 2" />

            {/* Parallel crop rows */}
            {[24, 42, 60, 78, 96, 114, 132, 150, 166].map((ry) => (
              <line key={ry} x1={28} y1={ry} x2={240} y2={ry} stroke="#E4E4E7" strokeWidth={1} />
            ))}

            {/* Sprayed swaths (faixas aplicadas) */}
            <rect x={26} y={20} width={216} height={26} fill="#2F7D32" fillOpacity={0.14} stroke="#2F7D32" strokeWidth={0.8} strokeDasharray="3 2" />
            <rect x={26} y={54} width={216} height={26} fill="#2F7D32" fillOpacity={0.14} stroke="#2F7D32" strokeWidth={0.8} strokeDasharray="3 2" />
            {/* Planned future swath */}
            <rect x={26} y={88} width={216} height={26} fill="#F6F6F8" stroke="#A1A1AA" strokeWidth={0.8} strokeDasharray="3 2" />
            <rect x={26} y={122} width={216} height={26} fill="#F6F6F8" stroke="#A1A1AA" strokeWidth={0.8} strokeDasharray="3 2" />

            {/* Headland turn arcs */}
            <path d="M 242 33 C 260 33, 260 67, 242 67" fill="none" stroke="#52525B" strokeWidth={1.2} markerEnd="url(#pcArrowGray)" />
            <path d="M 26 67 C 8 67, 8 101, 26 101" fill="none" stroke="#52525B" strokeWidth={1.2} strokeDasharray="2 2" />

            {/* Top-down Sprayer operating on Pass 2 (3, 4) */}
            <g transform="translate(106, 67)">
              <line x1={0} y1={-14} x2={0} y2={14} stroke="#2F7D32" strokeWidth={2.6} />
              <rect x={0} y={-7} width={24} height={14} rx={2} fill="#FFFFFF" stroke="#27272A" strokeWidth={1.3} />
              <rect x={4} y={-4} width={11} height={8} rx={1} fill="#2F7D32" fillOpacity={0.28} />
              <line x1={27} y1={0} x2={68} y2={0} stroke="#2F7D32" strokeWidth={1.6} markerEnd="url(#pcArrowGreen)" />
              <text x={48} y={-6} textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#2F7D32">
                Ce (ha/h)
              </text>
            </g>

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

      {/* 7. DRONE PULVERIZADOR (RPA AGRÍCOLA DETALHADO) */}
      {screen === 'droneSprayer' && (
        <g transform="translate(0, 7)">
          {/* Crop canopy & soil horizon */}
          <CropCanopyRow ySoil={196} xStart={14} xEnd={426} step={22} height={15} />

          {/* Effective swath width dimension (3) */}
          <line x1={62} y1={174} x2={62} y2={192} stroke="#27272A" strokeWidth={1.1} />
          <line x1={378} y1={174} x2={378} y2={192} stroke="#27272A" strokeWidth={1.1} />
          <line
            x1={66}
            y1={182}
            x2={374}
            y2={182}
            stroke="#2F7D32"
            strokeWidth={1.4}
            markerStart="url(#pcArrowStartGray)"
            markerEnd="url(#pcArrowGray)"
          />
          <rect x={164} y={173} width={112} height={15} fill="#FAFAFC" />
          <text x={220} y={184} textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#1A1A1A">
            {t('Faixa efetiva (m)', 'Effective swath (m)')}
          </text>

          {/* Downwash airflow streamlines */}
          {[96, 148, 292, 344].map((dx) => (
            <g key={`dw-${dx}`}>
              <path
                d={`M${dx},62 Q${dx - 6},102 ${dx - 16},144`}
                fill="none"
                stroke="#94A3B8"
                strokeWidth={0.9}
                strokeDasharray="3 2"
              />
              <path
                d={`M${dx + 8},62 Q${dx + 14},102 ${dx + 22},144`}
                fill="none"
                stroke="#94A3B8"
                strokeWidth={0.9}
                strokeDasharray="3 2"
              />
            </g>
          ))}

          {/* Under-arm spray nozzles & droplet fans */}
          {[96, 152, 288, 344].map((nx) => (
            <g key={`dn-${nx}`}>
              <line x1={nx} y1={60} x2={nx} y2={78} stroke="#3F3F46" strokeWidth={1.3} />
              <rect x={nx - 3} y={78} width={6} height={5} fill="#2F7D32" stroke="#18181B" strokeWidth={0.7} />
              <SprayFanWithDroplets
                x={nx}
                yTop={83}
                yBottom={166}
                halfWidth={32}
                highlight
              />
            </g>
          ))}

          {/* Agricultural Spray Drone Assembly (front/three-quarter view) */}
          <g transform="translate(220, 56)">
            {/* Landing gear skids (trem de pouso) */}
            <path d="M -28 16 L -44 48 M 28 16 L 44 48" stroke="#3F3F46" strokeWidth={2.4} />
            <line x1={-54} y1={48} x2={-30} y2={48} stroke="#27272A" strokeWidth={2.8} strokeLinecap="round" />
            <line x1={30} y1={48} x2={54} y2={48} stroke="#27272A" strokeWidth={2.8} strokeLinecap="round" />
            <line x1={-34} y1={32} x2={34} y2={32} stroke="#52525B" strokeWidth={1.2} />

            {/* 4 Rotor Arms (2 foreground wide arms + 2 rear perspective arms) */}
            <line x1={-124} y1={-4} x2={124} y2={-4} stroke="#3F3F46" strokeWidth={4} />
            <line x1={-76} y1={-14} x2={76} y2={-14} stroke="#52525B" strokeWidth={2.8} />

            {/* Motors, navigation LEDs & 2-blade Propellers with swept motion arcs */}
            {[
              { mx: -124, my: -4, rx: 46, led: '#DC2626' },
              { mx: -74, my: -14, rx: 38, led: '#DC2626' },
              { mx: 74, my: -14, rx: 38, led: '#2F7D32' },
              { mx: 124, my: -4, rx: 46, led: '#2F7D32' },
            ].map((m, idx) => (
              <g key={idx} transform={`translate(${m.mx}, ${m.my})`}>
                {/* Propeller swept arc */}
                <ellipse
                  cx={0}
                  cy={-9}
                  rx={m.rx}
                  ry={4.5}
                  fill="#E2E8F0"
                  fillOpacity={0.35}
                  stroke="#71717A"
                  strokeWidth={0.8}
                  strokeDasharray="4 2"
                />
                {/* 2-blade propeller */}
                <line x1={-m.rx + 4} y1={-9} x2={m.rx - 4} y2={-9} stroke="#27272A" strokeWidth={2.2} strokeLinecap="round" />
                {/* Motor housing */}
                <rect x={-7} y={-8} width={14} height={9} rx={1.5} fill="#3F3F46" stroke="#18181B" strokeWidth={1} />
                {/* Navigation LED */}
                <circle cx={0} cy={4} r={2.2} fill={m.led} />
              </g>
            ))}

            {/* RTK Mushroom Antenna on mast */}
            <line x1={-14} y1={-22} x2={-14} y2={-38} stroke="#3F3F46" strokeWidth={1.6} />
            <ellipse cx={-14} cy={-39} rx={8} ry={3.5} fill="#FFFFFF" stroke="#27272A" strokeWidth={1.1} />

            {/* Top Battery Pack */}
            <rect x={-18} y={-24} width={38} height={11} rx={2} fill="#52525B" stroke="#18181B" strokeWidth={1.1} />
            <rect x={-12} y={-21} width={12} height={3} fill="#2F7D32" />

            {/* Central Avionics Shell */}
            <rect x={-34} y={-13} width={68} height={22} rx={3} fill="#FFFFFF" stroke="#27272A" strokeWidth={1.4} />
            <rect x={-26} y={-9} width={52} height={8} rx={1} fill="#F4F4F5" stroke="#D4D4DC" strokeWidth={0.8} />

            {/* Translucent Spray Tank (4) with Liquid Level & Graduations */}
            <rect x={-26} y={8} width={52} height={28} rx={3} fill="#FFFFFF" stroke="#27272A" strokeWidth={1.4} />
            <rect x={-24.5} y={17} width={49} height={17.5} rx={2} fill="#2F7D32" fillOpacity={0.22} />
            <line x1={-24.5} y1={17} x2={24.5} y2={17} stroke="#2F7D32" strokeWidth={1.2} />
            <line x1={16} y1={13} x2={22} y2={13} stroke="#52525B" strokeWidth={0.8} />
            <line x1={16} y1={21} x2={22} y2={21} stroke="#52525B" strokeWidth={0.8} />
            <line x1={16} y1={29} x2={22} y2={29} stroke="#52525B" strokeWidth={0.8} />
            <text x={0} y={29} textAnchor="middle" fontSize="7" fontWeight="700" fill="#1A1A1A">
              {t('TANQUE (L)', 'TANK (L)')}
            </text>
          </g>

          {/* Flight speed indicator arrow (2) */}
          <line x1={26} y1={26} x2={106} y2={26} stroke="#2F7D32" strokeWidth={1.8} markerEnd="url(#pcArrowGreen)" />
          <text x={66} y={20} textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#2F7D32">
            v (km/h)
          </text>

          {/* Target application volume tag (1) */}
          <rect x={330} y={14} width={96} height={20} rx={2} fill="#FFFFFF" stroke="#2F7D32" strokeWidth={1.1} />
          <text x={378} y={27} textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#1A1A1A">
            {t('Alvo: V (L/ha)', 'Target: V (L/ha)')}
          </text>

          {/* Callouts 1..4 */}
          <CalloutBadge x={378} y={50} num={1} active={activeField === 1} leaderTo={[378, 34]} />
          <CalloutBadge x={122} y={26} num={2} active={activeField === 2} />
          <CalloutBadge x={290} y={182} num={3} active={activeField === 3} />
          <CalloutBadge x={220} y={120} num={4} active={activeField === 4} leaderTo={[220, 92]} />
        </g>
      )}

      {/* 8. UNIFORMIDADE E GOTAS (PAPEL SENSÍVEL + LUPA 1 CM²) */}
      {screen === 'dropletUniformity' && (
        <g>
          {/* Left area: Sprayer boom over crop canopy with yellow sensitive-paper cards */}
          <CropCanopyRow ySoil={210} xStart={14} xEnd={286} step={24} height={28} />

          {/* Boom truss + nozzles spraying over sampled canopy positions */}
          <TrussedSprayBoom
            xStart={22}
            xEnd={274}
            yTop={34}
            height={10}
            nozzleXs={[54, 118, 182, 246]}
            sprayBottomY={156}
            fanHalfWidth={26}
          />
          <text
            x={148}
            y={25}
            textAnchor="middle"
            fontSize="8"
            fontWeight="700"
            fill="#52525B"
          >
            {t('BARRA E PONTOS DE AMOSTRAGEM', 'BOOM & SAMPLING STATIONS')}
          </text>

          {/* Canopy support stakes / clip holders & 4 yellow sensitive-paper cards with blue spots */}
          {[
            { cx: 54, cy: 170, label: 'A1', spots: [[-5, -3, 1.3], [2, -4, 1.0], [5, 2, 1.4], [-2, 3, 0.9], [0, 0, 1.2]] },
            { cx: 118, cy: 184, label: 'A2', spots: [[-4, -2, 1.1], [3, -3, 1.3], [-1, 3, 1.0], [5, 3, 0.9]] },
            { cx: 182, cy: 168, label: 'A3', spots: [[-6, -3, 1.4], [-1, -4, 1.2], [4, -2, 1.1], [-3, 2, 1.3], [3, 3, 1.5], [0, 0, 1.0]] },
            { cx: 246, cy: 186, label: 'A4', spots: [[-4, -2, 1.0], [2, -1, 1.2], [-2, 3, 1.1], [4, 3, 0.9]] },
          ].map((card) => (
            <g key={card.label} transform={`translate(${card.cx}, ${card.cy})`}>
              {/* Wooden/wire stake */}
              <line x1={0} y1={8} x2={0} y2={210 - card.cy} stroke="#52525B" strokeWidth={1.2} />
              {/* Yellow sensitive paper card */}
              <rect
                x={-13}
                y={-8}
                width={26}
                height={16}
                rx={1}
                fill="#FEF08A"
                stroke="#A16207"
                strokeWidth={1.1}
              />
              {/* Blue clip at edge */}
              <rect x={-15} y={-2.5} width={3.5} height={5} rx={0.5} fill="#3F3F46" />
              {/* Blue droplet stain spots */}
              {card.spots.map(([sx, sy, sr], idx) => (
                <circle key={idx} cx={sx} cy={sy} r={sr} fill="#1D4ED8" />
              ))}
              {/* Station label tag */}
              <rect x={-9} y={-20} width={18} height={10} rx={1} fill="#FFFFFF" stroke="#D4D4DC" strokeWidth={0.7} />
              <text x={0} y={-12.5} textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#1A1A1A">
                {card.label}
              </text>
            </g>
          ))}

          {/* Leader dashed lines from card A3 to magnifier zoom inset */}
          <line x1={195} y1={162} x2={302} y2={58} stroke="#2F7D32" strokeWidth={1} strokeDasharray="3 2" />
          <line x1={195} y1={174} x2={302} y2={150} stroke="#2F7D32" strokeWidth={1} strokeDasharray="3 2" />

          {/* RIGHT AREA: Magnifying glass (lupa) zooming into 1 cm² grid on sensitive card */}
          <rect
            x={292}
            y={14}
            width={136}
            height={202}
            rx={2}
            fill="#FFFFFF"
            stroke="#D4D4DC"
            strokeWidth={1}
          />
          <text
            x={360}
            y={28}
            textAnchor="middle"
            fontSize="7.5"
            fontWeight="700"
            fill="#52525B"
          >
            {t('LUPA · QUADRO 1 cm²', 'MAGNIFIER · 1 cm² GRID')}
          </text>

          {/* Magnifier handle */}
          <line
            x1={392}
            y1={142}
            x2={418}
            y2={172}
            stroke="#27272A"
            strokeWidth={5.5}
            strokeLinecap="round"
          />
          <line
            x1={392}
            y1={142}
            x2={418}
            y2={172}
            stroke="#52525B"
            strokeWidth={2.5}
            strokeLinecap="round"
          />

          {/* Magnifier circular lens */}
          <circle cx={360} cy={104} r={54} fill="#FEF9C3" stroke="#27272A" strokeWidth={3} />
          <circle cx={360} cy={104} r={50} fill="#FEF08A" stroke="#A16207" strokeWidth={0.9} />

          {/* 1 cm² analyzed grid inside lens (56 x 56 centered at 360, 104) */}
          <g transform="translate(332, 76)">
            <rect
              x={0}
              y={0}
              width={56}
              height={56}
              fill="#FEF08A"
              stroke="#2F7D32"
              strokeWidth={1.3}
            />
            {[14, 28, 42].map((gPos) => (
              <g key={gPos}>
                <line x1={gPos} y1={0} x2={gPos} y2={56} stroke="#CA8A04" strokeWidth={0.6} strokeOpacity={0.6} />
                <line x1={0} y1={gPos} x2={56} y2={gPos} stroke="#CA8A04" strokeWidth={0.6} strokeOpacity={0.6} />
              </g>
            ))}

            {/* Varied blue stain spots (1.5 to 3.4 px radius) */}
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
              <circle
                key={`spot-${i}`}
                cx={dx}
                cy={dy}
                r={dr}
                fill="#1D4ED8"
                stroke="#1E3A8A"
                strokeWidth={0.4}
              />
            ))}
          </g>

          {/* Legend & 1 cm² caption */}
          <text x={360} y={175} textAnchor="middle" fontSize="8" fontWeight="700" fill="#1A1A1A">
            {t('Área analisada: 1 cm²', 'Analyzed area: 1 cm²')}
          </text>
          <text x={360} y={187} textAnchor="middle" fontSize="7" fill="#52525B">
            {t('Manchas azuis / cobertura %', 'Blue spots / coverage %')}
          </text>
          <rect x={302} y={194} width={116} height={15} rx={1.5} fill="#F6F6F8" stroke="#E2E2E8" strokeWidth={0.8} />
          <text x={360} y={204.5} textAnchor="middle" fontSize="7" fontWeight="600" fill="#2F7D32">
            {t('Densidade = N / Área', 'Density = N / Area')}
          </text>

          {/* Callouts 1..4 linked to inputs */}
          <CalloutBadge x={36} y={170} num={1} active={activeField === 1} />
          <CalloutBadge x={315} y={88} num={2} active={activeField === 2} leaderTo={[343, 98]} />
          <CalloutBadge x={315} y={136} num={3} active={activeField === 3} leaderTo={[332, 132]} />
          <CalloutBadge x={392} y={64} num={4} active={activeField === 4} leaderTo={[378, 86]} />
        </g>
      )}
    </svg>
  );
};
