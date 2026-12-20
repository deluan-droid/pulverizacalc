import { describe,it,expect } from 'vitest';
import { simularPwm,custoErroTaxa,avaliarTransecto } from '../ferramentasPro';
describe('ferramentas pro',()=>{
 it('PWM 50% metade vazão',()=>expect(simularPwm(1.2,50,10).qMediaLMin).toBeCloseTo(.6));
 it('custo erro +10%',()=>expect(custoErroTaxa(100,110,50,200).custoExtraTotal).toBeCloseTo(1000));
 it('transecto CV',()=>{const r=avaliarTransecto([{distanciaM:-2,deposicao:90},{distanciaM:0,deposicao:100},{distanciaM:2,deposicao:110},{distanciaM:5,deposicao:10}],6);expect(r.n).toBe(3);expect(r.media).toBe(100);expect(r.cvPct).toBeCloseTo(10);});
});
