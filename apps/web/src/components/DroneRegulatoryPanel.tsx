import React, { useState } from 'react';
import {
  CheckSquare,
  FileCheck2,
  ShieldAlert,
} from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import {
  CalculatorInputs,
  DroneChecklistState,
  DronePresetId,
  DroneSprayerResult,
  Language,
  Mapa298Fields,
} from '../types/calculator';
import { formatNumber } from '../utils/formatting';
import { AlertaList, KnowledgeTag } from './KnowledgeBadge';
import { AjudaCampo } from './AjudaCampo';

interface DroneRegulatoryPanelProps {
  lang: Language;
  inputs: CalculatorInputs;
  result: DroneSprayerResult;
  onChangePreset: (preset: DronePresetId) => void;
  onChangeInput: (field: keyof CalculatorInputs, value: string) => void;
  onChangeChecklist: (key: keyof DroneChecklistState, val: boolean) => void;
  onChangeMapa298: (key: keyof Mapa298Fields, val: string) => void;
  onOpenFonte: (fonteId: string) => void;
}

const CHECKLIST_ITEMS: {
  key: keyof DroneChecklistState;
  pt: string;
  en: string;
  fonteId: string;
}[] = [
  {
    key: 'distancia20m',
    pt: 'Distância mínima ≥ 20 m de áreas habitadas/sensíveis/mananciais',
    en: 'Minimum distance ≥ 20 m from inhabited/sensitive/water areas',
    fonteId: 'F-MAPA298',
  },
  {
    key: 'naoSobrevoarPovoadosAbastecido',
    pt: 'Não sobrevoar povoados ou agrupamentos com o tanque abastecido',
    en: 'Do not overfly populated areas while tank is loaded',
    fonteId: 'F-MAPA298',
  },
  {
    key: 'placaAviso',
    pt: 'Sinalização / placa de aviso visível na área de operação',
    en: 'Warning signage placed at the operation perimeter',
    fonteId: 'F-MAPA298',
  },
  {
    key: 'extintorAguaSabaoPrimeirosSocorros',
    pt: 'Extintor, água limpa, sabão e kit de primeiros socorros na equipe',
    en: 'Fire extinguisher, clean water, soap & first-aid kit on site',
    fonteId: 'F-MAPA298',
  },
  {
    key: 'telefonesEmergenciaCiatox',
    pt: 'Telefones de emergência e CIATOX acessíveis na frente de trabalho',
    en: 'Emergency & poison center (CIATOX) contacts available on site',
    fonteId: 'F-MAPA298',
  },
  {
    key: 'epiColetes',
    pt: 'EPI adequado e coletes de alta visibilidade para equipe em solo',
    en: 'Proper PPE and high-visibility vests for ground crew',
    fonteId: 'F-MAPA298',
  },
  {
    key: 'registroSipeagro',
    pt: 'Registro do operador/prestador ativo no SIPEAGRO / MAPA',
    en: 'Active SIPEAGRO / MAPA operator registration',
    fonteId: 'F-MAPA298',
  },
  {
    key: 'caarAplicador',
    pt: 'Aplicador aeroagrícola remoto habilitado (CAAR)',
    en: 'Certified remote agricultural applicator (CAAR)',
    fonteId: 'F-MAPA298',
  },
  {
    key: 'anacRbacE94',
    pt: 'Aeronave regularizada na ANAC (RBAC-E nº 94)',
    en: 'Aircraft registered under ANAC RBAC-E 94',
    fonteId: 'F-RBACE94',
  },
  {
    key: 'deceaSarpas',
    pt: 'Autorização / solicitação de espaço aéreo no DECEA (SARPAS)',
    en: 'DECEA airspace clearance / SARPAS request',
    fonteId: 'F-SINDAG',
  },
  {
    key: 'relatorioMensalDia15',
    pt: 'Envio de relatório operacional mensal até o dia 15',
    en: 'Monthly operational report submitted by the 15th',
    fonteId: 'F-MAPA298',
  },
  {
    key: 'guardaRegistros2Anos',
    pt: 'Arquivo dos registros e anexos garantido por no mínimo 2 anos',
    en: 'Records & attachments archived for at least 2 years',
    fonteId: 'F-MAPA298',
  },
];

