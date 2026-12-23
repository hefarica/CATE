import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {DatabaseSync} from 'node:sqlite'
import {atender} from '../servicio/estado.mjs'
const r=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
const carpeta=p=>readdirSync(new URL('../'+p,import.meta.url))
const js=r('public/'+r('app/pantalla.ts').match(/cate-[a-f0-9]{16}\.js/)[0])
const motor=Function(js.split('const cate13=(()=>{')[1].split('return Object.freeze({xlsx:')[0]+'\nreturn modulos;')()
const vacio=()=>Object.fromEntries(['Periodo','Ingenios','Frentes','Rutas','Equipos','Apoyos','Entrada','Jornadas','Bitacora','Servicios','Costos','Caja'].map(k=>[k,k==='Periodo'?[{}]:[]]))
const estado=()=>({spaces:[{name:'Control de integración',z:vacio(),hist:[],approved:{}}],draft:null,index:0})
function bd(){
 const sqlite=new DatabaseSync(':memory:')
 for(const x of carpeta('drizzle').filter(x=>x.endsWith('.sql')).sort())sqlite.exec(r('drizzle/'+x))
 return {sqlite,
   prepare(query){const q=sqlite.prepare(query);return {bind(...values){return {
     all:()=>({results:q.all(...values)}), run:()=>({meta:q.run(...values)})
   }}}},
   batch(ops){sqlite.exec('BEGIN');try{const rr=ops.map(o=>o.run());sqlite.exec('COMMIT');return rr}catch(e){sqlite.exec('ROLLBACK');throw e}}
 }
}
function api(db,id='A',s,revision=0,origin='https://cate.test'){
 return atender(new Request('https://cate.test/api/estado',s===undefined?{}:{
  method:'PUT',headers:{origin,'Content-Type':'application/json','x-cate-app':'14'},body:JSON.stringify({estado:s,revision})
 }),db,id)
}
test('No hay identidades de prueba ni registros locales en el cliente',()=>{
 assert.doesNotMatch(r('app/api/estado/route.ts'),/DEV|ejercicio-aislado|local_seedy/)
 assert.doesNotMatch(js,/localStorage|sessionStorage/)
})
test('No permite acceso anónimo ni escritura de otro origen',async()=>{
 const d=bd();assert.equal((await api(d,null)).status,401);assert.equal((await api(d,null,estado())).status,401)
 assert.equal((await api(d,'A',estado(),0,'https://ajeno.test')).status,403)
 assert.equal((await api(d,'A',{spaces:[]})).status,422)
 assert.equal((await api(d,'A',JSON.parse('{"constructor":{}}'))).status,400)
})
test('Cuentas, espacios y borradores aislados con cambio de versión',async()=>{
 const d=bd(),a=estado(),b=estado();a.spaces.push({...a.spaces[0],name:'Dos'});a.index=1;a.draft={entrada:{t:600}}
 assert.equal((await api(d,'A',a)).status,200)
 assert.equal((await (await api(d,'B')).json()).estado,null)
 await api(d,'B',b)
 assert.equal((await api(d,'A',b)).status,409)
 assert.deepEqual((await (await api(d,'A')).json()).estado,a)
 assert.equal((await api(d,'A',a,1)).status,200)
 assert.equal((await api(d,'A',b,1)).status,409)
 assert.deepEqual((await (await api(d,'B')).json()).estado,b)
})
test('Carga extensa en bloques, caracteres multibyte y reversión ante fallo de escritura',async()=>{
 const d=bd(),s=estado();s.spaces[0].hist=[{nota:'🌱Ñ'.repeat(335000)}]
 assert.equal((await api(d,'A',s)).status,200);assert.ok(d.sqlite.prepare('SELECT COUNT(*) n FROM cate_bloques').get().n>3)
 d.sqlite.exec("CREATE TRIGGER fallo BEFORE INSERT ON cate_bloques BEGIN SELECT RAISE(ABORT,'prueba'); END")
 assert.equal((await api(d,'A',estado(),1)).status,503)
 const x=await (await api(d)).json();assert.equal(x.revision,1);assert.deepEqual(x.estado,s)
})
for(const modo of ['Manual','Mecanizado'])test('Motor integrado, presupuesto, operación y conciliación SQL · '+modo,async()=>{
 const d=bd(),s=estado()
 const plan=motor.diseno13.calcular13({modo,t:400,meta:.08,turno:'12x24',minimo:3,guardas:3,pago:'Tercero',jornal12:193000,ingenio:'INCAUCA',municipios:['cauca-miranda']})
 assert.equal(plan.frentes[0].guardia.costo,28950000)
 const z=motor.puente13.aLocal13(plan,vacio());s.spaces[0].z=z
 assert.equal((await api(d,'A',s)).status,200)
 const x={frente:'F1',fecha:'2026-11-30'}
 z.Entrada.push({...x,fecha:'2026-12-01',hora:'05:59',toneladas:100,tarifa:80000,ticket:'PRUEBA'}, {...x,fecha:'2026-12-01',hora:'06:00',toneladas:20,tarifa:80000,ticket:'OTRA'})
 z.Jornadas.push({...x,horas:8,cargo:'C1',extraDia:1})
 z.Bitacora.push({...x,equipo:'Tractor',horas:3,galones:27})
 z.Servicios.push({...x,factura:'F-1',valor:6000000})
 z.Costos.push({...x,documento:'G-1',valor:3000000,labor:'Cadeneo'})
 z.Caja.push({...x,ref:'F-1',tipo:'Cobro',valor:4000000},{...x,ref:'G-1',tipo:'Pago',valor:1000000})
 assert.equal((await api(d,'A',s,1)).status,200)
 const vuelta=(await (await api(d)).json()).estado.spaces[0].z
 assert.equal(vuelta.proyecto13.costo,plan.costo)
 const out=motor.control14.control14(vuelta.proyecto13,vuelta,'2026-11-30','2026-11-30')
 const flujo=out['Flujo de caja'];assert.equal(flujo[2][1],8e6);assert.equal(flujo[6][1],5e6);assert.equal(flujo[9][1],2e6);assert.equal(flujo[10][1],2e6)
 assert.equal(flujo[11][1],3e6+(vuelta.Periodo[0].capital||0)); assert.equal(out['Indicadores de campo'][1][5],9)
})

