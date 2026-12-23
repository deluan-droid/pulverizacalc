/**
 * Regra de teclado dos painéis flutuantes (ajuda do campo e "Como ler"): função pura,
 * testável sem navegador. Esc fecha e o foco volta ao botão que abriu.
 */
export interface EstadoPainel {
  aberto: boolean;
  focoNoBotao: boolean;
}

export function aoApertarTecla(aberto: boolean, tecla: string): EstadoPainel {
  if (aberto && (tecla === 'Escape' || tecla === 'Esc')) return { aberto: false, focoNoBotao: true };
  return { aberto, focoNoBotao: false };
}

/** Enter e Espaço no botão abrem ou fecham (o navegador já dispara o clique; aqui só a regra). */
export function aoApertarBotao(aberto: boolean, tecla: string): boolean {
  return tecla === 'Enter' || tecla === ' ' || tecla === 'Spacebar' ? !aberto : aberto;
}
