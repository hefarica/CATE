import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PERIODO_BASE as per} from '../shared/cate/seed.ts';
import {jornadas13} from '../shared/cate/jornadas13.ts';
const basal=Object.freeze({per:Object.freeze({...per}),salario:3135779,dias:25,pagados:30,puestos:2,reserva:.05,esquema:'3x8'});
const calc=(p={})=>jornadas13({...basal,...p});
const near=(x,y)=>assert(Math.abs(x-y)<.0001, x+' != '+y);
test('Dos cosechadoras, turnos enteros, 24 h y reserva una sola vez',()=>{
 const a=calc();
 assert.deepEqual([a.grupos,a.turnos,a.base,a.activosDia,a.reserva,a.relevos,a.plantilla],[3,3,6,6,1,2,9]);
 assert.equal(a.horasCubiertas,2*24*25);
 assert.equal(a.aprobable,true);
 assert.equal(a.picoConRelevo,40);
 assert.equal(a.bloques.reduce((s,t)=>s+t.nocturnas,0),11);
});
test('Tres grupos en rotación y dos activos por puesto al día',()=>{
 const a=calc({esquema:'12x24'});
 assert.deepEqual([a.grupos,a.turnos,a.base,a.activosDia],[3,2,6,4]);
 assert.deepEqual(a.secuencia,[['A','B'],['C','A'],['B','C']]);
 assert.equal(a.horasSemana,56);
 assert.equal(a.picoSemana,60);
 assert.equal(a.aprobable,false);
 assert.equal(a.extraHorasPlan,400);
});
test('Doble turno fijo de 12 horas requiere revisión',()=>{
 const a=calc({esquema:'2x12'});
 assert.equal(a.base,4);
 assert.equal(a.horasSemana,84);
 assert.equal(a.extraSemana,42);
 assert.equal(a.aprobable,false);
});
test('Cinco guardas, tres turnos, 16 personas con reserva antes de relevos',()=>{
 const a=calc({puestos:5});
 assert.equal(a.conReserva,16);
 assert.equal(a.jornales,375);
 assert.equal(a.base,15);
 assert.equal(a.plantilla,21);
 assert.equal(a.jornales*a.jornal,a.costoTercero);
 assert.equal(calc({puestos:3}).jornales,225);
});
test('Guardavía contratado bajo demanda, un turno de 12 horas durante 20 días',()=>{
 const b={esquema:'2x12',turnosCubiertos:1,puestos:1,dias:20,jornal12:500000};
 const a=calc(b);
 assert.equal(a.jornales,20);
 assert.equal(a.horasCubiertas,240);
 assert.equal(a.costoTercero,10000000);
 const z=calc({...b,dias:0});
 assert.equal(z.costoTercero,0);
 assert.ok(z.costoPropio>0);
 assert.equal(a.detalle.basico,z.detalle.basico);
});
test('Piso de comparación y validación de salarios',()=>{
 const a=calc({salario:1,jornal8:10});
 assert.equal(a.jornalApto,false);
 assert.equal(a.jornalCotizado,true);
 assert.equal(a.jornal,10);
 assert.equal(a.salario,per.smmlv);
 assert.equal(a.aprobable,false);
 assert.equal(calc().jornalCotizado,false);
 assert.equal(calc({salario:4e6}).detalle.auxilio,0);
});
test('Conciliación de rubros y determinismo para 891 variaciones',()=>{
 for(let puestos=0;puestos<=10;puestos++) for(const esquema of ['12x24','2x12','3x8']) for(const dias of [0,20,25]) for(const diasSemana of [5,6,7]) for(const reserva of [0,.05,.15]){
 const a=calc({puestos,esquema,dias,diasSemana,reserva});
 for(const k of ['detalle','sinRelevo']){
 const {total,...partes}=a[k];
 near(total,Object.values(partes).reduce((s,v)=>s+v,0));
 }
 assert.equal(a.costoPropio,a.detalle.total);
 assert.equal(a.costoSinRelevo,a.sinRelevo.total);
 assert.ok(a.picoConRelevo<=42);
 assert.equal(a.plantilla,a.base+a.reserva+a.relevos);
 assert.equal(a.base,puestos*a.grupos);
 assert.deepEqual(a,calc({diasSemana,reserva,esquema,dias,puestos}));
 if(!puestos){assert.equal(a.costoPropio,0);assert.equal(a.costoTercero,0);}
 }
});
