import test from 'node:test';
import assert from 'node:assert/strict';
import {calcular13} from '../shared/cate/diseno13.ts';
import {baseTren14, codigoTren14, firmaTren14} from '../shared/cate/trenes14.ts';
import {tablas13} from '../shared/cate/export13.ts';
import {aCRM13} from '../shared/cate/puente13.ts';
import {evaluarModelo} from '../shared/cate/engine.ts';
import {propuestaTrenes14} from '../shared/cate/vistaPropuesta14.ts';
const plan=(z={},e={})=>calcular13({meta:.08,modo:'Mecanizado',t:400,ingenio:'INCAUCA',municipios:['cauca-miranda'],dias:25,
  baseJornal:'Transporte',jornadaDetallada:1,tarifaOperador:'Jornal',tarifaTaller:'Demanda',fleteCalculo:'Municipios',trenes:{activo:1,...z},...e});
const cerca=(a,b)=>assert.ok(Math.abs(a-b)<.001,a+' vs '+b);
const equipo=(f,k)=>f.equipos.find(x=>x.tipo===k);
test('Miranda → INCAUCA · se optimiza la cuota, el costo y la ocupación del patio',()=>{
 const rapido=plan({patio:30}),q=plan({patio:120});
 const f=q.frentes[0],t=f.trenes,s=t.alternativas[0];
 assert.equal(rapido.frentes[0].trenes.ingenio,0);
 assert.ok(t.ingenio>0&&t.con.costo<t.sin.costo);
 assert.equal(f.rutas[0].vial.tren14.patio,40);
 assert.equal(f.flota.servidas,400); assert.equal(q.toneladas,10000);
 assert.equal(t.vagones,(t.mulas+t.campo+t.ingenio)*t.unidades);
 assert.equal(equipo(f,'Vagón cañero').unidades,t.vagones);
 assert.equal(equipo(f,'Vagón cañero').operadoresPorTurno,0);
 assert.equal(f.personal.find(x=>x.cargoId==='C9').puestos,t.mulas);
 assert.equal(s.conductores,f.personal.find(x=>x.cargoId==='C9').plantilla);
 assert.ok(s.completo&&t.alternativas.filter(x=>x.completo).every(x=>x.costo>=s.costo-.01));
 assert.equal(t.permitida,false);assert.equal(q.aprueba,false);
 assert.ok(q.margenSeleccionado>=.08-1e-7);
 const a=tablas13(q);assert.equal(a['Flota cañera'][1][12],t.vagones);
 assert.equal(a['Comparar trenes'][1][13],q.costo);
 const ui=propuestaTrenes14(f,Object.fromEntries(['n','cop','nota','ayuda','titulo','tabla','btn','col','esc'].map(k=>[k,String])));
 assert.ok(ui.includes('Trenes cañeros')&&ui.includes('Prefactibilidad')&&!ui.includes('NaN'));
 assert.deepEqual(calcular13(JSON.parse(JSON.stringify(q.entrada))).frentes[0].trenes,t);
});
test('Dos frentes independientes · cuatro HD20 de caña larga y conjunto mixto picado',()=>{
 const q=plan({composicion:1,comun:[1,1,1,1],campo:0},{numero:2,t:800,paquete:5,frentes:{
 F1:{modo:'Manual',trenes:{ingenio:0}},F2:{modo:'Mecanizado',trenes:{comun:[1,1,0,0,0],ingenio:1}}}});
 const [a,b]=q.frentes;
 assert.equal(a.trenes.toneladas,62);assert.equal(b.trenes.toneladas,76);
 assert.equal(a.trenes.ingenio,0);assert.equal(b.trenes.ingenio,1);
 assert.equal(a.flota.viajes,7);assert.equal(b.flota.viajes,6);
 assert.equal(a.trenes.vagones,a.flota.tractos*4);assert.equal(b.trenes.vagones,(b.flota.tractos+1)*5);
 assert.equal(tablas13(q)['Flota cañera'].length,3);
 cerca(evaluarModelo(aCRM13(q)).total.costo,q.costo);
});
test('Mulas y avances con cuota limitada y jornadas sin capacidad',()=>{
 const restriccion=plan({patio:420});
 assert.ok(!restriccion.factible&&restriccion.servidas<=300);
 const tope=plan({tope:60,topeVia:4,composicion:1,comun:[1,1,1,1],campo:0,ingenio:0},{paquete:9});
 assert.equal(tope.frentes[0].flota.viajes,7);
 const sin=plan({ingenio:1},{fijas:{'Vagón cañero':0},paquete:5});
 assert.equal(sin.toneladas,0);assert.equal(sin.factible,false);
 const antigua=calcular13({meta:.08,t:400});assert.equal(antigua.frentes[0].trenes,undefined);
});
test('Un permiso para el armado y corredor exactos limita la carga y excluye otras mezclas',()=>{
 const b=baseTren14({},{}),v=[1,1,0,0,0],reg={firma:firmaTren14(v),km:30,ruta:'Miranda',codigo:codigoTren14(b,v),
  largo:52,permitido:55,semi:12,colero:8,ancho:2.4,alto:4,anchoMax:2.6,altoMax:4.4,separacion:3,bruto:100,tara:34,porEje:61,verificado:true,referencia:'Prueba sintética'};
 const f=plan({reglas:[reg]},{km:{'cauca-miranda':30},paquete:5}).frentes[0];
 assert.equal(f.trenes.permitida,true);assert.deepEqual(f.trenes.mezcla,v);assert.equal(f.trenes.toneladas,61);
 assert.equal(f.flota.viajes,7);
 assert.throws(()=>plan({reglas:[{...reg,largo:75}],composicion:1,comun:v},{km:{'cauca-miranda':30}}),/límites/);
});
test('Los contratos P1–P10 concilian al centavo en el CRM sin duplicar el canon, combustible ni conductores',()=>{
 for(let paquete=1;paquete<=10;paquete++){
  const q=plan({patio:120,ingenio:1},{paquete,turno:'12x24',municipios:['cauca-padilla','cauca-miranda']});
  const f=q.frentes[0],u=equipo(f,'Tractomula'),v=equipo(f,'Vagón cañero');
  cerca(evaluarModelo(aCRM13(q)).total.costo,q.costo);
  cerca(f.flota.viajes,f.rutas.reduce((s,x)=>s+Math.ceil(x.tDia/x.vial.tren14.peso),0));
  cerca(u.paq.galones,f.rutas.reduce((s,x)=>s+x.kmDia*25/f.trenes.ajustes.rinde,0));
  cerca(v.horasMes,v.usosRuta.reduce((s,x)=>s+x.h*x.unidades,0));
  if([5,10].includes(paquete))assert.equal(u.paq.operador+u.paq.combustible,0);
  if(paquete===9)cerca(v.paq.maquina,v.eq.canonMes*v.unidades);
 }
});
test('Perfil vial conserva tiempos por superficie, consumo y pesaje del frente',()=>{
 const q=plan({},{paquete:5,km:{'cauca-miranda':35},logistica:{activo:1,forma:2,semis:1,coleros:3,pesoT:68,maxTren:70,
  etapas:1,cargar:60,esperar:5,pesar:10,vaciar:15,vVAsf:50,vCAsf:35,car:0,int:0,gVAsf:2,gCAsf:4,encendido:0}});
 const f=q.frentes[0],r=f.rutas[0];
 assert.equal(f.trenes.toneladas,68);assert.equal(f.trenes.patio,30);assert.equal(f.trenes.alce,60);
 cerca(r.vial.hV,.7);cerca(r.vial.hC,1);
 cerca(equipo(f,'Tractomula').paq.galones,25*6*(4+1.4));
});
test('El apoyo fijo se imputa una vez y los cambios se pagan por viaje y extremo',()=>{
 const q=plan({campo:1,ingenio:1,peaje:10300,mensualI:600000,mensualA:400000,intercambio:7000},{paquete:5});
 const f=q.frentes[0],p=equipo(f,'Vagón cañero').paq;
 assert.equal(p.patioFijo,1000000);assert.equal(p.patioVariable,f.flota.viajes*25*24300);
 cerca(evaluarModelo(aCRM13(q)).total.costo,q.costo);
 const caro=plan({patio:120,mensualI:90000000});
 assert.equal(caro.frentes[0].trenes.ingenio,0);
});
