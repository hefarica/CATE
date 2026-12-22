import './resolver.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calcular13 } from '../shared/cate/diseno13.ts';
import { elegirVinculo14, vinculoApoyo14, clavesApoyo14 } from '../shared/cate/jornal14.ts';
import { configuracion14, jornalesPlan14, personal14, sabana14 } from '../shared/cate/sabana14.ts';
import { aCRM13 } from '../shared/cate/puente13.ts';
import { evaluarModelo } from '../shared/cate/engine.ts';
import { vistaVial14 } from '../shared/cate/vistaVial14.ts';

const caso={modo:'Manual',t:400,meta:.08,dias:25,pagados:30,turno:'12x24',paquete:5,baseJornal:'Minimo',
 jornadaDetallada:1,minimo:3,guardas:3,ayudantes:2,recogedores:4,despachadores:1,fijas:{Alzadora:1},ord12Apoyo:8};
const crear=(modo,extra={})=>calcular13({...elegirVinculo14(caso,modo),...extra});
const cerca=(x,y)=>assert.ok(Math.abs(x-y)<.005,x+' ≠ '+y);
const puestos={C1:3,C3:2,C16:4,C10:1};

test('F1 · 25/30 · 500 jornales operativos y 600 facturados solo en la modalidad tercerizada',()=>{
 const variable=crear('Tercero'),fijo=crear('Tercerizado');
 const [a,b]=[variable,fijo].map(q=>q.frentes[0]);
 assert.equal(a.porDemanda.jornales,500);assert.equal(b.tercerizados.jornales,600);
 assert.equal(a.tercerizados.jornales,0);assert.equal(b.porDemanda.jornales,0);
 cerca(a.porDemanda.importe,116446755);cerca(b.tercerizados.importe,139736106);
 cerca(b.tercerizados.importeSinActividad,23289351);
 cerca(b.costo-a.costo,23289351*1.06);
 cerca(b.fijo-a.fijo,139736106*1.06);cerca(a.variable-b.variable,116446755*1.06);
 cerca(b.utilidad-a.utilidad,-23289351*1.06);cerca(personal14(b).nomina,personal14(a).nomina);
 for(const q of [variable,fijo]){
  const f=q.frentes[0],m=evaluarModelo(aCRM13(q)).frentes[0],s=sabana14(q);
  cerca(m.costo,f.costo);cerca(m.variable13*(1+q.per.ggPct),f.variable);
  const filas=s['Facturación de apoyos'].slice(1);
  assert.deepEqual(filas.map(r=>r[8]),[150,100,200,50]);
  assert.deepEqual(filas.map(r=>r[9]),q===fijo?[180,120,240,60]:[150,100,200,50]);
  cerca(filas.reduce((t,r)=>t+r[13],0),q===fijo?139736106:116446755);
  cerca(filas.reduce((t,r)=>t+r[12],0),q===fijo?23289351:0);
  for(const r of jornalesPlan14(q,f).filter(p=>p.apoyo)){
   const k=puestos[r.cargoId],dias=q===fijo?30:25;
   assert.equal(r.jornales,2*k*dias);cerca(r.medio,232893.51);
   cerca(r.franjas[0].medio,204360.51);cerca(r.franjas[1].medio,261426.51);
   const plazas=personal14(f).lineas.filter(l=>l.key===r.cargoId);
   assert.equal(plazas.length,2*k);cerca(plazas.reduce((t,l)=>t+l.total,0),r.total);
   assert.ok(plazas.every(l=>l.horas===300&&l.jornales===dias&&l.propia===0));
  }
 }
});
test('Un solo cargo tercerizado · efecto exclusivo y mismo número de turnos en actividad',()=>{
 const previo=crear('Tercero');
 for(const [id,k] of Object.entries(clavesApoyo14)){
  const q=crear('Tercero',{[k]:'Tercerizado'}),f=q.frentes[0];
  assert.equal(vinculoApoyo14(q.entrada),'PorCargo');
  assert.equal(f.tercerizados.jornales,puestos[id]*60);
  assert.equal(f.porDemanda.jornales,500-puestos[id]*50);
  cerca(q.costo-previo.costo,puestos[id]*10*232893.51*1.06);
  const html=vistaVial14(configuracion14(q.entrada,'F1'),true,id,puestos[id]);
  assert.match(html,/Tercerizado/);assert.match(html,/30 días de nómina/);
 }
});
test('Tarifas cotizadas en tres esquemas · 24 h. Ni las reservas ni el tercer grupo se cobran dos veces',()=>{
 const tasas=Object.fromEntries(['jornal','rec','ayu','des'].flatMap(k=>[[k+'8',210000],[k+'12',320000]]));
 for(const turno of ['3x8','2x12','12x24'])for(const dias of [1,19,25,30])for(const modo of ['Tercero','Tercerizado']){
  const q=crear(modo,{turno,dias,...tasas}),f=q.frentes[0],turnos=turno==='3x8'?3:2;
  const m=modo==='Tercero'?f.porDemanda:f.tercerizados;
  assert.equal(m.jornales,10*turnos*(modo==='Tercero'?dias:30));
  cerca(m.importe,m.jornales*(turnos===3?210000:320000));
  for(const p of f.personal.filter(p=>p.porServicio))assert.equal(p.horasCubiertas,p.puestos*24*dias);
 }
});
test('Calendario y mes de nómina se separan para cada cargo y se conserva la oferta',()=>{
 const q=crear('Tercerizado',{mesJornal:'2026-12',dias:4,diasJornal:[4,8,24,25],pagados:26,
  baseJornal:'Transporte',basePorApoyo:{C3:'Manual'},salarios:{C3:1950000},vinculoRec:'Propio',vinculoDes:'Tercero',
  preciosJornal:{C1:{D12:260000,D12F:410000,N12:360000,N12F:470000}}});
 const f=q.frentes[0],g=f.guardia;
 assert.equal(g.baseServicio,q.per.smmlv);assert.equal(g.jornalesFacturados,156);
 assert.equal(f.personal.find(x=>x.cargoId==='C3').baseServicio,1950000);
 assert.equal(f.porDemanda.jornales,8);
 const m=jornalesPlan14(q,f).find(r=>r.cargoId==='C1');
 assert.equal(m.jornalesOperativos,24);assert.equal(m.jornalesSinActividad,132);
 cerca(m.total,156*m.medio);cerca(m.total,g.costo);
 const hoja=sabana14(q)['Demanda mensual'].slice(1).filter(r=>r[1]===g.nombre);
 cerca(hoja.reduce((s,r)=>s+r[9],0),3*4*24);
 cerca(hoja.reduce((s,r)=>s+r[18],0),g.costo);
});
test('Sin recogedores en mecanizado. Un contrato en F1 no se propaga al segundo frente',()=>{
 const q=crear('Tercero',{modo:'Mecanizado',numero:2,t:800,fijas:{},frentes:{F1:{pago:'Tercerizado'}}});
 assert.equal(q.frentes.length,2);
 for(const [i,f] of q.frentes.entries()){
  assert.ok(!f.personal.some(p=>p.cargoId==='C16'));
  assert.equal(f.guardia.jornalesFacturados,i?150:180);
  const a=evaluarModelo(aCRM13(q)).frentes[i];
  cerca(a.costo,f.costo);
 }
});
