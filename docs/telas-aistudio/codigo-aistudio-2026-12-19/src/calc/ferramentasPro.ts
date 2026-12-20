export function simularPwm(qPressaoLMin:number,dutyPct:number,frequenciaHz:number){
  const duty=Math.min(100,Math.max(0,dutyPct));
  return {qMediaLMin:qPressaoLMin*duty/100,tempoAbertoMs:frequenciaHz>0?(duty/100)*(1000/frequenciaHz):0,tempoFechadoMs:frequenciaHz>0?(1-duty/100)*(1000/frequenciaHz):0};
}
export function custoErroTaxa(taxaAlvo:number,taxaReal:number,areaHa:number,custoCaldaHa:number){
  const erroPct=taxaAlvo>0?((taxaReal-taxaAlvo)/taxaAlvo)*100:0;
  const custoExtraHa=custoCaldaHa*(erroPct/100);
  return {erroPct,custoExtraHa,custoExtraTotal:custoExtraHa*areaHa};
}
export function avaliarTransecto(pontos:{distanciaM:number,deposicao:number}[],larguraFaixaM:number){
  const dentro=pontos.filter(p=>Math.abs(p.distanciaM)<=larguraFaixaM/2);
  const valores=dentro.map(p=>p.deposicao);
  const media=valores.length?valores.reduce((a,b)=>a+b,0)/valores.length:0;
  const desvio=valores.length>1?Math.sqrt(valores.reduce((a,b)=>a+(b-media)**2,0)/(valores.length-1)):0;
  return {n:dentro.length,media,cvPct:media>0?desvio/media*100:0,minimo:valores.length?Math.min(...valores):0,maximo:valores.length?Math.max(...valores):0};
}
