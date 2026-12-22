import './resolver.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calcular13,normalizar13 } from '../shared/cate/diseno13.ts';
import { recomendacionesApoyo14,sabana14,configuracion14 } from '../shared/cate/sabana14.ts';
import { clavesApoyo14 } from '../shared/cate/jornal14.ts';
import { vistaVial14 } from '../shared/cate/vistaVial14.ts';
import { nombreProyecto14,alias14,tituloEspacio14,infoEspacio14,reemplazo14 } from '../shared/cate/espacio14.ts';
const eq=(x,y)=>assert.ok(Math.abs(x-y)<.005,x+' ≠ '+y);
const base={modo:'Manual',t:400,meta:.08,dias:25,pagados:30,turno:'3x8',paquete:5,tarifas:'Rentable',
 guardas:3,minimo:3,ayudantes:2,despachadores:1,recogedores:2,
 pago:'Propio',vinculoAyu:'Propio',vinculoDes:'Propio',vinculoRec:'Propio',
 baseJornal:'Manual',salarioJornal:1950000,jornadaDetallada:1};
test('Cada cargo y los cuatro juntos concilian contra recostear el plan a venta constante',()=>{
 const plan=calcular13(base),f=plan.frentes[0],original=JSON.stringify(plan);
 const m=recomendacionesApoyo14(plan,f),e={...base};
 assert.equal(m.filas.length,4);
 assert.equal(m.ingreso,f.ingresoMeta);
 for(const r of m.filas){
  assert.equal(r.opciones.length,4);assert.equal(r.opciones.filter(z=>z.activo).length,1);
  eq(r.opciones.find(z=>z.activo).delta,0);
  assert.equal(r.mejor.g.hTurno,8);assert.ok(r.mejor.g.externo);
  assert.match(r.estado,/confirmar tarifa/);
  for(const x of r.opciones){
   eq(x.g.horasCubiertas,24*25*r.puestos);eq(x.g.jornales,25*r.puestos*(24/x.g.hTurno));
   eq(Object.values(x.desglose).reduce((a,b)=>a+b,0),x.directo);
   eq(x.delta,(r.actualTotal-x.total));
   const rec=calcular13({...base,turno:x.g.hTurno===8?'3x8':'2x12',[clavesApoyo14[r.id]]:x.g.externo?'Tercero':'Propio'});
   eq(rec.frentes[0].personal.find(y=>y.cargoId===r.id).costo,x.directo);
   if(x.g.hTurno===8){eq(rec.costo,x.costoFrente);eq(m.ingreso-rec.costo,x.utilidad);}
  }
  e[clavesApoyo14[r.id]]='Tercero';
  assert.ok(vistaVial14(configuracion14(plan.entrada,'F1'),true,r.id,r.puestos).includes(r.titulo+' · propio o contratista'));
 }
 assert.equal(m.filas[2].puestos,2*f.equipos.find(r=>r.tipo==='Alzadora').unidades);
 const nuevo=calcular13(e);eq(m.conjunto.delta,plan.costo-nuevo.costo);
 eq(m.conjunto.pp,100*(plan.costo-nuevo.costo)/m.ingreso);eq(m.conjunto.utilidad,m.ingreso-nuevo.costo);
 assert.equal(JSON.stringify(plan),original);
});
test('Apoyos por frente, ofertas caras o insuficientes, cobertura nocturna y Excel',()=>{
 const p=calcular13({...base,numero:2,t:800,tarifas:'Referencia',frentes:{
  F1:{modo:'Mecanizado',ayudantes:1,ayu8:400000,ayu12:500000,turno:'12x24'},F2:{modo:'Manual',ayudantes:3,des8:1,rec8:245000}}});
 const [a,b]=p.frentes.map(f=>recomendacionesApoyo14(p,f));
 assert.equal(a.ingreso,p.frentes[0].ingreso);assert.equal(a.filas[2].mejor,null);
 assert.equal(a.filas[1].mejor.g.externo,false);assert.equal(a.filas[1].puestos,1);assert.equal(b.filas[1].puestos,3);
 assert.equal(b.filas[3].mejor.g.externo,false);assert.match(b.filas[3].opciones[1].motivo,/precio/);
 eq(b.filas[2].opciones[1].jornal,245000);
 for(const x of [a,b])for(const r of x.filas.filter(r=>r.puestos))eq(r.opciones.find(z=>z.activo).delta,0);
 const t=sabana14(p);
 const filas=t['Jornales del mes'].slice(1,5);
 assert.deepEqual(filas.map(z=>z[1]),['Guardavías','Ayudantes','Recogedores','Despachadores']);
 assert.equal(filas[2][3],'Sin demanda');assert.equal(filas[2][22],0);
 assert.equal(t['Decisión de apoyos'].length,11);assert.equal(t['Opciones de apoyo'].length,1+7*4);
 assert.equal(t['Rubros de apoyo'].length,1+7*20);
 eq(t['Decisión de apoyos'].at(-1)[7],b.conjunto.delta);
});
test('No se elimina el operador al quitar recogedores. Sin ingresos el margen no se inventa',()=>{
 const p=calcular13({...base,recogedores:0,fijas:{Tractomula:0}}),f=p.frentes[0],a=recomendacionesApoyo14(p,f);
 assert.equal(a.filas[2].mejor,null);assert.equal(a.conjunto.pp,null);assert.equal(a.conjunto.piso,null);
 assert.ok(f.personal.some(x=>x.cargoId==='C2'));
});
test('Título derivado de la operación vigente, alias estable, modo mixto y solo municipios usados',()=>{
 const viejo='F1 · Miranda · INCAUCA · Mecanizado 400 t/día · 8 %';
 const e=normalizar13({...base,nombre:viejo,t:1000,ingenio:'MANUELITA',meta:.125,municipios:['valle-palmira']});
 const nombre=nombreProyecto14(e);
 assert.equal(nombre,'F1 · Palmira · Manuelita · Manual 1.000 t/día · 12,5 %');
 assert.equal(tituloEspacio14({name:viejo,z:{proyecto13:{entrada:e}}}),nombre);
 assert.equal(alias14(e),'');assert.equal(nombreProyecto14({...e,nombre}),nombre);
 const m={...e,aliasProyecto:'Zafra sur',numero:2,municipios:['cauca-miranda','valle-palmira'],frentes:{F1:{municipios:['valle-palmira']},F2:{municipios:['valle-palmira'],modo:'Mecanizado'}}};
 assert.equal(nombreProyecto14(m),'Zafra sur | 2 frentes · Palmira · Manuelita · Mixto 1.000 t/día · 12,5 %');
});
test('Reemplazar conserva la ejecución y el historial, retira las aprobaciones viejas y protege registros huérfanos',()=>{
 const anterior={name:'Viejo',z:{Frentes:[{id:'F1'}],proyecto13:{entrada:base},Caja:[{frente:'F1',valor:99}]},hist:[{id:'h'}],approved:{'F:F1':{id:'F1'}}};
 const nuevo={name:'Nuevo',z:{Frentes:[{id:'F1'}],proyecto13:{entrada:normalizar13({...base,t:1000})}}};
 const copia=structuredClone(anterior);
 assert.equal(infoEspacio14(anterior).registros,1);
 const out=reemplazo14(anterior,structuredClone(nuevo));
 assert.deepEqual(anterior,copia);assert.deepEqual(out.z.Caja,anterior.z.Caja);
 assert.equal(out.hist.length,2);assert.deepEqual(out.approved,{});
 assert.equal(out.anterior.entrada.t,400);assert.equal(out.z.proyecto13.entrada.t,1000);
 nuevo.z.Frentes=[];assert.throws(()=>reemplazo14(anterior,nuevo),/desaparecería/);
});

