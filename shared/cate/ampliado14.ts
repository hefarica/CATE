import { aplicarCondiciones } from './proyecto';
import { lista14, type Libro14 } from './archivo14';
/** Estudio en paralelo con el configurador del CRM, utilizando su esquema nativo. */
export function baseCondiciones14(q:any){
 const e=q.entrada;
 const detalle:any={numeroFrentes:e.numero,diasOperacion:e.pagados,diasConCaña:e.dias,diasPagados:e.pagados,tHa:e.tHa,
  modalidadPorFrente:{},municipiosPorFrente:{},kmPorMunicipio:e.km,salarios:e.salarios,
  diasCredito:e.plazo,capitalTrabajo:e.capital,reservaPersonalPct:e.reserva,
  paqueteForzado:e.paquete?'P'+e.paquete:'auto',guardaviasPorFrente:{},ajustes:{ggPct:q.per.ggPct,factorUso:q.per.factorUso,disponibilidadMecanica:q.per.disponibilidadMecanica,eficienciaOperacional:q.per.eficienciaOperacional}};
 if(e.turno!=='Auto')detalle.turno=e.turno==='12x24'?'12/24':e.turno;
 if(e.pago!=='Auto')detalle.proveedorGuardavias=e.pago;
 if(e.recogedores>=0)detalle.recogedoresPorAlzadora=e.recogedores;
 for(const f of q.frentes){
  detalle.modalidadPorFrente[f.id]=f.modo;
  detalle.municipiosPorFrente[f.id]=e.frentes[f.id]?.municipios||e.municipios;
  detalle.guardaviasPorFrente[f.id]=f.guardia.puestos;
 }
 if(e.jornal12)detalle.guardaviaJornal=e.jornal12;
 const l=q.frentes[0].labores;
 const tarifas=e.tarifas==='Ingresar'?{modo:'ingresar',corte:l[0].referencia,cadeneo:l[1].referencia,alce:l[2].referencia,fleteFijo:l[3].referencia,fleteKm:0}:{modo:e.tarifas==='Rentable'?'rentable':'calcular'};
 return {nombre:e.nombre,municipios:e.municipios,ingenioId:e.ingenio,modalidad:e.modo,toneladasDia:e.t,metaMargen:e.meta,tarifas,detalle};
}
export function ampliado14(q:any,cond:any[]=[]):Libro14{
 const b:Libro14={},entrada=baseCondiciones14(q);
 const r=aplicarCondiciones(entrada as any,cond),v:any=r.viabilidad;
 const ss=v.estructura;
 lista14(b,'Resumen alterno',[{estado:v.veredicto,paquete:v.paqueteOptimo,meta:v.metaMargen,...v.kpis,tMetaDia:v.tMetaDia,turno:ss.turno,criterio:ss.turnoJustificacion,alcance:'Comparativo histórico del ZIP. Excluye la mezcla de corte contratado y los fletes por tramos. Consultá el plan vigente para presupuestar.'}]);
 lista14(b,'Reglas aplicadas',r.condicionesAplicadas,['condicion','valor','nota','efecto']);
 lista14(b,'Reglas rechazadas',r.condicionesNoAplicables,['condicion','valor','motivo']);
 const detalle:any[]=[],equipos:any[]=[],pos:any[]=[],of:any[]=[],guardas:any[]=[],cruces:any[]=[];
 for(const {opciones,elegida,...d} of ss.decisiones){
  detalle.push({...d,eleccion:elegida?.paqueteId,precio:elegida?.tarifaJusta});
  for(const o of opciones)pos.push({frente:d.frenteId,labor:d.labor,...o});
 }
 for(const {alternativas,...e} of v.equipos){equipos.push(e);for(const a of alternativas)of.push({frente:e.frenteId,equipo:e.equipoId,...a});}
 for(const {opciones,...g} of ss.guardavias){guardas.push(g);for(const a of opciones)cruces.push({frente:g.frenteId,...a});}
 for(const [k,items] of Object.entries({'Decisiones por labor':detalle,'Alternativas por labor':pos,'Personal CRM':v.dotacion,'Operadores CRM':ss.operadores,'Flota alterna':equipos,'Oferta por clase':of,'Cruces':guardas,'Opciones de guardavías':cruces,'Jornadas CRM':v.turnos,'Pisos por labor':ss.tarifasRentables,'Tarifas aplicadas':v.tarifasUsadas,'Puntos de equilibrio':v.puntoEquilibrio,'Sensibilidad de demanda':v.sensibilidad,'Escenarios globales':v.alternativasGlobales,'Destinos alternos':v.frente,'Secuencia CRM':v.workflow,'Premisas y advertencias':[...v.supuestos,...v.advertencias,...v.motivos].map(x=>({texto:x}))})){
  lista14(b,k,items);
 }
 return b;
}