test('D1 · al reabrir el proyecto, el cliente desplegable cobra los viajes por fecha y ruta',async()=>{
 const d=bd(),s=estado()
 const plan=motor.diseno13.calcular13({meta:.08,t:400,turno:'3x8',politicaRuta:'Comparar',cobroRuta:'Incluido',dias:25,pagados:30,modo:'Mecanizado',ingenio:'INCAUCA',municipios:['cauca-miranda']})
 s.spaces[0].z=motor.puente13.aLocal13(plan,vacio())
 assert.equal((await api(d,'A',s)).status,200)
 const vuelta=await (await api(d)).json()
 const z=vuelta.estado.spaces[0].z
 const simular=Function('cate13',js.slice(js.indexOf('const packs='),js.indexOf('const SEED='))+'\nreturn simulate')(motor.flota13)
 const actual=simular(z,z.Frentes[0])
 assert.equal(actual.viajesDia,12)
 assert.equal(actual.viajesPeriodo,300)
 assert.equal(Math.round(actual.cost),525669057)
 assert.equal(Math.round(actual.cost),Math.round(z.proyecto13.costo))
 assert.equal(Math.round(actual.profit),Math.round(z.proyecto13.utilidad))
 assert.deepEqual(await (await api(d)).json(),vuelta)
})

