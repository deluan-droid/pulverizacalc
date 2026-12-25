import React from 'react';
import { CalloutBadge, CropCanopyRow, hashUnit, TrussedSprayBoom } from './SvgPrimitives';

/** Desenhos técnicos das telas Diluição, Simulação, Clima, Bicos (corte) e Papel (ampliação). Só geometria de desenho. */
type Tr = (pt: string, en: string) => string;
type Fmt = (v: number | null | undefined, dec?: number) => string;
interface Base {
  t: Tr;
  fmt: Fmt;
  ativo?: number | null;
}

const VERDE = '#2E7D32';
const ESCURO = '#27272A';
const MEDIO = '#52525B';
const AMBAR = '#B45309';

const Defs = () => (
  <defs>
    <linearGradient id="ctCilindroV" x1="0" x2="1">
      <stop offset="0" stopColor="#71717A" />
      <stop offset="0.3" stopColor="#F4F4F5" />
      <stop offset="0.55" stopColor="#D4D4D8" />
      <stop offset="1" stopColor="#52525B" />
    </linearGradient>
    <linearGradient id="ctTanque" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFFFFF" />
      <stop offset="0.5" stopColor="#F1F5F9" />
      <stop offset="1" stopColor="#B8C2CE" />
    </linearGradient>
    <linearGradient id="ctCalda" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#7DBB8D" stopOpacity="0.85" />
      <stop offset="1" stopColor="#2F7D55" stopOpacity="0.9" />
    </linearGradient>
    <linearGradient id="ctPapel" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#FBF0B0" />
      <stop offset="1" stopColor="#EBD36C" />
    </linearGradient>
    <linearGradient id="ctRelevo" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#C9C2AE" />
      <stop offset="1" stopColor="#EFEBE0" />
    </linearGradient>
    <pattern id="ctLavouraH" width="9" height="5" patternUnits="userSpaceOnUse">
      <path d="M0,2.5H9" stroke="#D8CDB4" strokeWidth="0.6" />
      <ellipse cx="2.5" cy="2.5" rx="1.9" ry="1.2" fill="#8FB383" />
      <ellipse cx="7" cy="2.4" rx="1.6" ry="1" fill="#A3C296" />
    </pattern>
    <pattern id="ctLavouraV" width="5" height="9" patternUnits="userSpaceOnUse">
      <path d="M2.5,0V9" stroke="#D8CDB4" strokeWidth="0.6" />
      <ellipse cx="2.5" cy="2.5" rx="1.2" ry="1.9" fill="#8FB383" />
      <ellipse cx="2.4" cy="7" rx="1" ry="1.6" fill="#A3C296" />
    </pattern>
    <pattern id="ctTela" width="3" height="3" patternUnits="userSpaceOnUse">
      <path d="M0,0H3M0,0V3" stroke="#71717A" strokeWidth="0.45" />
    </pattern>
  </defs>
);

const Txt: React.FC<{
  x: number;
  y: number;
  s?: number;
  b?: boolean;
  c?: string;
  m?: 'start' | 'middle' | 'end';
  children: React.ReactNode;
}> = ({ x, y, s = 6.6, b, c = MEDIO, m = 'middle', children }) => (
  <text x={x} y={y} fontSize={s} fontWeight={b ? 700 : 500} fill={c} textAnchor={m}>
    {children}
  </text>
);

/** Tubulação: parede escura e brilho no meio; `fluxo` é o tracejado que corre quando em movimento. */
const Tubo: React.FC<{ d: string; w?: number; cor?: string; fluxo?: string }> = ({ d, w = 4.4, cor = '#D4D4D8', fluxo }) => (
  <g fill="none" strokeLinejoin="round">
    <path d={d} stroke={ESCURO} strokeWidth={w} />
    <path d={d} stroke={cor} strokeWidth={w - 1.5} />
    <path d={d} stroke="#FFFFFF" strokeOpacity={0.55} strokeWidth={0.6} />
    {fluxo && <path d={d} className="fluxo" stroke={fluxo} strokeWidth={1.1} strokeDasharray="4 4" />}
  </g>
);

const Manometro: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 7 }) => (
  <g transform={`translate(${x}, ${y})`}>
    <circle r={r} fill="url(#pcGradMetal)" stroke={ESCURO} strokeWidth={0.8} />
    <circle r={r * 0.78} fill="#FFFFFF" stroke="#A1A1AA" strokeWidth={0.4} />
    {[-120, -80, -40, 0, 40, 80, 120].map((a) => (
      <path key={a} d={`M0,${-r * 0.7}V${-r * 0.52}`} stroke={MEDIO} strokeWidth={0.5} transform={`rotate(${a})`} />
    ))}
    <path d={`M0,0L${r * 0.38},${-r * 0.45}`} stroke={VERDE} strokeWidth={0.9} />
    <circle r={r * 0.12} fill={ESCURO} />
  </g>
);

// ---------------------------------------------------------------- Diluição e tanque
export interface DadosCalda {
  tanqueL: number | null;
  utilL: number | null;
  aguaL: number | null;
  produto: number | null;
  unidade: string;
  cargas: number | null;
  areaHa: number | null;
  areaCargaHa: number | null;
  volumeLHa: number | null;
}

