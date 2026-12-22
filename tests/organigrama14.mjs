import './resolver.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calcular13} from '../shared/cate/diseno13.ts';
import {referenciaCorte14} from '../shared/cate/corte14.ts';
import {elegirVinculo14} from '../shared/cate/jornal14.ts';
import {personal14} from '../shared/cate/sabana14.ts';
import {organigrama14} from '../shared/cate/organigrama14.ts';

const caso=elegirVinculo14({t:400,meta:.08,modo:'Manual',turno:'12x24',dias:25,pagados:30,baseJornal:'Minimo',
 minimo:3,guardas:3,ayudantes:2,recogedores:4,despachadores:1,supervisores:1,paquete:5,jornadaDetallada:1,
 ord12Apoyo:8,corteManual:referenciaCorte14(),fijas:{Alzadora:1}},'Tercero');
const suma=(filas,k)=>filas.reduce((s,r)=>s+r[k],0);
const cerca=(a,b)=>assert.ok(Math.abs(a-b)<.01,a+' ≠ '+b);
const concilia=(q,f,extra={})=>{
 const antes=JSON.stringify(q),o=organigrama14(q,f,extra);
 assert.equal(JSON.stringify(q),antes,'Una consulta no modifica el plan');
 assert.equal(o.plazas.length,f.plazasTotales);
 assert.equal(o.plazas.length,o.propios+o.incluidos+o.externos);
 assert.equal(new Set(o.filas.map(r=>r.plaza)).size,o.filas.length);
 assert.equal(o.tabla.length,o.filas.length+1);
 assert.ok(o.tabla.every(r=>r.length===o.tabla[0].length));
 assert.equal(o.diferencia,0);
 for(const plaza of o.plazas.filter(p=>p.tipo==='Propio')){
  const rubros=['basico','auxilio','nocturno','festivo','extras','aportes','prestaciones','vacaciones','dotacion'];
  cerca(rubros.reduce((s,k)=>s+plaza[k],0),plaza.total);
 }
 assert.doesNotMatch(o.html,/NaN|undefined|Infinity/);
 const col=o.tabla[0].indexOf('Costo asignado COP');
 cerca(suma(o.tabla.slice(1),col),o.total);
 cerca(o.total,o.nomina+o.servicios+o.retenido);
 cerca(o.total+o.otros+o.transporte+o.gg,f.costo);
 assert.equal((o.html.match(/class="org14-plaza"/g)||[]).length,o.plazas.length);
 return o;
};

test('Organigrama sin guardar · apoyo por demanda, nómina, contrato mensual, cuadrilla y alzador incluido',()=>{
 const q=calcular13({...caso,vinculoDes:'Tercerizado',vinculoAyu:'Propio',equipos:{Alzadora:{salarioP5:2300000}}});
 const f=q.frentes[0],o=concilia(q,f);
 const cargo=id=>o.plazas.filter(r=>r.key===id);
 assert.equal(cargo('C1').length,6);
 assert.equal(cargo('C16').length,8);
 assert.ok(cargo('C3').every(r=>r.vinculo==='Propio'));
 assert.equal(cargo('C10').length,2);
 assert.ok(cargo('C10').every(r=>r.vinculo==='Tercerizado'&&r.jornales===30));
 assert.ok(cargo('C1').every(r=>r.vinculo==='Por jornal'&&r.jornales===25));
 assert.ok(cargo('C2').length>0&&cargo('C2').every(r=>r.tipo==='Incluido'&&r.salario===2300000&&r.total===0&&r.costoIncluido>0));
 assert.equal(cargo('C5T').length,f.flota.corteros);
 cerca(suma(cargo('C5T'),'total'),f.corteManual.costo);
 assert.ok(cargo('C5T').every(r=>r.salario===null));
 assert.match(o.html,/Administración y supervisión/);
 assert.match(o.html,/Sin plantilla administrativa adicional desglosada/);
});

