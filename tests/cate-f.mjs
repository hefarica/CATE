import {flota13} from '../shared/cate/flota13.ts'
import {PERIODO_BASE,EQUIPOS_BASE} from '../shared/cate/seed.ts'
import {test} from 'node:test'
import assert from 'node:assert/strict'
const eq=(x,y)=>assert.ok(Math.abs(x-y)<1e-6, x+' vs '+y)
const caso=(acc={})=>({modo:'Mecanizado', t:400,dias:25,horas:24,per:{...PERIODO_BASE},rutas:[{nombre:'Un municipio',km:20,tDia:400}],equipos:EQUIPOS_BASE.map(e=>({...e})),...acc})
const f=p=>flota13(caso(p))
test('Mecanizado a 400, cálculo de turnos independiente de horas de flota',()=>{
 const m=f(), a=m.filas[0]
 assert.equal(m.factible,true);assert.equal(a.unidades,2);eq(a.horasDia,400/(2*20*.85*.92*.88))
 eq(a.horasMes,a.horasDia*2*25);eq(a.toneladas,10000);eq(a.capacidad,660.6336)
 assert(!m.filas.some(e=>e.labor==='Alce'));assert.equal(m.corteros,0)
 assert.equal(a.operadoresPorTurno,2)
 assert.equal(m.filas.find(e=>e.tipo==='Vagón cañero').operadoresPorTurno,0)
 const b=f({horas:12});assert.equal(b.filas[0].unidades,3)
})
test('Manual sin cosechadora, cuadrilla como cuello y alce necesario',()=>{
 const m=f({modo:'Manual',cortePersona:5,corterosFijos:60})
 assert.equal(m.factible,false);assert.equal(m.corterosNecesarios,80);eq(m.servidas,300)
 assert(m.filas.some(e=>e.tipo==='Alzadora'));assert(!m.filas.some(e=>e.tipo==='Cosechadora'))
 eq(m.toneladasMes,7500);assert.equal(m.cuello,'Cortadores')
})
test('Caso de dos tractomulas de 35 t a 63 km y 12 h',()=>{
 const m=f({horas:12,rutas:[{nombre:'Ejemplo',km:63,tDia:400}],fijas:{Tractomula:2}})
 eq(m.rutas[0].ciclo,7.7);eq(m.servidas,70);eq(m.viajes,2);eq(m.rutas[0].kmDia,252)
 eq(m.filas.find(e=>e.tipo==='Tractomula').horasMes,385)
})
test('Ruta que no gira no produce venta',()=>{
 const m=f({horas:12,rutas:[{nombre:'Distante',km:150,tDia:400}]})
 assert.equal(m.factible,false);eq(m.servidas,0);eq(m.toneladasMes,0);eq(m.viajes,0);eq(m.rutas[0].ciclo,13.5)
 for(const fila of m.filas) {eq(fila.toneladas,0);eq(fila.horasDia,0)}
})
test('Insuficiencia de corte, tractor o vagones reduce todo el flujo',()=>{
 for(const tipo of ['Cosechadora','Tractor cadeneo','Vagón cañero','Tractomula']){
 const m=f({fijas:{[tipo]:0}});eq(m.servidas,0);assert.equal(m.factible,false)
 }
})
test('Demanda por ruta redondeada de forma independiente, mezcla estricta y tractos mínimos',()=>{
 const rutas=[{nombre:'A',km:10,tDia:201},{nombre:'B',km:63,tDia:199}]
 const m=f({rutas});eq(m.viajes,12);assert(m.factible)
 for(const r of m.rutas){
   eq(r.tServidas,r.tDia)
   assert.ok((r.necesarias-1)*r.capacidadUnidad<r.tDia)
   assert.ok(r.viajes<=r.tractos*r.viajesPorTracto)
 }
 const g=f({rutas,fijas:{Tractomula:m.tractos-1}})
 assert.equal(g.factible,false);eq(g.rutas[0].tServidas/g.rutas[1].tServidas,201/199)
 eq(m.km,(10*201+63*199)/400)
})
test('Cargas parciales y conteo de camiones por rendimiento técnico',()=>{
 const m=f({t:36,rutas:[{nombre:'A',km:20,tDia:36}]})
 eq(m.viajes,2);eq(m.rutas[0].kmDia,80)
 const equipos=caso().equipos.map(a=>a.tipo==='Tractomula'?{...a,rendTH:2}:a)
 const n=f({equipos});assert(n.factible)
 for(const e of n.filas)assert(e.horasDia<=24+1e-6)
 assert(n.viajes>=n.tractos)
})
test('Entradas completas y mínimas son deterministas y no se mutan',()=>{
 const p=caso(),src=structuredClone(p)
 const m=flota13(p),n=flota13({...p,fijas:Object.fromEntries(m.filas.map(a=>[a.tipo,a.unidades])),vagonesPorTracto:1})
 assert.deepEqual(m,n);assert.deepEqual(m,flota13(p));assert.deepEqual(p,src)
 assert.throws(()=>f({t:300}));assert.throws(()=>f({fijas:{Cosechadora:0.5}}))
})
test('Cotejo de 1.470 escenarios de carga y capacidad',()=>{
 let casos=0
 for (let horas=8; horas<=24;horas+=4)for(let km=5;km<=155;km+=25)for(let x=1;x<=601;x+=100)for(let n=1;n<=6;n++){
   const m=f({t:x,horas,fijas:{Tractomula:n},rutas:[{nombre:'A',km,tDia:x*.4},{nombre:'B',km:km+14,tDia:x*.6}]})
   eq(m.servidas,Math.min(x,m.capacidad));eq(m.servidas,m.rutas.reduce((s,r)=>s+r.tServidas,0))
   assert(m.rutas.reduce((s,r)=>s+r.tractos,0)<=n)
   for(const r of m.rutas) {assert(r.viajes<=r.tractos*r.viajesPorTracto);assert(r.viajes*35+1e-8>=r.tServidas)}
   for(const e of m.filas) {assert(e.horasDia<=horas+1e-6);eq(e.toneladas,m.toneladasMes)}
   casos++
 }
 eq(casos,1470)
})