export const CenaCalda: React.FC<Base & { d: DadosCalda }> = ({ t, fmt, ativo, d }) => {
  const TOPO = 54;
  const FUNDO = 172;
  const nivel = d.tanqueL && d.utilL ? Math.min(1, Math.max(0.05, d.utilL / d.tanqueL)) : 0.7;
  const yN = FUNDO - (FUNDO - TOPO) * nivel;
  const corpo = `M170,${TOPO}H316C340,${TOPO} 340,${FUNDO} 316,${FUNDO}H170C146,${FUNDO} 146,${TOPO} 170,${TOPO}Z`;
  // Talhão repartido por carga: a última faixa é mais estreita quando a carga é parcial
  const cargas = d.cargas ?? 0;
  const mostra = Math.min(12, Math.ceil(cargas));
  const base = cargas > 0 && cargas <= 12 ? cargas : Math.max(1, mostra);
  const px = (u: number, v: number): [number, number] => [366 + u * 100 + v * 24, 90 - v * 52];
  const faixa = (a: number, b: number) =>
    [px(a, 0), px(b, 0), px(b, 1), px(a, 1)].map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ');
  return (
    <g>
      <Defs />
      <clipPath id="ctCorpoTanque">
        <path d={corpo} />
      </clipPath>

      {/* piso e berço */}
      <rect x={10} y={228} width={376} height={5} fill="#D4D4D8" />
      <path d="M10,228H386" stroke={MEDIO} strokeWidth={0.8} />
      <ellipse cx={244} cy={229} rx={104} ry={4} fill="url(#pcSoftShadow)" />
      <path d="M176,170L166,228H180L190,172ZM312,170L322,228H308L298,172Z" fill="url(#ctCilindroV)" stroke={ESCURO} strokeWidth={0.8} />
      <rect x={160} y={184} width={168} height={6} fill="url(#pcGradMetal)" stroke={ESCURO} strokeWidth={0.7} />

      {/* entrada de água com registro */}
      <Tubo d="M112,30H244V44" fluxo="#3B82C4" />
      <g transform="translate(160, 30)">
        <path d="M-7,-5L7,5V-5L-7,5Z" fill="url(#pcGradMetal)" stroke={ESCURO} strokeWidth={0.8} />
        <path d="M0,0V-9M-6,-9H6" stroke={ESCURO} strokeWidth={1.5} />
      </g>
      <Txt x={108} y={32.5} m="end" b c="#2B6CA3">{t('Água', 'Water')}</Txt>

      {/* tanque em corte */}
      <path d={corpo} fill="url(#ctTanque)" />
      <g clipPath="url(#ctCorpoTanque)">
        <rect x={140} y={yN} width={210} height={FUNDO - yN + 2} fill="url(#ctCalda)" />
        <ellipse cx={243} cy={yN} rx={92} ry={3.2} fill="#A9D3B2" stroke={VERDE} strokeWidth={0.6} />
        <g className="fluxo" fill="none" stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={0.8} strokeDasharray="4 4">
          {[196, 228, 260, 292].map((x) => (
            <path key={x} d={`M${x},150C${x},138 ${x + 16},138 ${x + 16},148`} />
          ))}
        </g>
      </g>
      <Tubo d="M340,160H186" w={3.8} />
      {[196, 228, 260, 292].map((x) => (
        <path key={x} d={`M${x - 2.4},158L${x - 1.4},151H${x + 1.4}L${x + 2.4},158Z`} fill={ESCURO} />
      ))}
      <path d={corpo} fill="none" stroke={ESCURO} strokeWidth={1.1} />
      {[204, 288].map((x) => (
        <g key={x} fill="none">
          <path d={`M${x},${TOPO}C${x - 3},90 ${x - 3},136 ${x},${FUNDO}`} stroke={ESCURO} strokeWidth={2.2} />
          <path d={`M${x - 0.4},${TOPO + 2}C${x - 3.4},90 ${x - 3.4},136 ${x - 0.4},${FUNDO - 2}`} stroke="#A1A1AA" strokeWidth={0.6} />
        </g>
      ))}

      <path d="M166,64Q243,56 322,64Q243,74 166,64Z" fill="#FFFFFF" fillOpacity={0.28} />

      {/* tampa e cesto filtrante */}
      <path d="M230,56V76Q244,82 258,76V56Z" fill="#FFFFFF" fillOpacity={0.6} />
      <path d="M230,56V76Q244,82 258,76V56Z" fill="url(#ctTela)" stroke={MEDIO} strokeWidth={0.7} />
      <rect x={227} y={47} width={34} height={8} fill="url(#ctCilindroV)" stroke={ESCURO} strokeWidth={0.8} />
      <path d="M224,47Q244,40 264,47Z" fill="#3F3F46" stroke={ESCURO} strokeWidth={0.8} />

      {/* régua de nível em litros */}
      <rect x={160} y={62} width={5} height={102} rx={2.5} fill="#FFFFFF" fillOpacity={0.9} stroke={MEDIO} strokeWidth={0.6} />
      <rect x={161} y={Math.max(63, yN)} width={3} height={163 - Math.max(63, yN)} rx={1.5} fill={VERDE} />
      {[0.25, 0.5, 0.75, 1].map((k) => {
        const y = FUNDO - 6 - k * (FUNDO - TOPO - 12);
        return (
          <g key={k}>
            <path d={`M165,${y}h5`} stroke={ESCURO} strokeWidth={0.8} />
            {d.tanqueL !== null && (
              <Txt x={172} y={y + 2.2} m="start" s={6} b c={ESCURO}>{fmt(d.tanqueL * k, 0)}</Txt>
            )}
          </g>
        );
      })}
      <Txt x={246} y={112} s={12} b c="#FFFFFF">{d.utilL !== null ? `${fmt(d.utilL, 0)} L` : ''}</Txt>
      <Txt x={246} y={123} s={6.6} b c="#FFFFFF">{t('úteis por carga', 'usable per load')}</Txt>

      {/* incorporador de produto e embalagem */}
      <Tubo d="M68,142V156H155" fluxo={VERDE} />
      <path d="M40,104H96L77,134V142H59V134Z" fill="url(#ctCilindroV)" stroke={ESCURO} strokeWidth={0.9} />
      <ellipse cx={68} cy={104} rx={28} ry={5} fill="#E4E4E7" stroke={ESCURO} strokeWidth={0.9} />
      <ellipse cx={68} cy={104.5} rx={22} ry={3.4} fill="#5C9E6E" />
      <path d="M54,142L48,228M82,142L88,228M51,186H85" stroke={MEDIO} strokeWidth={1.6} fill="none" />
      <g transform="translate(40, 80) rotate(24)">
        <path d="M-15,-8Q-15,-11 -12,-11H8L13,-6V6Q13,11 8,11H-12Q-15,11 -15,8Z" fill="url(#ctTanque)" stroke={ESCURO} strokeWidth={0.9} />
        <path d="M13,-5H19V1H13Z" fill={VERDE} stroke={ESCURO} strokeWidth={0.7} />
        <path d="M-9,-7.6H3" stroke={MEDIO} strokeWidth={1.8} strokeLinecap="round" />
        <rect x={-11} y={-4} width={17} height={12} fill="#FFFFFF" stroke={VERDE} strokeWidth={0.7} />
        <path d="M-9,-1H3M-9,1.6H1M-9,4.2H2" stroke="#A1A1AA" strokeWidth={0.6} />
      </g>
      <path d="M58,86Q66,90 67,103" fill="none" stroke="#3E8E57" strokeWidth={1.6} strokeLinecap="round" />
      <Txt x={100} y={122} m="start">{t('Incorporador', 'Inductor')}</Txt>

      {/* sucção, filtro, bomba, retorno e pressão */}
      <Tubo d="M244,172V210H346" fluxo={VERDE} />
      <g transform="translate(288, 210)">
        <rect x={-8} y={-9} width={16} height={5} rx={1} fill={ESCURO} />
        <path d="M-6.5,-4H6.5V11Q0,17 -6.5,11Z" fill="#E8EEF2" stroke={ESCURO} strokeWidth={0.8} />
        <rect x={-3.5} y={-3} width={7} height={14} fill="url(#ctTela)" stroke={MEDIO} strokeWidth={0.4} />
      </g>
      <Txt x={288} y={242}>{t('Filtro', 'Filter')}</Txt>
      <Tubo d="M356,198V160H339" w={3.4} fluxo="#71717A" />
      <Txt x={360} y={156} m="start" s={6}>{t('retorno', 'return')}</Txt>
      <Tubo d="M368,210H392V151H404" cor="#A7CFA9" fluxo={VERDE} />
      <g transform="translate(356, 210)">
        <path d="M-14,14H14L11,18H-11Z" fill={ESCURO} />
        {[0, 120, 240].map((a) => (
          <ellipse key={a} cx={0} cy={-8} rx={6} ry={5} transform={`rotate(${a})`} fill="url(#pcGradMetal)" stroke={ESCURO} strokeWidth={0.8} />
        ))}
        <circle r={8} fill="url(#pcGradMetal)" stroke={ESCURO} strokeWidth={0.9} />
        <g className="roda" style={{ '--p': 60 } as React.CSSProperties}>
          <circle r={3.4} fill={VERDE} stroke={ESCURO} strokeWidth={0.6} />
          <path d="M-3.4,0H3.4M0,-3.4V3.4" stroke="#FFFFFF" strokeWidth={0.8} />
        </g>
      </g>
      <Txt x={356} y={242}>{t('Bomba', 'Pump')}</Txt>
      <path d="M392,184H382" stroke={ESCURO} strokeWidth={1.4} />
      <Manometro x={376} y={184} />

      {/* barra */}
      <TrussedSprayBoom xStart={402} xEnd={488} yTop={142} height={7} nozzleXs={[416, 445, 474]} sprayBottomY={200} fanHalfWidth={15} />
      <CropCanopyRow ySoil={214} xStart={408} xEnd={480} step={13} height={13} />
      {d.volumeLHa !== null && <Txt x={445} y={136} b c={ESCURO} s={7}>{`${fmt(d.volumeLHa, 0)} L/ha`}</Txt>}

      {/* talhão repartido por carga */}
      {Array.from({ length: mostra }, (_, i) => (
        <polygon key={i} points={faixa(i / base, Math.min(1, (i + 1) / base))} fill={i % 2 === 0 ? '#8DBB8F' : '#B4D3B2'} stroke="#FFFFFF" strokeWidth={0.7} />
      ))}
      <polygon points={faixa(0, 1)} fill={mostra ? 'none' : '#E9EFE6'} stroke={ESCURO} strokeWidth={0.9} />
      <path d={`M366,90V95H466V90M466,95L490,43V38`} fill="none" stroke={ESCURO} strokeWidth={0.6} />
      <Txt x={428} y={18} b c={ESCURO} s={7.4}>
        {d.areaHa !== null ? `${t('Talhão', 'Field')}: ${fmt(d.areaHa, 1)} ha` : t('Talhão (ha)', 'Field (ha)')}
      </Txt>
      <Txt x={428} y={28} s={6.4}>
        {cargas > 0 && d.areaCargaHa !== null
          ? t(`${fmt(cargas, 1)} cargas de ${fmt(d.areaCargaHa, 1)} ha`, `${fmt(cargas, 1)} loads of ${fmt(d.areaCargaHa, 1)} ha`)
          : ''}
      </Txt>
      {cargas > 12 && <Txt x={416} y={104} s={5.8}>{t('12 faixas representam todas', '12 strips stand for all')}</Txt>}

      {/* composição da carga cheia */}
      <Txt x={10} y={16} m="start" b c={ESCURO} s={7}>{t('Carga cheia', 'Full load')}</Txt>
      <Txt x={10} y={26} m="start" s={6.6} c="#2B6CA3" b>{d.aguaL !== null ? `${fmt(d.aguaL, 0)} L ${t('de água', 'of water')}` : ''}</Txt>
      <Txt x={10} y={36} m="start" s={6.6} c={VERDE} b>
        {d.produto !== null ? `+ ${fmt(d.produto, 2)} ${d.unidade} ${t('de produto', 'of product')}` : ''}
      </Txt>

      <CalloutBadge x={18} y={116} num={1} active={ativo === 1} leaderTo={[46, 112]} />
      <CalloutBadge x={445} y={240} num={2} active={ativo === 2} leaderTo={[445, 192]} />
      <CalloutBadge x={352} y={56} num={3} active={ativo === 3} leaderTo={[384, 66]} />
      <CalloutBadge x={300} y={34} num={4} active={ativo === 4} leaderTo={[284, 58]} />
    </g>
  );
};