test('D1 · borrador y diseño recuperan precios, mezcla propia y tercerizada y fletes municipales',async()=>{
 const d=bd(),s=estado()
 const municipios=['miranda','corinto','caloto','guachene','puerto-tejada','padilla','villa-rica'].map(k=>'cauca-'+k)
 const corteManual=motor.corte14.referenciaCorte14()
 corteManual.fuente='Ingresar'
 corteManual.tipos[0].porcentaje=60
 corteManual.tipos.push({nombre:'Corte adicional',tarifa:38000,porcentaje:10})
 const entrada={meta:.08,t:400,dias:25,pagados:30,modo:'Manual',ingenio:'INCAUCA',municipios,
   numero:2,frentes:{F2:{corteManual:{vinculo:'Propio'}}},corteManual,fleteCalculo:'Municipios'}
 const plan=motor.diseno13.calcular13(entrada)
 s.draft={entrada}
 s.spaces[0].z=motor.puente13.aLocal13(plan,vacio())
 assert.equal((await api(d,'A',s)).status,200)
 const {estado:v}=await (await api(d)).json()
 assert.deepEqual(v.draft.entrada,entrada)
 const z=v.spaces[0].z
 const recalculado=motor.diseno13.calcular13(z.proyecto13.entrada)
 assert.equal(recalculado.costo,plan.costo)
 assert.deepEqual(recalculado.frentes[0].corteManual.tipos,plan.frentes[0].corteManual.tipos)
 const simular=Function('cate13',js.slice(js.indexOf('const packs='),js.indexOf('const SEED='))+'\nreturn simulate')({...motor.flota13,...motor.fletes14})
 for(const [i,f] of z.Frentes.entries()){
  const a=simular(z,f),base=plan.frentes[i]
  assert.equal(a.viajesDia,7)
  assert.equal(a.viajesPeriodo,175)
  assert.equal(base.flete.filas.length,7)
  assert.ok(Math.abs(a.servicioCorte-(i===0?168264229.6:0))<.01)
  for (const [k,l] of [['cost','costo'],['fixed','fijo'],['variable','variable'],['income','ingreso'],['profit','utilidad']])
    assert.equal(Math.round(a[k]),Math.round(base[l]),l)
 }
})
test('Presupuesto por persona y alquiler P9 con operador · ida y vuelta sin duplicar el cargo',async()=>{
 const d=bd(),s=estado();
 const simular=Function('cate13',js.slice(js.indexOf('const packs='),js.indexOf('const SEED='))+'\nreturn simulate')({...motor.flota13,...motor.fletes14});
 for(const [i,turno] of ['3x8','2x12','12x24'].entries()){
  const entrada={modo:'Manual',t:800,meta:.08,turno,numero:2,paquete:9,
   corteManual:motor.corte14.referenciaCorte14(),equipos:{Alzadora:{operadorEnCanon:1,salarioP9:2570000}},
   vinculoRec:'Tercero',rec8:219000,rec12:310000,vinculoAyu:'Tercero',ayu8:200000,
   preciosJornal:{C3:{D12:236000,N12:286000,D12F:378000,N12F:435000}},
   frentes:{F2:{modo:'Mecanizado',vinculoAyu:'Propio',salarios:{C3:2350000}}}};
  const plan=motor.diseno13.calcular13(entrada);
  const extra={plazas:{'F1-C2-001':{nombre:'Simulación de operador'}}};
  plan.datos14={extra};s.spaces[0].z=motor.puente13.aLocal13(plan,vacio());
  assert.equal((await api(d,'A',s,i)).status,200);
  const v=await (await api(d)).json(),z=v.estado.spaces[0].z;
  const rec=motor.diseno13.calcular13(z.proyecto13.entrada);
  const b=motor.sabana14.sabana14(rec,z.proyecto13.datos14.extra);
  assert.equal(b['Sábana de personal'].length-1,plan.plazasTotales);
  const fila=b['Sábana de personal'].find(x=>x[1]==='F1-C2-001');
  assert.equal(fila[5],'Simulación de operador');assert.equal(fila[6],0);
  assert.equal(fila[4],'Incluido en canon mensual');
  assert.equal(fila[9],2570000);
  assert.equal(fila.at(-3),'Básico informado por proveedor');
  const inc=b['Detalle dentro del paquete'].find(r=>r[1]==='F1-C2-001');
  assert.equal(inc[7],2570000);assert.equal(inc[20],fila.at(-1));assert.equal(inc[21],0);
  assert.equal(rec.costo,plan.costo);
  for(const [j,f] of z.Frentes.entries()){
   const a=simular(z,f), base=plan.frentes[j];
   for(const [k,l] of [['cost','costo'],['fixed','fijo'],['variable','variable'],['profit','utilidad']])
    assert.equal(Math.round(a[k]),Math.round(base[l]),turno+' '+f.id+' '+k);
  }
  assert.equal((await (await api(d,'B')).json()).estado,null);
 }
})

