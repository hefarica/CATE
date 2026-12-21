import { mkdirSync,writeFileSync,readFileSync } from 'node:fs';
import { join } from 'node:path';
import { calcular13 } from '../shared/cate/diseno13.ts';
import { referencia14, comparar14 } from '../shared/cate/archivo14.ts';
import { entrada14,variantes14,detalle14,matriz14 } from '../shared/cate/integral14.ts';
import { casos14 } from '../shared/cate/casos14.ts';
import { aCRM13, aLocal13 } from '../shared/cate/puente13.ts';
import { ampliado14 } from '../shared/cate/ampliado14.ts';
import { evaluarModelo as legacy } from './fuente/engine.ts';
import { evaluarModelo } from '../shared/cate/engine.ts';
import assert from 'node:assert/strict';
const dir=process.argv[2]||'./datos';
const save=(name,object)=>{let file=join(dir,name+'.json');mkdirSync(join(file,'..'),{recursive:true});writeFileSync(file,JSON.stringify(object,(key,x)=>typeof x==='number'&&!Number.isFinite(x)?'Sin base':x));JSON.parse(readFileSync(file,'utf8'));};
const r=referencia14(),m=r.modelo,datos=comparar14();
save('Fuentes/Maestra-CRM',r);
save('Fuentes/Conciliacion-y-paquetes',datos);
save('Fuentes/Tablas-Miranda-Caloto',casos14);
save('Abrir-en-CATE/Referencia-CRM',{formato:'CATE-14',extra:{},operacion:{nombre:'CRM · maestra original',modelo:m,tablas:{registros:[],horas:[],facturas:[],gastos:[],pagos:[]}}});
for(const liberar of [false,true]){
 const modelo={...m,periodo:{...m.periodo,liberarNominaOperadores:liberar}};
 for(const p of r.paquetes){
  const mods=Object.fromEntries(m.equipos.map(z=>[z.id,p.id]));
  save('Comparacion/'+p.id+'-'+(liberar?'Liberada':'Conservada'),{paquetes:mods,liberar,entrada:modelo,original:legacy(modelo,mods),revisado:evaluarModelo(modelo,mods)});
 }
}
const indice=[];
for(const modo of ['Manual','Mecanizado']){
 const q=calcular13({nombre:'Miranda y Caloto · '+modo,modo,t:400,ingenio:'INCAUCA',municipios:['cauca-miranda','cauca-caloto'],meta:.08,minimo:3,guardas:3,dias:25,pagados:30});
 const b=matriz14(q);
 const checks=b['Pruebas de cierre'].slice(1);assert.ok(checks.length===99&&checks.every(x=>x.at(-1)==='Cuadra'));
 save(modo+'/Tablas',{...b,...detalle14(q),...ampliado14(q)});
 const cfgs=variantes14(q.entrada);
 const versiones=cfgs.map(c=>({nombre:c.id,entrada:entrada14(q.entrada,c)}));
 const respaldo={formato:'CATE-14',entrada:q.entrada,extra:{},operacion:{nombre:q.entrada.nombre,z:aLocal13(q,{Periodo:[{}]}),guardados:[],hist:[],approved:{}}};
 save('Abrir-en-CATE/'+modo,respaldo);
 save(modo+'/Versiones',versiones);
 for(const [i,s] of versiones.entries()){
  const x=calcular13(s.entrada),row=b.Simulaciones[i+1];
  assert.equal(x.costo,row[7]);assert.equal(x.utilidad,row[9]);
  const ruta=modo+'/'+s.nombre;save(ruta,{...x,componentes:detalle14(x),maestra:aCRM13(x)});
  indice.push({ruta:ruta+'.json',modalidad:modo,...Object.fromEntries(row.map((v,i)=>[b.Simulaciones[0][i],v]))});
 }
}
save('Indice',indice);
console.log('Archivos de simulación reconciliados',indice.length);
