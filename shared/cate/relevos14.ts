import { compararApoyo14, cargosComparables14 } from './guardavias14';
import { configuracion14 } from './sabana14';
import { clavesApoyo14 } from './jornal14';

// El costo del turno completo ya incorpora equipos, taller, supervisión y una
// sola ruta de personal. Solo se sustituyen los cuatro contratos de apoyo.
export function relevos14(plan:any,f:any){
 const cfg=configuracion14(plan.entrada,f.id),factor=1+plan.per.ggPct;
 const esquemas=f.comparacionTurnos||[],largo=f.turno==='2x12'?'2x12':'12x24';
 const cargos=(Object.keys(cargosComparables14) as Array<keyof typeof cargosComparables14>).map(id=>{
  const p=f.personal.find((a:any)=>a.cargoId===id),nombre=cargosComparables14[id];
  if(!p?.puestos)return {id,nombre,puestos:0,opciones:[]};
  const cotizar=(modo:string)=>compararApoyo14({...cfg,turno:largo,[clavesApoyo14[id]]:modo},id,p.puestos).alternativas;
  const a=cotizar('Tercero'),b=cotizar('Tercerizado');
  const opciones=[a[0],a[1],b[1],a[2],a[3],b[3]].map(x=>({
   costo:x.costo,jornales:x.mes.jornales,medio:x.mes.medio,plantilla:x.mes.plantilla,horas:x.g.hTurno,
   dias:x.mes.diasFacturados,adm:!x.g.externo||!!x.g.jornalApto,confirmado:!x.g.externo||!!x.g.jornalCotizado,
   vinculo:x.g.tercerizado?'Tercerizado':x.g.externo?'Por jornal':'Propio',franjas:x.mes.franjas
  }));
  return {id,nombre,puestos:p.puestos,opciones};
 });
 const casos=Array.from({length:6},(_,i)=>{
  const horas=i<3?8:12,turno=i<3?'3x8':largo;
  const h=esquemas.find((x:any)=>x.turno===turno);
  const ruta=h?.transportePersonal;
  if(!ruta)throw Error('Regenerá el proyecto para valorar el transporte de personal.');
  const ops=cargos.flatMap(c=>c.opciones[i]?[c.opciones[i]]:[]);
  const directo=ops.reduce((s,x)=>s+x.costo,0);
  const costo=h.costo+(directo-h.costoApoyo)*factor,utilidad=f.ingreso-costo;
  const vinculo=['Propio','Por jornal','Tercerizado'][i%3];
  const condicion=!ruta.permitida?'Solo comparación':ruta.pendiente?'Falta ruta':ops.some(x=>!x.adm)?'Revisar precio':
   horas===12?'Validar relevos':ops.some(x=>!x.confirmado)?'Cotizar':'Revisar jornada';
  return {turno,horas,vinculo,directo,ruta,costo,utilidad,margen:f.ingreso?utilidad/f.ingreso:null,condicion,
   jornales:ops.reduce((s,x)=>s+x.jornales,0),personas:ops.reduce((s,x)=>s+(x.plantilla||0),0),
   resto:costo-factor*(directo+ruta.costo),piso:f.toneladas?costo/f.toneladas/(1-cfg.meta):null};
 });
 const a=casos[1],b=casos[4],extra=2*cfg.dias;
 const deltaApoyo=b.directo-a.directo,deltaEstructura=(b.resto-a.resto)/factor;
 const umbral=(deltaApoyo+deltaEstructura)/extra;
 const porCargo=cargos.map(c=>{
  const candidatas=c.opciones.filter((x,i)=>x.adm&&casos[i].ruta.permitida&&x.horas===f.guardia.hTurno);
  const mejor=candidatas.sort((p,q)=>p.costo-q.costo)[0];
  const actual=f.personal.find((p:any)=>p.cargoId===c.id)?.costo||0;
  const ahorro=mejor?(actual-mejor.costo)*factor:0;
  return {...c,mejor,actual,ahorro,pp:f.ingreso?100*ahorro/f.ingreso:null};
 });
 return {casos,cargos:porCargo,umbral,extra,umbralApoyos:deltaApoyo/extra,deltaApoyo,deltaEstructura,
   diferencia:b.utilidad-a.utilidad,adicional:a.ruta.costo-b.ruta.costo};
}
export function tablasRelevos14(plan:any,f:any){
 const s=relevos14(plan,f);
 const rutas:(string|number)[][]=[['Frente','Esquema','Método','Días activos','Cambios/día','Vehículos/cambio','Trayectos/día × vehículos','Trayectos del período','Unidad cobrada','Cantidad','Precio COP','Importe COP','Con GG COP','Uso','Umbral COP/trayecto de flota por jornal']];
 for(const t of f.comparacionTurnos){
  const r=t.transportePersonal;
  rutas.push([f.id,t.turno,r.modo,r.dias,r.cambios,r.vehiculos,r.trayectosDia,r.trayectos,r.unidad,r.facturados,r.pendiente?'':r.precio,
   r.pendiente?'':r.costo,r.pendiente?'':r.costo*(1+plan.per.ggPct),!r.permitida?'Solo comparación':r.pendiente?'Sin precio':f.turno===t.turno?'Seleccionado':'Alternativa',r.modo==='Apoyo'?'':s.umbral]);
 }
 const opciones:(number|string)[][]=[['Frente','Modalidad','Horas','Cargo','Puestos por turno','Días de pago','Planta propia','Jornales o coberturas','Promedio COP','Cargo directo COP','Ruta del escenario','Apoyos escenario COP','Costo F COP','Utilidad F COP','Margen F %','Piso COP/t','Condición','Mañana o día COP','Tarde COP','Noche COP']];
 for(const [i,v] of s.casos.entries())for(const [j,c] of s.cargos.entries()){
  const x=c.opciones[i],fr=x?.franjas||[];
  // Solo se imprime el resumen monetario una vez por escenario.
  opciones.push([f.id,v.vinculo,v.horas,c.nombre,c.puestos,x?.dias??'',x?.plantilla??'',x?.jornales??0,x?.medio??'',x?.costo??0,
   v.ruta.unidad,j?'':v.directo,j?'':v.costo,j?'':v.utilidad,j||v.margen==null?'':100*v.margen,j?'':v.piso??'',v.condicion,
   fr[0]?.medio??'',fr.length===3?fr[1]?.medio:'',fr.at(-1)?.medio??'']);
 }
 return {rutas,opciones};
}