// ---------------------------------------------------------------- Simulação da operação
const PASSADAS = 6;
const XE = 152;
const XD = 464;
const yPassada = (i: number) => 43 + i * ALTURA_PASSADA;
const ALTURA_PASSADA = 30;
/** Percurso inteiro em px: passadas mais as meias-voltas de cabeceira. */
export const ROTA_PX = PASSADAS * (XD - XE) + (PASSADAS - 1) * Math.PI * (ALTURA_PASSADA / 2);
/** Em movimento o desenho fica em escala: cada passada tem a largura da barra. */
export const pxPorMetroTalhao = (barraM: number) => ALTURA_PASSADA / barraM;
/** A barra fica atrás do centro da máquina: a faixa aplicada termina nela (fração do percurso). */
const ATRASO_BARRA = 0.0068;
/** Ida e volta no talhão: 6 passadas esquemáticas com manobra nas cabeceiras. */
export const ROTA_TALHAO = Array.from({ length: PASSADAS }, (_, i) => {
  const ida = i % 2 === 0;
  const fim = ida ? XD : XE;
  return i === PASSADAS - 1 ? `H${fim}` : `H${fim}A15,15 0 0 ${ida ? 1 : 0} ${fim},${yPassada(i + 1)}`;
}).reduce((d, s) => d + s, `M${XE},${yPassada(0)}`);