test('Jornales rotativos · pagos por frente, SQL, recálculo y presupuesto del simulador',async()=>{
 const d=bd(),s=estado();
 const simular=Function('cate13',js.slice(js.indexOf('const packs='),js.indexOf('const SEED='))+'\nreturn simulate')({...motor.flota13,...motor.fletes14});
 const cfg={t:400,meta:.08,modo:'Manual',turno:'12x24',minimo:3,guardas:3,pago:'Tercero',dias:25,pagados:30,
  ayudantes:3,vinculoAyu:'Tercero',vinculoRec:'Tercero',recogedores:2,fijas:{Alzadora:2},baseJornal:'Transporte',
  corteManual:motor.corte14.referenciaCorte14(),soportesJornal:[
    {frente:'Todos',cargo:'C1',franja:'U12',cantidad:10,importe:1930000,soporte:'Prueba A'},
    {frente:'F1',cargo:'C3',franja:'D12',cantidad:4,importe:980000,soporte:'Prueba B'},
    {frente:'F1',cargo:'C3',franja:'N12',cantidad:3,importe:990000,soporte:'Prueba C'}]};
 const plan=motor.diseno13.calcular13(cfg);
 s.spaces[0].z=motor.puente13.aLocal13(plan,vacio());
 assert.equal((await api(d,'A',s,0)).status,200);
 const z=(await (await api(d)).json()).estado.spaces[0].z;
 assert.deepEqual(z.proyecto13.entrada.soportesJornal,cfg.soportesJornal);
 const rec=motor.diseno13.calcular13(z.proyecto13.entrada),b=motor.sabana14.sabana14(rec);
 assert.equal(rec.costo,plan.costo);
 const f=rec.frentes[0];
 assert.equal(f.guardia.costo,28950000);
 assert.equal(f.porDemanda.jornales,500);
 assert.equal(b['Jornales por demanda'].length,7);
 assert.equal(b['Precios documentados'].length,4);
 assert.equal(b['Control de jornales'].slice(1).reduce((s,v)=>s+Math.abs(v[10])+v[12],0),0);
 const a=simular(z,z.Frentes[0]);
 for(const [k,l] of [['cost','costo'],['fixed','fijo'],['variable','variable'],['profit','utilidad']])
  assert.equal(Math.round(a[k]),Math.round(f[l]),k);
 d.close?.();
});
test('Calendario de jornales, despachadores y horas de taller · diez paquetes llegan al simulador y SQL', async()=>{
 const d=bd(),s=estado();
 const simular=Function('cate13',js.slice(js.indexOf('const packs='),js.indexOf('const SEED='))+'\nreturn simulate')({...motor.flota13,...motor.fletes14});
 for(let paquete=1;paquete<=10;paquete++){
  const cfg={t:400,meta:.08,modo:'Manual',dias:25,pagados:30,turno:paquete%2?'12x24':'3x8',paquete,mesJornal:'2026-12',diasJornal:Array.from({length:25},(_,i)=>i+2),jornadaDetallada:1,utilidadJornal:.1,
   minimo:3,guardas:3,pago:'Tercero',ayudantes:3,vinculoAyu:'Tercero',recogedores:2,vinculoRec:'Tercero',despachadores:1,vinculoDes:'Tercero',tarifaOperador:'Jornal',tarifaTaller:'Demanda',corteManual:motor.corte14.referenciaCorte14()};
  const plan=motor.diseno13.calcular13(cfg);
  s.spaces[0].z=motor.puente13.aLocal13(plan,vacio());
  assert.equal((await api(d,'A',s,paquete-1)).status,200);
  const z=(await (await api(d)).json()).estado.spaces[0].z;
  assert.deepEqual(z.proyecto13.entrada.diasJornal,cfg.diasJornal);
  const rec=motor.diseno13.calcular13(z.proyecto13.entrada);
  assert.equal(rec.costo,plan.costo);
  const f=rec.frentes[0],a=simular(z,z.Frentes[0]);
  for(const [k,l] of [['cost','costo'],['fixed','fijo'],['variable','variable'],['profit','utilidad']])
    assert.equal(Math.round(a[k]),Math.round(f[l]),k+' P'+paquete+' '+a[k]+' frente '+f[l]);
 }
 d.close?.();
});

