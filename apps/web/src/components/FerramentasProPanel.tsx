import React, { useMemo, useState } from 'react';
import { custoErroComEntradas, pwmComEntradas, transectoComEntradas } from '../calc/ferramentasPro';
import { formatNumber, parseStrictNumber } from '../utils/formatting';
import { AjudaCampo } from './AjudaCampo';

type Lang = 'pt' | 'en';

function Campo({ label, value, set, ph, aj, lang }: { label: string; value: string; set: (v: string) => void; ph: string; aj: string; lang: Lang }) {
  return (
    <label className="block text-[11px] font-medium text-[#3F3F46]">
      {label}
      <AjudaCampo id={aj} lang={lang} />
      <input
        value={value}
        placeholder={ph}
        onChange={(e) => set(e.target.value)}
        inputMode="decimal"
        className="mt-1 w-full h-8 px-2 text-xs border border-[#D4D4DC] rounded-[2px] outline-none focus:border-[#2E7D32]"
      />
    </label>
  );
}

const T = {
  pt: {
    pwmTitle: 'PWM: vazão média sem fingir classe',
    pwmHint: 'Pressão mantida; a classe só muda se o fabricante publicar. Aqui é conta de duty cycle.',
    q: 'Vazão na pressão (L/min)', duty: 'Duty (%)', freq: 'Frequência (Hz)',
    custoTitle: 'Custo do erro de taxa',
    alvo: 'Taxa alvo (L/ha)', real: 'Taxa real (L/ha)', area: 'Área (ha)', custo: 'Custo da calda (R$/ha)',
    tranTitle: 'Transecto de faixa efetiva do drone',
    tranHint: 'Cole distância:deposição dos coletores ou cartões. A faixa efetiva vem do transecto, não de fórmula fechada.',
    faixa: 'Faixa testada (m)', pontos: 'Pontos distância:deposição',
    preencha: 'Preencha', valoresInvalidos: 'Valores fora do aceito pelo cálculo, confira os campos.',
    vazaoMedia: 'Vazão média', aberto: 'aberto', fechado: 'fechado', erro: 'Erro', extra: 'extra', total: 'total',
    ptsDentro: 'pontos dentro da faixa', media: 'média', min: 'mín', max: 'máx', semDados: 'sem dados suficientes',
  },
  en: {
    pwmTitle: 'PWM: mean flow without faking a class',
    pwmHint: 'Pressure held; the class only changes if the manufacturer publishes it. This is a duty cycle calculation.',
    q: 'Flow at pressure (L/min)', duty: 'Duty (%)', freq: 'Frequency (Hz)',
    custoTitle: 'Rate error cost',
    alvo: 'Target rate (L/ha)', real: 'Actual rate (L/ha)', area: 'Area (ha)', custo: 'Mix cost (R$/ha)',
    tranTitle: 'Drone effective swath transect',
    tranHint: 'Paste distance:deposition from collectors or cards. The effective swath comes from the transect, not a closed formula.',
    faixa: 'Tested swath (m)', pontos: 'Distance:deposition points',
    preencha: 'Fill in', valoresInvalidos: 'Values outside what the calculation accepts, check the fields.',
    vazaoMedia: 'Mean flow', aberto: 'open', fechado: 'closed', erro: 'Error', extra: 'extra', total: 'total',
    ptsDentro: 'points inside the swath', media: 'mean', min: 'min', max: 'max', semDados: 'not enough data',
  },
};