/** Máquina vista de cima, andando para a direita; a barra fica atrás. */
const MaquinaMini = () => (
  <g>
    <ellipse cx={1} cy={1.5} rx={17} ry={8} fill="url(#pcSoftShadow)" />
    <path d="M-15,-14.5V14.5M-12.6,-14.5V14.5" stroke={VERDE} strokeWidth={0.9} />
    {[-12, -8, -4, 0, 4, 8, 12].map((y) => (
      <path key={y} d={`M-15,${y}L-12.6,${y + 2}M-15,${y}h-1.6`} stroke={ESCURO} strokeWidth={0.6} />
    ))}
    {([[-8, -7.4], [-8, 5], [7, -7.4], [7, 5]] as const).map(([x, y]) => (
      <rect key={`${x}${y}`} x={x} y={y} width={7.5} height={2.4} rx={0.8} fill="#18181B" />
    ))}
    <path d="M-11,-4.4H12L15.5,-2.4V2.4L12,4.4H-11Z" fill="url(#pcGradGreen)" stroke="#1B5E20" strokeWidth={0.6} />
    <rect x={-10} y={-3.8} width={12} height={7.6} rx={3} fill="url(#ctTanque)" stroke={ESCURO} strokeWidth={0.5} />
    <circle cx={-4} cy={0} r={1.4} fill={ESCURO} />
    <path d="M3.4,-3.6H9L10.6,-2.4V2.4L9,3.6H3.4Z" fill="url(#pcGradGlass)" stroke={ESCURO} strokeWidth={0.5} />
    <rect x={4} y={-2.4} width={3.6} height={4.8} rx={0.6} fill={VERDE} />
  </g>
);

/** Caminhão de apoio visto de cima, de frente para o alto. */
const CaminhaoApoio = () => (
  <g>
    <ellipse cx={1.5} cy={4} rx={15} ry={44} fill="url(#pcSoftShadow)" />
    {[-27, 12, 22].map((y) => (
      <g key={y} fill="#18181B">
        <rect x={-12} y={y} width={3} height={8} rx={1} />
        <rect x={9} y={y} width={3} height={8} rx={1} />
      </g>
    ))}
    <path d="M-9,-24Q-9,-38 -6,-39H6Q9,-38 9,-24Z" fill="url(#pcGradGreen)" stroke="#1B5E20" strokeWidth={0.8} />
    <path d="M-7,-33Q0,-36 7,-33L6,-29H-6Z" fill="url(#pcGradGlass)" />
    <path d="M-12.5,-34h3M9.5,-34h3" stroke={ESCURO} strokeWidth={1.6} />
    <rect x={-10} y={-20} width={20} height={54} rx={6} fill="url(#ctCilindroV)" stroke={ESCURO} strokeWidth={0.8} />
    {[-8, 7, 22].map((y) => (
      <path key={y} d={`M-10,${y}H10`} stroke="#71717A" strokeWidth={0.6} />
    ))}
    {[-14, 1, 15].map((y) => (
      <circle key={y} cx={0} cy={y} r={2.8} fill="#E4E4E7" stroke={ESCURO} strokeWidth={0.6} />
    ))}
    <rect x={-6} y={34} width={12} height={4} fill={ESCURO} />
  </g>
);

export interface DadosCiclo {
  areaHa: number | null;
  volumeLHa: number | null;
  tanqueL: number | null;
  capacidadeHaH: number | null;
  recargaMin: number | null;
  paradas: number | null;
  autonomiaHa: number | null;
  velocidadeKmh: number | null;
  barraM: number | null;
}