test('Personal de apoyo · el vínculo, la base mensual y las excepciones vuelven de SQL y concilian al peso',async()=>{
 const d=bd(),s=estado();
 const simular=Function('cate13',js.slice(js.indexOf('const packs='),js.indexOf('const SEED='))+'\nreturn simulate')({...motor.flota13,...motor.fletes14});
 let rev=0;
 try{
  for(const tipo of ['Propio','Tercero','Tercerizado'])for(const baseJornal of ['Minimo','Manual']){
   const cfg=motor.jornal14.elegirVinculo14({t:400,meta:.08,modo:'Manual',dias:25,pagados:30,turno:'12x24',paquete:5,mesJornal:'2026-12',jornadaDetallada:1,utilidadJornal:.1,
    minimo:3,guardas:3,ayudantes:2,recogedores:2,despachadores:1,baseJornal,salarioJornal:1950000,basePorApoyo:{C3:'Manual'},salarios:{C3:2100000},
    corteManual:motor.corte14.referenciaCorte14()},tipo);
   const plan=motor.diseno13.calcular13(cfg);
   s.spaces[0].z=motor.puente13.aLocal13(plan,vacio());
   assert.equal((await api(d,'A',s,rev++)).status,200);
   const z=(await (await api(d)).json()).estado.spaces[0].z;
   const ent=z.proyecto13.entrada;
   assert.equal(motor.jornal14.vinculoApoyo14(ent),tipo);assert.equal(ent.baseJornal,baseJornal);
   assert.equal(ent.salarioJornal,1950000);assert.deepEqual(ent.basePorApoyo,cfg.basePorApoyo);
   const rec=motor.diseno13.calcular13(ent);
   assert.equal(rec.costo,plan.costo);
   const f=rec.frentes[0],a=simular(z,z.Frentes[0]);
   const apoyo=f.personal.find(r=>r.cargoId==='C3');
   assert.equal(tipo==='Propio'?apoyo.salario:apoyo.baseServicio,2100000);
   if(tipo!=='Propio'){
    const factura=motor.sabana14.sabana14(rec)['Facturación de apoyos'].slice(1);
    assert.equal(factura.length,4);
    for(const r of factura) {
     assert.equal(r[7],tipo==='Tercerizado'?30:25);
     assert.equal(r[9],r[3]*2*r[7]);
     assert.equal(r[8],r[3]*2*25);
     assert.equal(r[10],r[9]-r[8]);
     assert.equal(Math.round(r[11]*r[9]),Math.round(r[13]));
    }
   }
   for(const [k,l] of [['cost','costo'],['fixed','fijo'],['variable','variable'],['profit','utilidad']])
    assert.equal(Math.round(a[k]),Math.round(f[l]),k+' '+tipo+' '+baseJornal);
  }
 }finally{d.close?.()}
});

test('Guardavías · 8 y 12 horas vuelven de SQL con un único costo en el plan y en el libro',async()=>{
 const d=bd(),s=estado();
 try{
  let revision=0;
  for(const turno of ['3x8','2x12'])for(const pago of ['Propio','Tercero']){
   const cfg={t:400,meta:.08,modo:'Mecanizado',turno,pago,minimo:3,guardas:3,basePorApoyo:{C1:'Manual'},salarios:{C1:1950000},jornadaDetallada:1,dias:25,pagados:30,diasSemana:7};
   const plan=motor.diseno13.calcular13(cfg);
   s.spaces[0].z=motor.puente13.aLocal13(plan,vacio());
   assert.equal((await api(d,'A',s,revision++)).status,200);
   const z=(await (await api(d)).json()).estado.spaces[0].z;
   const p=motor.diseno13.calcular13(z.proyecto13.entrada);
   const sal=motor.sabana14.sabana14(p)['Guardavías 8 y 12 h'].slice(1);
   assert.equal(sal.length,4);assert.ok(sal.every(r=>r[7]===1800&&r[8]===1950000));
   const actual=sal.filter(r=>r[16]==='Presupuestado');
   assert.equal(actual.length,1);assert.equal(actual[0][9],p.frentes[0].guardia.costo);
   assert.equal(plan.costo,p.costo);
   assert.deepEqual(sal.map(r=>Math.round(r[9])),[52429530,37098565,69738409,39328886]);
  }
 }finally{d.close?.()}
});
test('Reemplazar un solo espacio en SQL conserva ejecución, separa borrador y regenera indicadores y decisiones',async()=>{
 const d=bd(),s=estado(),x=motor.espacio14;
 const generar=entrada=>{
  const p=motor.diseno13.calcular13(entrada);
  p.entrada.nombre=x.nombreProyecto14(p.entrada);
  return {name:p.entrada.nombre,z:motor.puente13.aLocal13(p,vacio()),approved:{},hist:[]};
 };
 try{
  const anterior=generar({modo:'Mecanizado',t:400,ingenio:'INCAUCA',meta:.08,paquete:5});
  anterior.z.Entrada=[{frente:'F1',fecha:'2026-12-11',t:25}];
  const cambio={...anterior.z.proyecto13.entrada,modo:'Manual',ingenio:'MANUELITA',t:1000,meta:.12,municipios:['valle-palmira'],jornadaDetallada:1};
  s.spaces.push(anterior);s.index=1;s.draft={entrada:cambio};
  assert.equal((await api(d,'A',s,0)).status,200);
  const leer=async()=> (await (await api(d)).json()).estado;
  const antes=await leer();assert.equal(antes.spaces[1].z.proyecto13.entrada.t,400);
  assert.equal(antes.draft.entrada.t,1000);
  const guardar=structuredClone(antes);
  guardar.spaces[1]=x.reemplazo14(antes.spaces[1],generar(cambio));guardar.draft=null;
  assert.equal((await api(d,'A',guardar,1)).status,200);
  assert.equal((await api(d,'A',antes,1)).status,409);
  const nuevo=await leer(),activo=nuevo.spaces[1],p=activo.z.proyecto13;
  assert.equal(nuevo.spaces.length,2);assert.equal(nuevo.index,1);assert.equal(nuevo.draft,null);
  assert.deepEqual(nuevo.spaces[0],antes.spaces[0]);assert.deepEqual(activo.z.Entrada,anterior.z.Entrada);
  assert.equal(activo.name,'F1 · Palmira · Manuelita · Manual 1.000 t/día · 12 %');
  assert.equal(activo.name,p.entrada.nombre);assert.equal(p.toneladas,25000);assert.equal(p.ingenio.id,'MANUELITA');
  assert.equal(activo.z.Frentes[0].meta,1000);assert.equal(activo.anterior.entrada.t,400);
  const rec=motor.diseno13.calcular13(p.entrada);
  assert.equal(p.costo,rec.costo);assert.equal(motor.sabana14.recomendacionesApoyo14(rec,rec.frentes[0]).filas.filter(r=>r.mejor).length,4);
 }finally{d.close?.()}
});

