import React from 'react';

/** Miniaturas cotadas do botão "i": mostram no desenho o que o campo mede. Traço fino, verde só no que é medido. */
const V = '#2F7D32';
const T = '#3F3F46';
const C = '#A1A1AA';
const SOLO = 78;

const H: React.FC<{ x1: number; x2: number; y: number; r: string }> = ({ x1, x2, y, r }) => (
  <g stroke={V} strokeWidth={1.1} fill="none">
    <path d={`M${x1},${y - 5}V${y + 5}M${x2},${y - 5}V${y + 5}M${x1},${y}H${x2}M${x1 + 5},${y - 2.5}L${x1},${y}L${x1 + 5},${y + 2.5}M${x2 - 5},${y - 2.5}L${x2},${y}L${x2 - 5},${y + 2.5}`} />
    <text x={(x1 + x2) / 2} y={y - 4} textAnchor="middle" fontSize={10} fontWeight={700} fill={V} stroke="none">{r}</text>
  </g>
);
const Vt: React.FC<{ y1: number; y2: number; x: number; r: string }> = ({ y1, y2, x, r }) => (
  <g stroke={V} strokeWidth={1.1} fill="none">
    <path d={`M${x - 5},${y1}H${x + 5}M${x - 5},${y2}H${x + 5}M${x},${y1}V${y2}M${x - 2.5},${y1 + 5}L${x},${y1}L${x + 2.5},${y1 + 5}M${x - 2.5},${y2 - 5}L${x},${y2}L${x + 2.5},${y2 - 5}`} />
    <text x={x + 7} y={(y1 + y2) / 2 + 3.5} fontSize={10} fontWeight={700} fill={V} stroke="none">{r}</text>
  </g>
);
const Txt: React.FC<{ x: number; y: number; c?: string; s?: number; m?: 'start' | 'middle'; children: React.ReactNode }> = ({ x, y, c = T, s = 9, m = 'middle', children }) => (
  <text x={x} y={y} textAnchor={m} fontSize={s} fontWeight={600} fill={c}>{children}</text>
);
const Solo = () => <path d={`M8,${SOLO}H232`} stroke="#8A7B62" strokeWidth={1.4} />;
const Planta: React.FC<{ x: number; h?: number }> = ({ x, h = 26 }) => (
  <path
    d={`M${x},${SOLO}V${SOLO - h}M${x},${SOLO - h * 0.35}Q${x - 6},${SOLO - h * 0.6} ${x - 9},${SOLO - h * 0.45}M${x},${SOLO - h * 0.45}Q${x + 6},${SOLO - h * 0.7} ${x + 9},${SOLO - h * 0.55}M${x},${SOLO - h * 0.7}Q${x - 4},${SOLO - h} ${x - 7},${SOLO - h * 0.85}M${x},${SOLO - h * 0.8}Q${x + 4},${SOLO - h * 1.1} ${x + 7},${SOLO - h * 0.95}`}
    fill="none" stroke="#6B8F6D" strokeWidth={1.2} strokeLinecap="round"
  />
);
const Pneu: React.FC<{ x: number; w?: number; h?: number; on?: boolean }> = ({ x, w = 18, h = 44, on }) => (
  <g>
    <rect x={x - w / 2} y={SOLO - h} width={w} height={h} rx={5} fill={on ? '#EDF5ED' : '#E4E4E7'} stroke={on ? V : T} strokeWidth={1.2} />
    {[0.25, 0.45, 0.65, 0.85].map((k) => (
      <path key={k} d={`M${x - w / 2 + 2},${SOLO - h * k + 3}L${x},${SOLO - h * k}L${x + w / 2 - 2},${SOLO - h * k + 3}`} fill="none" stroke={C} strokeWidth={1} />
    ))}
  </g>
);
const Bico: React.FC<{ x: number; y: number; ate?: number; meia?: number }> = ({ x, y, ate, meia = 18 }) => (
  <g>
    {ate !== undefined && <path d={`M${x},${y + 8}L${x - meia},${ate}H${x + meia}Z`} fill={V} fillOpacity={0.1} stroke={V} strokeOpacity={0.45} strokeWidth={0.7} />}
    <path d={`M${x - 3},${y}h6v5l-1.5,3h-3l-1.5,-3z`} fill={T} />
  </g>
);
const Barra: React.FC<{ y: number; x1?: number; x2?: number }> = ({ y, x1 = 20, x2 = 220 }) => (
  <path d={`M${x1},${y}H${x2}M${x1},${y - 6}H${x2}`} stroke={T} strokeWidth={1.4} />
);
const Tanque: React.FC<{ nivel: number }> = ({ nivel }) => (
  <g>
    <rect x={70} y={84 - nivel} width={76} height={nivel} fill={V} fillOpacity={0.16} />
    <rect x={70} y={14} width={76} height={70} rx={6} fill="none" stroke={T} strokeWidth={1.4} />
    <path d={`M70,${84 - nivel}H146`} stroke={V} strokeWidth={1} strokeDasharray="4 2" />
  </g>
);
const Copo = () => (
  <g>
    <Barra y={20} x1={40} x2={130} />
    <Bico x={84} y={20} />
    <path d="M84,28V48" stroke={V} strokeWidth={1.6} strokeDasharray="3 2" />
    <path d="M68,46L71,86H97L100,46" fill="none" stroke={T} strokeWidth={1.4} />
    <path d="M69.8,66L71,86H97L98.4,66Z" fill={V} fillOpacity={0.18} />
    {[54, 62, 70, 78].map((y) => <path key={y} d={`M92,${y}h6`} stroke={C} />)}
  </g>
);
const Relogio: React.FC<{ x: number }> = ({ x }) => (
  <g fill="none" stroke={V} strokeWidth={1.4}>
    <circle cx={x} cy={52} r={20} fill="#FFFFFF" />
    <path d={`M${x},52V38M${x},52L${x + 9},57M${x - 4},28h8M${x},28v4`} />
  </g>
);
const Mano: React.FC<{ r: string }> = ({ r }) => (
  <g>
    <path d="M30,84H210M120,84V72" stroke={T} strokeWidth={3} />
    <circle cx={120} cy={42} r={30} fill="#FFFFFF" stroke={T} strokeWidth={1.6} />
    {[-120, -80, -40, 0, 40, 80, 120].map((a) => (
      <path key={a} d="M120,17V22" stroke={T} transform={`rotate(${a} 120 42)`} />
    ))}
    <path d="M120,42L134,24" stroke={V} strokeWidth={2} />
    <circle cx={120} cy={42} r={2.6} fill={T} />
    <Txt x={120} y={62} c={V} s={10}>{r}</Txt>
  </g>
);
const Percurso = () => (
  <g>
    <Solo />
    <path d="M40,78V44l12,5l-12,5M200,78V44l12,5l-12,5" fill="none" stroke={T} strokeWidth={1.4} />
    <path d="M104,66h34v-12h-12l-4,-10h-12v10h-6zM100,58h-22" fill="#E4E4E7" stroke={T} strokeWidth={1.1} />
    <circle cx={110} cy={70} r={8} fill="#FFFFFF" stroke={T} strokeWidth={1.5} />
    <circle cx={134} cy={72} r={6} fill="#FFFFFF" stroke={T} strokeWidth={1.5} />
  </g>
);
const Hectare: React.FC<{ r: string }> = ({ r }) => (
  <g>
    <path d="M40,74L96,24H212L156,74Z" fill="#F6F3EB" stroke={T} strokeWidth={1.2} />
    {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${63 + i * 22},74L${119 + i * 18},24`} stroke="#6B8F6D" strokeWidth={0.8} />)}
    <Txt x={126} y={54} c={V} s={13}>{r}</Txt>
    <Txt x={98} y={88}>100 m × 100 m</Txt>
  </g>
);
const Cartao: React.FC<{ quadro?: boolean }> = ({ quadro }) => (
  <g>
    <rect x={50} y={16} width={140} height={64} fill="#F7E9A0" stroke={T} strokeWidth={1.2} />
    {([[64, 30, 3], [82, 52, 4], [96, 28, 2], [110, 62, 3], [122, 40, 4], [138, 26, 2.5], [150, 58, 4], [166, 36, 3], [178, 66, 2.5], [72, 68, 2], [134, 70, 2], [104, 46, 2]] as const).map(([x, y, r]) => (
      <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#2B4C8C" />
    ))}
    {quadro && <rect x={98} y={26} width={36} height={36} fill="none" stroke={V} strokeWidth={1.8} />}
    {quadro && <Txt x={116} y={92} c={V}>1 cm²</Txt>}
  </g>
);
const Drone: React.FC<{ y?: number }> = ({ y = 26 }) => (
  <g stroke={T} strokeWidth={1.3} fill="none">
    <path d={`M92,${y}H148M80,${y - 6}h24M136,${y - 6}h24M92,${y - 6}v6M148,${y - 6}v6`} />
    <rect x={108} y={y - 4} width={24} height={11} rx={3} fill="#E4E4E7" />
    <path d={`M104,${y + 10}L72,${SOLO}H168L136,${y + 10}Z`} fill={V} fillOpacity={0.1} stroke={V} strokeOpacity={0.5} strokeWidth={0.8} />
  </g>
);
const Termo: React.FC<{ r: string }> = ({ r }) => (
  <g>
    <path d="M94,18a6,6 0 0 1 12,0V60a11,11 0 1 1 -12,0Z" fill="#FFFFFF" stroke={T} strokeWidth={1.4} />
    <path d="M100,34V68" stroke={V} strokeWidth={4} strokeLinecap="round" />
    {[24, 32, 40, 48].map((y) => <path key={y} d={`M110,${y}h6`} stroke={C} />)}
    <Txt x={146} y={46} c={V} s={13}>{r}</Txt>
  </g>
);
const Vento = () => (
  <g fill="none">
    <Solo />
    <Planta x={176} /><Planta x={200} />
    <path d="M90,78V26M82,20a8,8 0 1 0 16,0a8,8 0 1 0 -16,0M90,20l14,-8M90,20l-14,-8M90,20v12" stroke={T} strokeWidth={1.3} />
    <path d="M14,34H62M14,48H54M14,62H62M56,30l6,4l-6,4M48,44l6,4l-6,4M56,58l6,4l-6,4" stroke={V} strokeWidth={1.4} />
  </g>
);
const PneuLateral: React.FC<{ medida: string; largura: string }> = ({ medida, largura }) => (
  <g>
    <circle cx={62} cy={48} r={38} fill="#E4E4E7" stroke={T} strokeWidth={1.3} />
    <circle cx={62} cy={48} r={21} fill="#FFFFFF" stroke={T} strokeWidth={1.2} />
    <path id="arco-pneu" d="M34,48a28,28 0 0 1 56,0" fill="none" />
    <text fontSize={8.5} fontWeight={700} fill={V}><textPath href="#arco-pneu" startOffset="50%" textAnchor="middle">{medida}</textPath></text>
    <Txt x={172} y={34} c={V} s={15}>{medida}</Txt>
    <path d="M136,40h24" stroke={V} strokeWidth={1.6} />
    <Txt x={172} y={58} s={10}>{largura}</Txt>
  </g>
);
const Entrelinhas = () => <><Solo />{[40, 90, 140, 190].map((x) => <Planta key={x} x={x} />)}</>;
const Eixo: React.FC<{ on?: boolean }> = ({ on }) => (
  <><Entrelinhas /><path d="M65,50H165" stroke={T} strokeWidth={3} /><Pneu x={65} on={on} /><Pneu x={165} on={on} /></>
);

type Cena = (pt: boolean) => React.ReactNode;
const cenas = (ids: string[], cena: Cena): [string, Cena][] => ids.map((id) => [id, cena]);
const bicoEm = (y: number) => [48, 96, 144, 192].map((x) => <Bico key={x} x={x} y={y} ate={SOLO} meia={24} />);

export const CENAS: Record<string, Cena> = Object.fromEntries([
  ...cenas(['cropRowSpacing'], () => <><Entrelinhas /><H x1={90} x2={140} y={36} r="E" /></>),
  ...cenas(['plantHeight'], () => <><Solo /><Planta x={70} h={48} /><Planta x={110} h={48} /><Vt x={150} y1={30} y2={SOLO} r="H" /></>),
  ...cenas(['boomHeight'], () => <><Solo /><Barra y={16} /><Bico x={70} y={16} ate={54} meia={40} /><Planta x={50} h={24} /><Planta x={90} h={24} /><Vt x={160} y1={24} y2={54} r="h" /><path d="M20,54H190" stroke={C} strokeDasharray="3 2" /></>),
  ...cenas(['trackWidth', 'frontTrackWidth'], () => <><Eixo /><H x1={65} x2={165} y={24} r="B" /></>),
  ...cenas(['tireWidth', 'frontTireWidth'], () => <><Solo /><Planta x={70} /><Planta x={170} /><Pneu x={120} w={40} h={50} on /><H x1={100} x2={140} y={20} r="W" /></>),
  ...cenas(['tireSpec'], (pt) => <PneuLateral medida="380/90 R46" largura={pt ? '380 mm de largura' : '380 mm wide'} />),
  ...cenas(['frontTireSpec'], (pt) => <PneuLateral medida="14.9-24" largura={pt ? '14,9 pol = 378 mm' : '14.9 in = 378 mm'} />),
  ...cenas(['groundClearance'], () => <><Solo /><path d="M60,34H180" stroke={T} strokeWidth={5} /><Pneu x={60} h={50} /><Pneu x={180} h={50} /><Planta x={90} h={30} /><Vt x={124} y1={37} y2={SOLO} r="vl" /></>),
  ...cenas(['nozzleSpacing', 'espacamentoAtual'], () => <><Solo /><Barra y={36} />{bicoEm(36)}<H x1={96} x2={144} y={20} r="e" /></>),
  ...cenas(['boomWidth', 'simPassWidth'], () => <><Solo /><Barra y={36} x1={24} x2={216} />{bicoEm(36)}<H x1={24} x2={216} y={20} r="L" /></>),
  ...cenas(['simPassOverlapPct'], () => <><rect x={30} y={20} width={100} height={60} fill={V} fillOpacity={0.12} stroke={T} /><rect x={110} y={20} width={100} height={60} fill={V} fillOpacity={0.12} stroke={T} /><rect x={110} y={20} width={20} height={60} fill={V} fillOpacity={0.35} /><Txt x={120} y={14} c={V}>%</Txt></>),
  ...cenas(['fanAngle', 'nozzleAngulo'], () => <><Barra y={16} x1={70} x2={170} /><Bico x={120} y={16} ate={84} meia={80} /><path d="M97,42Q120,54 143,42" fill="none" stroke={V} strokeWidth={1.6} /><Txt x={120} y={66} c={V} s={12}>110°</Txt></>),
  ...cenas(['nozzleFlow', 'measuredNozzleFlow', 'nominalNozzleFlow', 'nozzleQRef', 'collectedVolume'], (pt) => <><Copo /><Txt x={168} y={52} c={V} s={13}>L/min</Txt><Txt x={168} y={66}>{pt ? '1 bico' : '1 nozzle'}</Txt></>),
  ...cenas(['collectionTimeSec'], () => <><Copo /><Relogio x={172} /></>),
  ...cenas(['distance'], () => <><Percurso /><H x1={40} x2={200} y={28} r="d" /></>),
  ...cenas(['timeSec', 'timeSecRep2', 'timeSecRep3'], () => <><g transform="translate(-34 0)"><Percurso /></g><Relogio x={206} /></>),
  ...cenas(['speed', 'velocidadeAtual', 'maxMachineSpeed'], () => <><Percurso /><path d="M84,28H156M150,24l6,4l-6,4" fill="none" stroke={V} strokeWidth={1.6} /><Txt x={120} y={20} c={V} s={11}>km/h</Txt></>),
  ...cenas(['workingPressure', 'referencePressure', 'pressaoAtual', 'nozzlePRef', 'nozzlePMin', 'nozzlePMax'], () => <Mano r="bar" />),
  ...cenas(['targetVolume', 'sprayVolume', 'taxaAlvoAtual', 'droneTargetVolume'], () => <Hectare r="L/ha" />),
  ...cenas(['area', 'droneArea'], () => <Hectare r="1 ha" />),
  ...cenas(['productDose', 'caldaProdutoDose'], (pt) => <><path d="M66,14V84H100V14M60,14h46" fill="none" stroke={T} strokeWidth={1.4} /><rect x={66} y={48} width={34} height={36} fill={V} fillOpacity={0.18} />{[24, 36, 48, 60, 72].map((y) => <path key={y} d={`M90,${y}h10`} stroke={C} />)}<Txt x={168} y={44} c={V} s={12}>{pt ? 'dose / ha' : 'rate / ha'}</Txt><Txt x={168} y={60}>{pt ? 'leia na bula' : 'read the label'}</Txt></>),
  ...cenas(['tankCapacity', 'droneTankCapacity'], () => <><Tanque nivel={70} /><Vt x={162} y1={14} y2={84} r="L" /></>),
  ...cenas(['usableTankPct'], () => <><Tanque nivel={56} /><Vt x={162} y1={28} y2={84} r="%" /></>),
  ...cenas(['refillTimeMin'], () => <><g transform="translate(-34 0)"><Tanque nivel={34} /><path d="M108,2V40" stroke={V} strokeWidth={2} strokeDasharray="4 3" /></g><Relogio x={172} /></>),
  ...cenas(['temperature'], () => <Termo r="°C" />),
  ...cenas(['humidity'], () => <><path d="M100,16C100,16 78,44 78,58a22,22 0 0 0 44,0C122,44 100,16 100,16Z" fill={V} fillOpacity={0.12} stroke={T} strokeWidth={1.4} /><Txt x={150} y={54} c={V} s={13}>%</Txt></>),
  ...cenas(['windSpeed', 'windDirection'], () => <Vento />),
  ...cenas(['altitude'], (pt) => <><path d="M10,82H230" stroke={C} strokeDasharray="4 3" /><path d="M10,82L70,46L100,60L150,24L230,82" fill="#F6F3EB" stroke={T} strokeWidth={1.3} /><Vt x={150} y1={24} y2={82} r="m" /><Txt x={36} y={93} s={8}>{pt ? 'nível do mar' : 'sea level'}</Txt></>),
  ...cenas(['amostraContagem', 'amostraArea', 'uniformityTargetDensity'], () => <Cartao quadro />),
  ...cenas(['amostraCobertura', 'uniformityTargetCoverage', 'paperType'], () => <Cartao />),
  ...cenas(['droneSwathWidth', 'droneMeasuredSwath'], () => <><Solo /><Drone /><H x1={72} x2={168} y={90} r="" /><Txt x={186} y={93} c={V}>L</Txt></>),
  ...cenas(['droneSpeed'], () => <><Solo /><Drone /><path d="M176,24H216M210,20l6,4l-6,4" fill="none" stroke={V} strokeWidth={1.6} /><Txt x={196} y={16} c={V} s={11}>km/h</Txt></>),
  ...cenas(['droneNumAtomizers', 'droneMaxSystemFlow'], (pt) => <><g transform="translate(-40 0)"><Solo /><Drone /></g><circle cx={64} cy={36} r={6} fill="none" stroke={V} strokeWidth={1.6} /><circle cx={96} cy={36} r={6} fill="none" stroke={V} strokeWidth={1.6} /><Txt x={186} y={40} c={V}>{pt ? 'atomizadores' : 'atomizers'}</Txt></>),
  ...cenas(['operationalCapacity'], () => <Hectare r="ha/h" />),
  ...cenas(['fieldEfficiency'], (pt) => <><rect x={30} y={30} width={180} height={24} fill="#FFFFFF" stroke={T} strokeWidth={1.2} /><rect x={30} y={30} width={126} height={24} fill={V} fillOpacity={0.2} /><Txt x={93} y={46} c={V}>{pt ? 'aplicando' : 'spraying'}</Txt><Txt x={183} y={46}>{pt ? 'parado' : 'idle'}</Txt><H x1={30} x2={156} y={72} r="" /><Txt x={93} y={88} c={V}>%</Txt></>),
  ...cenas(['simGuidanceError'], () => <><path d="M20,50H220" stroke={C} strokeDasharray="5 3" /><path d="M20,50C60,50 70,28 110,28S170,66 220,58" fill="none" stroke={T} strokeWidth={1.6} /><Vt x={110} y1={28} y2={50} r="±" /></>),
  ...cenas(['droneFlightHeight', 'droneLabelHeight'], () => <><Solo /><Drone /><Planta x={100} h={18} /><Planta x={140} h={18} /><Vt x={190} y1={36} y2={60} r="h" /><path d="M150,60H200" stroke={C} strokeDasharray="3 2" /></>),
  ...cenas(['nozzleIsoCode'], () => <>{([['015', '#2E8B3D'], ['02', '#F4C20D'], ['025', '#7B2D8B'], ['03', '#1E5AA8'], ['04', '#C62828']] as const).map(([n, cor], i) => <g key={n}><path d={`M${30 + i * 40},30h20v22l-5,8h-10l-5,-8z`} fill={cor} stroke={T} /><Txt x={40 + i * 40} y={78}>{n}</Txt></g>)}</>),
  ...cenas(['filterMesh'], (pt) => <><rect x={60} y={14} width={64} height={64} fill="none" stroke={T} strokeWidth={1.4} />{[1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${60 + i * 10.7},14V78M60,${14 + i * 10.7}H124`} stroke={C} />)}<H x1={60} x2={124} y={90} r="" /><Txt x={180} y={44} c={V}>{pt ? 'fios por' : 'wires per'}</Txt><Txt x={180} y={56} c={V}>{pt ? 'polegada' : 'inch'}</Txt></>),
]);

export const MiniaturaCampo: React.FC<{ id: string; pt: boolean }> = ({ id, pt }) => {
  const cena = CENAS[id];
  if (!cena) return null;
  return (
    <svg viewBox="0 0 240 96" className="w-full h-auto block mb-2 bg-[#FAFAFC] border border-[#E2E2E8] rounded-[2px]" aria-hidden="true" data-miniatura={id}>
      {cena(pt)}
    </svg>
  );
};