export const DroneRegulatoryPanel: React.FC<DroneRegulatoryPanelProps> = ({
  lang,
  inputs,
  result,
  onChangePreset,
  onChangeInput,
  onChangeChecklist,
  onChangeMapa298,
  onOpenFonte,
}) => {
  const t = TRANSLATIONS[lang];
  const [activeSub, setActiveSub] = useState<'specs' | 'mapa298' | 'checklist'>(
    'specs'
  );

  const checkedCount = Object.values(inputs.droneChecklist).filter(Boolean).length;

  return (
    <div className="space-y-3">
      {/* Portaria SDA 1.187 permanent review banner */}
      <div className="p-2.5 bg-[#FEF8E7] border border-[#E6B84C] rounded-[2px] flex items-start justify-between gap-2 text-xs text-[#5C3D00]">
        <div className="flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 text-[#A16207] shrink-0 mt-0.5" />
          <span>{t.extras.droneSdaNotice}</span>
        </div>
        <KnowledgeTag
          kind="alerta"
          lang={lang}
          fonteId="F-SDA1187"
          onOpenFonte={onOpenFonte}
        />
      </div>

      {/* Sub-tabs for Drone operational specs vs MAPA 298 vs Checklist */}
      <div className="bg-[#FFFFFF] border border-[#E2E2E8] rounded-[3px] p-3.5 space-y-3">
        <div className="flex items-center gap-1.5 border-b border-[#E2E2E8] pb-2 flex-wrap">
          <button
            type="button"
            onClick={() => setActiveSub('specs')}
            className={`h-7 px-2.5 text-[11px] font-semibold rounded-[2px] border cursor-pointer ${
              activeSub === 'specs'
                ? 'bg-[#2F7D32] text-[#FFFFFF] border-[#2F7D32]'
                : 'bg-[#F6F6F8] text-[#1A1A1A] border-[#D4D4DC]'
            }`}
          >
            {lang === 'pt'
              ? 'Equipamento, Limite Bomba e Bula'
              : 'Aircraft, Pump Limit & Label'}
          </button>
          <button
            type="button"
            onClick={() => setActiveSub('mapa298')}
            className={`h-7 px-2.5 text-[11px] font-semibold rounded-[2px] border cursor-pointer ${
              activeSub === 'mapa298'
                ? 'bg-[#2F7D32] text-[#FFFFFF] border-[#2F7D32]'
                : 'bg-[#F6F6F8] text-[#1A1A1A] border-[#D4D4DC]'
            }`}
          >
            <FileCheck2 className="w-3 h-3 inline mr-1" />
            {lang === 'pt'
              ? 'Registro MAPA 298/2021 (Art. 10)'
              : 'MAPA 298/2021 Record (Art. 10)'}
          </button>
          <button
            type="button"
            onClick={() => setActiveSub('checklist')}
            className={`h-7 px-2.5 text-[11px] font-semibold rounded-[2px] border cursor-pointer ${
              activeSub === 'checklist'
                ? 'bg-[#2F7D32] text-[#FFFFFF] border-[#2F7D32]'
                : 'bg-[#F6F6F8] text-[#1A1A1A] border-[#D4D4DC]'
            }`}
          >
            <CheckSquare className="w-3 h-3 inline mr-1" />
            {lang === 'pt'
              ? `Checklist Segurança (${checkedCount}/12)`
              : `Safety Checklist (${checkedCount}/12)`}
          </button>
        </div>

        {activeSub === 'specs' && (
          <div className="space-y-3">
            {/* Presets */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] font-semibold text-[#3F3F46]">
                  {lang === 'pt' ? 'Modelo:' : 'Preset:'}
                  <AjudaCampo id="dronePreset" lang={lang} />
                </span>
                {(
                  [
                    ['t50_2', 'DJI Agras T50 (2 atom.)'],
                    ['t50_4', 'DJI Agras T50 (4 atom.)'],
                    ['custom', lang === 'pt' ? 'Personalizado' : 'Custom'],
                  ] as [DronePresetId, string][]
                ).map(([pid, lbl]) => (
                  <button
                    key={pid}
                    type="button"
                    onClick={() => onChangePreset(pid)}
                    className={`h-6 px-2 text-[11px] font-medium rounded-[2px] border cursor-pointer ${
                      inputs.dronePreset === pid
                        ? 'bg-[#EDF5ED] text-[#15803D] border-[#2F7D32] font-semibold'
                        : 'bg-[#FFFFFF] text-[#555562] border-[#D4D4DC]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <KnowledgeTag
                kind="fato"
                lang={lang}
                fonteId="F-DJI"
                onOpenFonte={onOpenFonte}
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div>
                <label className="block text-[10px] font-medium text-[#3F3F46] mb-1">
                  {lang === 'pt' ? 'Nº atomizadores' : 'Atomizers'}<AjudaCampo id="droneNumAtomizers" lang={lang} />
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  data-ajuda-de="droneNumAtomizers"
value={inputs.droneNumAtomizers}
                  onChange={(e) =>
                    onChangeInput('droneNumAtomizers', e.target.value)
                  }
                  className="w-full h-7 px-2 text-xs tabular-nums bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-medium text-[#3F3F46] mb-1">
                  {lang === 'pt' ? 'Vazão máx. sistema (L/min)' : 'Max sys flow (L/min)'}<AjudaCampo id="droneMaxSystemFlow" lang={lang} />
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  data-ajuda-de="droneMaxSystemFlow"
value={inputs.droneMaxSystemFlow}
                  onChange={(e) =>
                    onChangeInput('droneMaxSystemFlow', e.target.value)
                  }
                  className="w-full h-7 px-2 text-xs tabular-nums bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-medium text-[#3F3F46] mb-1">
                  {lang === 'pt' ? 'Altura de voo (m)' : 'Flight height (m)'}<AjudaCampo id="droneFlightHeight" lang={lang} />
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  data-ajuda-de="droneFlightHeight"
value={inputs.droneFlightHeight}
                  onChange={(e) =>
                    onChangeInput('droneFlightHeight', e.target.value)
                  }
                  className="w-full h-7 px-2 text-xs tabular-nums bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-medium text-[#3F3F46] mb-1">
                  {lang === 'pt' ? 'Área talhão (ha)' : 'Field area (ha)'}<AjudaCampo id="droneArea" lang={lang} />
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  data-ajuda-de="droneArea"
value={inputs.droneArea}
                  onChange={(e) => onChangeInput('droneArea', e.target.value)}
                  className="w-full h-7 px-2 text-xs tabular-nums bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-medium text-[#3F3F46] mb-1">
                  {lang === 'pt' ? 'Autonomia bat. (min, opc.)' : 'Battery (min, opt.)'}<AjudaCampo id="droneAutonomyMin" lang={lang} />
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  data-ajuda-de="droneAutonomyMin"
value={inputs.droneAutonomyMin}
                  onChange={(e) =>
                    onChangeInput('droneAutonomyMin', e.target.value)
                  }
                  placeholder="18"
                  className="w-full h-7 px-2 text-xs tabular-nums bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-medium text-[#3F3F46] mb-1">
                  {lang === 'pt' ? 'Taxa mín. bula (L/ha, opc.)' : 'Label min rate (opt.)'}<AjudaCampo id="droneLabelMinRate" lang={lang} />
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  data-ajuda-de="droneLabelMinRate"
value={inputs.droneLabelMinRate}
                  onChange={(e) =>
                    onChangeInput('droneLabelMinRate', e.target.value)
                  }
                  placeholder="-"
                  className="w-full h-7 px-2 text-xs tabular-nums bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-medium text-[#3F3F46] mb-1">
                  {lang === 'pt' ? 'Altura bula (m, opc.)' : 'Label height (m, opt.)'}<AjudaCampo id="droneLabelHeight" lang={lang} />
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  data-ajuda-de="droneLabelHeight"
value={inputs.droneLabelHeight}
                  onChange={(e) =>
                    onChangeInput('droneLabelHeight', e.target.value)
                  }
                  placeholder="-"
                  className="w-full h-7 px-2 text-xs tabular-nums bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-medium text-[#3F3F46] mb-1">
                  {lang === 'pt' ? 'Faixa molhada papel (m, opc.)' : 'Measured swath (m, opt.)'}<AjudaCampo id="droneMeasuredSwath" lang={lang} />
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  data-ajuda-de="droneMeasuredSwath"
value={inputs.droneMeasuredSwath}
                  onChange={(e) =>
                    onChangeInput('droneMeasuredSwath', e.target.value)
                  }
                  placeholder="-"
                  className="w-full h-7 px-2 text-xs tabular-nums bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
                />
              </div>
            </div>

            {result.valid && (
              <div className="space-y-2">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-2.5 bg-[#F6F6F8] border border-[#E2E2E8] rounded-[2px] text-[11px]">
                  <div>
                    <div className="text-[#555562]">
                      {lang === 'pt' ? 'Vazão / atomizador' : 'Flow / atomizer'}
                    </div>
                    <div className="font-bold tabular-nums">
                      {formatNumber(result.flowPerAtomizer, lang, 2)} L/min
                    </div>
                  </div>
                  <div>
                    <div className="text-[#555562]">
                      {lang === 'pt' ? 'Vel. máxima (Qmax)' : 'Max speed (Qmax)'}
                    </div>
                    <div className="font-bold tabular-nums">
                      {formatNumber(result.maxSpeedKmh, lang, 1)} km/h (
                      {formatNumber(result.maxSpeedMs, lang, 2)} m/s)
                    </div>
                  </div>
                  <div>
                    <div className="text-[#555562]">
                      {lang === 'pt' ? 'Voos p/ área' : 'Flights needed'}
                    </div>
                    <div className="font-bold tabular-nums">
                      {formatNumber(result.numFlights, lang, 0)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#555562]">
                      {lang === 'pt' ? 'Sobreposição faixa' : 'Swath overlap'}
                    </div>
                    <div className="font-bold tabular-nums">
                      {result.swathOverlapPct !== null
                        ? `${formatNumber(result.swathOverlapPct, lang, 1)}%`
                        : '-'}
                    </div>
                  </div>
                </div>

                <AlertaList
                  alertas={result.alertas}
                  lang={lang}
                  onOpenFonte={onOpenFonte}
                />
              </div>
            )}
          </div>
        )}

        {activeSub === 'mapa298' && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-[11px] text-[#555562]">
              <span>
                {lang === 'pt'
                  ? 'Campos obrigatórios de registro por operação, Portaria MAPA nº 298/2021, Art. 10 (guarda por 2 anos).'
                  : 'Mandatory operational record fields, MAPA Ordinance No. 298/2021, Art. 10 (2-year retention).'}
              </span>
              <KnowledgeTag
                kind="fato"
                lang={lang}
                fonteId="F-MAPA298"
                onOpenFonte={onOpenFonte}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(
                [
                  ['horaInicio', lang === 'pt' ? 'Hora início' : 'Start time', '08:15'],
                  ['horaTermino', lang === 'pt' ? 'Hora término' : 'End time', '10:30'],
                  ['coordenadas', lang === 'pt' ? 'Coordenadas geográficas' : 'GPS coordinates', '-12.5432, -55.7210'],
                  ['tipoAtividade', lang === 'pt' ? 'Tipo de atividade' : 'Activity type', 'Pulverização foliar'],
                  ['marcaComercial', lang === 'pt' ? 'Marca comercial (conforme bula)' : 'Commercial product (per label)', '-'],
                  ['identificacaoAnac', lang === 'pt' ? 'Identificação ANAC (AR-xxxxxxx)' : 'ANAC ID (AR-xxxxxxx)', 'AR-0000000'],
                  ['modeloPontaDrone', lang === 'pt' ? 'Ponta / atomizador instalado' : 'Installed nozzle/atomizer', 'LX8060SZ'],
                  ['anexoMapa', lang === 'pt' ? 'Ref. mapa de voo / KML' : 'Flight log / KML ref.', 'voo_talhao04.kml'],
                  ['anexoReceituario', lang === 'pt' ? 'Nº Receituário Agronômico' : 'Agronomic prescription ID', 'ART/REC-2026-001'],
                ] as [keyof Mapa298Fields, string, string][]
              ).map(([fk, label, ph]) => (
                <div key={fk}>
                  <label className="block text-[10px] font-medium text-[#3F3F46] mb-1">
                    {label}
                    <AjudaCampo id={fk} lang={lang} />
                  </label>
                  <input
                    type="text"
                    data-ajuda-de={fk}
                    value={inputs.droneMapa298[fk]}
                    placeholder={ph}
                    onChange={(e) => onChangeMapa298(fk, e.target.value)}
                    className="w-full h-7 px-2 text-xs bg-[#FFFFFF] border border-[#D4D4DC] focus:border-[#2F7D32] rounded-[2px] outline-none"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSub === 'checklist' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] text-[#555562]">
              <span>
                {lang === 'pt'
                  ? 'Checklist operacional pré-voo e conformidade legal (Seção 7.3).'
                  : 'Pre-flight safety & regulatory compliance checklist (Section 7.3).'}
              </span>
              <span className="font-bold text-[#2F7D32] tabular-nums">
                {checkedCount}/12
              </span>
            </div>

            <div className="divide-y divide-[#E2E2E8] border border-[#E2E2E8] rounded-[2px]">
              {CHECKLIST_ITEMS.map((item) => (
                <label
                  key={item.key}
                  className="px-2.5 py-1.5 flex items-center justify-between gap-2 text-xs bg-[#FFFFFF] hover:bg-[#FAFAFC] cursor-pointer"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <input
                      type="checkbox"
                      checked={inputs.droneChecklist[item.key]}
                      onChange={(e) =>
                        onChangeChecklist(item.key, e.target.checked)
                      }
                      className="accent-[#2F7D32] shrink-0"
                    />
                    <span className="text-[#1A1A1A]">
                      {lang === 'pt' ? item.pt : item.en}
                    </span>
                    <AjudaCampo id="droneChecklist" lang={lang} />
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenFonte(item.fonteId);
                    }}
                    className="text-[10px] text-[#2F7D32] font-semibold shrink-0 hover:underline cursor-pointer"
                  >
                    {item.fonteId}
                  </button>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