export const CenaCiclo: React.FC<Base & { d: DadosCiclo; anima: boolean; ritmo: number }> = ({ t, fmt, ativo, d, anima, ritmo }) => {
  const PARADO = 0.4;
  // Onde o tanque acaba: fração da área aplicada levada para a posição na passada correspondente
  const { areaHa, autonomiaHa, paradas } = d;
  const pinos =
    !anima && areaHa && autonomiaHa && paradas && paradas <= 24
      ? Array.from({ length: paradas }, (_, k) => {
          const f = Math.min(0.9999, ((k + 1) * autonomiaHa) / areaHa) * PASSADAS;
          const i = Math.floor(f);
          const u = f - i;
          return { x: i % 2 === 0 ? XE + u * (XD - XE) : XD - u * (XD - XE), y: yPassada(i) };
        })
      : [];
  const val = (v: number | null, dec: number, un: string) => (v !== null ? `${fmt(v, dec)} ${un}` : '-');
  const ficha: [number, string, string][] = [
    [1, t('Área', 'Area'), val(d.areaHa, 1, 'ha')],
    [2, t('Volume', 'Volume'), val(d.volumeLHa, 0, 'L/ha')],
    [3, t('Tanque', 'Tank'), val(d.tanqueL, 0, 'L')],
    [4, t('Capacidade', 'Capacity'), val(d.capacidadeHaH, 1, 'ha/h')],
    [5, t('Recarga', 'Refill'), val(d.recargaMin, 0, 'min')],
  ];
  const passadaM = d.barraM ? (XD - XE) / pxPorMetroTalhao(d.barraM) : 0;
  const trechoHa = d.barraM ? (passadaM * d.barraM * PASSADAS) / 10000 : 0;
  const vezes = ritmo === 1 ? t('tempo real', 'real time') : t(`${ritmo}x mais rápido que o real`, `${ritmo}x faster than real`);
  const mangueira = 'M115,128C134,128 126,92 136,76';
  return (
    <g>
      <Defs />
      {/* carreador */}
      <rect x={92} y={12} width={28} height={226} fill="#E2D7BF" />
      <path d="M100,12V238M112,12V238" stroke="#CDBE9E" strokeWidth={3.4} />
      <path d="M92,12V238M120,12V238" stroke="#B9A988" strokeWidth={0.7} />

      {/* talhão: cabeceiras e linhas de plantio */}
      <rect x={128} y={26} width={360} height={184} fill="#F3EEDF" />
      <rect x={XE} y={26} width={XD - XE} height={184} fill="url(#ctLavouraH)" />
      <rect x={128} y={26} width={XE - 128} height={184} fill="url(#ctLavouraV)" />
      <rect x={XD} y={26} width={488 - XD} height={184} fill="url(#ctLavouraV)" />
      <rect x={118} y={62} width={14} height={24} fill="#E2D7BF" />

      {/* faixa aplicada: na manobra de cabeceira não há aplicação */}
      <clipPath id="ctAplicado">
        <rect x={XE} y={26} width={XD - XE} height={184} />
      </clipPath>
      <g clipPath="url(#ctAplicado)">
        <path
          d={ROTA_TALHAO}
          pathLength={1}
          className="faixa-aplicada"
          fill="none"
          stroke="#1F7A3A"
          strokeOpacity={0.36}
          strokeWidth={29}
          strokeDasharray="1"
          strokeDashoffset={1 - PARADO + ATRASO_BARRA}
          style={{ '--atraso': ATRASO_BARRA } as React.CSSProperties}
        />
      </g>
      {Array.from({ length: PASSADAS - 1 }, (_, i) => (
        <path key={i} d={`M${XE},${yPassada(i) + 15}H${XD}`} stroke="#FFFFFF" strokeWidth={0.8} strokeOpacity={0.85} />
      ))}
      <path d={ROTA_TALHAO} fill="none" stroke={ESCURO} strokeWidth={0.7} strokeDasharray="5 3 1 3" strokeOpacity={0.55} />
      <path d={`M${XE},26V210M${XD},26V210`} stroke={MEDIO} strokeWidth={0.6} strokeDasharray="3 2" />
      <path d="M128,86V210H488V26H128V62" fill="none" stroke={ESCURO} strokeWidth={1.1} />
      <Txt x={140} y={220} s={5.8}>{t('cabeceira', 'headland')}</Txt>
      <Txt x={476} y={220} s={5.8}>{t('cabeceira', 'headland')}</Txt>

      {/* onde o tanque acaba */}
      {pinos.map((p, k) => (
        <g key={k} transform={`translate(${p.x.toFixed(1)}, ${p.y})`}>
          <path d="M0,0L-4.6,-7.4A5.4,5.4 0 1 1 4.6,-7.4Z" fill="#FFFFFF" stroke={AMBAR} strokeWidth={1} />
          <Txt x={0} y={-8.4} s={5.8} b c={AMBAR}>{k + 1}</Txt>
        </g>
      ))}

      {/* máquina no percurso */}
      <g className="maquina-rota" style={{ offsetPath: `path('${ROTA_TALHAO}')`, offsetDistance: `${PARADO * 100}%` }}>
        <MaquinaMini />
      </g>

      {/* apoio com mangueira até a entrada do talhão */}
      <path d={mangueira} fill="none" stroke={ESCURO} strokeWidth={2.4} />
      <path d={mangueira} fill="none" stroke="#7FB489" strokeWidth={1} />
      <rect x={133} y={70} width={6} height={6} rx={1} fill="url(#pcGradMetal)" stroke={ESCURO} strokeWidth={0.7} />
      <g transform="translate(106, 122)">
        <CaminhaoApoio />
      </g>

      {/* ficha com os dados da tela */}
      {ficha.map(([n, rot, texto], i) => (
        <g key={rot} transform={`translate(8, ${22 + i * 40})`}>
          <path d="M0,28H74" stroke="#D4D4DC" strokeWidth={0.7} />
          <CalloutBadge x={10} y={12} num={n} active={ativo === n} />
          <Txt x={24} y={8} m="start" s={6.4}>{rot}</Txt>
          <Txt x={24} y={18} m="start" s={8} b c={ESCURO}>{texto}</Txt>
        </g>
      ))}

      {pinos.length > 0 && (
        <g transform="translate(168, 234)">
          <path d="M0,3L-3.4,-2.6A4,4 0 1 1 3.4,-2.6Z" fill="#FFFFFF" stroke={AMBAR} strokeWidth={0.9} />
          <Txt x={8} y={1} m="start" s={6.6}>
            {t(
              `onde o tanque acaba: ${paradas} parada(s), a cada ${fmt(autonomiaHa, 1)} ha`,
              `where the tank runs out: ${paradas} stop(s), every ${fmt(autonomiaHa, 1)} ha`
            )}
          </Txt>
        </g>
      )}
      {anima && (
        <g>
          <path d={`M${XE},234H${XD}M${XE},230v8M${XD},230v8`} stroke={MEDIO} strokeWidth={0.8} />
          <rect x={272} y={229} width={72} height={10} fill="#FAFAFC" />
          <Txt x={308} y={236.5} b c={ESCURO} s={7}>{`${fmt(passadaM, 0)} m`}</Txt>
        </g>
      )}
      <Txt x={8} y={258} m="start" s={6.4} c="#6E6E7A">
        {anima
          ? t(
              `Trecho em escala: 6 passadas de ${fmt(passadaM, 0)} m com barra de ${fmt(d.barraM, 1)} m (${fmt(trechoHa, 1)} ha), a ${fmt(d.velocidadeKmh, 1)} km/h, ${vezes}`,
              `Stretch to scale: 6 passes of ${fmt(passadaM, 0)} m with a ${fmt(d.barraM, 1)} m boom (${fmt(trechoHa, 1)} ha), at ${fmt(d.velocidadeKmh, 1)} km/h, ${vezes}`
            )
          : t('Planta esquemática sem escala: 6 passadas representam o talhão inteiro', 'Schematic plan, not to scale: 6 passes stand for the whole field')}
      </Txt>
    </g>
  );
};

