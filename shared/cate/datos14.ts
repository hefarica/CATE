import { casos14 } from './casos14';
import { ampliado14 } from './ampliado14';
import { calcular13 } from './diseno13';
import { tablas13 } from './export13';
import { aCRM13 } from './puente13';
import { evaluarModelo, analizarControl } from './engine';
import { comparar14, maestros14, referencia14, lista14, hoja14, type Libro14 } from './archivo14';
import { control14, deCRM14, presupuestoCRM14 } from './control14';
import { matriz14, detalle14 } from './integral14';
export function vistas14(q:any,op:any={},extra:any={},from='',to=''){
 const out:Record<string,Libro14>={};
 if(q){
  out['Simulaciones']=matriz14(q);
  out['Personal y equipos']=detalle14(q,extra);
  out['Plan completo']=tablas13(q,extra);
  for(const name of Object.keys(out['Personal y equipos']))delete out['Plan completo'][name];
  try{out['Condiciones CRM']=ampliado14(q,extra.condiciones||[]);}
  catch(e:any){out['Condiciones CRM']={'Control alterno':[['Estado','Observación'],['Sin cálculo alterno',String(e.message)]]};}
 }
 if(q&&op.z)out['Ejecución']=control14(q,op.z,from,to);
 if(op.modelo) {
  const m=op.modelo;
  const z=deCRM14(m,op.tablas||{},op);
  const c=control14(presupuestoCRM14(m),z,from,to);
  const datos=analizarControl(m,{registros:[],horas:[],facturas:[],gastos:[],pagos:[],...op.tablas,capitalInicial:op.capitalInicial||0});
  const r:Libro14={};
  lista14(r,'Balance CRM',Object.entries(datos).filter(([_,v])=>typeof v!=='object').map(([campo,valor])=>({campo,valor})));
  for(const [k,v] of Object.entries(datos))if(v&&typeof v==='object'){
   const arr=Array.isArray(v)?v.map((x:any)=>typeof x==='object'?x:{valor:x}):Object.entries(v).map(([campo,valor])=>({campo,valor}));
   if(arr.length)lista14(r,'CRM '+k,arr);
  }
  for(const [k,v] of Object.entries(op.adicionales||{}))if(v&&typeof v==='object'){
   const arr=Array.isArray(v)?v:Object.entries(v).map(([campo,valor])=>({campo,valor}));
   if(arr.length)lista14(r,'Local '+k,arr);
  }
  out['Ejecución CRM']={...c,...r};
  out['Maestra activa']={...maestros14(m),...comparar14(m)};
 }
 if(op.hist?.length||op.escenarios?.length||op.guardados?.length){
  const v:Libro14={};
  const resumen=hoja14(v,'Historial','Origen|Escenario|Estado|t|Ingreso COP|Costo COP|Utilidad COP|Observación');
  const f=hoja14(v,'Historial de frentes','Origen|Escenario|Frente|t|Ingreso COP|Costo COP|Utilidad COP');
  const destino:Record<string,any[]>={};
  const push=(k:string,nom:string,a:any[])=>{for(const x of a||[]) (destino[k]??=[]).push({escenario:nom,...x});};
  for(const h of op.hist||[]){
   const a=h.calc||{};
   resumen('Local',h.name,h.id,a.t,a.revenue??a.income,a.cost,a.profit??h.profit,'Simulador clásico');
   for(const k of ['Periodo','Equipos','Apoyos','Frentes','Ingenios','Rutas'])push(k,h.name,h.cfg?.[k]);
   push('Labores',h.name,a.table);
  }
  for(const [i,s] of (op.escenarios||[]).entries()){
   const name=(s.id??i+1)+' · '+s.nombre;
   try{
    const m=typeof s.modelo==='string'?JSON.parse(s.modelo):s.modelo;
    const res=evaluarModelo(m),a=res.total;
    resumen('CRM',name,s.estado,a.toneladas,a.ingreso,a.costo,a.margen,s.descripcion);
    for(const x of res.frentes){
     f('CRM',name,x.frente.id,x.toneladas,x.ingreso,x.costo,x.margen);
     push('Labor CRM',name,x.labores.map(r=>({...r,frente:x.frente.id})));
    }
    for(const k of ['cargos','frentes','equipos','mix','ingenios','distancias'])push('CRM '+k,name,m[k]);
    push('CRM periodo',name,[m.periodo]);
    push('Costo equipo CRM',name,res.equipos.map(({paquete,equipo,...d})=>({...d,paquete:paquete.id,frente:equipo.frenteId,equipo:equipo.id})));
   }catch(e:any){resumen('CRM',name,'Revisar',null,null,null,null,e.message);}
  }
  for(const [i,s] of (op.guardados||[]).entries()){
   const a=calcular13(s.entrada),name=(i+1)+' · '+s.nombre;
   resumen('Diseño',name,a.estado,a.toneladas,a.ingreso,a.costo,a.utilidad,'Referencia');
   for(const x of a.frentes){
    f('Diseño',name,x.id,x.toneladas,x.ingreso,x.costo,x.utilidad);
    push('Personal diseño',name,x.personal.map((r:any)=>({frente:x.id,cargo:r.cargoId,nombre:r.nombre,plantilla:r.plantilla,costo:r.costo,cuenta:r.incluido?'Equipo':'Plantilla'})));
    push('Equipos diseño',name,x.equipos.map((r:any)=>({frente:x.id,clase:r.tipo,unidades:r.unidades,...r.paq})));
    push('Labor diseño',name,x.labores.map((r:any)=>({frente:x.id,...r})));
   }
  }
  for(const [k,vv] of Object.entries(destino))lista14(v,'Hist '+k,vv);
  out['Historial']=v;
 }
 if(q&&!op.modelo)out['Maestra del plan']=maestros14(aCRM13(q));
 out['ZIP y auditoría']=comparar14();
 out['Casos del ZIP']=casos14;
 out['Catálogo del ZIP']=maestros14(referencia14().modelo);
 return out;
}
export function unificar14(grupos:Record<string,Libro14>){
 const b:Libro14={};
 for(const [grupo,tablas] of Object.entries(grupos)){
  for(const [nombre,t] of Object.entries(tablas)){
   let k=nombre;
   if(b[k])k=(grupo==='Catálogo del ZIP'?'Base ':grupo==='ZIP y auditoría'?'ZIP ':'CRM ')+k;
   if(b[k])throw Error('Tabla repetida '+k);
   b[k]=t;
  }
 }
 const idx:Libro14={};
 const add=hoja14(idx,'Índice CATE','Hoja|Filas de datos|Uso');
 for(const [k,t] of Object.entries(b))add(k,t.length-1,Object.entries(grupos).find(([_,lib])=>Object.values(lib).includes(t))?.[0]);
 return {...idx,...b};
}