test('12/24 · 3 puestos, 25 días y mínimo. Mismo volumen de cobertura con costos de planta y de servicio distintos',()=>{
 const p=calcular13({...base,turno:'12x24',baseJornal:'Minimo',paquete:1});
 const q=recomendacionesApoyo14(p,p.frentes[0]);
 const [pl8,ct8,pl12,ct12]=q.filas[0].opciones;
 assert.equal(q.filas[0].mejor,ct12);assert.match(q.filas[0].estado,/validar relevos/);
 for(const x of [pl12,ct12]){
  assert.equal(x.mes.jornales,150);assert.deepEqual(x.mes.franjas.map(v=>v.cantidad),[75,75]);
  eq(x.mes.medio,(x.mes.franjas[0].medio+x.mes.franjas[1].medio)/2);
  eq(x.mes.total,x.mes.medio*150);eq(x.mes.total,x.directo);
  eq(x.mes.porPuesto*3,x.mes.total);
 }
 eq(ct12.mes.franjas[0].medio,207170.70);eq(ct12.mes.franjas[1].medio,266009.70);
 eq(ct12.mes.medio,236590.20);eq(ct12.mes.total,35488530);
 eq(pl12.mes.total,63108523.08);eq(pl12.mes.medio,420723.49);
 assert.equal(pl12.mes.plantilla,14);assert.equal(pl12.mes.pagados,30);
 assert.equal(ct12.mes.plantilla,null);assert.equal(ct12.mes.devengado,null);
 for(const x of [pl8,ct8]){
  assert.deepEqual(x.mes.franjas.map(v=>v.id),['D8','T8','N8']);assert.equal(x.mes.jornales,225);
  eq(x.mes.medio,x.directo/225);
 }
 const libro=sabana14(p),filas=libro['Jornales del mes'].slice(1).filter(v=>v[3]==='Presupuestado');
 assert.equal(filas.length,p.frentes[0].personal.length);
 const porFranja=libro['Costo por franja'].slice(1).filter(v=>v[3]==='Presupuestado');
 for(const row of filas){
  const franjas=porFranja.filter(r=>r[1]===row[1]);
  eq(row[17],franjas.reduce((s,z)=>s+z[7],0));eq(row[22],franjas.reduce((s,z)=>s+z[14],0));eq(row[17]*row[18],row[22]);
 }
});
test('Calendario 06–06 por fecha civil en ambas modalidades · diciembre, julio y fin de mes',()=>{
 for(const mesJornal of ['2026-12','2026-07','2027-06']){
  const diasJornal=mesJornal==='2026-12'?[24,25,31]:[1,14,15,30];
  const p=calcular13({...base,dias:diasJornal.length,mesJornal,diasJornal,turno:'12x24'});
  const s=recomendacionesApoyo14(p,p.frentes[0]);
  for(const r of s.filas)for(const z of r.opciones){
   const x=z.mes;
   eq(x.total,z.directo);eq(x.medio*x.jornales,x.total);
   for(const f of x.franjas){
    eq(f.cantidad,x.puestos*diasJornal.length);
    eq(f.habiles+f.festivos+f.mixtos,f.cantidad);
    eq(f.bloques.reduce((s,q)=>s+q.importe,0),f.total);
    eq(f.bloques.reduce((s,q)=>s+q.cant,0),f.cantidad);
    if(mesJornal==='2026-12'&&f.id==='N12'){
     eq(f.mixtos,3*x.puestos);eq(f.hFestivas,18*x.puestos);
     const noche=f.bloques.find(b=>b.fechas.includes('2026-12-31'));
     assert.equal(noche.clase,'Festivo desde 00 h');
    }
   }
  }
 }
});
test('Los turnos de planta pagan costos fijos aun con menos días operativos. La tarifa externa registrada sustituye la guía',()=>{
 const ver=dias=>{const p=calcular13({...base,dias,ayu12:350000});return recomendacionesApoyo14(p,p.frentes[0]).filas[1].opciones;};
 const a=ver(25),b=ver(18);
 eq(a[2].mes.franjas[0].bloques[0].fijo*a[2].mes.jornales,b[2].mes.franjas[0].bloques[0].fijo*b[2].mes.jornales);
 assert.ok(a[2].mes.medio<b[2].mes.medio);eq(b[3].mes.total,2*2*18*350000);
 assert.ok(a[3].mes.franjas.every(x=>x.medio===350000));
});
