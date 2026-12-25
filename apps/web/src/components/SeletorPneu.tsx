import React, { useState } from 'react';
import { PNEUS_DIAGONAIS, PNEUS_RADIAIS } from '../data/pneus';
import { TRANSLATIONS } from '../i18n/translations';
import type { Language } from '../types/calculator';

const OUTRA = '__outra__';
const CLASSE =
  'w-full h-7 px-2 text-xs bg-[#FFFFFF] border border-[#D4D4DC] focus:border-[#2F7D32] rounded-[2px] outline-none text-[#1A1A1A]';

/** Lista suspensa de medidas de pneu, com saída para digitar a que não está na lista. */
export const SeletorPneu: React.FC<{
  id: string;
  ajudaId: string;
  rotulo: string;
  valor: string;
  lang: Language;
  onChange: (medida: string) => void;
}> = ({ id, ajudaId, rotulo, valor, lang, onChange }) => {
  const t = TRANSLATIONS[lang].context;
  const [digitando, setDigitando] = useState(false);
  const naLista = PNEUS_RADIAIS.includes(valor) || PNEUS_DIAGONAIS.includes(valor);
  const outra = digitando || (valor.trim() !== '' && !naLista);
  return (
    <div className="space-y-1">
      <select
        id={id}
        data-ajuda-de={ajudaId}
        value={outra ? OUTRA : valor}
        onChange={(e) => {
          const escolha = e.target.value;
          setDigitando(escolha === OUTRA);
          if (escolha !== OUTRA) onChange(escolha);
        }}
        className={CLASSE}
      >
        <option value="">{t.tirePick}</option>
        <optgroup label={t.tireRadial}>
          {PNEUS_RADIAIS.map((m) => <option key={m} value={m}>{m}</option>)}
        </optgroup>
        <optgroup label={t.tireBias}>
          {PNEUS_DIAGONAIS.map((m) => <option key={m} value={m}>{m}</option>)}
        </optgroup>
        <option value={OUTRA}>{t.tireOther}</option>
      </select>
      {outra && (
        <input
          type="text"
          data-ajuda-de={ajudaId}
          aria-label={rotulo}
          value={valor}
          placeholder={t.tireSpecPlaceholder}
          onChange={(e) => onChange(e.target.value)}
          className={CLASSE}
        />
      )}
    </div>
  );
};
