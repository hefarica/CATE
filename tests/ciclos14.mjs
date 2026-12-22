import './resolver.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
const {calcular13}=await import('../shared/cate/diseno13.ts');
const {perfilCiclo14,cargaTren14,rutina14,preventivos14}=await import('../shared/cate/ciclo14.ts');
const {tablas13}=await import('../shared/cate/export13.ts');
const {aCRM13}=await import('../shared/cate/puente13.ts');
const {evaluarModelo}=await import('../shared/cate/engine.ts');
const igual=(a,b,t=1e-6)=>assert.ok(Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<t,a+' ≠ '+b);
const per={velKmh:30,tViaje:35,tCargaDescarga:3.5};
const ruta='cauca-miranda';
const tipo={activo:1,forma:1,semis:1,coleros:1,limS:20,limC:20,maxTren:35};
const fis={...tipo,car:20,int:10,vVAsf:60,vCAsf:50,vVCar:40,vCCar:30,vVInt:10,vCInt:5,
 gVAsf:3,gCAsf:4,gVCar:4,gCCar:5,gVInt:2,gCInt:3,etapas:1,cargar:30,esperar:10,pesar:4,vaciar:10,encendido:50,ralenti:1};
const configuracion={meta:.08,t:400,dias:25,pagados:30,modo:'Manual',horas:24,turno:'12x24',municipios:[ruta],km:{[ruta]:10},logistica:fis};
const plan=(a={})=>calcular13({...configuracion,...a});
const fila=(f,t='Tractomula')=>f.equipos.find(a=>a.tipo===t);
test('Semirremolque y colero, dos tipos de caña y límites independientes',()=>{
 const c=cargaTren14(tipo,per,1);
 igual(c.casos[0].carga,26.68);igual(c.casos[1].items[0].teorica,19.136);
 igual(c.casos[1].carga,35); assert.ok(c.casos[1].limitada);
 const a=cargaTren14({...tipo,limS:10,limC:8,llenoT:80},per,1);
 igual(a.casos[1].carga,18);assert.ok(a.casos[1].recorte);
 const b=cargaTren14({...tipo,forma:2,pesoL:23,pesoT:40},per,1);
 igual(b.casos[0].carga,23);igual(b.casos[1].carga,35);
});
test('El ciclo suma tiempos por superficie, sentido y fase. El retorno vacío consume incluso con una última carga parcial',()=>{
 const q=plan(),f=q.frentes[0],r=f.rutas[0],v=r.vial,x=fila(f);
 igual(r.km,10);igual(v.hV,7/60+2/40+1/10);igual(v.hC,7/50+2/30+1/5);
 igual(v.servicios,.9);igual(r.ciclo,7/60+.05+.1+.14+2/30+.2+.9);
 igual(v.galCiclo,7/60*3+.05*4+.1*2+.14*4+2/30*5+.2*3+.45);
 igual(r.viajesPorTracto,Math.floor(f.flota.horasUtiles/r.ciclo));
 igual(r.viajes,15);igual(r.kmDia,300);igual(r.tractos,2);
 igual(x.horasMes-x.horasMotor,.45*15*25);
 igual(x.paq.galones,v.galCiclo*15*25);
 const w=fila(f,'Vagón cañero');igual(w.horasMes,x.horasMes*2);igual(w.paq.galones,0);igual(w.unidades,4);igual(w.operadoresPorTurno,0);
});
test('Rotación 12/24 de la captura. Necesidades por turno frente a plantilla con relevos',()=>{
 const nombres=['caloto','corinto','guachene','miranda','padilla','puerto-tejada','villa-rica'].map(n=>'cauca-'+n);
 const km=Object.fromEntries(nombres.map((s,i)=>[s,[81.136,60.226,63.5,50.037,65.5,50.2,57.8][i]]));
 const a=plan({km,municipios:nombres,logistica:{activo:1,forma:0},diasSemana:7,reserva:.05,cortePersona:3.5,ingenio:'MANUELITA'}).frentes[0];
 assert.deepEqual(a.personal.filter(p=>['C2','C7','C9'].includes(p.cargoId)).map(x=>[x.puestos,x.activosDia,x.base,x.reserva,x.relevos,x.plantilla]),[[1,2,3,1,1,5],[2,4,6,1,3,10],[7,14,21,2,10,33]]);
 igual(a.flota.viajes,14);igual(a.flota.tractos,7);
});
test('Cada municipio hereda solo lo que corresponde y cada frente conserva su tren',()=>{
 const otro='cauca-caloto',q=plan({numero:2,municipios:[ruta,otro],km:{[ruta]:10,[otro]:10},logistica:{...fis,rutas:{[otro]:{car:100,int:0,vCCar:15}}},
  frentes:{F2:{modo:'Mecanizado',logistica:{...tipo,forma:2,pesoT:33,semis:1,coleros:2}}}});
 const [a,b]=q.frentes;
 igual(a.rutas.find(z=>z.municipioId===otro).vial.hC,10/15);igual(a.rutas.find(z=>z.municipioId===ruta).vial.hC,.14+2/30+.2);
 igual(a.flota.tViaje,26.68);igual(b.flota.tViaje,33);igual(b.flota.vagonesPorTracto,3);
 assert.ok(!b.personal.some(p=>p.cargoId==='C2'&&p.puestos>0));
 const tablas=tablas13(q);assert.equal(tablas['Ciclo por ruta'].length,5);
 for(const t of ['Capacidad del tren','Ciclo por ruta','Vías y sentidos','Operadores de flota','Consumo y mantenimiento','Programación de rutinas']){
  assert.ok(tablas[t].slice(1).some(r=>r[0]==='F2'));
  for(const row of tablas[t])assert.equal(row.length,tablas[t][0].length);
 }
});
test('Un porcentaje inválido, velocidad cero, tren incompleto o pesaje ausente no producen una falsa capacidad',()=>{
 for(const a of [{car:91,int:10},{vVAsf:0},{gCCar:-1},{maxTren:0},{semis:0,coleros:0},{forma:2},{coleros:1.2},{encendido:101}]){
  assert.throws(()=>perfilCiclo14({modo:'Manual',vagones:1,logistica:{...fis,...a}},per,[{nombre:'Ruta',km:10}],{diarioGalH:7}));
 }
 const f=plan({km:{[ruta]:150},logistica:{...tipo,vVAsf:8,vCAsf:8}}).frentes[0];
 assert.equal(f.flota.factible,false);igual(f.flota.servidas,0);igual(f.flota.viajes,0);
});
test('Rutinas por horómetro y por ruta. La espera apagada no anticipa eventos',()=>{
 igual(rutina14(0,200,400),2);igual(rutina14(200,200,0),0);igual(rutina14(180,200,20),1);
 igual(preventivos14({unidades:2,horasMes:400,usosRuta:[{h:201,unidades:1},{h:199,unidades:1}]},0,200).total,1);
 const [off,on]=[0,100].map(encendido=>fila(plan({paquete:1,equipos:{Tractomula:{intervalo:100,horometro:20}},logistica:{...fis,encendido}}).frentes[0]));
 igual(off.horasMes,on.horasMes);igual(on.horasMotor,on.horasMes);igual(on.paq.galones-off.paq.galones,15*25*.9);
 assert.ok(on.paq.eventos>off.paq.eventos);igual(off.paq.preventivo,off.eq.pmH*off.horasMotor);
 igual(off.paq.correctivo,off.eq.correctivoH*off.horasMotor);
});
test('P1 a P10 conservan los galones físicos, separan los contratos integrales y concilian con el CRM',()=>{
 for(let paquete=1;paquete<=10;paquete++){
  const q=plan({paquete,precios:{},km:{[ruta]:43}}),f=q.frentes[0],x=fila(f),p=x.paq;
  assert.ok(p.galones>0);igual(p.combustible+p.detalleAdministracion.combustible,[5,10].includes(paquete)?0:p.galones*x.eq.precioGal,.001);
  igual(evaluarModelo(aCRM13(q)).total.costo,q.costo,.01);
 }
});