test('D1 · simular, abrir organigrama y exportar no escriben. El guardado posterior concilia rutas y personal',async()=>{
 const d=bd(),s=estado();
 const simular=Function('cate13',js.slice(js.indexOf('const packs='),js.indexOf('const SEED='))+'\nreturn simulate')({...motor.flota13,...motor.fletes14});
 for(const turno of ['12x24','3x8','2x12']){
  const original=await (await api(d)).json();
  const plan=motor.diseno13.calcular13({meta:.08,t:400,modo:'Manual',turno,paquete:5,minimo:3,guardas:3,recogedores:4,ayudantes:2,despachadores:1,
    pago:'Tercero',vinculoRec:'Tercerizado',vinculoDes:'Tercero',vinculoAyu:'Propio',jornadaDetallada:1,
    cobroRuta:'Trayecto',precioRuta:105000,vehiculosRuta:2,administracion:[{nombre:'Planeación',frente:'Todos',cantidad:2,vinculo:'Propio',salario:3000000}]});
  const f=plan.frentes[0],tablas=motor.export13.tablas13(plan);
  assert.equal(tablas['Modalidades y turnos'].length,25);
  assert.equal(motor.organigrama14.organigrama14(plan,f).diferencia,0);
  assert.equal(motor.estructura14.estructura14(plan,f).diferencia,0);
  assert.deepEqual(await (await api(d)).json(),original);
  s.spaces[0].z=motor.puente13.aLocal13(plan,vacio());
  assert.equal((await api(d,'A',s,original.revision)).status,200);
  const z=(await (await api(d)).json()).estado.spaces[0].z;
  const actual=simular(z,z.Frentes[0]);
  assert.equal(Math.round(actual.cost),Math.round(plan.costo));
  assert.equal(Math.round(actual.profit),Math.round(plan.utilidad));
  for(const l of f.labores)assert.equal(Math.round(l.costo),Math.round(actual.table.find(x=>x.name===l.labor).cost));
 }
 d.close?.()
})

test('Vías y trenes · la simulación guardada conserva viajes, galones y costos en P1 a P10',async()=>{
 const d=bd(),s=estado();
 const simular=Function('cate13',js.slice(js.indexOf('const packs='),js.indexOf('const SEED='))+'\nreturn simulate')({...motor.flota13,...motor.fletes14});
 for(let paquete=1;paquete<=10;paquete++){
  const original=await (await api(d)).json();
  const m='cauca-miranda',otro='cauca-padilla';
  const logistica={activo:1,forma:1,semis:1,coleros:1,maxTren:35,limS:21,limC:21,car:25,int:5,
   vVAsf:48,vCAsf:36,vVCar:22,vCCar:17,vVInt:10,vCInt:8,gVAsf:4,gCAsf:6,gVCar:5,gCCar:7,gVInt:3,gCInt:4,
   encendido:40,ralenti:1,rutas:{[otro]:{car:10,vCAsf:35}}};
  const plan=motor.diseno13.calcular13({t:400,meta:.08,modo:paquete%2===1?'Manual':'Mecanizado',turno:'12x24',paquete,
   municipios:[m,otro],km:{[m]:10,[otro]:50},logistica});
  const f=plan.frentes[0];
  const tablas=motor.export13.tablas13(plan);
  assert.equal(tablas['Ciclo por ruta'].length,3);
  assert.equal(motor.estructura14.estructura14(plan,f).diferencia,0);
  s.spaces[0].z=motor.puente13.aLocal13(plan,vacio());
  assert.equal((await api(d,'A',s,original.revision)).status,200);
  const z=(await (await api(d)).json()).estado.spaces[0].z;
  const actual=simular(z,z.Frentes[0]);
  assert.deepEqual(z.proyecto13.entrada.logistica,logistica);
  assert.equal(actual.viajesDia,f.flota.viajes);
  assert.equal(actual.viajesPeriodo,f.flota.viajes*plan.entrada.dias);
  assert.equal(Math.round(actual.cost),Math.round(plan.costo),'P'+paquete+' · costo');
  assert.equal(Math.round(actual.profit),Math.round(plan.utilidad),'P'+paquete+' · utilidad');
  for(const l of f.labores)assert.equal(Math.round(l.costo),Math.round(actual.table.find(x=>x.name===l.labor).cost));
  for(const v of ['Tractomula','Vagón']){
   const u=actual.details.find(x=>x.e.clase===v),x=f.equipos.find(x=>x.tipo.startsWith(v));
   assert.ok(Math.abs(x.paq.galones-u.galones)<.001);
   assert.ok(Math.abs(x.horasMotor-u.horasUso)<.001);
  }
 }
 d.close?.()
})

