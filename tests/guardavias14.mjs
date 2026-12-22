import './resolver.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { calcular13, normalizar13 } from '../shared/cate/diseno13.ts';
import { compararGuardavias14 } from '../shared/cate/guardavias14.ts';
import { sabana14, configuracion14 } from '../shared/cate/sabana14.ts';
import { vistaVial14 } from '../shared/cate/vistaVial14.ts';
const base={t:400,meta:.08,dias:25,pagados:30,guardas:3,minimo:3,baseJornal:'Manual',salarioJornal:1950000,jornadaDetallada:1};
const ver=(x={})=>compararGuardavias14(normalizar13({...base,...x}));
const eq=(x,y)=>assert.ok(Math.abs(x-y)<.006,x+' ≠ '+y);
test('Guardavías · 3 puestos simultáneos, 25 días y 1.800 h sin duplicar grupos ni sumar la oferta',()=>{
 const v=ver(),[p8,c8,p12,c12]=v.alternativas;
 assert.equal(v.horas,1800);assert.deepEqual([p8.g.plantilla,p12.g.plantilla],[13,14]);
 assert.deepEqual(v.alternativas.map(t=>t.g.jornales),[225,225,150,150]);
 assert.deepEqual(v.franjas.map(f=>f.cantidad),[75,75,75,75,75]);
 eq(p8.costo,52429529.54);eq(p12.costo,69738408.65);
 eq(c8.costo,75*(146331.05+161509.24+186807.24));eq(c12.costo,75*(229427.98+294957.17));
 eq(v.ahorro,15330964.79);eq(v.umbral,233020.13);
 eq(c12.desglose['Extras nocturnas completas'],375*1950000/210*1.75);
 eq(c12.desglose['Extras diurnas completas'],375*1950000/210*1.25);
 assert.ok(p8.g.aprobable&&!p12.g.aprobable);
 for(const a of v.alternativas){eq(a.total,a.costo*1.06);eq(a.porDia*25,a.costo);eq(a.hora*1800,a.costo)}
});
test('Utilidad sobre costo, oferta integral, días sin operación y coberturas de 12/24',()=>{
 const x=ver({utilidadJornal:.10,turno:'12x24'}).alternativas;
 eq(x[1].costo,40808479.5);eq(x[3].costo,43261743.75);eq(x[2].costo,ver().alternativas[2].costo);
 const y=ver({dias:20,utilidadJornal:.1,jornal12:310000,jornal8:191000}).alternativas;
 eq(y[1].costo,180*191000);eq(y[3].costo,120*310000);
 for(const a of y)eq(a.costo,Object.values(a.desglose).reduce((s,n)=>s+n,0));
 eq(x[0].desglose['Básico ordinario'],y[0].desglose['Básico ordinario']);
 eq(x[0].costo,ver().alternativas[0].costo);
 eq(ver({diasSemana:6}).alternativas[0].g.plantilla,11);
});
test('La comparación por frente, el plan y la exportación coinciden para cada turno y vínculo',()=>{
 for(const turno of ['2x12','12x24','3x8'])for(const pago of ['Tercero','Propio']){
  const q=calcular13({...base,turno,pago,numero:2,frentes:{F2:{guardas:5,salarioJornal:2350000,jornal8:212345}},mesJornal:'2026-12'});
  const b=sabana14(q);
  for(const f of q.frentes){
   const c=compararGuardavias14(configuracion14(q.entrada,f.id)),x=c.alternativas.find(u=>u.g.hTurno===f.guardia.hTurno&&u.g.pago===pago);
   eq(x.costo,f.guardia.costo);
   const rows=b['Guardavías 8 y 12 h'].slice(1).filter(r=>r[0]===f.id);
   assert.equal(rows.length,4);assert.equal(rows.filter(r=>r[16]==='Presupuestado').length,1);
   eq(rows.find(r=>r[16]==='Presupuestado')[9],f.guardia.costo);
   rows.forEach((r,i)=>eq(r[9],b['Rubros guardavías'].filter(r=>r[0]===f.id).reduce((s,d)=>s+d[2+i],0)));
  }
 }
});
test('La vista funciona sin resultados de proyecto y conserva la entrada editada',()=>{
 const e=normalizar13(base),antes=JSON.stringify(e);
 const vista=vistaVial14(e,true);
 assert.match(vista,/Desglose de costos y relevos/);assert.match(vista,/data-via="componentes" open/);
 assert.match(vista,/225 jornales/);assert.match(vista,/150 jornales/);
 assert.equal(JSON.stringify(e),antes);
 assert.throws(()=>compararGuardavias14({...e,minimo:5}),/mínimo/);
 assert.throws(()=>compararGuardavias14({...e,salarioJornal:null}),/salario/);
 assert.ok(vistaVial14({...e,mesJornal:'2026-07'}).includes('Calendario'));
});
test('Los proyectos antiguos mantienen su criterio de estimación vial',()=>{
 for(const turno of ['3x8','2x12']){
  const x=calcular13({t:400,meta:.08,turno,pago:'Tercero'}),g=x.frentes[0].guardia;
  const v=compararGuardavias14(x.entrada);assert.equal(v.detallado,false);
  eq(v.alternativas[turno==='3x8'?1:3].costo,g.costo);
 }
});