test('Con km/gal el diésel de movimiento depende del kilometraje y el ralentí del tiempo',()=>{
 const q=plan({logistica:{activo:1,unidad:1,car:0,int:0,vVAsf:50,vCAsf:25,kVAsf:5,kCAsf:2.5,encendido:0}});
 const f=q.frentes[0],v=f.rutas[0].vial;
 igual(v.galCiclo,6);igual(v.gVAsf??v.segmentos[0].gV,10);igual(v.galParadas,0);
 igual(fila(f).paq.galones,f.flota.viajes*25*6);
 const t=plan({logistica:{activo:1,forma:0},paquete:10,km:{[ruta]:70}}).frentes[0];
 assert.ok(t.alertas.some(a=>a.includes('Tractomula · P10')&&a.includes('diésel incluido')));
});
test('Un equipo recibe el viaje impar y el otro conserva su propia lectura de horómetro',()=>{
 const f=plan({logistica:{...fis},equipos:{Tractomula:{intervalo:200}}}).frentes[0];
 const x=fila(f);
 assert.deepEqual(x.usosRuta.map(y=>y.viajes),[188,187]);
 igual(x.usosRuta.reduce((a,y)=>a+y.unidades*y.h,0),x.horasMotor);
 igual(x.usosRuta.reduce((a,y)=>a+y.unidades*y.galones,0),x.paq.galones);
 const limit=plan({logistica:{...fis,limitarTH:1}}).frentes[0];
 assert.equal(limit.flota.viajes,15);assert.ok(fila(limit).horasMes>x.horasMes);
});
test('La sensibilidad del CRM recalcula ciclos enteros y conserva el viaje parcial',()=>{
 const a=plan({logistica:{activo:1,forma:0},paquete:1,km:{[ruta]:60}}),m=aCRM13(a);
 m.frentes[0].tDia=351;
 const tr=evaluarModelo(m).equipos.find(r=>r.equipo.tipo==='Tractomula');
 igual(tr.hDia*tr.unidades,11*(4+3.5));
});
