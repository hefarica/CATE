import test from 'node:test';
import assert from 'node:assert/strict';
import {baseTren14,listaTren14,cargaJuego14,codigoTren14,casoTren14,simularTren14,diagnosticoTren14,normaTren14,buscarTren14} from '../shared/cate/trenes14.ts';
const f={km:61.1997830620923,modo:'Manual',t:400,personal:[{cargoId:'C9',integral:{costoPersona:6642128.854888001}}],labores:[{labor:'Transporte',referencia:24092.571428571435,personal:37066813.36517343,rutaPersonal:5613800.259551494}]};
const b=baseTren14({},f);
const approx=(a,b,t=1e-5)=>assert(Math.abs(a-b)<t,a+' difiere de '+b);
test('Trenes cañeros · cuatro HD20, dos HD20 + tres HD12 y conjunto de 98 t solo en picada',()=>{
 assert.equal(cargaJuego14(b,[1,1,1,1]),62);
 assert.equal(cargaJuego14(b,[1,1,0,0,0]),61);
 assert.equal(codigoTren14(b,[1,1,0,0,0]),'C3-S2-R3-R2-R2-R2');
 assert.equal(cargaJuego14({...b,picada:true},[1,3,3,3]),98);
 assert.throws(()=>casoTren14({...b,comun:[1,3,3,3]}),/Falta el peso/);
 assert.equal(buscarTren14(b).filter(x=>x.ok).length,0);
});
test('Tres cabezotes, dos avances y cinco trenes tienen veinte unidades y tres conductores por turno',()=>{
 const c={...b,mulas:3,a:1,i:1};assert.equal(listaTren14(c).length,5);
 const d=casoTren14(c);assert.equal(d.coste.semis,5);assert.equal(d.coste.coleros,15);
 assert.equal(d.coste.operadores,14);assert.equal(d.cap.n,25*12);
});
test('Un ciclo de cuatro fases de dos horas da tres viajes en 24 h y un conductor por puesto',()=>{
 const g=casoTren14({...b,km:60,mulas:1,i:0});approx(g.cap.ciclo,480);
 assert.equal(g.cap.n,75);assert.equal(g.cap.media,186);
});
test('La bahía sigue descargando tras el cambio cañero de 40 minutos',()=>{
 const g=casoTren14(b);approx(g.cap.estancia,40);
 for(const z of g.cap.viajes){
  assert.notEqual(z.id,z.engancha);
  approx(z.fin-z.descarga,120);assert(z.fin>z.retira);
  approx(z.ciclo,z.estanciaA+g.cap.ida+z.permanencia+g.cap.vuelta);
 }
 assert.equal(g.plan.n,175);assert.equal(g.plan.t,10000);assert.equal(g.plan.diasOK,25);
 approx(g.coste.tarifa,31849.31310921);approx(g.coste.tarifa*g.plan.t*.92,g.coste.total);
 approx(g.coste.filas.reduce((s,x)=>s+x[1],0),g.coste.total);
});
test('La cola de un solo descargue limita la flota a 12 viajes por día',()=>{
 const p={...b,km:15,mulas:5,i:1,bahiasA:3};const g=casoTren14(p);
 assert(g.cap.espera>0);assert(g.cap.n<=p.dias*12);assert(g.cap.estancia>40);
 const ag=casoTren14({...p,bahiasI:2});assert(ag.cap.media>g.cap.media);
});
test('Umbral de 60 min activa evaluación. El patio de 30 min no justifica pagar un vacío',()=>{
 const t=diagnosticoTren14({...b,patio:30});assert.equal(t.activa,false);assert(!t.candidata);assert.equal(t.mejor.k,'2/0/0');
 const h=diagnosticoTren14({...b,patio:60});assert(h.activa);
 const q=diagnosticoTren14(b);assert(q.activa&&q.candidata);assert.equal(q.mejor.k,'2/0/1');
 assert(q.con.costo<q.mas.costo);assert(!diagnosticoTren14({...b,mensualI:70000000}).candidata);
});
test('Series independientes, inventario de patio finito y semilla reproducible',()=>{
 const c={...b,carga:'azar',i:2,propios:{I01:[1,1,0,0,0],M01:[0,0,0,0,0]}};
 const z=simularTren14(c),u=simularTren14(c);
 assert.deepEqual(z,u);assert.notDeepEqual(z,simularTren14({...c,semilla:34}));
 for(const t of listaTren14(c)){
  const vs=z.viajes.filter(x=>x.id===t.id);
  assert(vs.length);
  for(const [j,x] of vs.entries()){
   assert.equal(x.vagones,t.v.length);assert(x.t<=cargaJuego14(c,t.v,()=>1,'max')+1e-6);
   if(j)assert(x.carga+1e-6>=vs[j-1].fin+z.vuelta);
  }
 }
});
test('Saldo de caña y corte a las 06 h. El viaje de frontera pasa al día siguiente',()=>{
 const g=simularTren14({...b,km:60,inicio:false,mulas:1,i:0,patio:120,alce:120,vv:30,vc:30,dias:1});
 assert.equal(g.n,3);assert.equal(g.agenda[0].regresos,2);approx(g.viajes[2].regreso,1440);
 const h=simularTren14({...b,km:60,inicio:false,mulas:1,i:0,alce:120,vc:30,vv:60,patio:200,dias:1});
 assert(h.viajes.every(x=>x.fin<1440));
});
test('Control vial por nomenclatura, ruta, largo, tara y carga por eje con ficha ficticia',()=>{
 const r={codigo:'C3-S2-R3-R3-R3',km:b.km,firma:'1-1-1-1',ruta:'prueba',referencia:'SUPUESTO QA',verificado:true,
 tara:34,bruto:93,largo:47.5,permitido:47.76,porEje:58,semi:10,colero:9,alto:4,altoMax:4.4,ancho:2.5,anchoMax:2.6,separacion:2.7};
 const c={...b,reglas:[r],corredor:'prueba'};assert(normaTren14(c,c.comun).ok);
 assert.equal(cargaJuego14(c,c.comun),58);assert.equal(buscarTren14(c).find(x=>x.ok).neta,58);
 for(const dato of [{codigo:'C3-S1'},{largo:48},{porEje:0},{largo:57,permitido:58},{separacion:2.4},{verificado:false},{bruto:32}]){
  assert(!normaTren14({...c,reglas:[{...r,...dato}]},c.comun).ok);
 }
 assert(!normaTren14({...c,km:c.km+1},c.comun).ok);
 assert(!normaTren14(c,[1,1,0,0,0]).ok);
});
test('El precio de ACPM modifica los costos sin alterar la capacidad ni duplicar el combustible',()=>{
 const a=casoTren14(b),d=casoTren14({...b,precio:b.precio+100});
 approx(a.plan.gal,a.plan.km/(1.09*3.785411784));
 approx(d.coste.total-a.coste.total,(a.plan.gal+8412480/11500*a.plan.km/(11059.2*7))*100*1.06);
 assert.equal(a.cap.media,d.cap.media);
});
test('La velocidad cero, el exceso de unidades y la falta de tara nunca pasan como verificados',()=>{
 assert.throws(()=>casoTren14({...b,vc:0}));assert.throws(()=>casoTren14({...b,comun:[1,1,1,1,1,1]}));
 assert(!diagnosticoTren14(b).permisos);
});