test('P1 a P10 · operadores, técnicos, nómina retenida y servicios del taller se cuentan una vez',()=>{
 for(let paquete=1;paquete<=10;paquete++){
  const q=calcular13({...caso,paquete,retenido:.1,tarifaTaller:'Demanda',equipos:{Alzadora:{operadorEnCanon:1}}});
  const f=q.frentes[0],o=concilia(q,f),s=personal14(f);
  const tecnicos=o.filas.filter(r=>r.servicioTecnico);
  const cobros=f.equipos.reduce((a,v)=>a+(v.paq.contrataTaller?v.paq.preventivo+v.paq.detalleAdministracion.taller:0),0);
  cerca(suma(tecnicos,'total'),cobros);
  cerca(o.total,s.total+cobros);
  cerca(o.retenido,s.retenido);
  if([1,2,6,9].includes(paquete))assert.ok(o.plazas.some(r=>r.key==='C13'&&r.tipo==='Propio'));
  if([5,8,10].includes(paquete))assert.ok(tecnicos.length&&tecnicos.every(r=>r.tipo==='Incluido'&&r.total===0));
  if([3,4,7].includes(paquete))assert.ok(cobros>0&&tecnicos.some(r=>r.total>0));
  if(paquete===9)assert.ok(o.plazas.some(r=>r.key==='C2'&&r.cuenta==='Incluido en canon mensual'));
 }
});

test('Mecanizado · se muestran las plazas de cosechadora y la planta de taller de cada frente',()=>{
 const q=calcular13({...caso,modo:'Mecanizado',turno:'3x8',numero:2,t:800,fijas:{},paquete:1});
 for(const f of q.frentes){
  const o=concilia(q,f);
  assert.ok(o.plazas.every(r=>r.frente===f.id&&r.plaza.startsWith(f.id+'-')));
  assert.ok(o.plazas.some(r=>r.key==='C6'&&r.tipo==='Propio'));
  assert.ok(!o.plazas.some(r=>['C2','C5T','C16'].includes(r.key)));
  for(const id of ['C13','C14','C15'])assert.ok(o.plazas.some(r=>r.key===id));
 }
});

test('Administración por frente y cobertura incorporada en GG, transporte independiente y salida segura',()=>{
 const administracion=[
  {frente:'Todos',nombre:'Planeación y control',cantidad:1,vinculo:'Propio',salario:3000000},
  {frente:'F1',nombre:'Auxiliar de patio',cantidad:2,vinculo:'Jornal',tarifa:130000,proveedor:'Empresa A'},
  {frente:'F1',nombre:'Almacén',cantidad:1,vinculo:'Tercerizado',tarifa:131000,proveedor:'Empresa B'},
  {frente:'F2',nombre:'<b>Soporte técnico</b>',cantidad:1,vinculo:'Incluido',proveedor:'<img src=x>'}
 ];
 const q=calcular13({...caso,numero:2,t:800,administracion,cobroRuta:'Trayecto',precioRuta:150000});
 for(const f of q.frentes){
  const o=concilia(q,f,{plazas:{'F1-C11-001':{nombre:'<b>Supervisor</b>'}}});
  const admin=o.plazas.filter(r=>r.labor==='Administración');
  assert.equal(admin.length,f.id==='F1'?4:2);
  cerca(suma(admin,'total'),f.costoAdm);
  cerca(o.transporte,25*4*150000);
  assert.doesNotMatch(o.html,/<b>Supervisor|<img src=|<b>Soporte técnico|Pago por tonelada<small>Básico/);
  if(f.id==='F1'){
   cerca(suma(admin.filter(r=>r.vinculo==='Por jornal'),'total'),2*25*130000);
   cerca(suma(admin.filter(r=>r.vinculo==='Tercerizado'),'total'),30*131000);
   assert.match(o.html,/&lt;b&gt;Supervisor/);
  }else{
   assert.ok(admin.some(r=>r.tipo==='Incluido'&&!r.total));
   assert.match(o.html,/&lt;img src=x&gt;/);
  }
 }
});

test('Taller sin desglose · no se asigna una persona ni salario al servicio sin horas presupuestadas',()=>{
 const q=calcular13({...caso,paquete:3,tarifaTaller:'Contrato',
   equipos:{Alzadora:{pmC13:0,pmC14:0,pmC15:0,corrC13:0,corrC14:0,corrC15:0}}});
 const f=q.frentes[0],o=concilia(q,f);
 const taller=o.filas.filter(x=>x.servicioTecnico&&x.equipo==='Alzadora');
 assert.equal(taller.length,1);
 assert.equal(taller[0].cargo,'Taller sin desglose');
 assert.equal(taller[0].salario,null);
 assert.equal(taller[0].horas,0);
 cerca(taller[0].total,f.equipos.find(x=>x.tipo==='Alzadora').paq.preventivo);
});