test('Nuevo proyecto · la optimización de trenes persiste en SQL y el presupuesto despacha los mismos viajes',async()=>{
 const d=bd(),s=estado();
 const simular=Function('cate13',js.slice(js.indexOf('const packs='),js.indexOf('const SEED='))+'\nreturn simulate')({...motor.flota13,...motor.fletes14});
 for(const paquete of [0,1,2,3,4,5,6,7,8,9,10]){
  const antes=await (await api(d)).json();
  const plan=motor.diseno13.calcular13({meta:.08,t:400,dias:25,turno:'12x24',modo:'Mecanizado',
   municipios:['cauca-miranda'],ingenio:'INCAUCA',paquete,trenes:{activo:1,patio:120,peaje:4000,intercambio:5000,mensualI:1200000},
   ...(paquete?{numero:2,t:800,frentes:{...(paquete===5?{F1:{fijas:{Tractomula:2},trenes:{campo:1,ingenio:1,composicion:1,comun:[1,1,1,1,1]}}}:{}),F2:{modo:'Manual',trenes:{topeVia:4,patio:30}}}}:{})});
  s.spaces[0].z=motor.puente13.aLocal13(plan,vacio());
  assert.equal((await api(d,'A',s,antes.revision)).status,200);
  const res=await (await api(d)).json(),z=res.estado.spaces[0].z;
  assert.equal(res.revision,antes.revision+1);
  assert.deepEqual(z.proyecto13.entrada.trenes,plan.entrada.trenes);
  if(paquete===5){
   const f=motor.diseno13.calcular13(z.proyecto13.entrada).frentes[0];
   assert.deepEqual([f.trenes.mulas,f.trenes.campo,f.trenes.ingenio,f.trenes.vagones],[2,1,1,20]);
   assert.equal(f.trenes.planAvance[0].diario.length,25);
   assert.equal(f.personal.find(x=>x.cargoId==='C9').puestos,2);
   assert.equal(Math.round(f.costo),Math.round(plan.frentes[0].costo));
  }
  for(const f of plan.frentes){
   const fila=z.Frentes.find(r=>r.id===f.id);
   const real=simular(z,fila);
   assert.equal(real.viajesDia,f.flota.viajes);
   assert.equal(real.viajesPeriodo,f.flota.viajes*25);
   assert.equal(Math.round(real.cost),Math.round(f.costo),'P'+paquete+' '+f.id);
   assert.equal(Math.round(real.profit),Math.round(f.utilidad));
   for(const l of f.labores)assert.equal(Math.round(l.costo),Math.round(real.table.find(x=>x.name===l.labor).cost));
   for(const v of ['Tractomula','Vagón']){
    const a=real.details.find(x=>x.e.clase===v),b=f.equipos.find(x=>x.tipo.startsWith(v));
    assert.equal(a.e.unidades,b.unidades);
    assert.ok(Math.abs(a.horasUso-b.horasMotor)<.001);
    assert.ok(Math.abs(a.galones-b.paq.galones)<.001);
   }
  }
 }
 d.close?.();
})

