import './resolver.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calcular13} from '../shared/cate/diseno13.ts';
import {referenciaCorte14} from '../shared/cate/corte14.ts';
import {referenciaRuta14} from '../shared/cate/movilidad14.ts';
import {relevos14} from '../shared/cate/relevos14.ts';
import {elegirVinculo14} from '../shared/cate/jornal14.ts';
import {tablas13} from '../shared/cate/export13.ts';
import {aCRM13} from '../shared/cate/puente13.ts';
import {evaluarModelo} from '../shared/cate/engine.ts';
const cerca=(a,b)=>assert.ok(Math.abs(a-b)<.005,a+' vs '+b);
const base={...{"nombre":"F1 · Miranda, Corinto, Caloto +4 · Manuelita · Manual 400 t/día · 8 %","modo":"Manual","t":400,"meta":0.08,"dias":25,"pagados":30,"turno":"12x24","jornadaDetallada":1,"minimo":3,"guardas":3,"ayudantes":2,"recogedores":4,"despachadores":1,"baseJornal":"Minimo","ingenio":"MANUELITA","municipios":["cauca-miranda","cauca-corinto","cauca-caloto","cauca-guachene","cauca-puerto-tejada","cauca-padilla","cauca-villa-rica"],"ord12Apoyo":8,"ord8Apoyo":8,"pago":"Tercero","vinculoAyu":"Tercero","vinculoDes":"Tercero","vinculoRec":"Tercero","porFranjaApoyo":1,"tarifaOperador":"Jornal","tarifaTaller":"Demanda","fleteCalculo":"Municipios"},corteManual:referenciaCorte14(),cobroRuta:'Referencia'};
test('25 días · 24 h. El tercer cambio agrega dos trayectos de toda la flota por día',()=>{
 const q=calcular13(base), f=q.frentes[0];
 const c=relevos14(q,f);
 cerca(c.umbral,222144.01218);cerca(c.umbralApoyos,90699.05);
 cerca(c.diferencia,127623.90488);
 assert.equal(f.transportePersonal.trayectos,100);
 assert.equal(c.casos[1].ruta.trayectos,150);
 assert.equal(c.casos[1].ruta.permitida,false);
 cerca(c.casos[1].ruta.costo,150*referenciaRuta14);
 cerca(c.casos[4].directo,116446755);cerca(c.casos[5].directo,139736106);
 assert.deepEqual(c.casos.map(k=>k.jornales),[750,750,900,500,500,600]);
 assert.deepEqual(c.casos.map(x=>x.personas),[44,0,0,48,0,0]);
 for(const [i,k] of c.casos.entries()){
  const p=calcular13(elegirVinculo14({...base,turno:k.turno},['Propio','Tercero','Tercerizado'][i%3]));
  cerca(p.costo,k.costo);cerca(p.utilidad,k.utilidad);
 }
 const e=tablas13(q);
 assert.equal(e['Modalidades y turnos'].length,25);
 assert.equal(e['Rutas de personal'].length,4);
 assert.equal(e['Plantilla por puesto'].length,201);
 assert.equal(c.cargos.every(k=>k.mejor?.vinculo==='Por jornal'),true);
});
test('Costo independiente de modalidad, cobrado una sola vez y sin duplicar ida y vuelta',()=>{
 for(const turno of ['3x8','2x12','12x24']){
  const sim=(modo,precio)=>calcular13({...base,turno,cobroRuta:modo,precioRuta:precio,vehiculosRuta:2});
  const actual=sim('Trayecto',110000),incl=sim('Incluido',0);
  cerca(actual.costo,sim('Cambio',220000).costo);
  cerca(actual.costo-incl.costo,(turno==='3x8'?150:100)*2*110000*1.06);
  cerca(sim('Extra',110000).costo-incl.costo,(turno==='3x8'?50:0)*2*110000*1.06);
  cerca(actual.frentes[0].variable,incl.frentes[0].variable);
  assert.equal(actual.frentes[0].flota.viajes,incl.frentes[0].flota.viajes);
  assert.equal(sim('Pendiente',0).aprueba,false);
 }
});
test('Recomendación respeta el máximo de dos cambios. Si se permite un tercero, el costo define el turno',()=>{
 const sim=(politicaRuta,cobroRuta,precioRuta)=>calcular13({...base,turno:'Auto',politicaRuta,cobroRuta,precioRuta}).frentes[0];
 assert.equal(sim('Comparar','Trayecto',180000).turno,'3x8');
 assert.notEqual(sim('Comparar','Trayecto',250000).turno,'3x8');
 assert.notEqual(sim('DosCambios','Incluido',0).turno,'3x8');
 assert.notEqual(sim('Comparar','Pendiente',0).turno,'3x8');
 assert.throws(()=>sim('Comparar','Cambio',0),/precio/);
});
test('Dos frentes y administración · se conservan los costos en CRM, las rutas y la asignación',()=>{
 const q=calcular13({...base,numero:2,t:800,paquete:5,cobroRuta:'Cambio',precioRuta:320000,frentes:{F2:{turno:'3x8',cobroRuta:'Incluido'}},
 administracion:[{frente:'F1',nombre:'Jefatura',cantidad:1,vinculo:'Propio',salario:5000000},
 {frente:'F2',nombre:'Auxiliar contratado',cantidad:2,vinculo:'Jornal',tarifa:150000},{frente:'Todos',nombre:'Apoyo contable',cantidad:1,vinculo:'Incluido'}]});
 const [a,b]=q.frentes;
 cerca(a.transportePersonal.costo,16000000);cerca(b.transportePersonal.costo,0);
 cerca(b.costoAdm,7500000);assert.equal(q.frentes[1].plazasAdm,3);
 const rec=calcular13(q.entrada);cerca(rec.costo,q.costo);
 const t=tablas13(q);assert.equal(t['Planta administrativa'].length,5);
 const m=aCRM13(q);cerca(evaluarModelo(m).total.costo,q.costo);
});