export function FerramentasProPanel({ lang }: { lang: Lang }) {
  const t = T[lang];
  const [q, setQ] = useState(''), [duty, setDuty] = useState(''), [freq, setFreq] = useState('');
  const [alvo, setAlvo] = useState(''), [real, setReal] = useState(''), [area, setArea] = useState(''), [custo, setCusto] = useState('');
  const [faixa, setFaixa] = useState(''), [pontos, setPontos] = useState('');
  // Vazio ou inválido vira ausente (null), nunca zero.
  const num = (s: string, neg = false) => {
    const p = parseStrictNumber(s, lang, { allowNegative: neg });
    return p.ok ? p.value : null;
  };
  const f = (v: number, d = 2) => formatNumber(v, lang, d);
  const rot: Record<string, string> = {
    vazao: t.q, duty: t.duty, freq: t.freq, alvo: t.alvo, real: t.real, area: t.area, custo: t.custo, faixa: t.faixa, pontos: t.pontos,
  };
  const bloqueio = (faltam: string[]) => (
    <p className="text-xs mt-2 text-[#555562]">
      {faltam.length > 0 ? `${t.preencha}: ${faltam.map((k) => rot[k]).join(', ')}.` : t.valoresInvalidos}
    </p>
  );
  const pwm = useMemo(() => pwmComEntradas({ vazao: num(q), duty: num(duty), freq: num(freq) }), [q, duty, freq, lang]);
  const erro = useMemo(
    () => custoErroComEntradas({ alvo: num(alvo), real: num(real), area: num(area), custo: num(custo) }),
    [alvo, real, area, custo, lang]
  );
  const tran = useMemo(() => {
    const pts = pontos
      .split(';')
      .map((x) => x.split(':'))
      .map(([d, v]) => ({ distanciaM: num((d ?? '').trim(), true), deposicao: num((v ?? '').trim()) }))
      .filter((p): p is { distanciaM: number; deposicao: number } => p.distanciaM !== null && p.deposicao !== null);
    return transectoComEntradas({ faixa: num(faixa), pontos: pts });
  }, [pontos, faixa, lang]);
  return (
    <div className="mt-4 space-y-4">
      <section className="border border-[#D4D4DC] rounded p-3 bg-white">
        <h3 className="text-sm font-bold text-[#2E7D32]">{t.pwmTitle}</h3>
        <p className="text-[11px] text-zinc-600 mt-1">{t.pwmHint}</p>
        <div className="grid grid-cols-3 gap-2 mt-2">
          <Campo aj="proPwmVazao" lang={lang} label={t.q} value={q} set={setQ} ph={lang === 'pt' ? 'ex.: 1,18' : 'e.g. 1.18'} />
          <Campo aj="proPwmDuty" lang={lang} label={t.duty} value={duty} set={setDuty} ph={lang === 'pt' ? 'ex.: 70' : 'e.g. 70'} />
          <Campo aj="proPwmFreq" lang={lang} label={t.freq} value={freq} set={setFreq} ph={lang === 'pt' ? 'ex.: 10' : 'e.g. 10'} />
        </div>
        {pwm.ok ? (
          <p className="text-xs mt-2">
            {t.vazaoMedia} <b>{f(pwm.valor.qMediaLMin, 3)} L/min</b> · {t.aberto} {f(pwm.valor.tempoAbertoMs, 1)} ms · {t.fechado} {f(pwm.valor.tempoFechadoMs, 1)} ms
          </p>
        ) : (
          bloqueio(pwm.faltam)
        )}
      </section>
      <section className="border border-[#D4D4DC] rounded p-3 bg-white">
        <h3 className="text-sm font-bold text-[#2E7D32]">{t.custoTitle}</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2">
          <Campo aj="proTaxaAlvo" lang={lang} label={t.alvo} value={alvo} set={setAlvo} ph={lang === 'pt' ? 'ex.: 120' : 'e.g. 120'} />
          <Campo aj="proTaxaReal" lang={lang} label={t.real} value={real} set={setReal} ph={lang === 'pt' ? 'ex.: 132' : 'e.g. 132'} />
          <Campo aj="proArea" lang={lang} label={t.area} value={area} set={setArea} ph={lang === 'pt' ? 'ex.: 50' : 'e.g. 50'} />
          <Campo aj="proCustoCalda" lang={lang} label={t.custo} value={custo} set={setCusto} ph={lang === 'pt' ? 'ex.: 180' : 'e.g. 180'} />
        </div>
        {erro.ok ? (
          <p className="text-xs mt-2">
            {t.erro} <b>{f(erro.valor.erroPct, 1)}%</b> · {t.extra} <b>R$ {f(erro.valor.custoExtraHa)}/ha</b> · {t.total} <b>R$ {f(erro.valor.custoExtraTotal)}</b>
          </p>
        ) : (
          bloqueio(erro.faltam)
        )}
      </section>
      <section className="border border-[#D4D4DC] rounded p-3 bg-white">
        <h3 className="text-sm font-bold text-[#2E7D32]">{t.tranTitle}</h3>
        <p className="text-[11px] text-zinc-600 mt-1">{t.tranHint}</p>
        <div className="grid grid-cols-[110px_1fr] gap-2 mt-2">
          <Campo aj="proFaixa" lang={lang} label={t.faixa} value={faixa} set={setFaixa} ph={lang === 'pt' ? 'ex.: 6' : 'e.g. 6'} />
          <Campo aj="proPontos" lang={lang} label={t.pontos} value={pontos} set={setPontos} ph={lang === 'pt' ? 'ex.: -2:96; 0:108; 2:94' : 'e.g. -2:96; 0:108; 2:94'} />
        </div>
        {tran.ok ? (
          <p className="text-xs mt-2">
            {tran.valor.n} {t.ptsDentro} · {t.media} {tran.valor.media === null ? '-' : f(tran.valor.media, 1)} ·{' '}
            <b>CV {tran.valor.cvPct === null ? t.semDados : `${f(tran.valor.cvPct, 1)}%`}</b> · {t.min} {tran.valor.minimo === null ? '-' : f(tran.valor.minimo, 0)} · {t.max}{' '}
            {tran.valor.maximo === null ? '-' : f(tran.valor.maximo, 0)}
          </p>
        ) : (
          bloqueio(tran.faltam)
        )}
      </section>
    </div>
  );
}
