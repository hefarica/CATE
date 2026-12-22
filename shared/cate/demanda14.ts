import { guia14 } from './jornal14';
import { CARGOS_BASE } from './seed';
export const especialidades14=['C13','C14','C15'];
export const puestos14=['C1','C3','C10','C16','C2','C6','C7','C9','C13','C14','C15','C4','C5','C8','C11','C12'];
export const tituloCargo14=(id:string)=>CARGOS_BASE.find(c=>c.id===id)?.nombre||id;
export function referenciaHora14(e:any,id:string,horas:number,soloDia=false,basico?:number) {
 const guia=guia14(basico?{...e,salarios:{...e.salarios,[id]:basico}}:e,id);
 const turnos=guia.filter(z=>z.horas===horas&&(!soloDia||z.inicio===6));
 return turnos.reduce((s,z)=>s+z.estimado,0)/(turnos.length*horas);
}
// PM en h-persona por evento. Correctivos en h-persona / 1.000 h de uso.
// La distribución 2:1:1 conserva el supuesto agregado del taller maestro.
export function demandaTecnica14(eq:any,f:any,per:any,tarifas:Record<string,number>){
 const hu=f.unidades?f.horasMes/f.unidades:0;
 const n=f.unidades*(Math.floor((eq.horometro+hu)/eq.intervalo+1e-10)-Math.floor(eq.horometro/eq.intervalo+1e-10));
 const filas=especialidades14.map((id,k)=>{
  const peso=k===0?.5:.25;
  const pm=eq['pm'+id]??eq.intervalo*per.horasTecnicoPM*peso/1000;
  const corr=eq['corr'+id]??per.horasCorrectivo*peso;
  const hPM=pm*n,hCorr=f.horasMes*corr/1000,hh=hPM+hCorr;
  const tarifa=eq['hora'+id]||tarifas[id];
  return {id,nombre:tituloCargo14(id),pm,corr,hPM,hCorr,hh,tarifa,guia:tarifas[id],
   fuente:eq['hora'+id]?'Cotizada':'Jornal por hora',importe:hh*tarifa};
 });
 const total=filas.reduce((a,r)=>a+r.importe,0),horas=filas.reduce((a,r)=>a+r.hh,0);
 return {filas,n,horas,total,porHora:f.horasMes?total/f.horasMes:0};
}
export function especialistas14(f:any,per:any){
 const salida:any[]=[];
 const propia=(id:string)=>f.personal.find((x:any)=>x.cargoId===id);
 for(const row of f.equipos){
  const a=row.paq,t=row.tecnica;
  if(!t)continue;
  const incluido=[5,8,10].includes(a.numero);
  const externo=a.contrataTaller&&!incluido;
  const pagado=externo?a.preventivo+a.detalleAdministracion.taller:0;
  for(const z of t.filas){
   const emp=propia(z.id);
   const asignada=a.contrataTaller?0:z.hh;
   const demandaInterna=f.equipos.reduce((s:number,q:any)=>s+(q.paq.contrataTaller?0:q.tecnica.filas.find((g:any)=>g.id===z.id).hh),0);
   const prorrateo=demandaInterna?asignada/demandaInterna:0;
   salida.push({...z,tipo:row.tipo,paquete:'P'+a.numero,unidades:row.unidades,eventos:t.n,horasMotor:row.horasMes,
    vinculo:incluido?'Incluido':externo?a.numero===4?'Administrador':'Taller externo':'Taller propio',
    fuente:incluido?'Dentro del paquete':!externo?'Nómina fija':row.porDemandaPM?z.fuente:'Contrato por hora máquina',
    plaza:emp?.plantilla||0,capacidad:(emp?.plantilla||0)*per.horasOrdinariasMes,demandaInterna,
    fijo:emp?.costo||0,proporcion:prorrateo,fijoEquipo:(emp?.costo||0)*prorrateo,
    adicional:pagado*(t.total?z.importe/t.total:t.horas?z.hh/t.horas:z.id==='C13'?1:0),
    incluido:incluido?z.importe:0});
  }
 }
 return salida;
}
// Se calcula al solicitar la vista para que los proyectos no almacenen fichas duplicadas.
export function demandaPuesto14(e:any,f:any,p:any) {
 const eq=f.equipos.find((x:any)=>x.personaId===p.cargoId);
 const jornadas=!!(p.porServicio||p.porDemanda);
 const horario=p.hTurno,grupos=p.turnos;
 const parcial=!!eq&&p.externo;
 const horas=parcial?eq.horasMes:p.horasCubiertas;
 const factor=parcial&&p.horasCubiertas?horas/p.horasCubiertas:1;
 const referencia=jornadas?p.baseServicio:(p.integral?.salario??p.salario);
 const modelo={...e,frenteJornal:f.id,salarios:{...e.salarios,[p.cargoId]:referencia}};
 if(!jornadas&&!parcial||p.integral)modelo[horario===12?'ord12Apoyo':'ord8Apoyo']=p.integral?.ordinarias??p.horasOrdinariasDia;
 const ventana=guia14(modelo,p.cargoId).filter(x=>x.horas===horario).slice(0,grupos);
 const filas=ventana.flatMap((x,i)=>x.escenarios.map(z=>{
  const qty=p.puestos*z.veces*factor,turno=p.porTurno?.[i];
  const servicio=jornadas?(p.cargoId==='C1'&&!p.vialPorFranja?turno.valor:z.aplicado):0;
  const unit=jornadas?servicio:parcial&&!p.integral&&eq.origenHora!=='Jornal por hora'?eq.horaExterna*horario:z.v.sugerido;
  const costoAdicional=jornadas||parcial&&!p.integral?unit*qty:0;
  return {id:p.cargoId,nombre:p.nombre,franja:x.nombre,horario,clase:z.clase,veces:z.veces,fechas:z.fechas,qty,puestos:p.puestos,
   referencia,bruto:z.v.devengado,empresa:z.v.costo,utilidad:z.v.utilidad,sugerido:z.v.sugerido,unit,
   costoAdicional,v:z.v,base:!!p.integral?'Incluido en equipo':p.tercerizado?'Tercerizado':jornadas?'Por demanda':parcial?'Operador por hora':'Planta',
   origen:jornadas?turno.origen:p.integral?p.integral.origen:parcial?eq.origenHora:'Comparación por jornada'};
 }));
 return {filas,referencia,horas,parcial,modelo};
}
// Cada alternativa cubre un solo puesto por franja. El consolidado de 24 h
// suma franjas, nunca mezcla los esquemas de 8 y 12 horas.
export function resumenFranja14(fichas:ReturnType<typeof guia14>){
 const salida:any[]=[];
 for(const h of [12,8]){
  const clase=fichas.filter(x=>x.horas===h);
  const fila=(items:typeof clase,franja:string)=>{
   const dias=items[0].escenarios.reduce((a,r)=>a+r.veces,0),todos=items.flatMap(x=>x.escenarios);
   const sumar=(k:string)=>todos.reduce((a,t)=>a+t.veces*(t.v as any)[k],0);
   const veces=(k:string)=>todos.filter(z=>z.clase===k).reduce((a,v)=>a+v.veces,0);
   const valor=items.reduce((s,r)=>s+dias*r.efectivo,0),jornales=items.length*dias;
   return {h,franja,dias,habil:veces('Hábil'),festivo:veces('Festivo completo'),antes:veces('Festivo hasta 00 h'),despues:veces('Festivo desde 00 h'),
    jornales,horas:h*jornales,bruto:sumar('devengado'),cargas:sumar('costo')-sumar('devengado'),utilidad:sumar('utilidad'),
    sugerido:sumar('sugerido'),medio:jornales?valor/jornales:0,dia:dias?valor/dias:0,valor,completo:items.length>1};
  };
  if(clase.length)salida.push(...clase.map(r=>fila([r],r.nombre)),fila(clase,'Cobertura 24 h'));
 }
 return salida;
}
