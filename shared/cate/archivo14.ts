import { evaluarModelo as legado, optimizar as antesOpt, puntoEquilibrio as antesPE, sensibilidadToneladas as antesST } from '../../scripts/fuente/engine';
import { modeloBase as original } from '../../scripts/fuente/seed';
import { PAQUETES as packs } from '../../scripts/fuente/paquetes';
import { evaluarModelo, optimizar, puntoEquilibrio, sensibilidadToneladas, probarModelo } from './engine';
import { MUNICIPIOS, INGENIOS_UBICACIONES } from './ubicacion';
import { CATALOGO_CONDICIONES } from './proyecto';
import { PAQUETES } from './paquetes';
export type Libro14=Record<string,(number|string)[][]>;
export function valor14(x:any):number|string{
 if(x==null)return '';
 if(typeof x==='number')return Number.isFinite(x)?x:'Sin base';
 if(typeof x==='boolean')return x?'Sí':'No';
 if(Array.isArray(x)&&x.every(z=>typeof z==='string'))return x.join(' · ');
 return typeof x==='string'?x:JSON.stringify(x);
}
export function hoja14(b:Libro14,title:string,campos:string){
 const header=campos.split('|'); const h=b[title]=[header] as (string|number)[][];
 return (...fila:any[])=>{
 if(header.length!==fila.length)throw Error('Revisar columnas de '+title+' ('+fila.length+' de '+header.length+')');
 h.push(fila.map(valor14));};
}
export function lista14(b:Libro14,k:string,items:any[],defaults:string[]=[]){
 const names=[...new Set([...defaults,...items.flatMap(z=>Object.keys(z))])];
 if(!names.length)return;
 b[k]=[names,...items.map(z=>names.map(f=>valor14(z[f])))];
}
export function referencia14(){
 return {modelo:original(),paquetes:packs,municipios:MUNICIPIOS,ubicaciones:INGENIOS_UBICACIONES,condiciones:CATALOGO_CONDICIONES};
}
export function maestros14(m:any):Libro14{
 const b:Libro14={};
 lista14(b,'Parámetros',Object.entries(m.periodo).map(([variable,valor])=>({variable,valor})));
 for(const [key,k] of Object.entries({frentes:'Frentes CRM',distancias:'Distancias CRM',ingenios:'Ingenios CRM',equipos:'Equipos CRM',mix:'Contratos CRM'}))lista14(b,k,m[key]);
 lista14(b,'Plantilla CRM',m.cargos.map(({personasPorFrente,...c}:any)=>({...c,...personasPorFrente})));
 lista14(b,'Paquetes CRM',PAQUETES);
 lista14(b,'Municipios',[...MUNICIPIOS]);lista14(b,'Plantas',[...INGENIOS_UBICACIONES]);
 lista14(b,'Condiciones',Object.values(CATALOGO_CONDICIONES).map((nombre,i)=>({orden:i+1,nombre})));
 return b;
}
// Nunca se usan los resultados de la fuente para liquidar un proyecto actual.
export function comparar14(model?:any):Libro14{
 const m=model??original(), b:Libro14={};
 const ambos=!model;
 const total=hoja14(b,'Paquetes comparados','Motor|Nómina|Paquete|Personas|t período|Ingreso COP|Personal COP|Equipos COP|Materiales COP|GG COP|Costo COP|Utilidad COP|Margen %|Costo COP por t');
 const fr=hoja14(b,'Resultados CRM','Motor|Nómina|Paquete|Frente|Ingenio|Turno|Modalidad|Personas|t período|Ingreso COP|Nómina COP|Liberada COP|Equipos COP|Materiales COP|GG COP|Costo COP|Utilidad COP|Margen %|Alertas');
 const lf=hoja14(b,'Labores CRM','Motor|Nómina|Paquete|Frente|Labor|Toneladas|Tarifa COP por t|Ingreso COP|Personal COP|Equipos COP|Materiales COP|Costo directo COP por t|Resultado del motor COP');
 const ef=hoja14(b,'Costeo CRM','Motor|Nómina|Paquete|Frente|ID equipo|Equipo|Unidades|Modalidad|Operador|Mantenimiento|Diésel incluido|h día|h mes|Máquina COP por h|Operador COP por h|ACPM COP por h|Taller COP por h|Llantas COP por h|Total COP por h|Periodo COP|Quincena COP|Semana COP|Día COP|Costo COP por t|Nómina liberada COP');
 const cc=hoja14(b,'Cargos CRM','Motor|Frente|Cargo|Nombre|Labor|Vínculo|Plazas configuradas|Básico COP|Auxilio COP|Prestaciones COP|Seguridad social COP|Dotación COP|Mes persona COP|Quincena COP|Semana COP|Día COP|Hora COP|Hora efectiva COP|Factor de carga');
 const ajustes=ambos?hoja14(b,'Conciliación CRM','Nómina|Paquete|Frente|Utilidad ZIP COP|Δ ingreso COP|Δ personal neto COP|Δ equipos COP|Δ materiales COP|Δ GG COP|Δ utilidad COP|Utilidad actual COP|Descuadre COP'):null;
 const pe:any[]=[],st:any[]=[],op:any[]=[],ranking:any[]=[],hh:any[]=[],opts:any[]=[];
 for(const liberar of [false,true]){
  const nom=liberar?'Liberada':'Conservada';
  const modelo={...m,periodo:{...m.periodo,liberarNominaOperadores:liberar}};
  for(const p of PAQUETES){
   const modos=Object.fromEntries(m.equipos.map((e:any)=>[e.id,p.id]));
   const actual=evaluarModelo(modelo,modos),old=ambos?legado(modelo,modos):null;
   for(const out of [old,actual]){
    if(!out)continue;
    const label=out===old?'ZIP original':'CRM revisado', prefix=[label,nom,p.id],a=out.total;
    total(...prefix,a.personas,a.toneladas,a.ingreso,a.manoObra,a.equipos,a.materiales,a.gg,a.costo,a.margen,100*a.margenPct,a.copT);
    for(const x of out.frentes){
     const f=x.frente;
     fr(...prefix,f.id,f.ingenio,f.turno,f.modalidad,x.personas,x.toneladas,x.ingreso,x.manoObra,x.manoObraLiberada,x.equipos,x.materiales,x.gg,x.costo,x.margen,100*x.margenPct,x.alertas);
     for(const l of x.labores)lf(...prefix,f.id,l.labor,l.toneladas,l.tarifa,l.ingreso,l.manoObra,l.equipos,l.materiales,l.copT,l.margen);
    }
    for(const x of out.equipos)ef(...prefix,x.equipo.frenteId,x.equipo.id,x.equipo.tipo,x.unidades,x.paquete.maquina,x.paquete.operador,x.paquete.mtto,x.paquete.dieselIncluido,x.hDia,x.hMes,x.maquinaH,x.operadorH,x.dieselH,x.mttoH,x.llantasH,x.totalH,x.totalMes,x.quincena,x.semana,x.dia,x.copT,x.nominaOperadorLiberadaMes);
    if(!liberar&&p.id==='P1'){
     for(const c of Object.values(out.costosCargo) as any[])for(const f of m.frentes)cc(label,f.id,c.cargo.id,c.cargo.nombre,c.cargo.labor,c.cargo.propietario,c.cargo.personasPorFrente[f.id]??0,c.base,c.auxilio,c.prestaciones,c.seguridadSocial,c.dotacion,c.totalMes,c.quincena,c.semana,c.dia,c.hora,c.horaEfectiva,c.factorCarga);
    }
   }
   if(old&&ajustes)for(const a of actual.frentes){
    const o=old.frentes.find(x=>x.frente.id===a.frente.id);
    if(!o)continue;
    const d=[a.ingreso-o.ingreso,(a.manoObra-a.manoObraLiberada)-(o.manoObra-o.manoObraLiberada),a.equipos-o.equipos,a.materiales-o.materiales,a.gg-o.gg];
    const du=d[0]-d.slice(1).reduce((s,v)=>s+v,0);
    ajustes(nom,p.id,a.frente.id,o.margen,...d,du,a.margen,Math.abs(a.margen-o.margen-du)<.01?0:a.margen-o.margen-du);
   }
  }
  for(const legacy of ambos?[true,false]:[false]){
   const meta={motor:legacy?'ZIP original':'CRM revisado',nomina:nom};
   const opt=(legacy?antesOpt:optimizar)(modelo);
   for(const x of (legacy?antesPE:puntoEquilibrio)(modelo))pe.push({...meta,...x});
   for(const f of m.frentes.filter((x:any)=>x.activo))for(const x of (legacy?antesST:sensibilidadToneladas)(modelo,f.id))st.push({...meta,frente:f.id,...x});
   for(const x of opt.equipos){const {ranking:filas,...resto}=x;op.push({...meta,...resto});for(const fila of filas)ranking.push({...meta,equipoId:x.equipoId,frenteId:x.frenteId,...fila});}
   for(const x of opt.paquetesGlobales){const {frentes,paquete,...otros}=x;hh.push({...meta,paquete:paquete.id,...otros});}
   opts.push({...meta,margenActual:opt.margenActual,margenMezcla:opt.margenMezcla,ahorroMezcla:opt.ahorroMezcla,viable:opt.viableMezcla,motivos:opt.motivosMezcla});
  }
 }
 lista14(b,'Equilibrio CRM',pe);lista14(b,'Sensibilidad CRM',st);lista14(b,'Óptimo por equipo',op);lista14(b,'Componentes CRM',hh);
 lista14(b,'Ranking de equipo',ranking);lista14(b,'Mezcla CRM',opts);lista14(b,'Pruebas CRM',probarModelo(m).chequeos);
 return b;
}