test('SQL · apoyo del supervisor con turnos de conducción de 12 h. Recuperar presupuesto, horario y ciclo',async()=>{
 const d=bd(),s=estado(),motorSim=Function('cate13',js.slice(js.indexOf('const packs='),js.indexOf('const SEED='))+'\nreturn simulate')({...motor.flota13,...motor.fletes14});
 const plan=motor.diseno13.calcular13({t:400,meta:.08,modo:'Mecanizado',ingenio:'INCAUCA',municipios:['cauca-miranda'],turno:'12x24',
  dias:25,fijas:{Tractomula:2},trenes:{activo:1,composicion:1,comun:[1,1,1,1,1],campo:1,ingenio:1},relevo:{netas:17,km:15,ida:30,regreso:45,margen:10}});
 s.spaces[0].z=motor.puente13.aLocal13(plan,vacio());
 assert.equal((await api(d,'A',s)).status,200);
 const z=(await (await api(d)).json()).estado.spaces[0].z;
 const p=motor.diseno13.calcular13(z.proyecto13.entrada),f=p.frentes[0],m=f.relevosMuleros,sim=motorSim(z,z.Frentes[0]);
 assert.deepEqual([m.rutas[0].franjas[0].salir,m.rutas[0].franjas[1].retorno,m.cambios,m.coberturas],['05:20','18:20',50,100]);
 assert.equal(z.Frentes[0].horasNetasRuta,17);
 assert.equal(f.transportePersonal.costo,0);
 assert.deepEqual([f.trenes.vagones,f.flota.viajes,sim.viajesPeriodo],[20,4,100]);
 assert.equal(Math.round(plan.costo),Math.round(sim.cost));
 assert.equal(Math.round(p.utilidad),Math.round(sim.profit));
})
test('SQL · recuperar programa, saldo y propuesta por jornada sin cambiar las cantidades aceptadas',async()=>{
 const d=bd(),s=estado(),entrada={meta:.08,t:800,numero:2,dias:2,frentes:{F1:{fijas:{Tractomula:4}},F2:{fijas:{Tractomula:1}}},balance:{inicial:0,minimo:25,molienda:800,programa:'1;;400;400\n2;400;0;400',traslado:15}};
 const plan=motor.diseno13.calcular13(entrada);
 s.spaces[0].z=motor.puente13.aLocal13(plan,vacio());
 assert.equal((await api(d,'A',s)).status,200);
 const z=(await (await api(d)).json()).estado.spaces[0].z;
 const p=motor.diseno13.calcular13(z.proyecto13.entrada);
 assert.equal(p.costo,plan.costo);
 assert.equal(p.balance.dias[0].movimientos[0].unidades,1);
 assert.equal(p.balance.dias[1].filas[1].mulas,1);
 assert.equal(p.balance.base[1].meta,400);
 assert.equal(JSON.stringify(p.balance),JSON.stringify(plan.balance));
});

test('SQL · recuperar la secuencia de ocho sectores de F1 con factores de campo y conciliación de los costos',async()=>{
 const d=bd(),s=estado(),sim=Function('cate13',js.slice(js.indexOf('const packs='),js.indexOf('const SEED='))+'\nreturn simulate')({...motor.flota13,...motor.fletes14});
 const plan=motor.diseno13.calcular13({t:400,meta:.08,modo:'Mecanizado',ingenio:'INCAUCA',dias:25,trenes:{activo:1},
   municipios:['miranda','corinto','caloto','guachene','puerto-tejada','padilla','villa-rica','santander-quilichao'].map(n=>'cauca-'+n),
   campoV11:{km:.5},rendimientos:{Cosechadora:{paradas:7}},repartoFlota:'Periodo'});
 s.spaces[0].z=motor.puente13.aLocal13(plan,vacio());
 assert.equal((await api(d,'A',s)).status,200);
 const z=(await (await api(d)).json()).estado.spaces[0].z;
 const q=motor.diseno13.calcular13(z.proyecto13.entrada),f=q.frentes[0],fila=sim(z,z.Frentes[0]);
 assert.equal(f.flota.programa.unidades,1);
 assert.equal(f.equipos[0].unidades,2);
 assert.equal(f.equipos[1].unidades,3);
 assert.equal(fila.viajesPeriodo,104);
 assert.equal(f.personal.find(x=>x.cargoId==='C9').puestos,1);
 assert.equal(f.relevosMuleros.rutas.some(x=>x.franjas.length>0),false);
 assert.equal(Math.round(fila.cost),Math.round(plan.costo));
 assert.equal(Math.round(fila.profit),Math.round(q.utilidad));
 assert.deepEqual(f.flota.programa.dias,plan.frentes[0].flota.programa.dias);
 d.close?.();
});
