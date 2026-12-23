import './resolver.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {calcular13} from '../shared/cate/diseno13.ts';
import {baseCampo11,tiemposCampo11} from '../shared/cate/campoV11.ts';
import {capacidadLabor,flotaRequerida} from '../shared/cate/plan.ts';
import {aCRM13} from '../shared/cate/puente13.ts';
import {evaluarModelo} from '../shared/cate/engine.ts';
import {tablas13} from '../shared/cate/export13.ts';
const cerca=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b);
const datos={t:400,meta:.08,modo:'Mecanizado',dias:25,municipios:['cauca-miranda'],trenes:{activo:1,composicion:1,comun:[1,1,1,1,1],campo:1,ingenio:1}};
test('V11 · índices F1, autovolteo F9 y contraste reproducible de la fórmula original',()=>{
 const c=baseCampo11(''),m=tiemposCampo11(c,2.91,1.63,2.91*11.441554993908069+1.63*15.32816667580216);
 cerca(m.alceTH,39.544819429011824);cerca(m.traslado,120*.5/4.1);
 const f=tiemposCampo11(c,0,4,80);
 cerca(f.cosechaTH,25);cerca(f.historico,106.2439024390244);cerca(f.literalTH,11.29476584022);
 cerca(f.mecanico,18+5+2*60*.5/4.1);
 assert.equal(baseCampo11('2026-04').frecuencia,3);assert.equal(baseCampo11('2026-04').enganche,10);
});
test('Campo · el umbral para eliminar el tercer tractor no se redondea',()=>{
 const q=calcular13(datos),f=q.frentes[0];
 const [c,t]=f.equipos;
 assert.equal(c.unidades,1);cerca(c.campo.utiles,18.768);cerca(c.campo.capacidad,412.896);
 assert.equal(t.unidades,3);cerca(t.campo.sinUna,5.03273104342);cerca(t.campo.segundos,28.4103804878);
 const corto=calcular13({...datos,fijas:{'Tractor cadeneo':2}}).frentes[0];
 cerca(corto.flota.servidas,400-t.campo.sinUna);assert.equal(corto.flota.factible,false);
 const rapido=calcular13({...datos,campoV11:{km:.48}}).frentes[0];
 assert.equal(rapido.equipos[1].unidades,2);cerca(rapido.flota.servidas,400);
 const hojas=tablas13(q);
 assert.ok(hojas['Demanda de campo'][1].includes('Ciclos V11'));
 assert.throws(()=>calcular13({...datos,campoV11:{velocidad:0}}),/campo/);
});
test('17 h netas por paradas · dos cosechadoras, sin volver a descontar uso ni disponibilidad',()=>{
 const q=calcular13({...datos,rendimientos:{Cosechadora:{paradas:7}}}),a=q.frentes[0].equipos[0];
 const m=aCRM13(q),eq=m.equipos.find(x=>x.tipo==='Cosechadora'),cap=capacidadLabor(eq,m.periodo,400);
 assert.equal(a.unidades,2);cerca(a.campo.utiles,17);cerca(a.horasMes,10000/22);
 cerca(cap.horasUnidadDia,a.horasDia);cerca(cap.efectivaTHDia,a.capacidad);
 cerca(evaluarModelo(m).total.costo,q.costo);
 assert.throws(()=>calcular13({...datos,rendimientos:{Cosechadora:{paradas:7,netas:17}}}),/paradas/);
});
test('Los Lagos · solo se retiran dos unidades cuando se demuestra un ciclo de 330 minutos',()=>{
 const f=cicloMin=>flotaRequerida(1300,{cicloMin,horasUtiles:22,pesoViaje:55});
 const original=f(332.46);assert.equal(original.mulasEnteras,8);assert.equal(original.umbralCiclo.porTiempo,6);
 cerca(original.umbralCiclo.recuperar,2.46);assert.equal(f(330).mulasEnteras,6);
});
