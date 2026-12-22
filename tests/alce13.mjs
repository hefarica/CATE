import './resolver.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
const {calcular13}=await import('../shared/cate/diseno13.ts');
const {aCRM13}=await import('../shared/cate/puente13.ts');
const {tablas13}=await import('../shared/cate/export13.ts');
const {evaluarModelo}=await import('../shared/cate/engine.ts');
const near=(a,b)=>assert.ok(Math.abs(a-b)<.01, a+' vs '+b);
for(const turno of ['3x8','2x12','12x24']){
 for(const recogedores of [0,1,2,3]){
  test(turno+' con '+recogedores+' recogedores. Diez paquetes, dos alzadoras, siempre hay alzador',()=>{
   for(let p=1;p<=10;p++){
    const model=calcular13({modo:'Manual',meta:.08,t:600,turno,recogedores,minimoRecogedores:0,paquete:p,retenido:.25,tenencia:.2,ofertas:{Alzadora:{5:152305,6:162306,7:172307,8:182308,9:20123123,10:17009}}});
    const f=model.frentes[0],u=f.equipos.find(x=>x.tipo==='Alzadora'),a=f.alce;
    assert.equal(a.unidades,2);
    assert.equal(a.operadoresTurno,2);
    assert.equal(a.operadoresBase,turno==='2x12'?4:6);
    assert.equal(a.operadoresActivos,turno==='3x8'?6:4);
    assert.equal(a.recogedoresTurno,2*recogedores);
    assert.equal(a.cobertura,[2,4,5,8,10].includes(p)?'Tercero':'Propio');
    const crm=aCRM13(model),cost=evaluarModelo(crm).equipos[0];
    near(cost.totalMes,u.paq.total);
    assert.equal(crm.cargos.find(c=>c.id==='C2').personasPorFrente.F1,a.plantaOperadores);
    assert.equal(f.seleccion.filter(x=>x.elegida&&x.labor==='Alce').length,1);
    const alt=f.seleccion.find(x=>x.elegida&&x.labor==='Alce');
    near(alt.costoFrente,f.costo);
    near(alt.costoLabor,f.labores.find(l=>l.labor==='Alce').costo);
    assert(alt.tarifa*(1-.08)>=alt.costoT-1e-8);
   }
  });
 }
}
test('C16 por jornal se cobra por turno, independiente de C2',()=>{
 const p=calcular13({modo:'Manual',meta:.08,t:400,turno:'12x24',vinculoRec:'Tercero',rec12:280000,paquete:5,recogedores:2});
 const f=p.frentes[0],rec=f.personal.find(r=>r.cargoId==='C16');
 assert.equal(rec.jornales,100);near(rec.costo,28000000);
 assert.equal(f.alce.operadoresTurno,1);
 assert.equal(f.alce.operadoresActivos,2);
 assert.ok(f.personal.find(x=>x.cargoId==='C2').externo);
});
test('Control de una propuesta adulterada sin alzador y comparación conjunta de transporte',()=>{
 // La comparación histórica se calculó en 3 × 8 y sin cobro adicional de movilidad.
 const p=calcular13({modo:'Manual',turno:'3x8',cobroRuta:'Incluido',politicaRuta:'Comparar',t:400,meta:.08,precios:{alce:10000}});
 const f=p.frentes[0]; const m=tablas13(p);
 assert.equal(f.seleccion.filter(r=>r.labor==='Transporte').length,100);
 assert.equal(f.seleccion.filter(r=>r.labor==='Alce').length,40);
 for(const l of f.labores){
  const g=f.seleccion.filter(r=>r.labor===l.labor&&r.permitida);
  near(g.find(x=>x.mejorLabor).costoLabor,Math.min(...g.map(r=>r.costoLabor)));
  near(g.find(x=>x.mejorFrente).costoFrente,Math.min(...g.map(r=>r.costoFrente)));
 }
 near(f.labores.find(l=>l.labor==='Alce').propuesta,12389.06);
 assert.equal(m['Alzadores y recogedores'][1][3],1);
 f.personal=f.personal.filter(x=>x.cargoId!=='C2');
 assert.throws(()=>aCRM13(p),/operador/);
});
test('Cambiar la hora de todo costo modifica la elección sin eliminar el operador',()=>{
 const base={modo:'Manual',meta:.08,t:400};
 const anterior=calcular13(base).frentes[0],nuevo=calcular13({...base,ofertas:{Alzadora:{5:1000000}}}).frentes[0];
 assert.equal(anterior.equipos[0].paq.numero,5);
 assert.notEqual(nuevo.equipos[0].paq.numero,5);
 assert.equal(nuevo.alce.operadoresTurno,1);
});
test('Traslado al CRM rechaza el diseño sin uno de los operadores obligatorios',()=>{
 const p=calcular13({modo:'Manual',t:600,meta:.08,paquete:5,recogedores:0,minimoRecogedores:0});
 const f=p.frentes[0];f.personal.find(x=>x.cargoId==='C2').puestos=1;
 assert.throws(()=>aCRM13(p),/operador/);
});
