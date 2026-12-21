// Valores transcritos del libro CATE-Multifrente-V12. No se requiere el
// libro privado para ejecutar la comparación en un clon limpio del repo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { calcular13 } from '../shared/cate/diseno13.ts';
import { tablas13 } from '../shared/cate/export13.ts';
import { referenciaCorte14 } from '../shared/cate/corte14.ts';
import { banda14, bandas14 } from '../shared/cate/fletes14.ts';

const igual=(x,y)=>assert.ok(Number.isFinite(x)&&Math.abs(x-y)<.00001,`${x} ≠ ${y}`);
const plan=opts=>calcular13({meta:.08,t:400,dias:25,pagados:30,ingenio:'INCAUCA',paquete:5,
  tarifas:'Referencia',fleteTabla:'Integral',fleteCalculo:'Municipios',...opts});
const transporte=f=>f.labores.find(l=>l.labor==='Transporte');

// M Rangos!Q8:S36. Las dos primeras bandas tienen el mismo valor pero son tramos distintos.
const anexo=[
 [1,10,11528],[10.01,15,11528],[15.01,20,12415],[20.01,25,14136],[25.01,30,15866],
 [30.01,35,16959],[35.01,40,18059],[40.01,45,19214],[45.01,50,20377],[50.01,55,21561],
 [55.01,60,22753],[60.01,65,23980],[65.01,70,25213],[70.01,75,26403],[75.01,80,28079],
 [80.01,85,29600],[85.01,90,31158],[90.01,95,32933],[95.01,100,34128],[100.01,105,36073],
 [105.01,110,38129],[110.01,115,40304],[115.01,120,42600],[120.01,125,45028],[125.01,130,47595],
 [130.01,135,50308],[135.01,140,53176],[140.01,145,56207],[145.01,150,59410],
];
test('Fletes · 29 tramos del Excel con extremos inclusivos y resolución de 0,01 km',()=>{
  const tabla=bandas14('Integral','Manual');
  assert.equal(tabla.length,anexo.length);
  for(const [desde,hasta,tarifa] of anexo){
    for(const km of [desde,hasta]){
      const b=banda14(tabla,km);
      assert.deepEqual([b.desde,b.hasta,b.tarifa],[desde,hasta,tarifa]);
    }
  }
  assert.equal(banda14(tabla,50.004).tarifa,20377);
  assert.equal(banda14(tabla,50.005).tarifa,21561);
  for(const km of [.99,150.01])assert.equal(banda14(tabla,km),null);
});

test('Fletes · 13_FUENTE_TRANSPORTE!A6:B14 mantiene la precisión de la curva técnica',()=>{
  const tabla=bandas14('CATE','Mecanizado');
  const pares=[[15,10819.54206227946],[20,11925.49993381928],[25,12559.81552691265],
    [30,14056.02305516732],[35,14142.87006181921],[40,14930.06529050723],
    [45,15816.42921267189],[50,15890.07734870852],[55,15956.1230965091]];
  assert.deepEqual(tabla.map(b=>[b.hasta,b.tarifa]),pares);
  for(const [km,v] of pares)igual(banda14(tabla,km).tarifa,v);
  igual(banda14(tabla,50.01).tarifa,15956.1230965091);
  assert.equal(banda14(tabla,55.01),null);
});

// Distancias de ensayo, no mediciones de las fincas. Pesos relativos 2:1:3:4:2:5:3.
const siete=[
 ['miranda','Miranda',10,2,11528], ['corinto','Corinto',15.01,1,12415],
 ['caloto','Caloto',50,3,20377], ['guachene','Guachené',50.01,4,21561],
 ['puerto-tejada','Puerto Tejada',55,2,21561], ['padilla','Padilla',55.01,5,22753],
 ['villa-rica','Villa Rica',65.5,3,25213],
];
const mezcla={
  municipios:siete.map(([id])=>'cauca-'+id),
  km:Object.fromEntries(siete.map(([id,,km])=>['cauca-'+id,km])),
  pesos:Object.fromEntries(siete.map(([id,,,peso])=>['cauca-'+id,peso])),
};
for(const modo of ['Manual','Mecanizado']){
  test('Fletes · '+modo+' · 7 municipios, costo y facturación por trayecto vs km medios',()=>{
    const a=plan({...mezcla,modo}),b=plan({...mezcla,modo,fleteCalculo:'Promedio'});
    const f=a.frentes[0],g=b.frentes[0],m=f.flete;
    assert.equal(m.filas.length,7);
    igual(m.toneladas,10000);
    igual(m.km,48.33);
    igual(f.km,m.km);
    igual(m.ponderada,20768.6);
    igual(m.promedio.tarifa,20377);
    igual(m.diferencia,3916000);
    for(const [,nombre,km,peso,valor] of siete){
      const r=m.filas.find(x=>x.nombre===nombre);
      const media=g.flete.filas.find(x=>x.nombre===nombre);
      igual(r.km,km);
      igual(r.proporcion,peso/20);
      igual(r.toneladasDia,peso*20);
      igual(r.toneladas,peso*500);
      igual(r.tarifa,valor);
      igual(r.aplicada,valor);
      igual(r.total,peso*500*valor);
      igual(media.tarifa,valor);
      igual(media.aplicada,20377);
      igual(media.total,peso*500*20377);
    }
    igual(m.total,207686000);
    igual(g.flete.total,203770000);
    for(const h of [f,g]){
      const l=transporte(h);
      igual(l.ingreso,h.flete.total);
      igual(l.referencia,h.flete.activa);
      igual(l.ingreso,h.flete.filas.reduce((s,r)=>s+r.total,0));
    }
    igual(f.costo,g.costo);
    igual(f.utilidad-g.utilidad,m.diferencia);
    assert.deepEqual(f.rutas,g.rutas);
    assert.deepEqual(f.flete,plan({...mezcla,modo,municipios:[...mezcla.municipios].reverse()}).frentes[0].flete);
  });
}