// ---------------------------------------------------------------- Clima e Delta T
export interface DadosClima {
  tC: number | null;
  tuC: number | null;
  ur: number | null;
  ventoKmh: number | null;
  altitudeM: number | null;
  pressaoKpa: number | null;
  deltaT: number | null;
}

const Termometro: React.FC<{ x: number; yTopo: number; cor: string; molhado?: boolean }> = ({ x, yTopo, cor, molhado }) => (
  <g>
    <rect x={x - 3.4} y={34} width={6.8} height={92} rx={3.4} fill="#FFFFFF" stroke={MEDIO} strokeWidth={0.8} />
    <rect x={x - 1.3} y={yTopo} width={2.6} height={130 - yTopo} fill={cor} />
    <circle cx={x} cy={130} r={6} fill={cor} stroke={MEDIO} strokeWidth={0.8} />
    <circle cx={x - 2} cy={128} r={1.3} fill="#FFFFFF" fillOpacity={0.7} />
    {Array.from({ length: 11 }, (_, i) => (
      <path key={i} d={`M${x + 3.4},${116 - i * 7.6}h${i % 2 === 0 ? 4 : 2.4}`} stroke={MEDIO} strokeWidth={0.55} />
    ))}
    {molhado && (
      <g>
        <path d={`M${x - 6.6},124Q${x},120 ${x + 6.6},124V136Q${x},140 ${x - 6.6},136Z`} fill="#FFFFFF" fillOpacity={0.55} />
        <path d={`M${x - 6.6},124Q${x},120 ${x + 6.6},124V136Q${x},140 ${x - 6.6},136Z`} fill="url(#ctTela)" stroke="#5B8DB8" strokeWidth={0.7} />
        <path d={`M${x},138V150`} stroke="#5B8DB8" strokeWidth={2} strokeDasharray="1.5 1" />
        <rect x={x - 8.4} y={149} width={16.8} height={7.5} fill="#7FB2D9" fillOpacity={0.6} />
        <path d={`M${x - 9},145V157H${x + 9}V145`} fill="none" stroke={MEDIO} strokeWidth={0.9} />
      </g>
    )}
  </g>
);

