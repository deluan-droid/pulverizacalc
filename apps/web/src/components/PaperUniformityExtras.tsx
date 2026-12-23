import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import {
  DropletUniformityResult,
  Language,
} from '../types/calculator';
import { formatNumber } from '../utils/formatting';
import { AlertaList, KnowledgeTag, SemaforoBadge } from './KnowledgeBadge';
import { ComoLer } from './ComoLer';

interface PaperUniformityExtrasProps {
  lang: Language;
  result: DropletUniformityResult;
  onOpenFonte: (fonteId: string) => void;
}

export const PaperUniformityExtras: React.FC<PaperUniformityExtrasProps> = ({
  lang,
  result,
  onOpenFonte,
}) => {
  const t = TRANSLATIONS[lang];
  const [protocolOpen, setProtocolOpen] = useState(false);

  const maxDensity = Math.max(
    1,
    ...result.samples.map((s) => s.densityPerCm2),
    result.targetDensity ?? 0
  );

  return (
    <div className="space-y-3">
      {/* 6.2 Permanent Limits Banner */}
      <div className="p-3 bg-[#FDECEC] border border-[#E8B4B4] rounded-[2px] space-y-1.5 text-xs">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 font-bold text-[#B91C1C]">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{t.extras.paperLimitsTitle}</span>
          </div>
          <div className="flex items-center gap-1">
            <KnowledgeTag
              kind="alerta"
              lang={lang}
              fonteId="F-SYNGCA"
              onOpenFonte={onOpenFonte}
            />
            <button
              type="button"
              onClick={() => onOpenFonte('F-EMB477')}
              className="px-1.5 py-0.5 bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px] text-[10px] font-semibold text-[#2F7D32] cursor-pointer"
            >
              F-EMB477
            </button>
          </div>
        </div>
        <p className="text-[#1A1A1A] leading-relaxed">{t.extras.paperLimitsBody}</p>
      </div>

      {/* 6.1 Protocol Toggle */}
      <div className="bg-[#FFFFFF] border border-[#E2E2E8] rounded-[2px]">
        <button
          type="button"
          onClick={() => setProtocolOpen((v) => !v)}
          className="w-full px-3 py-2 flex items-center justify-between text-xs font-semibold text-[#1A1A1A] hover:bg-[#F6F6F8] cursor-pointer"
        >
          <span className="flex items-center gap-1.5">
            <ClipboardList className="w-3.5 h-3.5 text-[#2F7D32]" />
            <span>
              {lang === 'pt'
                ? 'Protocolo de coleta em campo (Seção 6.1)'
                : 'Field card collection protocol (Section 6.1)'}
            </span>
          </span>
          <span className="text-[11px] text-[#2F7D32]">
            {protocolOpen
              ? lang === 'pt'
                ? 'Ocultar'
                : 'Hide'
              : lang === 'pt'
                ? 'Ver protocolo'
                : 'View protocol'}
          </span>
        </button>

        {protocolOpen && (
          <div className="px-3 pb-3 pt-2 border-t border-[#E2E2E8] space-y-1.5 text-[11px] text-[#3F3F46] leading-relaxed">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#1A1A1A]">
                {lang === 'pt'
                  ? 'Boas práticas de amostragem em papel hidrossensível'
                  : 'Water-sensitive paper sampling best practices'}
              </span>
              <KnowledgeTag
                kind="fato"
                lang={lang}
                fonteId="F-TJ51A"
                onOpenFonte={onOpenFonte}
              />
            </div>
            <ul className="space-y-1 list-disc pl-4">
              <li>
                {lang === 'pt'
                  ? 'Manuseie exclusivamente com luvas secas e armazene em saco hermético com sílica antes e após a coleta.'
                  : 'Handle strictly with dry gloves and store in sealed bags with desiccant before and after exposure.'}
              </li>
              <li>
                {lang === 'pt'
                  ? 'Alinhar a linha de cartões transversalmente ao deslocamento da barra ou voo do drone (mín. 15 cartões por tratamento e ≥ 3 repetições para diagnóstico robusto).'
                  : 'Align card transects perpendicular to boom or drone travel (min 15 cards/treatment and ≥ 3 reps for robust diagnostics).'}
              </li>
              <li>
                {lang === 'pt'
                  ? 'Posicionar nos estratos representativos (Superior, Médio, Inferior ou Solo) e incluir 1 cartão-controle fora da área.'
                  : 'Place across canopy strata (Upper, Mid, Lower, or Ground) and include 1 control card outside the treated swath.'}
              </li>
              <li>
                {lang === 'pt'
                  ? 'Fotografar/escanear imediatamente após secagem em escala conhecida (1 cm²), para ler a foto no app use Ler cartão por foto (estimativa por imagem, em validação).'
                  : 'Photograph/scan promptly after drying against a known 1 cm² scale, to read the photo in the app use Read card from photo (image estimate, under validation).'}
              </li>
            </ul>
          </div>
        )}
      </div>

      {/* 6.3 & 6.4 Semaphores */}
      {result.valid && (
        <div className="space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            {result.densitySemaforo && (
              <SemaforoBadge
                nivel={result.densitySemaforo.nivel}
                label={
                  lang === 'en' && result.densitySemaforo.textoEn
                    ? result.densitySemaforo.textoEn
                    : result.densitySemaforo.texto
                }
                fonteId={result.densitySemaforo.fonteId}
                onOpenFonte={onOpenFonte}
              />
            )}
            {result.cvSemaforo && (
              <SemaforoBadge
                nivel={result.cvSemaforo.nivel}
                label={
                  lang === 'en' && result.cvSemaforo.textoEn
                    ? result.cvSemaforo.textoEn
                    : result.cvSemaforo.texto
                }
                fonteId={result.cvSemaforo.fonteId}
                onOpenFonte={onOpenFonte}
              />
            )}
          </div>

          <AlertaList
            alertas={result.coverageAlertas}
            lang={lang}
            onOpenFonte={onOpenFonte}
          />
        </div>
      )}

      {/* SVG Density Bar Chart across cards */}
      {result.valid && result.samples.length > 0 && (
        <div className="p-3 bg-[#FFFFFF] border border-[#E2E2E8] rounded-[2px] space-y-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-[#1A1A1A]">
              {lang === 'pt'
                ? 'Perfil de densidade por cartão (gotas/cm²)'
                : 'Spot density profile per card (drops/cm²)'}
            </span>
            <ComoLer id="densidadeCartoes" lang={lang} />
            {result.targetDensity !== null && (
              <span className="text-[#2F7D32] font-semibold tabular-nums">
                {lang === 'pt' ? 'Meta:' : 'Target:'}{' '}
                {formatNumber(result.targetDensity, lang, 1)} gotas/cm²
              </span>
            )}
          </div>

          <svg
            viewBox={`0 0 420 ${Math.max(90, result.samples.length * 24 + 20)}`}
            className="w-full h-auto block"
            role="img"
            aria-label={
              lang === 'pt'
                ? 'Gráfico de densidade por cartão'
                : 'Card density bar chart'
            }
          >
            {result.samples.map((s, idx) => {
              const y = 12 + idx * 24;
              const barMaxW = 240;
              const barW = Math.max(2, (s.densityPerCm2 / maxDensity) * barMaxW);
              const fill = s.isControlCard
                ? '#64748B'
                : result.targetDensity !== null
                  ? s.densityPerCm2 >= result.targetDensity
                    ? '#15803D'
                    : '#A16207'
                  : '#2F7D32';

              return (
                <g key={s.id}>
                  <text
                    x="4"
                    y={y + 12}
                    fontSize="10"
                    fill="#3F3F46"
                    fontFamily="Inter, Segoe UI, sans-serif"
                  >
                    #{idx + 1} ({s.estrato})
                  </text>
                  <rect
                    x="102"
                    y={y + 2}
                    width={barMaxW}
                    height="14"
                    rx="2"
                    fill="#F6F6F8"
                    stroke="#E2E2E8"
                  />
                  <rect
                    x="102"
                    y={y + 2}
                    width={barW}
                    height="14"
                    rx="2"
                    fill={fill}
                  />
                  <text
                    x={108 + barMaxW}
                    y={y + 12}
                    fontSize="10"
                    fontWeight="600"
                    fill="#1A1A1A"
                    fontFamily="Inter, Segoe UI, sans-serif"
                  >
                    {formatNumber(s.densityPerCm2, lang, 1)}
                  </text>
                </g>
              );
            })}

            {result.targetDensity !== null && (
              <line
                x1={102 + (result.targetDensity / maxDensity) * 240}
                y1="6"
                x2={102 + (result.targetDensity / maxDensity) * 240}
                y2={result.samples.length * 24 + 14}
                stroke="#B91C1C"
                strokeWidth="1.5"
                strokeDasharray="3 2"
              />
            )}
          </svg>
        </div>
      )}

      {/* 6.5 Automatic Diagnostics D1-D7 */}
      {result.valid && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-[#1A1A1A]">
            <span>
              {lang === 'pt'
                ? 'Diagnóstico automático de deposição (Regras D1-D7)'
                : 'Automatic deposition diagnostics (Rules D1-D7)'}
            </span>
            <KnowledgeTag
              kind="padrao"
              lang={lang}
              fonteId="F-SYNG"
              onOpenFonte={onOpenFonte}
            />
          </div>

          {result.diagnosticos.length === 0 ? (
            <div className="p-2.5 bg-[#EDF5ED] border border-[#B8D8B9] rounded-[2px] flex items-center gap-2 text-xs text-[#15803D]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                {lang === 'pt'
                  ? 'Nenhum desvio padrão D1-D7 disparado para as amostras informadas.'
                  : 'No D1-D7 pattern anomalies triggered for the entered cards.'}
              </span>
            </div>
          ) : (
            <div className="space-y-2">
              {result.diagnosticos.map((d) => {
                const box =
                  d.nivel === 'vermelho'
                    ? 'bg-[#FDECEC] border-[#E8B4B4]'
                    : 'bg-[#FEF8E7] border-[#E6B84C]';
                const titleColor =
                  d.nivel === 'vermelho' ? 'text-[#B91C1C]' : 'text-[#A16207]';
                const Icon =
                  d.nivel === 'vermelho' ? XCircle : AlertTriangle;

                return (
                  <div
                    key={d.codigo}
                    className={`p-2.5 border rounded-[2px] text-xs space-y-1 ${box}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className={`font-bold flex items-center gap-1.5 ${titleColor}`}>
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          [{d.codigo}] {lang === 'pt' ? d.tituloPt : d.tituloEn}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenFonte(d.fonteId)}
                        className="px-1.5 py-0.5 bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px] text-[10px] font-semibold text-[#2F7D32] cursor-pointer"
                      >
                        {d.fonteId}
                      </button>
                    </div>
                    <div className="text-[#1A1A1A]">
                      <strong>{lang === 'pt' ? 'Causa:' : 'Cause:'}</strong>{' '}
                      {lang === 'pt' ? d.causaPt : d.causaEn}
                    </div>
                    <div className="text-[#1A1A1A]">
                      <strong>{lang === 'pt' ? 'Ação:' : 'Action:'}</strong>{' '}
                      {lang === 'pt' ? d.acaoPt : d.acaoEn}
                    </div>
                    {d.cartoesAfetados.length > 0 && (
                      <div className="text-[11px] text-[#555562]">
                        {lang === 'pt' ? 'Cartões afetados:' : 'Affected cards:'}{' '}
                        {d.cartoesAfetados.map((n) => `#${n}`).join(', ')}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
