import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {generarProyecto as legado} from './fuente/proyecto.ts';
import {generarProyecto} from '../shared/cate/proyecto.ts';
import {lista14} from '../shared/cate/archivo14.ts';
const dir=process.argv[2]||'./resultados';
mkdirSync(dir,{recursive:true});
const tablas={},hist=[],topes=[],comp=[],cargos=[],flota=[],unidades=[],guardas=[],trabajo=[],turnos=[],labores=[],opciones=[],tarea=[],rutas=[];
for(const antes of [true,false]){
 const motor=antes?'ZIP original':'CRM revisado',nombre=antes?'Original':'Revisado';
 const ruta=dir+'/'+nombre+'-simulaciones.json';
 const raw=execFileSync(process.execPath,['--import','./tests/resolver.mjs',antes?'scripts/fuente/util/escenarios.ts':'scripts/simulacion_escenarios.ts','--json',ruta],{encoding:'utf8'});
 const res=JSON.parse(readFileSync(ruta,'utf8'));
 for(const [j,a] of res.topes.entries()){
  const {reasignadas,margenPctTopeMM,...campos}=a;
  const base={motor,modalidad:'Manual',turno:'12/24',caso:j+1,tDia:a.tDia};
  topes.push({...base,...campos,resultadoConPrecioAlceMM:margenPctTopeMM});
  for(const fila of reasignadas)comp.push({...base,alceCOPt:a.cap,...fila});
 }
 for(const modalidad of ['Mecanizado','Manual'])for(const tDia of [300,400,600])for(const turno of modalidad==='Manual'?['12/24']:['2x12','3x8','12/24']){
  const base={motor,modalidad,tDia,turno};
  const entrada={nombre:'Frente mecanizado '+tDia+' t/día',modalidad,toneladasDia:tDia,ingenioId:'INCAUCA',municipios:['cauca-miranda','cauca-caloto'],tarifas:{modo:'rentable'},metaMargen:.08,detalle:{turno,diasOperacion:30,diasConCaña:25}};
  const r=(antes?legado:generarProyecto)(entrada),v=r.viabilidad;
  const ref=res.escenarios.find(x=>x.tDia===tDia&&x.turno===turno);
  if(modalidad==='Mecanizado'&&Math.abs(v.kpis.costo-ref.costoMM*1e6)>.01)throw Error('Resultado diferente al escenario del código fuente');
  hist.push({...base,...v.kpis,estado:v.veredicto,paquete:v.paqueteOptimo,meta:v.metaMargen,capital:v.capitalTrabajoEstimado,ingresoRequerido:v.estructura.ingresoRequerido});
  for(const d of v.dotacion)cargos.push({...base,...d});
  for(const {alternativas,...a} of v.equipos){
   flota.push({...base,...a});
   for(const p of alternativas)unidades.push({...base,equipo:a.equipoId,frente:a.frenteId,tipo:a.tipo,...p});
  }
  for(const f of v.frente)for(const mu of f.municipios)rutas.push({...base,frente:f.frenteId,ingenio:f.ingenioId,...mu});
  for(const o of v.estructura.operadores)trabajo.push({...base,...o});
  for(const a of v.turnos)turnos.push({...base,turnoSimulado:a.turno,...Object.fromEntries(Object.entries(a).filter(([k])=>k!=='turno'))});
  for(const f of v.estructura.tarifasRentables)labores.push({...base,...f});
  for(const g of v.estructura.guardavias)for(const p of g.opciones)guardas.push({...base,frente:g.frenteId,origen:antes?'Cobertura histórica incompleta':'Cobertura de 24 h',eleccion:g.elegido,...p});
  for(const d of v.estructura.decisiones||[])for(const p of d.opciones)opciones.push({...base,frente:d.frenteId,labor:d.labor,...p});
  for(const a of v.workflow)tarea.push({...base,...a});
  writeFileSync(dir+'/'+nombre+'-'+modalidad+'-'+tDia+'-'+turno.replace('/','x')+'.json',JSON.stringify({entrada,...r}));
 }
}
for(const [k,ls] of Object.entries({'Casos Miranda y Caloto':hist,'Dotación por caso':cargos,'Maquinaria por caso':flota,'Opciones por equipo':unidades,'Operadores por caso':trabajo,'Guardavías por caso':guardas,'Comparación de turnos':turnos,'Tarifas por caso':labores,'Precios de alce':topes,'Redistribución del alce':comp,'Rutas por caso':rutas,'Paquetes por labor':opciones,'Pasos por caso':tarea}))lista14(tablas,k,ls);
writeFileSync('shared/cate/casos14.ts','// Reproducir con scripts/referencias-v14.mjs. Los escenarios del ZIP se conservan para auditoría.\nexport const casos14:Record<string,(string|number)[][]>=JSON.parse('+JSON.stringify(JSON.stringify(tablas))+');\n');
console.log(Object.entries(tablas).map(([k,r])=>k+' '+(r.length-1)).join(', '));