export const CenaClima: React.FC<Base & { d: DadosClima }> = ({ t, fmt, ativo, d }) => {
  const yT = (v: number) => 116 - ((Math.max(-5, Math.min(45, v)) + 5) / 50) * 76;
  const yS = d.tC !== null ? yT(d.tC) : 70;
  const yU = d.tuC !== null ? yT(d.tuC) : 82;
  const v = Math.max(0, d.ventoKmh ?? 0);
  const desvio = Math.min(28, v * 1.5);
  const bicos = [252, 300, 348, 396, 444];
  return (
    <g>
      <Defs />
      {/* psicrômetro: as colunas sobem até a temperatura informada e a de bulbo úmido calculada */}
      <rect x={10} y={12} width={128} height={162} rx={2} fill="#FFFFFF" stroke="#D4D4DC" strokeWidth={0.9} />
      <Txt x={74} y={25} b c={ESCURO} s={7}>{t('Psicrômetro', 'Psychrometer')}</Txt>
      <path d={`M42,${yS}H108M86,${yU}H108`} stroke={VERDE} strokeWidth={0.6} strokeDasharray="2 1.5" />
      <Termometro x={42} yTopo={yS} cor="#C2410C" />
      <Termometro x={86} yTopo={yU} cor="#2B6CA3" molhado />
      {Math.abs(yU - yS) > 1 && <path d={`M105,${yS}V${yU}M102.5,${yS}h5M102.5,${yU}h5`} stroke={VERDE} strokeWidth={1.2} />}
      <Txt x={111} y={(yS + yU) / 2 - 1} m="start" b c={VERDE} s={6.8}>ΔT</Txt>
      <Txt x={111} y={(yS + yU) / 2 + 7} m="start" b c={VERDE} s={6.8}>{d.deltaT !== null ? `${fmt(d.deltaT, 1)}°` : '-'}</Txt>
      <Txt x={42} y={148} b c="#C2410C" s={7}>{d.tC !== null ? `${fmt(d.tC, 1)} °C` : '°C'}</Txt>
      <Txt x={42} y={157} s={6}>{t('bulbo seco', 'dry bulb')}</Txt>
      <Txt x={99} y={148} m="start" b c="#2B6CA3" s={7}>{d.tuC !== null ? `${fmt(d.tuC, 1)} °C` : ''}</Txt>
      <Txt x={86} y={167} s={6}>{t('bulbo úmido', 'wet bulb')}</Txt>

      {/* solo contínuo e estação */}
      <rect x={10} y={222} width={212} height={11} fill="#EAE3D4" />
      <path d="M10,222H222" stroke="#78716C" strokeWidth={1.2} />
      <ellipse cx={180} cy={223} rx={30} ry={3.4} fill="url(#pcSoftShadow)" />
      <path d="M180,152L158,222M180,152L202,222" stroke={MEDIO} strokeWidth={1.8} />
      <rect x={178.2} y={48} width={3.6} height={174} fill="url(#ctCilindroV)" stroke={ESCURO} strokeWidth={0.6} />
      <rect x={156} y={52} width={48} height={2.6} fill="url(#pcGradMetal)" stroke={ESCURO} strokeWidth={0.5} />
      {/* anemômetro de conchas */}
      <path d="M203,52V38" stroke={ESCURO} strokeWidth={1.6} />
      <path d="M203,37L191,40M203,37L216,39M203,37L207,30" stroke={ESCURO} strokeWidth={0.9} />
      {([[189, 40.5], [218, 39.5], [208, 28.5]] as const).map(([x, y]) => (
        <path key={x} d={`M${x - 3.6},${y - 2.6}A4.2,4.2 0 0 0 ${x + 3.8},${y + 1.4}Z`} fill="url(#pcGradTankDark)" stroke={ESCURO} strokeWidth={0.6} />
      ))}
      <circle cx={203} cy={37} r={2} fill={ESCURO} />
      {/* direção do vento */}
      <path d="M157,52V42M150,41H170" stroke={ESCURO} strokeWidth={1.3} />
      <path d="M175,41l-5,-2.6v5.2zM151,41l-3,-5h-6l3,5l-3,5h6z" fill={ESCURO} />
      {/* abrigo multiplacas */}
      <path d="M180,92H198" stroke={ESCURO} strokeWidth={1.8} />
      {Array.from({ length: 8 }, (_, i) => {
        const l = i === 0 ? 7 : 10;
        const y = 78 + i * 4.4;
        return (
          <path key={i} d={`M${200 - l},${y}H${200 + l}L${202 + l},${y + 2.8}H${198 - l}Z`} fill="url(#ctTanque)" stroke={MEDIO} strokeWidth={0.6} />
        );
      })}
      {/* painel solar e registrador */}
      <path d="M158,124L175,113V128L158,139Z" fill="#1E3A5F" stroke={ESCURO} strokeWidth={0.8} />
      <path d="M163.6,120.4V135.4M169.3,116.7V131.7M158,131.5L175,120.5" stroke="#7FA4C8" strokeWidth={0.5} />
      <rect x={170} y={142} width={20} height={26} rx={1.5} fill="url(#ctTanque)" stroke={ESCURO} strokeWidth={0.8} />
      <rect x={173} y={146} width={14} height={7} fill="#CFE3D1" stroke={MEDIO} strokeWidth={0.4} />
      <circle cx={180} cy={161} r={1.2} fill={VERDE} />
      {d.ur !== null && <Txt x={217} y={98} m="start" b c={ESCURO} s={7}>{`${t('UR', 'RH')} ${fmt(d.ur, 0)}%`}</Txt>}

      {/* vento */}
      <g className="fluxo" fill="none" stroke="#5B8DB8" strokeWidth={0.9} strokeLinecap="round" strokeDasharray="10 4">
        <path d="M240,44q26,-6 52,0t52,0" />
        <path d="M254,54q28,-6 56,0t56,0" />
        <path d="M244,64q24,-6 48,0t48,0" />
      </g>
      <path d="M352,44H380" stroke={VERDE} strokeWidth={1.5} markerEnd="url(#pcArrowGreen)" />
      <Txt x={312} y={30} b c={VERDE} s={7.6}>
        {d.ventoKmh !== null ? `${t('Vento', 'Wind')} ${fmt(d.ventoKmh, 1)} km/h` : t('Vento (km/h)', 'Wind (km/h)')}
      </Txt>

      {/* altitude */}
      <rect x={394} y={12} width={96} height={84} rx={2} fill="#FFFFFF" stroke="#D4D4DC" strokeWidth={0.9} />
      <path d="M412,80V66Q420,58 426,60T438,50T448,54T460,38T472,46T486,58V80Z" fill="url(#ctRelevo)" stroke={MEDIO} strokeWidth={0.8} />
      <path d="M416,74Q436,66 450,70T485,68M424,65Q442,58 456,60T480,58M444,55Q456,48 470,51" fill="none" stroke="#A79E86" strokeWidth={0.5} />
      <path d="M460,38V29" stroke={ESCURO} strokeWidth={0.8} />
      <path d="M460,29l7,2.5l-7,2.5z" fill={VERDE} />
      <path d="M398,80H486" stroke="#2B6CA3" strokeWidth={0.9} strokeDasharray="4 2" />
      <path d="M401,38H458M404,38V80M401.5,43L404,38L406.5,43M401.5,75L404,80L406.5,75" fill="none" stroke={MEDIO} strokeWidth={0.8} />
      <Txt x={424} y={26} b c={ESCURO} s={7.6}>{d.altitudeM !== null ? `${fmt(d.altitudeM, 0)} m` : 'm'}</Txt>
      <Txt x={442} y={91} s={6}>{d.pressaoKpa !== null ? `${t('pressão', 'pressure')} ${fmt(d.pressaoKpa, 1)} kPa` : ''}</Txt>

      {/* barra com jato inclinado pelo vento */}
      <TrussedSprayBoom xStart={232} xEnd={464} yTop={118} height={8} nozzleXs={bicos} sprayBottomY={196} fanHalfWidth={18} skipFanIndices={[0, 1, 2, 3, 4]} />
      {bicos.map((x, b) => (
        <g key={x}>
          <path
            className="nevoa"
            d={`M${x},138Q${x - 13 + desvio * 0.35},166 ${x - 19 + desvio},202H${x + 19 + desvio}Q${x + 13 + desvio * 0.35},166 ${x},138Z`}
            fill={VERDE}
            fillOpacity={0.1}
            stroke={VERDE}
            strokeOpacity={0.4}
            strokeWidth={0.7}
            strokeDasharray="3 2"
          />
          {Array.from({ length: 16 }, (_, i) => {
            const s = b * 31 + i;
            const k = 0.15 + hashUnit(s, 1) * 0.8;
            return (
              <circle key={i} cx={x + (hashUnit(s, 2) - 0.5) * 32 * k + desvio * k * k} cy={138 + 62 * k} r={0.45 + hashUnit(s, 3) * 0.75} fill={VERDE} fillOpacity={0.6} />
            );
          })}
          {/* gotas finas, que o vento carrega mais */}
          {v > 0 &&
            Array.from({ length: 5 }, (_, i) => (
              <circle key={`f${i}`} cx={x + 12 + desvio * (0.6 + i * 0.35)} cy={150 + hashUnit(b * 17 + i, 4) * 34} r={0.5} fill={AMBAR} fillOpacity={0.75} />
            ))}
        </g>
      ))}
      <CropCanopyRow ySoil={222} xStart={234} xEnd={478} step={16} height={20} />
      <Txt x={8} y={258} m="start" s={6.4} c="#6E6E7A">
        {t('Inclinação do jato só ilustrativa: cresce com o vento, não é cálculo de deriva', 'Spray tilt is illustrative: it grows with wind, it is not a drift calculation')}
      </Txt>

      <CalloutBadge x={22} y={44} num={1} active={ativo === 1} leaderTo={[39, 56]} />
      <CalloutBadge x={232} y={80} num={2} active={ativo === 2} leaderTo={[210, 84]} />
      <CalloutBadge x={236} y={20} num={3} active={ativo === 3} leaderTo={[212, 29]} />
      <CalloutBadge x={479} y={25} num={4} active={ativo === 4} leaderTo={[462, 38]} />
    </g>
  );
};