test('Fletes · los equipos se pagan por horas o toneladas sin alterar la referencia de venta',()=>{
  const f=plan({...mezcla,ofertas:{Tractomula:{5:123456}}}).frentes[0];
  const g=plan({...mezcla,paquete:10,ofertas:{Tractomula:{10:9876}}}).frentes[0];
  const camion=h=>h.equipos.find(r=>r.tipo==='Tractomula');
  igual(camion(f).paq.maquina,123456*f.rutas.reduce((s,r)=>s+r.horasMes,0));
  igual(camion(g).paq.maquina,9876*10000);
  assert.notEqual(transporte(f).costo,transporte(g).costo);
  for(const h of [f,g])igual(transporte(h).ingreso,207686000);
});

test('Fletes · solo cobran las toneladas transportables, incluidas restricciones hasta cero',()=>{
  for(const personas of [0,40]){
    const f=plan({...mezcla,modo:'Manual',cortePersona:3.5,fijas:{'Cortador manual':personas}}).frentes[0];
    igual(f.flete.toneladas,personas*3.5*25);
    igual(f.flete.total,personas*3.5*25*20768.6);
    igual(f.flete.ponderada,20768.6);
    igual(transporte(f).ingreso,f.flete.total);
  }
});

test('Fletes · sin extrapolación si una ruta está fuera de tabla, incluso con media válida',()=>{
  for(const fleteCalculo of ['Municipios','Promedio']){
    assert.throws(()=>plan({...mezcla,fleteTabla:'CATE',fleteCalculo}),/Padilla/);
  }
  // Un flete ingresado expresamente permite recorridos fuera del anexo.
  const f=plan({...mezcla,fleteTabla:'CATE',fleteCalculo:'Lineal',tarifas:'Ingresar',
    precios:{corte:40000,cadeneo:9000,fleteFijo:5000,fleteKm:200}}).frentes[0];
  igual(transporte(f).referencia,5000+200*48.33);
  assert.equal(f.flete.ponderada,null);
});

test('Fletes · Manuelita hereda las distancias del anexo, separa modalidades y admite mediciones',()=>{
  const municipios=['cauca-puerto-tejada','cauca-villa-rica','cauca-guachene','cauca-padilla'];
  const opt={municipios,ingenio:'MANUELITA',fleteTabla:'Modal',numero:2,frentes:{
    F1:{modo:'Manual'},F2:{modo:'Mecanizado',fleteCalculo:'Promedio'}
  }};
  const q=plan(opt);
  const fuentes=[['Puerto Tejada',50.2,26422,16700],['Villa Rica',57.8,27614,17892],
    ['Guachené',63.5,28841,19119],['Padilla',65.5,25213,25213]];
  for(const [nombre,km,man,mec] of fuentes){
    for(const f of q.frentes){
      const x=f.flete.filas.find(r=>r.nombre===nombre);
      igual(x.km,km);
      igual(x.tarifa,f.modo==='Manual'?man:mec);
      igual(transporte(f).ingreso,f.flete.total);
    }
  }
  for(const f of plan({...opt,km:{'cauca-puerto-tejada':44}}).frentes){
    const r=f.flete.filas.find(x=>x.nombre==='Puerto Tejada');
    igual(r.km,44);
    igual(r.tarifa,19214);
  }
});

test('Fletes · Excel cuadra ambas lecturas de transporte con el corte manual tercerizado',()=>{
  const q=plan({...mezcla,modo:'Manual',corteManual:referenciaCorte14()});
  const b=tablas13(q);
  const filas=b['Flete por municipio'].slice(1);
  const comp=b['Comparación de fletes'][1];
  const total=(xs,j)=>xs.reduce((s,r)=>s+r[j],0);
  assert.equal(filas.length,7);
  igual(total(filas,4),100);
  igual(total(filas,5),400);
  igual(total(filas,6),10000);
  igual(total(filas,15),8307440);
  igual(total(filas,16),207686000);
  igual(comp[8],203770000);
  igual(comp[10],207686000);
  igual(comp[11],3916000);
  igual(comp[15],total(filas,16));
  igual(comp[16],transporte(q.frentes[0]).costo);
  igual(comp[17],comp[15]-comp[16]);
  igual(total(b['Mezcla de corte'].slice(1),7),total(filas,6));
  igual(total(b['Mezcla de corte'].slice(1),8),328920459.20);
});
