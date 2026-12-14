import { useMemo } from 'react';
import { useLoja } from '../estado/store';
import { calcular, type Calculos } from './calculos';

/** Resultados de todas as telas, recalculados só quando o estado muda. */
export function useCalculos(): Calculos {
  const { estado } = useLoja();
  return useMemo(() => calcular(estado), [estado]);
}