// ---------------------------------------------------------------- Bicos: corte do porta-bico
/** Mesma posição do corte antigo: linha em y 42 a 56, saída da ponta em (88, 100). */
export const CorteBico: React.FC<{ t: Tr; cor: string; contorno: string }> = ({ t, cor, contorno }) => (
  <g>
    <Defs />
    <rect x={26} y={42} width={105} height={14} fill="url(#pcGradMetal)" stroke={ESCURO} strokeWidth={0.8} />
    <rect x={26} y={46} width={105} height={6} fill="#A7CFA9" />
    <path d="M28,49H130" stroke={VERDE} strokeWidth={1.1} strokeDasharray="5 3" />
    {/* abraçadeira */}
    <path d="M74,38H102V60H74Z" fill="#3F3F46" stroke="#18181B" strokeWidth={0.8} />
    <path d="M74,42H102M74,56H102" stroke="#71717A" strokeWidth={0.5} />
    <circle cx={78.5} cy={49} r={1.8} fill="url(#pcGradMetal)" />
    <circle cx={97.5} cy={49} r={1.8} fill="url(#pcGradMetal)" />
    {/* corpo com válvula antigotejo */}
    <path d="M77,60H99V80H77Z" fill="#52525B" stroke="#18181B" strokeWidth={0.8} />
    <path d="M99,62H109Q113,62 113,66V72Q113,76 109,76H99Z" fill="#3F3F46" stroke="#18181B" strokeWidth={0.8} />
    <path d="M101,64V74" stroke="#D97706" strokeWidth={1.4} />
    <path d="M104,69l1.6,-3l1.8,6l1.8,-3" fill="none" stroke="#D4D4D8" strokeWidth={0.7} />
    {/* canal e filtro em corte */}
    <rect x={82} y={54} width={12} height={28} fill="#DDEEDD" stroke="#18181B" strokeWidth={0.5} />
    <rect x={84} y={60} width={8} height={19} rx={1} fill="url(#ctTela)" stroke={MEDIO} strokeWidth={0.5} />
    <path d="M88,50V97" stroke={VERDE} strokeWidth={1} strokeDasharray="4 3" />
    {/* capa de engate rápido na cor ISO */}
    <path d="M71,80H105V88L101,93H75L71,88Z" fill={cor} stroke={contorno} strokeWidth={0.9} />
    {[75, 80, 85, 91, 96, 101].map((x) => (
      <path key={x} d={`M${x},81V91`} stroke="#000000" strokeOpacity={0.22} strokeWidth={0.8} />
    ))}
    <path d="M72,82H104" stroke="#FFFFFF" strokeOpacity={0.45} strokeWidth={0.9} />
    {/* ponta */}
    <path d="M80,93H96L93.5,99H82.5Z" fill="url(#ctCilindroV)" stroke="#18181B" strokeWidth={0.8} />
    <path d="M85.6,99Q88,95.6 90.4,99" fill="#18181B" />
    <path d="M54,67H83M54,86H71M56,97H81" stroke="#A1A1AA" strokeWidth={0.5} />
    <Txt x={32} y={69} m="start">{t('Filtro', 'Filter')}</Txt>
    <Txt x={32} y={88} m="start" b c={VERDE}>{t('Capa', 'Cap')}</Txt>
    <Txt x={32} y={99} m="start" b c={ESCURO}>{t('Ponta', 'Tip')}</Txt>
    <Txt x={116} y={80} m="start" s={6}>{t('antigotejo', 'check valve')}</Txt>
  </g>
);

// ---------------------------------------------------------------- Papel: ampliação do quadro de 1 cm²
const MANCHAS = Array.from({ length: 46 }, (_, i) => ({
  x: 6 + hashUnit(i, 1) * 96,
  y: 6 + hashUnit(i, 2) * 88,
  r: 0.9 + hashUnit(i, 3) ** 2.4 * 4.2,
  e: 0.72 + hashUnit(i, 4) * 0.28,
  a: hashUnit(i, 5) * 180,
}));

/** Cartão ampliado com o quadro de contagem, 108 x 100 a partir de (0, 0). */
export const AmpliacaoPapel: React.FC = () => (
  <g>
    <Defs />
    <rect x={2} y={2.5} width={108} height={100} fill="#18181B" fillOpacity={0.12} />
    <rect x={0} y={0} width={108} height={100} fill="url(#ctPapel)" stroke="#8A6D12" strokeWidth={0.8} />
    {MANCHAS.map((m, i) => (
      <g key={i} transform={`translate(${m.x.toFixed(1)}, ${m.y.toFixed(1)}) rotate(${m.a.toFixed(0)})`}>
        <ellipse rx={m.r + 0.5} ry={(m.r + 0.5) * m.e} fill="#3F6FA8" fillOpacity={0.35} />
        <ellipse rx={m.r} ry={m.r * m.e} fill="#1F4E86" />
        {m.r > 3 && <circle cx={m.r + 1.6} cy={0.6} r={0.6} fill="#1F4E86" />}
      </g>
    ))}
    <path d="M0,0H108V100H0ZM26,22V78H82V22Z" fillRule="evenodd" fill="#FFFFFF" fillOpacity={0.5} />
    <rect x={26} y={22} width={56} height={56} fill="none" stroke={VERDE} strokeWidth={1.2} />
    {Array.from({ length: 11 }, (_, k) => (
      <path key={k} d={`M${26 + k * 5.6},78v${k % 5 === 0 ? 5 : 3}M26,${22 + k * 5.6}h${k % 5 === 0 ? -5 : -3}`} stroke={VERDE} strokeWidth={0.6} />
    ))}
    <Txt x={54} y={92} b c={VERDE} s={7}>10 mm</Txt>
    <path d="M44,-6H64V6H44Z" fill="url(#pcGradMetal)" stroke={ESCURO} strokeWidth={0.8} />
    <path d="M48,-6V-10H60V-6" fill="none" stroke={ESCURO} strokeWidth={1.2} />
  </g>
);
