import './resolver.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { calcular13 } from '../shared/cate/diseno13.ts';
import { contrasteV11 } from '../shared/cate/movilidad14.ts';
import { aCRM13 } from '../shared/cate/puente13.ts';
import { evaluarModelo } from '../shared/cate/engine.ts';
import { tablas13 } from '../shared/cate/export13.ts';
const cerca=(a,b)=>assert.ok(Math.abs(a-b)<.001,a+' vs '+b);
const trenes={activo:1,composicion:1,comun:[1,1,1,1,1],campo:1,ingenio:1};
const plan=(op={})=>calcular13({t:400,meta:.08,dias:25,modo:'Mecanizado',ingenio:'INCAUCA',
 municipios:['cauca-miranda'],fijas:{Tractomula:2},trenes,baseJornal:'Transporte',jornadaDetallada:1,
 tarifaOperador:'Jornal',tarifaTaller:'Demanda',fleteCalculo:'Municipios',...op});
test('Dos tractomulas, 20 vagones, cero rutas adicionales y 50 ventanas para 100 turnos',()=>{
 const q=plan(),f=q.frentes[0],m=f.relevosMuleros,r=m.rutas[0],t=f.transportePersonal;
 assert.deepEqual([m.horas,m.cambios,m.coberturas,m.puestos],[12,50,100,2]);
 assert.deepEqual([t.pendiente,t.costo,t.trayectos,t.facturados,m.costoAdicional],[false,0,0,0,0]);
 assert.deepEqual([f.trenes.vagones,r.viajes,r.peso,r.servidas],[20,4,100,400]);
 cerca(r.ciclo,240);assert.equal(r.vueltasMin,2);cerca(r.holgura,18.768*60/2-240);cerca(r.cargado+r.vacio+r.servicios,r.ciclo);
 assert.ok(r.estimado);assert.equal(r.km,null);assert.deepEqual(r.franjas,[]);assert.equal(r.horasTraslado,0);
 const x=tablas13(q);
 assert.equal(x['Relevos de muleros'],undefined);assert.equal(x['Flota del frente'][1][1],2);
 assert.equal(x['Contraste de transporte'][1][12],2);
 assert.deepEqual(x['Cobertura de transporte'].slice(1).map(w=>[w[3],w[4],w[6],w[12]]),[[1,400,400,4],[15,6000,6000,60],[25,10000,10000,100]]);
 assert.equal(r.revisar,1);assert.equal(r.cobertura,2);
 assert.equal(plan({dias:10}).frentes[0].relevosMuleros.rutas[0].ventanas[1].dias,10);
 assert.deepEqual(calcular13(JSON.parse(JSON.stringify(q.entrada))).frentes[0].relevosMuleros,m);
 cerca(q.costo,plan({cobroRuta:'Pendiente'}).costo);
});
test('La ruta de apoyo puede ir a otra velocidad y distancia sin tocar el costo ni el ciclo del tren',()=>{
 const q=plan(),p=plan({relevo:{km:24,ida:48,regreso:36,margen:10}});
 const r=p.frentes[0].relevosMuleros.rutas[0];
 assert.equal(r.estimado,false);assert.deepEqual(r.franjas[0],{turno:'06–18',salir:'05:20',cambio:'06:00',retorno:'06:40'});
 cerca(r.ciclo,q.frentes[0].rutas[0].ciclo*60);cerca(q.costo,p.costo);
 const extra=plan({cobroRuta:'Trayecto',precioRuta:40000,relevo:{km:0}});
 cerca(extra.costo-p.costo,40000*100*(1+q.per.ggPct));
 assert.equal(extra.frentes[0].relevosMuleros.rutas[0].ida,0);
});
test('Turno de la cuadrilla independiente de los muleros. Concilia P1 a P10 aun en la opción de 8 h',()=>{
 for(let paquete=1;paquete<=10;paquete++){
  const q=plan({turno:'3x8',politicaRuta:'Comparar',paquete,cobroRuta:'Cambio',precioRuta:120000});
  const f=q.frentes[0],c=f.personal.find(p=>p.cargoId==='C9');
  assert.deepEqual([c.puestos,c.turnos,c.hTurno,c.activosDia],[2,2,12,4]);
  assert.equal(f.transportePersonal.cambios,3);
  assert.equal(f.transportePersonal.facturados,75);
  cerca(evaluarModelo(aCRM13(q)).total.costo,q.costo);
 }
});
test('Ventana neta específica por frente. Los factores no se descuentan dos veces',()=>{
 const q=plan({t:800,numero:2,relevo:{netas:17,km:15,ida:30},frentes:{F2:{relevo:{netas:9,ida:45}}}});
 assert.deepEqual(q.frentes.map(f=>[f.flota.horasUtiles,f.relevosMuleros.rutas[0].ida,f.rutas[0].vial.tren14.posibles]),[[17,30,4],[9,20,2]]);
 cerca(evaluarModelo(aCRM13(q)).total.costo,q.costo);
 for(const x of [{netas:0},{netas:25},{km:-1},{regreso:0},{ida:-1}])assert.throws(()=>plan({relevo:x}));
});
test('Un promedio fraccionario no reemplaza los viajes completos en la ventana de 17 h',()=>{
 const v=contrasteV11(930,42,96);
 assert.ok(v.continuas<3);assert.equal(v.enteras,4);assert.equal(v.requeridos,10);
 assert.equal(contrasteV11(930,42,80).requeridos,12);
 assert.equal(contrasteV11(300,240,80).enteras,null);
});
