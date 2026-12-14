/**
 * Leitura do relógio do aparelho para o cronômetro de campo.
 * Única conversão aritmética permitida na UI (ms → s): é leitura de instrumento,
 * não fórmula agronômica. A velocidade V = 3,6·d/t é calculada no motor.
 */
export const agoraMs = (): number => performance.now();
export const segundosDesde = (inicioMs: number, fimMs: number = agoraMs()): number => (fimMs - inicioMs) / 1000;
