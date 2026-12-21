import test from 'node:test';
import assert from 'node:assert/strict';
import { calcular13 } from '../shared/cate/diseno13.ts';
import { modeloBase } from '../shared/cate/seed.ts';
import { comparar14, referencia14, maestros14 } from '../shared/cate/archivo14.ts';
import { vistas14, unificar14 } from '../shared/cate/datos14.ts';
import { matriz14, detalle14, variantes14, entrada14 } from '../shared/cate/integral14.ts';
import { control14, fecha14 } from '../shared/cate/control14.ts';
import { aplicarCondiciones } from '../shared/cate/proyecto.ts';
import { ampliado14 } from '../shared/cate/ampliado14.ts';
import { calcularMantenimiento } from '../shared/cate/plan.ts';
import { aCRM13 } from '../shared/cate/puente13.ts';
import { evaluarModelo } from '../shared/cate/engine.ts';
const close=(a,b)=>assert.ok(Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<.01,a+' ≠ '+b);
const e={t:400,meta:.08,municipios:['cauca-miranda'],ingenio:'INCAUCA'};
const a=calcular13({...e,modo:'Manual'}),q=calcular13(e);
const ref=comparar14();
test('Archivo ZIP reproduce la simulación suministrada sin tocar los costos actuales',()=>{
 const b=ref['Paquetes comparados'];assert.equal(b.length,41);assert.equal(b[1][3],119);close(b[1][11],54822694.37);
 for(const [p,mm] of [['P5',688.1],['P10',35.7]])assert.equal(Number((b.find(r=>r[0]==='ZIP original'&&r[1]==='Conservada'&&r[2]===p)[11]/1e6).toFixed(1)),mm);
 assert.equal(ref['Conciliación CRM'].length,41);
 for(const r of ref['Conciliación CRM'].slice(1))close(r.at(-1),0);
 assert.equal(ref['Ranking de equipo'].length,321);
});
test('Catálogos completos de la fuente',()=>{
 const b=maestros14(referencia14().modelo);
 for(const [k,n] of Object.entries({'Frentes CRM':5,'Plantilla CRM':16,'Equipos CRM':8,'Paquetes CRM':10,Condiciones:47,Plantas:8,Municipios:26}))assert.equal(b[k].length,n+1);
});
for(const plan of [a,q]){
 const modo=plan.entrada.modo;
 const b=matriz14(plan);
 test(modo+' · tres demandas × tres turnos × diez paquetes y mix',()=>{
  assert.equal(b.Simulaciones.length,100);assert.equal(b['Labores simuladas'].length,397);
  assert.equal(new Set(b.Simulaciones.slice(1).map(r=>r[0])).size,99);
  assert.ok(b['Pruebas de cierre'].slice(1).every(r=>r.at(-1)==='Cuadra'));
  for(const r of b.Simulaciones.slice(1)){
   const las=b['Labores simuladas'].slice(1).filter(l=>l[0]===r[0]);
   close(r[7],las.reduce((z,l)=>z+l[11],0));
   close(r[9],r[8]-r[7]);
   close(r[13],r[12]-r[7]);
   assert.equal(las.find(x=>x[2]==='Alce')[3],modo==='Manual'?'Sí':'No');
   for(const x of b['Equipos simulados'].slice(1).filter(x=>x[0]===r[0]))if(r[3]!=='Mix')assert.equal(x[4],r[3]);
  }
 });
 test(modo+' · recuperación determinista de cada simulación',()=>{
  const cfg=variantes14(plan.entrada);
  for(const [i,c] of cfg.entries()){
   const x=calcular13(entrada14(plan.entrada,c));
   close(x.costo,b.Simulaciones[i+1][7]);close(x.tarifa,b.Simulaciones[i+1][11]);
  }
 });
 test(modo+' · plazas y activos individuales',()=>{
  const t=detalle14(plan);
  assert.equal(t.Plazas.length-1,plan.plantilla);
  assert.equal(t.Unidades.length-1,plan.frentes[0].equipos.reduce((n,x)=>n+x.unidades,0));
  close(t.Unidades.slice(1).reduce((n,x)=>n+x[12],0),plan.frentes[0].directoEquipo);
  for(const h of ['Unidades','Plazas'])assert.equal(t[h].length-1,new Set(t[h].slice(1).map(x=>x[1])).size);
  assert.ok(t['Amortización'].slice(1).filter(x=>x[2]===60).every(x=>Math.abs(x.at(-1))<.01));
 });
}
test('24 horas y costo en jornales, alerta de referencia sin convertirla en aprobación',()=>{
 const x=calcular13({...e,turno:'12x24',pago:'Tercero',guardas:3,minimo:3,jornal12:193000});
 const g=x.frentes[0].guardia;assert.equal(g.jornales,150);close(g.costo,28950000);assert.equal(g.grupos,3);assert.equal(g.turnos,2);assert.ok(!x.aprueba);
});
test('Dos frentes, modalidad y turnos independientes, demanda personalizada y ruta',()=>{
 const input={...e,t:811,numero:2,frentes:{F1:{modo:'Manual',peso:3,paquetes:{Alzadora:7}},F2:{modo:'Mecanizado',peso:2,turno:'12x24',paquete:4}}};
 const plan=calcular13(input),b=matriz14(plan);
 assert.equal(b.Simulaciones.length-1,132);assert.equal(b['Pruebas de cierre'].length-1,264);
 assert.ok(b['Pruebas de cierre'].slice(1).every(r=>r.at(-1)==='Cuadra'));
 assert.equal(plan.entrada.frentes.F1.paquetes.Alzadora,7);
 assert.equal(plan.entrada.frentes.F2.turno,'12x24');
});
test('Datos de campo, costo incluido y comparación de medición',()=>{
 const f=q.frentes[0],x=f.equipos[0],id=f.id+' · '+x.tipo+' · galH';
 const d=detalle14(q,{campo:{[id]:{valor:x.eq.diarioGalH+1,soporte:'TEST'}}});
 const fila=d['Datos de campo'].find(r=>r[5]==='TEST');close(fila[6],x.eq.precioGal);
 for(const r of d['Pedidos y mantenimiento'].slice(1))if(r[10]==='Sí')close(r[15],0);
});
test('No cobrar rutinas prematuras y respetar el fin del intervalo',()=>{
 const pm=[{intervaloH:200,hh:1,costoHora:100,insumos:23}];assert.equal(calcularMantenimiento(pm,199,200).eventos,0);assert.equal(calcularMantenimiento(pm,400,200).eventos,2);
});
test('Corte de 06:00, año nuevo y bisiesto',()=>{
 assert.equal(fecha14('2026-12-01','05:59'),'2026-11-30');assert.equal(fecha14('2026-12-01','06:00'),'2026-12-01');
 assert.equal(fecha14('2027-01-01','00:00'),'2026-12-31');assert.equal(fecha14('2024-03-01','04:02'),'2024-02-29');assert.throws(()=>fecha14('2026-02-29'));
});
test('No sumar facturas ni pagos al resultado devengado. Causados, cobros y egresos separados',()=>{
 const x={fecha:'2026-11-30',frente:'F1'};
 const z={Periodo:[{capital:700,cxcc:100,cxpc:20}],Entrada:[{...x,fecha:'2026-12-01',hora:'05:59',toneladas:300,tarifa:150000},{...x,fecha:'2026-12-01',hora:'06:00',toneladas:300,tarifa:150000}],
 Costos:[{...x,labor:'Corte',valor:1234},{...x,labor:'GG',valor:543}],Servicios:[{...x,valor:4000}],Caja:[{...x,tipo:'Cobro',valor:120},{...x,tipo:'Pago',valor:270}],
 Bitacora:[{...x,equipo:'CH1',horas:4,galones:40}],Jornadas:[{...x,horas:12,extraDia:2}]};
 const b=control14(q,z,'2026-11-30','2026-11-30'),t=b['Flujo de caja'];
 close(t[2][1],45000000);close(t[5][1],1777);close(t[6][1],45000000-1777);
 close(t[9][1],3980);close(t[10][1],1527);close(t[11][1],550);
 close(b['Ejecución por frente'][1][5],9700/24);close(b['Indicadores de campo'][1][5],10);
 close(b['Control por labor'].slice(1).reduce((s,x)=>s+x[4],0),1777);
 close(control14(q,z,'2026-12-01')['Flujo de caja'][1][1],550);
});
test('Simulador alterno deja rastro de las condiciones y de las opciones por labor',()=>{
 const v=ampliado14(a,[{condicion:'turno',valor:'12/24',aplicarA:'proyecto'}]);assert.equal(v['Reglas aplicadas'].length,2);assert.ok(v['Alternativas por labor'].length>100);
});
test('Exportación integral, tipo y longitud de columnas. Datos del CRM y versiones',()=>{
 const modelo=aCRM13(a),o={modelo,tablas:{registros:[{fecha:'2026-11-25',frenteId:'F1',toneladas:31,galones:26}]},guardados:[{nombre:'qa',entrada:e}],escenarios:[{id:22,modelo,nombre:'A'}]};
 const r=vistas14(a,o),b=unificar14(r);
 assert.ok(Object.keys(b).length>100);assert.equal(b['Registro Entrada'].length,2);assert.equal(b.Historial.length,3);
 for(const [k,t] of Object.entries(b)){
  assert.ok(k.length<=31,k);assert.ok(t.every(row=>row.length===t[0].length),k);
  for(const r of t)for(const v of r)if(!(typeof v==='string'&&v.length<=32767)&&!Number.isFinite(v))assert.fail(k+' '+String(v).slice(0,55));
 }
});
