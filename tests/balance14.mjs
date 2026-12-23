import './resolver.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {mover14,balanceCana14} from '../shared/cate/balance14.ts';
import {calcular13} from '../shared/cate/diseno13.ts';
import {tablas13} from '../shared/cate/export13.ts';
const z=(id,meta,mulas,km=45,grupo='A')=>({id,frente:id,nombre:id,meta,mulas,peso:53,grupo,horas:22,ciclo:90+4.49*km,capacidad:22*60*53/(90+4.49*km)});
test('F1 conserva tres equipos en el día real, una cuarta mula hipotética mueve cuatro cargas',()=>{
 const r=z('F2',1400,5);
 const a=mover14([z('F1',1400,3,5),r],0);
 assert.equal(a.movimientos.length,0);assert.equal(a.filas[1].falta,340);
 const b=mover14([z('F1',1400,4,5),r],0);
 assert.equal(b.despues-b.antes,212);assert.equal(b.filas[1].pendiente,128);
 assert.equal(mover14([z('F1',1400,4,5),r],160).movimientos[0].viajes,3);
});
test('Sin inventar equipos, excluir incompatibilidad, traslado largo y ausencia de vueltas',()=>{
 const a=z('F1',0,1),b=z('F2',400,0);
 assert.equal(mover14([a,b],0).antes,0);
 assert.equal(mover14([a,{...b,grupo:'B'}],0).movimientos.length,0);
 assert.equal(mover14([a,b],1100).movimientos.length,0);
 assert.equal(mover14([a,{...b,horas:2}],0).movimientos.length,0);
 assert.throws(()=>mover14([a,a],0));
});
test('La mejor ganancia se decide por la brecha real y el mínimo del donante',()=>{
 const m=mover14([{...z('D',0,2),piso:1},z('A',1,0,5),z('B',400,0,45)],0);
 assert.equal(m.movimientos[0].a,'B');assert.equal(m.movimientos.length,1);
 assert.equal(m.filas.reduce((s,x)=>s+x.cedidas-x.recibidas,0),0);
});
test('La molienda perdida no se vuelve inventario negativo ni consume entradas del día siguiente',()=>{
 const a=balanceCana14([10,25,15],[30,12,10],5,3);
 assert.deepEqual(a.map(x=>x.saldo),[-15,-2,3]);
 assert.deepEqual(a.map(x=>x.fisico),[0,13,18]);
 assert.equal(a[0].reserva,3);assert.equal(a[0].faltante,15);
 assert.throws(()=>balanceCana14([1],[],2));assert.throws(()=>balanceCana14([1],[-1],2));
});
const cfg={meta:.08,t:800,numero:2,dias:2,frentes:{F1:{fijas:{Tractomula:4}},F2:{fijas:{Tractomula:1}}}};
test('Programa de molienda, relevo y exportación. Las propuestas no alteran el presupuesto ni acumulan flota de ayer',()=>{
 const p=calcular13({...cfg,balance:{inicial:0,molienda:800,programa:'1;;400;400\n2;400;0;400',traslado:15}});
 assert.equal(p.costo,calcular13(cfg).costo);
 const b=p.balance;
 assert.equal(b.dias[0].antes,p.servidas);assert.equal(b.dias[0].movimientos.length,1);
 assert.equal(b.dias[1].filas[1].mulas,1);assert.ok(b.dias[1].despues<=400);
 assert.equal(b.base[0].atendida,p.servidas);assert.ok(b.propuesta[0].atendida>p.servidas);
 const x=tablas13(p);
 assert.equal(x['Balance diario'].length,5);assert.equal(x['Flota por jornada'].length,5);
 assert.equal(x['Traslados diarios'][1][4],15);
});
test('No deducir molienda de la cosecha ni omitir días duplicados',()=>{
 assert.equal(calcular13(cfg).balance.completo,false);
 for(const programa of ['1;;1;0\n1;;0;1','1;1;4','3;;4;4','1;;-3;2'])assert.throws(()=>calcular13({...cfg,balance:{programa}}));
});
test('Mantener reparto de toneladas entre dos orígenes y limitar corte',()=>{
 const p=calcular13({meta:.08,t:1000,dias:3,municipios:['cauca-miranda','cauca-caloto'],fijas:{Tractomula:3}});
 assert.ok(Math.abs(p.servidas-p.balance.dias[0].antes)<.001);
 const q=calcular13({meta:.08,t:1000,dias:3,fijas:{Cosechadora:0}});
 assert.equal(q.balance.dias[0].antes,0);
});
