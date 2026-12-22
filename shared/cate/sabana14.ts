import { CARGOS_BASE } from './seed';
import { baseApoyo14, clavesApoyo14, guia14 } from './jornal14';
import { resumenFranja14, tituloCargo14, demandaPuesto14, especialistas14, especialidades14 } from './demanda14';
import { compararApoyo14, cargosComparables14, proyeccionMensual14 } from './guardavias14';
import { ops13 } from './diseno13';

// La dotación es una proyección de cobertura. Al no existir aún un rol nominal se
// distribuyen horas y montos entre plazas, sin crear turnos ni recargos nuevos.
export function personal14(f:any,extra:any={}){
 const lineas:any[]=[];
 const dias=f.guardia.dias,pagados=f.guardia.pagados;
 const cargos=[...f.personal];
 if(f.corteManual && f.flota.corteros)cargos.push({
   cargoId:'C5T',nombre:'Cortero de la cuadrilla contratada',externo:true,
   puestos:f.flota.corteros,base:f.flota.corteros,plantilla:f.flota.corteros,
   reserva:0,relevos:0,turnos:1,grupos:1,costo:f.corteManual.costo
 });
 for(const p of cargos){
  const key=p.cargoId,n=p.plantilla;
  const equipo=f.equipos.find((x:any)=>ops13[x.tipo]===key);
  const incOp=p.integral;
  const pq=equipo?.paq,paquete=pq?'P'+pq.numero:'';
  const esTon=key==='C5T', externo=!!p.externo,inc=externo&&pq&&(pq.operadorEnCanon||[5,10].includes(pq.numero));
  const servicio=externo&&!esTon&&!equipo;
  const cobro=equipo&&externo&&!inc;
  const tipo=!externo?'Propio':inc?'Incluido':'Tercero';
  const cuenta=!externo?'Nómina propia':esTon?'Corte contratado por t':p.tercerizado?'Tercerizado · días de nómina':servicio?'Jornal por turno':
    pq.operadorEnCanon?'Incluido en canon mensual':inc?(pq.numero===5?'Incluido en alquiler integral':'Incluido en contrato por t'):
    pq.numero===4?'Administrador · operador por h':'Operador externo por h';
  const labor=equipo?.labor||(esTon||key==='C5'||key==='C12'?'Corte':CARGOS_BASE.find(c=>c.id===key)?.labor||'Apoyo');
  const operador=cobro?(pq.numero===4?pq.detalleAdministracion.operador:pq.operador):0;
  const ret=pq?.nominaRetenida||0;
  const costo=externo?(equipo?operador+ret:p.costo):p.costo;
  const tarifa=!externo?p.detalle.basico*30/pagados/n:esTon?f.corteManual.tarifaPonderada:
    servicio?p.jornal:inc?pq.precio:equipo.horaExterna;
  const unidad=!externo?'COP/mes':esTon?'COP/t':servicio?'COP/jornal':inc?'Paquete COP/'+pq.unidad:'COP/h';
  const origen=!externo?'Base del cargo':esTon?f.corteManual.fuente:servicio?(p.jornalCotizado?'Cotizado':'Estimado o parcial'):
    inc?(pq.oferta?'Precio ingresado':'Precio de referencia'):'Tarifa de operador';
  const base=!externo?tarifa:esTon?null:p.detalle.basico*30/pagados/n;
  const prov=p.proveedor||extra.proveedores?.[f.id+' · '+equipo?.tipo+' · '+paquete]||'';
  const bloque=esTon?'Por tonelada':p.hTurno+' h · '+(p.esquema==='12x24'?'12/24':p.esquema);
  const cantidad=esTon?f.toneladas:servicio?(p.jornalesFacturados??p.jornales):cobro?equipo.horasMes:inc?null:n*pagados/30;
  const detalle=(k:string)=>externo?0:(p.detalle[k]??p.desgloseHoras?.[k]??0)/n;
  for(let i=0;i<n;i++){
   const fr=p.porServicio||p.porDemanda?p.porTurno[Math.floor(i/p.puestos)]:null;
   const plaza=f.id+'-'+key+'-'+(fr?'J'+fr.id+'-':'')+String(fr?i%p.puestos+1:i+1).padStart(3,'0');
   const persona=fr?{}:extra.plazas?.[plaza]||{};
   const valor=fr?fr.costo/p.puestos:costo/n;
   const grupo=i<p.base?Math.floor(i/p.puestos)+1:null,puesto=i<p.base?i%p.puestos+1:null;
   const ref=puesto&&equipo?f.id+'-'+equipo.tipo+'-'+String(puesto).padStart(2,'0'):'';
   const activo=extra.unidades?.[ref]||{};
   lineas.push({frente:f.id,plaza,nombre:persona.nombre||'',documento:persona.documento||'',
    key,cargo:p.nombre,labor,tipo,cuenta,paquete,equipo:equipo?.tipo||'',ref,serie:activo.serie||'',
    proveedor:externo?prov||activo.tercero||'':'',bloque:fr?fr.turno:bloque,puesto,grupo:fr?null:grupo,cobertura:p.tercerizado?'Días de nómina':fr?'Por demanda':grupo?'Base':i<p.base+p.reserva?'Reserva':'Relevo',
    salario:fr?p.baseServicio:incOp?.salario??base,hora:esTon?null:fr?p.baseServicio/p.horasMes:(incOp?.hora??p.horaBase),tarifa:fr?fr.valor:tarifa,unidad,origen:fr?fr.origen:origen,
    fuenteBasico:fr?p.fuenteBase:incOp?.origen||(!externo?p.origenPlanta||'Planta':esTon?'Por tonelada':'Estimación por cargo'),
    costoIncluido:incOp?.costoPersona??null,brutoIncluido:incOp?incOp.bruto/n:null,cantidad:cantidad===null?null:cantidad/n,
    jornales:esTon?null:(p.jornalesFacturados??p.jornales)/n,horas:esTon?null:p.horasCubiertas/n,he:esTon||fr?null:(incOp?.extras??p.extraHorasPlan)/n,
    basico:detalle('basico'),auxilio:detalle('auxilio'),nocturno:detalle('nocturno'),festivo:detalle('festivo'),
    extraDia:detalle('extraDia'),extraNoche:detalle('extraNoche'),horasED:detalle('horasED'),horasEN:detalle('horasEN'),
    hNocturnasOrd:detalle('hNocturnasOrd'),hFestivas:detalle('hFestivas'),
    extras:detalle('extras'),aportes:detalle('aportes'),prestaciones:detalle('prestaciones'),vacaciones:detalle('vacaciones'),dotacion:detalle('dotacion'),
    propia:externo?0:costo/n,contrato:externo?valor-ret/n:0,retenido:ret/n,total:valor,refPropio:esTon||fr?null:p.costoPropio/n,
    nota:fr?'Puesto por franja, puede cambiar la persona. '+(p.tercerizado?'Se facturan '+p.diasFacturados+' días de nómina. ':'Se valoran los días activos. ')+(fr.soporte?'Soporte '+fr.soporte:''):inc?'Operador cubierto. El costo laboral calculado es informativo y ya está dentro del paquete.':esTon?'Puesto diario equivalente. Se paga la producción.':
      externo?'Importe asignado al servicio. El proveedor liquida su nómina.':'Salario y cargas de planta. Promedio del cargo con relevos.'});
  }
 }
 const sum=(k:string)=>lineas.reduce((s,r)=>s+r[k],0);
 const contar=(t:string)=>lineas.filter(r=>r.tipo===t).length;
 const propios=contar('Propio'),incluidos=contar('Incluido'),terceros=contar('Tercero');
 const total=sum('total'),nomina=sum('propia'),retenido=sum('retenido'),servicios=sum('contrato');
 const fueraPersonal=f.equipos.reduce((s:number,x:any)=>{
  const a=x.paq;
  return s+a.total-a.operador-a.nominaRetenida-a.detalleAdministracion.operador;
 },0)+f.movilidad+(f.transportePersonal?.costo??0)+(f.costoAdm??0);
 const gg=f.labores.reduce((s:number,x:any)=>s+x.gg,0);
 const dif=f.costo-(total+fueraPersonal+gg);
 if(!Number.isFinite(dif)||Math.abs(dif)>.01||Math.abs(nomina+servicios+retenido-total)>.01)throw Error('Revisá la conciliación de personal de '+f.id);
 return {lineas,propios,terceros,incluidos,total,nomina,retenido,servicios,fueraPersonal,gg,diferencia:Math.round(dif*100)/100||0};
}

export function configuracion14(e:any,id:string){
 const v=e.frentes?.[id]||{};
 const d={...e,...v,frenteJornal:id,basePorApoyo:{...e.basePorApoyo,...v.basePorApoyo},salarios:{...e.salarios,...v.salarios},margenJornal:{...e.margenJornal,...v.margenJornal},preciosJornal:{} as any};
 for(const k of ['C1','C3','C16','C10'])d.preciosJornal[k]={...e.preciosJornal?.[k],...v.preciosJornal?.[k]};
 return d;
}
// Un cambio de contratación se evalúa con el mismo volumen y precio de venta.
// Una nueva cotización del piso cambiaría el denominador y ocultaría el ahorro.
export function recomendacionesApoyo14(plan:any,f:any){
 const e={...configuracion14(plan.entrada,f.id),turno:f.turno};
 const ingreso=e.tarifas==='Rentable'?f.ingresoMeta:f.ingreso;
 const proyectar=(delta:number)=>({
   delta,utilidad:ingreso-f.costo+delta,margen:ingreso>0?(ingreso-f.costo+delta)/ingreso:null,
   pp:ingreso>0?100*delta/ingreso:null,costoFrente:f.costo-delta,
   piso:f.toneladas>0?(f.costo-delta)/f.toneladas/(1-e.meta):null});
 const alternativa=(g:any)=>(g.tercerizado?'Tercerizado':g.externo?'Por jornal':'Propio')+' · '+g.hTurno+' h';
 const filas=(Object.keys(cargosComparables14) as Array<keyof typeof cargosComparables14>).map(id=>{
  const titulo=cargosComparables14[id],p=f.personal.find((x:any)=>x.cargoId===id);
  if(!p?.puestos)return {id,titulo,puestos:0,actual:'',actualTotal:0,opciones:[],mejor:null,economica:null,comparacion:null,
    estado:id==='C16'&&f.modo==='Mecanizado'?'No aplica en mecanizado':id==='C16'?'Sin recogedores asignados':'Sin puestos asignados',...proyectar(0)};
  const comparacion=compararApoyo14(e,id,p.puestos);
  const opciones=comparacion.alternativas.map(a=>{
   const g=a.g,activo=p.hTurno===g.hTurno&&p.externo===g.externo;
   const precio=g.externo?(g.jornalCotizado?g.fuenteServicio||'Oferta registrada':'Estimación · validar precio'):'Nómina con relevos';
   const motivo=g.externo&&!g.jornalApto?'Revisar precio por franja':g.hTurno===12?'Validar relevos de 12 h':
      !g.externo&&!g.aprobable?'Revisar cobertura de planta':'';
   return {...a,activo,precio,motivo,nombre:alternativa(g),...proyectar((p.costo-a.costo)*(1+plan.per.ggPct)),directo:a.costo};
  });
  // Los empates conservan el presupuesto. Una oferta insuficiente no es un ahorro.
  const orden=opciones.filter(a=>!a.g.externo||a.g.jornalApto).sort((a,b)=>Math.abs(a.total-b.total)>.005?a.total-b.total:Number(b.activo)-Number(a.activo));
  // Cambiar un vínculo conserva el esquema del frente. Una alternativa con otra
  // duración exige volver a dimensionar el turno del resto del frente.
  const mejor=orden.find(a=>a.g.hTurno===p.hTurno&&(!a.motivo||a.g.hTurno===12))||null,economica=orden.find(a=>a.g.hTurno===12||f.comparacionTurnos?.find((t:any)=>t.turno==='3x8')?.transportePersonal?.permitida!==false)||null;
  const estado=!mejor?'Revisar cobertura':(mejor.activo?'Mantener':'Evaluar cambio')+
    (mejor.g.externo&&!mejor.g.jornalCotizado?' · confirmar tarifa':'')+(mejor.g.hTurno===12?' · validar relevos':'');
  return {id,titulo,puestos:p.puestos,actual:alternativa(p),comparacion,opciones,mejor,economica,estado,
   actualTotal:p.costo*(1+plan.per.ggPct),...proyectar(mejor?.delta||0)};
 });
 return {filas,ingreso,actual:proyectar(0),conjunto:proyectar(filas.reduce((s,x)=>s+x.delta,0)),meta:e.meta,
  precio:e.tarifas==='Rentable'?'piso cotizado del plan':e.tarifas==='Ingresar'?'tarifa ingresada':'referencia del ingenio'};
}
// El presupuesto muestra las modalidades elegidas. Las otras tres posibilidades
// de cada apoyo se exportan aparte y nunca se acumulan con el costo ejecutable.
export function jornalesPlan14(plan:any,f:any,sim=recomendacionesApoyo14(plan,f)){
 const e=configuracion14(plan.entrada,f.id);
 const filas=[];
 for(const p of f.personal){
  if(!p.jornales)continue;
  const r=sim.filas.find(x=>x.id===p.cargoId);
  if(r){
   const actual=r.opciones.find(z=>z.activo)?.mes;
   if(!actual||Math.abs(actual.total-p.costo)>Math.max(.005,p.costo*1e-12))throw Error('Revisá el vínculo de '+p.nombre+'.');
   filas.push({...actual,nombre:r.titulo,apoyo:true});
  }else if(!p.externo){
   const m=proyeccionMensual14(p,guia14(e,p.cargoId),plan.per);
   filas.push({...m,apoyo:false});
  }
 }
 return filas;
}
export function sabana14(plan:any,extra:any={},escenario='Plan actual'){
 const b:Record<string,(string|number)[][]>={};
 const hoja=(nombre:string,c:string)=>{
  const h=c.split('|'),t=b[nombre]=[h] as (string|number)[][];
  return (...r:any[])=>{
   if(r.length!==h.length)throw Error('Revisá las columnas de '+nombre+' '+r.length+' / '+h.length);
   if(t.length>=1048576)throw Error('La sábana supera el límite de Excel. Filtrá por frente.');
   t.push(r.map(x=>x??''));
  };
 };
 const resumen=hoja('Resumen de personal','Frente|Escenario|Turno|Plazas propias|Plazas por servicio|Plazas incluidas|Plazas totales|Planta COP|Servicios de personal COP|Planta retenida COP|Costo personal COP|Equipos sin personal separado y movilidad COP|GG COP|Total frente COP|Diferencia COP|Días activos|Días pagados|t/día|Meta %|Corteros por t en servicios');
 const d=plan.entrada.dias,per=plan.per;
 const puesto=hoja('Un puesto por turno','Frente|Cargo|Jornada h|Franja|Básico COP/mes|Hora inicial COP|Días|Hábiles|Festivos completos|Festivo hasta medianoche|Festivo desde medianoche|Jornales|Horas|Devengo del período COP|Cargas y auxilio COP|Utilidad guía COP|Total sugerido COP|Precio medio por jornal COP|Costo medio por día COP|Costo período COP|Uso');
 const calendario=hoja('Calendario de turnos','Proyección|Fecha operativa 06 h|Estado|Descanso|Festivo|Divisor h|Recargo descanso %|Fecha después de 00 h|Descanso siguiente|Festivo siguiente|Divisor siguiente h|Recargo siguiente %|Horas festivas de 24 h');
 const fichas=[12,8].map(h=>hoja('Jornadas '+h+' h','Frente|Cargo|Franja|Fecha civil|Salario mensual COP|Día base COP|Hora base COP|Ord. día h|Ord. noche h|Extra día h|Extra noche h|Horas con descanso o festivo|Devengo bruto COP|Auxilio COP|Aportes COP|Prestaciones COP|Vacaciones COP|Dotación COP|Costo empresa COP|Utilidad sobre costo %|Utilidad COP|Jornal sugerido COP|Días de este tipo|Devengo por puesto COP|Sugerido por puesto COP|Precio con oferta o guía COP|Importe con oferta o guía COP|Uso en el frente'));
 const tramos=hoja('Horas valorizadas','Frente|Cargo|Duración h|Franja|Fecha civil|Desde|Hasta|Concepto|Horas|Hora base COP|Extra o nocturno %|Descanso %|Precio hora COP|Devengo tramo COP|Fechas de inicio');
 const demanda=hoja('Demanda mensual','Frente|Cargo|Modalidad|Turno h|Franja|Clase|Días de este tipo|Puestos simultáneos|Jornales del frente|Horas del frente|Salario base COP|Bruto por jornal COP|Devengo de 1 puesto COP|Devengo equivalente total COP|Costo empresa por jornal COP|Utilidad sugerida COP|Guía por jornal COP|Precio o equivalente COP|Costo adicional servicio COP|Origen|Fechas de inicio');
 const ops=hoja('Equipos y operadores','Frente|Equipo|Paquete|Unidades|Horas de uso|Cargo|Operador|Salario mensual COP|Fuente de básico|Guía por hora COP|Tarifa externa COP/h|Operador propio COP|Operador contratado separado COP|Nómina conservada COP|Referencia dentro del paquete por uso COP|Cobro del paquete solo máquina o integral COP|Costo equipo total con operador COP');
 const tec=hoja('Taller por oficio','Frente|Equipo|Paquete|Especialidad|Cobertura|Unidades|Horas motor|Eventos PM|h por rutina|h correctivas por mil|Horas preventivas|Horas correctivas|Horas totales|Guía COP/h|Precio técnico COP/h|Origen del costo|Costo de referencia COP|Nómina fija distribuida COP|Cobro externo COP|Incluido estimado COP');
 const staffT=hoja('Personal de taller','Frente|Oficio|Personas fijas|Capacidad h|Demanda propia h|Saldo h|Costo fijo COP|Fijo asignado COP|Fijo sin asignar COP|Horas tercerizadas|Costo adicional COP|Horas incluidas|Estimado incluido COP|Cobertura');
 const cal=plan.per.calCATE;
 if(cal)for(const a of cal.diasMes.slice(0,-1)){
  const z=cal.diasMes[a.n];
  calendario(cal.mes,a.fecha,a.activo?'Activo':'Sin caña',a.des?'Sí':'No',a.feriado,a.divisor,100*a.recargo,z.fecha,z.des?'Sí':'No',z.feriado,z.divisor,100*z.recargo,(a.f?18:0)+(z.f?6:0));
 }else calendario('Promedio del período','',d+' días','','',per.horasOrdinariasMes,100*per.dominicalFestivo,'','','','','',per.pctDominicalFestivo*24);
 const fila=hoja('Sábana de personal','Frente|ID plaza|Cargo|Vínculo|Cómo se cubre|Nombre registrado|Costo asignado COP|Tarifa|Unidad de tarifa|Base mensual o referencia COP|Valor hora base COP|Cobertura|Grupo base|Puesto|Esquema|Jornales medios|Horas cubiertas medias|HE medias|Cantidad remunerada media|Labor|Paquete|Equipo|ID equipo base|Serie|Proveedor|Fuente tarifa|Documento registrado|Básico nómina COP|Auxilio COP|Nocturno COP|Descanso y festivo COP|Extras COP|Aportes COP|Prestaciones COP|Vacaciones COP|Dotación COP|Planta COP|Servicio COP|Retenido COP|Equivalente propio COP|Día activo COP|7 días activos COP|15 días activos COP|Hora cubierta COP|% costo del frente|Criterio|Escenario|Fuente del básico|Bruto proyectado incluido COP|Costo con cargas incluido COP');
 const integrales=hoja('Operadores integrales','Frente|Equipo|Paquete|Cargo|Proveedor|Plazas|Básico por persona COP/mes|Fuente del básico|Bruto por persona COP|Costo por persona COP|Costo operadores COP|Importe del paquete COP|Disponible para otros rubros COP|% de la tarifa en operadores|Unidad|Precio del paquete COP|Parte laboral por unidad COP|Resto por unidad COP|Tipo de precio|Control|Escenario|h máquina|h de cobertura|% tiempo de máquina|Nómina si se comparte COP|Saldo si se comparte COP');
 const incPlaza=hoja('Detalle dentro del paquete','Frente|Plaza|Cargo|Equipo|Paquete|Proveedor|Fuente del básico|Salario mensual COP|Hora base COP|Básico del periodo COP|Recargo noche COP|Extras día COP|Extras noche COP|Festivos COP|Bruto COP|Auxilio COP|Aportes COP|Prestaciones COP|Vacaciones COP|Dotación COP|Costo dentro de tarifa COP|Control COP|Escenario');
 const apoyos=hoja('Vínculos de apoyo','Frente|Cargo|Vínculo elegido|Proveedor|Puestos por turno|Turnos día|Días base de cobro|Jornales|Tarifa media COP|Fuente|Costo externo COP|Costo propio COP|Ahorro al tercerizar COP|Costo elegido COP|Escenario');
 const precios=hoja('Jornales por franja','Frente|Cargo|Turno|Base mensual COP|Hora base COP|Día civil|Ordinarias día h|Ordinarias noche h|HE día h|HE noche h|Festivas h|Base ordinaria COP|Noche COP|HE día COP|HE noche COP|Festivo COP|Devengado COP|Auxilio COP|Aportes COP|Prestaciones COP|Vacaciones COP|Dotación COP|Costo guía COP|Margen tercero %|Sugerido COP|Precio externo COP|Promedio turno COP|Turnos del periodo|Servicio periodo COP|Escenario');
 const nom=hoja('Detalle de planta','Frente|Plaza|Nombre|Cargo|Base del periodo COP|h noche ordinaria|Recargo noche COP|h HE día|HE día COP|h HE noche|HE noche COP|h descanso o festivo|Recargo festivo COP|Devengado COP|Auxilio COP|Salud COP|Pensión COP|ARL COP|Caja COP|ICBF COP|SENA COP|Cesantías COP|Intereses COP|Prima COP|Vacaciones COP|Dotación COP|Costo empleador COP|Control COP|Escenario');
 const diario=hoja('Del salario al jornal','Frente|Cargo|Franja|Básico mes COP|Día salarial COP|Divisor mes h|Ord. día COP/h|Ord. noche COP/h|Extra día COP/h|Extra noche COP/h|Ord. día festivo COP/h|Ord. noche festivo COP/h|Extra día festivo COP/h|Extra noche festivo COP/h|Horas ordinarias|Horas extra|Bruto hábil COP|Bruto festivo desde 00 h COP|Bruto todo festivo COP|Cargas hábil COP|Costo empresa hábil COP|Adicional proveedor %|Sugerido hábil COP|Precio externo hábil COP|Precio externo festivo COP|Precio ponderado COP|Días base de cobro|1 puesto en la franja COP|Esquema del frente|Límite diario de extras|Escenario');
 const factura=hoja('Facturación de apoyos','Frente|Cargo|Modalidad|Puestos por turno|Turnos por día|Días activos|Días de nómina|Días facturados|Turnos operativos|Jornales facturados|Jornales sin actividad|Promedio COP por jornal|Costo sin actividad COP|Costo directo COP|GG COP|Costo con GG COP|Base mensual COP|Escenario');
 const porTurno=hoja('Jornales por demanda','Frente|Cargo|Proveedor|Franja|Horas por jornal|Puestos simultáneos|Días activos|Jornales periodo|Horas cubiertas|COP por jornal|Costo día activo COP|Costo periodo COP|Días sin actividad|Costo inactivo COP|Origen del precio|Soporte|Básico de comparación COP|Fuente de la base|Escenario');
 const pagos=hoja('Precios documentados','Frente|Cargo|Franja|Concepto o documento|Cantidad pagada|Valor pagado COP|COP por jornal|Escenario');
 const conciliacion=hoja('Control de jornales','Frente|Servicio|Puestos por turno|Turnos por día|Jornales día|Días activos|Jornales totales|Cobertura por día h|Costo periodo COP|Costo en sábana COP|Control COP|Días inactivos|Importe inactivo COP|Escenario');
 const vias=hoja('Guardavías 8 y 12 h','Frente|Vínculo|Turno h|Puestos|Personas en planta|Turnos por día|Turnos cubiertos|Horas de cobertura|Básico mensual COP|Costo directo COP|Generales COP|Total COP|COP por hora|COP por día activo|COP por puesto|COP por turno|Uso|Escenario');
 const periodo=hoja('Jornales del mes','Frente|Cargo|Vínculo|Uso|Mes|Días activos|Días base nómina|Puestos|Horas por turno|Plantilla|Base mensual COP|Jornales día o mañana|Promedio día o mañana COP|Jornales tarde|Promedio tarde COP|Jornales noche|Promedio noche COP|Jornales del mes|Promedio ponderado COP|Costo por puesto COP|Costo por día activo COP|Devengo planta del mes COP|Costo directo COP|Costo con GG COP|Fuente|Escenario');
 const franjaMes=hoja('Costo por franja','Frente|Cargo|Vínculo|Uso|Mes|Franja|Calendario|Jornales|Horas cubiertas|Horas festivas|Devengo propio por turno COP|Fijo propio por turno COP|Variable propio por turno COP|Costo unitario COP|Subtotal COP|Promedio franja COP|Fechas de inicio|Fuente|Escenario');
 const sugerencias=hoja('Decisión de apoyos','Frente|Cargo|Puestos por turno|Actual|Actual con GG COP|Recomendación|Alternativa con GG COP|Variación utilidad COP|Ingreso fijo COP|Utilidad actual COP|Utilidad proyectada COP|Margen actual %|Margen proyectado %|Variación pp|Piso nuevo COP/t|Estado|Escenario');
 const opcionesApoyo=hoja('Opciones de apoyo','Frente|Cargo|Vínculo y jornada|Puestos|Horas cubiertas|Jornales|Personas propias|Básico COP|Directo COP|GG COP|Total con GG COP|COP por hora|COP por día|COP por turno|COP por puesto|Variación utilidad COP|Utilidad proyectada COP|Margen proyectado %|Variación pp|Precio|Validación|Escenario');
 const rubrosApoyo=hoja('Rubros de apoyo','Frente|Cargo|Concepto|Propio 8 h COP|Contratista 8 h COP|Propio 12 h COP|Contratista 12 h COP|Escenario');
 const costosVia=hoja('Rubros guardavías','Frente|Concepto|Propio 8 h COP|Contratista 8 h COP|Propio 12 h COP|Contratista 12 h COP|Escenario');
 const reglas=hoja('Criterios de nómina','Escenario|Parámetro|Valor|Unidad y alcance');
 const nota=(k:string,v:any,txt:string)=>reglas(escenario,k,v,txt);
 for(const x of plan.entrada.soportesJornal||[])pagos(x.frente,CARGOS_BASE.find(c=>c.id===x.cargo)?.nombre,x.franja,x.soporte,x.cantidad,x.importe,x.importe/x.cantidad,escenario);
 nota('Guardavías 8 y 12 h','Comparativo','Solo una alternativa por frente entra en el plan. Rubros guardavías suma el costo directo. Si hay cotización, el ajuste al precio aplicado reemplaza el cálculo guía del servicio. Las 12 h son una simulación de costos y requieren revisión de relevos.');
 nota('Proyecto',plan.entrada.nombre,'Presupuesto de personal antes de gastos generales');
 nota('Destino',plan.ingenio.nombre,plan.entrada.municipios.join(', '));
 nota('Escenario',plan.entrada.t,'t por día solicitadas. Cada escenario se analiza por separado.');
 nota('Un puesto por turno','Lectura','Cobertura 24 h suma las franjas del mismo esquema. No acumular con las filas de detalle. Para las jornadas contratadas por horas, planta e integrales consultá Demanda mensual y Equipos y operadores.');
 nota('Calendario de turnos','Lectura','El día de operación inicia a las 06 h. El recargo después de las 00 h corresponde a la fecha siguiente.');
 nota('Jornadas 12 h','Lectura','Dos turnos. Cada fila valora una franja de un solo puesto y separa los cambios de día civil.');
 nota('Jornadas 8 h','Lectura','Tres turnos. Comparación de un puesto por franja. Evitá sumar los dos modelos.');
 nota('Horas valorizadas','Lectura','Cada hora suma el recargo aplicable y el de descanso si corresponde. La extra nocturna ya incluye su propio incremento.');
 nota('Facturación de apoyos','Costo directo y gastos generales','Por jornal se cobran las fechas activas. Tercerizado usa los días pagados al promedio de cada franja. El importe sin actividad ya forma parte del costo directo. Planta se registra solo como nómina.');
 nota('Demanda mensual','Lectura','Puestos por días de cada tipo. Planta e incluidos tienen precio informativo. El operador externo se prorratea por horas de uso.');
 nota('Equipos y operadores','Lectura','La estimación del operador incluido pertenece al precio del paquete. El costo total incluye el cobro separado solo si aplica.');
 nota('Taller por oficio','Lectura','Preventivo por rutina y correctivo por mil horas. El taller incluido tiene costo incremental cero. El fijo se reparte por oficio.');
 nota('Personal de taller','Lectura','Costo fijo y capacidad por oficio. Las horas externas e incluidas se informan separadas de la demanda de la planta.');
 nota('Utilidad','Porcentaje sobre el costo empresa','Se suma una vez antes de redondear al peso superior. Una cotización completa prevalece sobre la estimación.');
 nota('Salario mínimo',per.smmlv,'COP mensuales. El salario del proveedor es una referencia.');
 nota('Auxilio de transporte',per.auxilioTransporte,'COP al mes, sujeto a elegibilidad. No aumenta la hora base.');
 nota('Divisor',per.horasOrdinariasMes,'h al mes. Costo guía por jornada según las horas cubiertas.');
 nota('Jornada máxima configurada',plan.entrada.semana,'h por semana. El plan distribuye horas entre plazas. Verificar descansos.');
 nota('Recargo nocturno',100*per.recargoNocturno,'% de 19 a 06 h, únicamente en horas ordinarias');
 nota('Extra diurna',100*per.horaExtraDiurna,'% adicional al valor hora');
 nota('Extra nocturna',100*per.horaExtraNocturna,'% adicional. No se acumula el recargo nocturno ordinario.');
 nota('Descanso o festivo',100*per.dominicalFestivo,'% por hora civil sin duplicar coincidencias');
 nota('Peso proyectado',100*per.pctDominicalFestivo,'% de horas de descanso y festivos. Ajustar contra el calendario real.');
 nota('Cobertura de 12 h','Presupuesto de servicio','Una franja cubierta puede involucrar relevos. En la programación individual se revisan por separado jornada y horas extra.');
 nota('Día salarial','Básico / 30','Cálculo del valor diario, no implica 30 días de trabajo. La hora base excluye el auxilio.');
 nota('Jornada de apoyo','42 h en seis días = 7 h','Se usa el pacto configurado para cada jornada. Las cifras de cada franja son alternativas, sumar solo las activas.');
 nota('Apoyos por turno','Costo del proveedor','El adicional se aplica solo si se indica. No se suma una segunda vez sobre el precio ofertado.');
 nota('Jornal por servicio','Estimación','Se pondera por turnos activos. La oferta del proveedor prevalece si se ingresa.');
 nota('Cobertura por demanda','Un jornal por puesto y franja','La persona puede cambiar cada día. No se presupuestan relevos, recargos ni nómina por fuera del precio integral del servicio. Los días sin actividad cuestan cero por este rubro.');
 nota('Precios de servicio','Orden de aplicación','Oferta por horario, oferta única, importe histórico por jornal, estimación salarial. El histórico se pondera por cantidad para el mismo cargo, tramo horario y ámbito.');
 if(plan.frentes.some((x:any)=>configuracion14(plan.entrada,x.id).baseJornal==='Transporte')){
  nota('Modelo de Transporte 2026','ESCENARIO BASE · F72 y F73','Básico de guardavías y ayudantes de cosecha de 2.000.000 COP. El componente mixto E72:E73 y el costo empresa G72:G73 no se acumulan sobre recargos calculados.');
  nota('Referencia de recogedores','Maestro CATE · 02_PERSONAL_COSTOS · F19','Homologación con ayudante de cosecha, pendiente de confirmar en oferta. Un básico ingresado prevalece.');
 }
 nota('Asignación','Costo medio','La planta incluye reservas y relevos. La cuadrilla por t se expresa en puestos diarios y el apoyo por demanda en puestos por turno.');
 nota('Incluidos','Sin doble cobro','El precio del paquete se informa como referencia. La nómina retenida se muestra aparte.');
 nota('Básico de tercero','Informado o estimado','Se toma el básico mensual que se ingresa para el paquete. Si falta se usa el del cargo. Las cargas y el reparto por plaza se proyectan con las reglas del frente.');
 nota('Dedicación','Dos supuestos alternativos','La base supone operadores dedicados. Si el proveedor los comparte, la comparación distribuye ese costo según horas de máquina sobre horas cubiertas, hasta 100 %. El salario no cambia.');
 nota('Saldo del paquete','Antes de otros rubros','Resta la nómina simulada al precio del proveedor. Debe cubrir los demás conceptos contratados y el margen del tercero.');
 nota('Base legal','Ley 2466 de 2025, arts. 10–14','https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=260676');
 nota('Cálculo de jornada','CST arts. 160, 161, 168 y 179','https://normograma.mintic.gov.co/mintic/compilacion/docs/codigo_sustantivo_trabajo.htm');
 for(const f of plan.frentes){
  const a=personal14(f,extra),e=configuracion14(plan.entrada,f.id);
  // Las alternativas se comparan para la cantidad de puestos del frente elegido.
  const sim=recomendacionesApoyo14(plan,f);
  const agregarMes=(m:ReturnType<typeof proyeccionMensual14>,estado:string)=>{
   const buscar=(k:string)=>m.franjas.find(z=>z.id.startsWith(k));
   const dia=buscar('D'),tarde=buscar('T'),noche=buscar('N');
   periodo(f.id,m.nombre,m.tipo,estado,m.mes,m.dias,m.pagados,m.puestos,m.horas,m.plantilla,m.salario,
    dia?.cantidad,dia?.medio,tarde?.cantidad,tarde?.medio,noche?.cantidad,noche?.medio,
    m.jornales,m.medio,m.porPuesto,m.dia,m.devengado,m.total,m.conGG,m.fuente,escenario);
   for(const v of m.franjas)for(const x of v.bloques)
    franjaMes(f.id,m.nombre,m.tipo,estado,m.mes,v.nombre,x.clase,x.cant,x.clase.startsWith('Disponibilidad')||x.clase.startsWith('Ajuste')?0:x.cant*m.horas,x.horasFestivas,x.devengado,
     x.fijo,x.recargos,x.unitario,x.importe,v.medio,x.fechas.join(' · ')||(x.origen==='Promedio pactado por franja'?'Sin actividad':'Promedio'),x.origen,escenario);
  };
  const demandados=jornalesPlan14(plan,f,sim);
  for(const r of sim.filas){
   const actual=demandados.find(m=>m.cargoId===r.id);
   if(actual){
    agregarMes(actual,'Presupuestado');
    const propio=actual.tipo==='Propio';
    factura(f.id,r.titulo,propio?'Propio':actual.tercerizado?'Contratista · Tercerizado':'Contratista · Por jornal',r.puestos,
      actual.turnos,e.dias,e.pagados,propio?null:actual.diasFacturados,actual.jornalesOperativos,propio?0:actual.jornales,
      actual.jornalesSinActividad,propio?null:actual.medio,actual.costoSinActividad,actual.total,actual.conGG-actual.total,actual.conGG,actual.salario,escenario);
   }else factura(f.id,r.titulo,r.estado,0,0,e.dias,e.pagados,0,0,0,0,null,0,0,0,0,null,escenario);
   if(!actual)periodo(f.id,r.titulo,r.estado,'Sin demanda',e.mesJornal||'Promedio',e.dias,e.pagados,0,f.guardia.hTurno,0,null,0,null,0,null,0,null,0,null,0,0,null,0,0,r.estado,escenario);
  }
  for(const m of demandados.filter(x=>!x.apoyo))agregarMes(m,'Presupuestado');
  for(const r of sim.filas)for(const z of r.opciones)if(!z.activo)
    agregarMes({...z.mes,nombre:r.titulo},z===r.mejor?'Sugerido · no sumar':'Comparación · no sumar');
  const pc=(x:number|null)=>x==null?null:x*100;
  for(const r of sim.filas){
   sugerencias(f.id,r.titulo,r.puestos,r.actual,r.actualTotal,r.mejor?.nombre,r.mejor?.total,r.delta,sim.ingreso,sim.actual.utilidad,r.utilidad,
    pc(sim.actual.margen),pc(r.margen),r.pp,r.piso,r.estado,escenario);
   for(const z of r.opciones)opcionesApoyo(f.id,r.titulo,z.nombre,r.puestos,z.g.horasCubiertas,z.mes.jornales,z.g.externo?null:z.g.plantilla,
     z.g.externo?z.g.baseServicio:z.g.salario,z.directo,z.gg,z.total,z.hora,z.porDia,z.jornal,z.porPuesto,z.delta,z.utilidad,pc(z.margen),z.pp,z.precio,
     [z.activo?'Presupuestado':'',z===r.mejor?'Sugerido':'',z===r.economica?'Menor costo entre jornadas':'',z.motivo].filter(Boolean).join(' · '),escenario);
   if(r.comparacion)for(const k of Object.keys(r.opciones[0].desglose))rubrosApoyo(f.id,r.titulo,k,...r.opciones.map(z=>z.desglose[k]),escenario);
  }
  const tot=sim.conjunto;
  sugerencias(f.id,'Conjunto del frente',null,null,null,null,null,tot.delta,sim.ingreso,sim.actual.utilidad,tot.utilidad,pc(sim.actual.margen),pc(tot.margen),tot.pp,tot.piso,'Venta fija · '+sim.precio,escenario);
  const cmp=sim.filas[0].comparacion!;
  for(const alt of cmp.alternativas){
   const g=alt.g,activo=f.guardia.hTurno===g.hTurno&&f.guardia.externo===g.externo;
   vias(f.id,g.tercerizado?'Tercerizado':g.externo?'Contratista':'Propio',g.hTurno,cmp.puestos,g.externo?null:g.plantilla,g.turnos,alt.mes.jornales,cmp.horas,
    g.externo?cmp.baseServicio:cmp.basePlanta,alt.costo,alt.gg,alt.total,alt.hora,alt.porDia,alt.porPuesto,alt.jornal,
    activo?'Presupuestado':'Solo comparar',escenario);
  }
  for(const campo of Object.keys(cmp.alternativas[0].desglose))costosVia(f.id,campo,...cmp.alternativas.map(v=>v.desglose[campo]),escenario);
  const resto=especialidades14.filter(id=>!f.personal.some((p:any)=>p.cargoId===id)).map(cargoId=>({cargoId,nombre:tituloCargo14(cargoId),soloGuia:true}));
  for(const p of [...f.personal,...resto]){
   if(clavesApoyo14[p.cargoId]){
    const base=baseApoyo14(e,p.cargoId,!p.externo);
    nota(f.id+' · '+p.nombre,p.tercerizado?'Contratista · Tercerizado':p.externo?'Contratista · Por jornal':'Propio · Nómina mensual',base.fuente+' · '+(p.externo?p.baseServicio??base.salario:p.salario).toLocaleString('es-CO')+' COP/mes. '+(p.externo?'Precio aplicado según '+(p.fuenteServicio||'servicio')+'.':'La estimación por jornal solo sirve para comparar.'));
   }
   const w=p.soloGuia?{filas:[] as any[],modelo:e}:demandaPuesto14(e,f,p);
   const guia=guia14(w.modelo,p.cargoId);
   for(const r of resumenFranja14(guia)){
    const modo=w.filas.find(t=>t.horario===r.h&&(r.completo?w.filas.length&&p.turnos*r.h===24:t.franja===r.franja))?.base;
    puesto(f.id,p.nombre,r.h,r.franja,guia[0].normal.salario,guia[0].normal.hora,r.dias,r.habil,r.festivo,r.antes,r.despues,r.jornales,r.horas,r.bruto,r.cargas,r.utilidad,r.sugerido,r.medio,r.dia,r.valor,modo==='Tercerizado'?'Días operativos · ver Facturación de apoyos':modo==='Por demanda'?'Servicio':modo?'Comparar con '+modo.toLowerCase():'Solo referencia');
   }
   if(p.tercerizado&&p.diasFacturados!==p.dias)for(const x of p.porTurno){
    const delta=p.diasFacturados-p.dias;
    demanda(f.id,p.nombre,'Tercerizado',p.hTurno,x.turno,delta>0?'Disponibilidad sin operación':'Ajuste a mes de nómina',delta,p.puestos,delta*p.puestos,0,p.baseServicio,null,null,null,null,null,null,x.valor,delta*p.puestos*x.valor,'Promedio por franja','Sin horas adicionales');
   }
   for(const z of w.filas)demanda(f.id,p.nombre,z.base,z.horario,z.franja,z.clase,z.veces,z.puestos,z.qty,z.qty*z.horario,z.referencia,z.bruto,z.bruto*z.veces,z.bruto*z.qty,z.empresa,z.utilidad,z.sugerido,z.unit,z.costoAdicional,z.origen,z.fechas.join(', ')||'Promedio');
   for(const r of guia){
    const enUso=w.filas.some(t=>t.franja===r.nombre);
    const casos:any[]=[...r.escenarios];
    for(const [clase,v] of [['Hábil',r.normal],['Festivo completo',r.festivo],['Festivo hasta 00 h',r.soloInicio],['Festivo desde 00 h',r.soloFinal]])
     if(v&&!casos.some(c=>c.clase===clase))casos.push({clase,v,veces:0,fechas:[],aplicado:null});
    const orden=['Hábil','Festivo completo','Festivo hasta 00 h','Festivo desde 00 h'];
    for(const {clase,v,veces,fechas,aplicado} of casos.sort((a,b)=>orden.indexOf(a.clase)-orden.indexOf(b.clase))){
     fichas[r.horas===12?0:1](f.id,p.nombre,r.nombre,clase,v.salario,v.dia,v.hora,v.od,v.on,v.ed,v.en,v.hFestivo,v.devengado,v.auxilio,v.aportes,v.prestaciones,v.vacaciones,v.dotacion,v.costo,r.margen*100,v.utilidad,v.sugerido,veces,veces*v.devengado,veces*v.sugerido,aplicado,veces*aplicado,enUso?w.filas[0].base:'Alternativa');
     for(const z of v.tramos)tramos(f.id,p.nombre,r.horas,r.nombre,clase,z.desde,z.hasta,z.tipo,z.cantidad,z.base,100*z.plus,100*z.desc,z.unit,z.importe,fechas.join(', ')||(veces?'Promedio':'Comparativo'));
    }
   }
  }
  for(const r of f.equipos){
   const p=f.personal.find((x:any)=>x.cargoId===r.personaId),v=p?.integral,k=r.paq;
   ops(f.id,r.tipo,'P'+k.numero,r.unidades,r.horasMes,p?.nombre,v?'Incluido':p?.externo?'Tercero':p?'Propio':'Sin operador dedicado',
    v?.salario??p?.salario,v?.origen??(p?'Cargo':''),p?r.horaGuia:null,p?.externo&&!v?r.horaExterna:null,k.externo?0:k.operador,k.externo?k.operador+k.detalleAdministracion.operador:0,k.nominaRetenida,v?.parteUso,k.maquina,k.total);
  }
  const oficios=especialistas14(f,per);
  for(const z of oficios)tec(f.id,z.tipo,z.paquete,z.nombre,z.vinculo,z.unidades,z.horasMotor,z.eventos,z.pm,z.corr,z.hPM,z.hCorr,z.hh,z.guia,z.tarifa,z.fuente,z.importe,z.fijoEquipo,z.adicional,z.incluido);
  for(const id of especialidades14){
   const r=oficios.filter(z=>z.id===id),t=r[0];if(!t)continue;
   const sum=(key:string,cond=(z:any)=>true)=>r.filter(cond).reduce((a,z)=>a+z[key],0);
   staffT(f.id,t.nombre,t.plaza,t.capacidad,t.demandaInterna,t.capacidad-t.demandaInterna,t.fijo,sum('fijoEquipo'),Math.max(0,t.fijo-sum('fijoEquipo')),sum('hh',z=>['Administrador','Taller externo'].includes(z.vinculo)),sum('adicional'),sum('hh',z=>z.vinculo==='Incluido'),sum('incluido'),t.demandaInterna>t.capacidad?'Requiere refuerzo':'Cubre horas internas');
  }
  resumen(f.id,escenario,f.turno,a.propios,a.terceros,a.incluidos,a.lineas.length,a.nomina,a.servicios,a.retenido,a.total,a.fueraPersonal,a.gg,f.costo,a.diferencia,d,e.pagados,f.t,100*e.meta,f.corteManual?f.flota.corteros:0);
  for(const r of a.lineas)fila(f.id,r.plaza,r.cargo,r.tipo,r.cuenta,r.nombre,r.total,r.tarifa,r.unidad,r.salario,r.hora,r.cobertura,r.grupo,r.puesto,r.bloque,r.jornales,r.horas,r.he,r.cantidad,r.labor,r.paquete,r.equipo,r.ref,r.serie,r.proveedor,r.origen,r.documento,
    r.basico,r.auxilio,r.nocturno,r.festivo,r.extras,r.aportes,r.prestaciones,r.vacaciones,r.dotacion,r.propia,r.contrato,r.retenido,r.refPropio,r.total/d,r.total*Math.min(7,d)/d,r.total*Math.min(15,d)/d,r.horas?r.total/r.horas:null,r.total*100/f.costo,r.nota,escenario,r.fuenteBasico,r.brutoIncluido,r.costoIncluido);
  for (const p of f.personal.filter((p:any)=>p.integral)){
   const s=p.integral,d=s.detalle,h=s.desgloseHoras,n=p.plantilla,lista=a.lineas.filter(r=>r.key===p.cargoId);
   const ctrl=lista.reduce((sum,r)=>sum+r.costoIncluido,0)-s.nomina;
   if(Math.abs(ctrl)>.005||lista.length!==n)throw Error('Revisá la nómina incluida de '+p.nombre);
   integrales(f.id,s.equipo,s.paquete,p.nombre,[...new Set(lista.map(r=>r.proveedor).filter(Boolean))].join(' / '),n,s.salario,s.origen,s.bruto/n,
     s.costoPersona,s.nomina,s.pago,s.resto,s.porcentaje===null?null:s.porcentaje*100,'COP/'+s.unidad,s.precio,s.costoUnidad,
     s.costoUnidad===null?null:s.precio-s.costoUnidad,s.origenPrecio,s.resto<-.005?'Revisar dedicación completa':'Deducir los otros rubros',escenario,s.hMaquina,s.hCobertura,s.fraccion*100,s.parteUso,s.saldoUso);
   for(const r of lista){
    const ctrl=s.costoPersona-(d.basico+d.nocturno+h.extraDia+h.extraNoche+d.festivo+d.auxilio+d.aportes+d.prestaciones+d.vacaciones+d.dotacion)/n;
    if(Math.abs(ctrl)>.005)throw Error('Revisá las cargas incluidas de '+r.plaza);
    incPlaza(f.id,r.plaza,r.cargo,s.equipo,s.paquete,r.proveedor,s.origen,s.salario,s.hora,d.basico/n,d.nocturno/n,h.extraDia/n,h.extraNoche/n,d.festivo/n,
      s.bruto/n,d.auxilio/n,d.aportes/n,d.prestaciones/n,d.vacaciones/n,d.dotacion/n,s.costoPersona,Math.round(ctrl*100)/100,escenario);
   }
  }
  for(const r of a.lineas.filter(x=>x.tipo==='Propio')){
   const dev=r.basico+r.nocturno+r.extraDia+r.extraNoche+r.festivo;
   const ss=[per.saludPct,per.pensionPct,per.arlPct,per.cajaPct,per.icbfPct,per.senaPct].map(x=>x*dev);
   const ps=[per.cesantiasPct,per.interesesCesantiasPct,per.primaPct].map(x=>x*(dev+r.auxilio));
   const delta=r.total-dev-r.auxilio-r.vacaciones-r.dotacion-[...ss,...ps].reduce((s,x)=>s+x,0);
   if(Math.abs(delta)>.005)throw Error('Validá el desglose de nómina de '+r.plaza);
   nom(f.id,r.plaza,r.nombre,r.cargo,r.basico,r.hNocturnasOrd,r.nocturno,r.horasED,r.extraDia,r.horasEN,r.extraNoche,r.hFestivas,r.festivo,dev,r.auxilio,...ss,...ps,r.vacaciones,r.dotacion,r.total,Math.round(delta*100)/100,escenario);
  }
  for(const p of f.personal.filter((x:any)=>x.porDemanda)){
   let total=0;
   for(const fr of p.porTurno){
    const cant=p.puestos*d;
    porTurno(f.id,p.nombre,p.proveedor||'',fr.turno,p.hTurno,p.puestos,d,cant,cant*p.hTurno,fr.valor,fr.valor*p.puestos,fr.costo,f.porDemanda.inactivos,0,fr.origen,fr.soporte,p.baseServicio,p.fuenteBase,escenario);
    total+=fr.costo;
   }
   const fichas=a.lineas.filter(r=>r.key===p.cargoId),asignado=fichas.reduce((s,r)=>s+r.total,0);
   if(Math.abs(asignado-total)>.005||Math.abs(p.costo-total)>.005||fichas.length!==p.activosDia)throw Error('Revisá los jornales de '+p.nombre);
   conciliacion(f.id,p.nombre,p.puestos,p.turnos,p.activosDia,d,p.jornales,p.turnos*p.hTurno,total,asignado,Math.round((asignado-total)*100)/100,f.porDemanda.inactivos,0,escenario);
  }
  for(const p of f.personal.filter((x:any)=>x.cargoId==='C3'||x.cargoId==='C16'||x.cargoId==='C10'&&x.porTurno||x.cargoId==='C1'&&x.vialPorFranja)){
   apoyos(f.id,p.nombre,p.tercerizado?'Tercerizado':p.externo?'Tercero':'Propio',p.proveedor,p.puestos,p.turnos,p.diasFacturados??d,p.jornalesFacturados??p.jornales,p.jornal,p.fuenteServicio||(p.jornalCotizado?'Ingresado':'Estimado o parcial'),p.costoTercero,p.costoPropio,p.ahorroTercero,p.costo,escenario);
   for(const r of guia14(e,p.cargoId)){
    const activa=p.hTurno===r.horas,v0=r.normal;
    diario(f.id,p.nombre,r.nombre,v0.salario,v0.dia,per.horasOrdinariasMes,...v0.tarifaHora,...r.festivo.tarifaHora,
      v0.od+v0.on,v0.ed+v0.en,v0.devengado,r.soloFinal?.devengado,r.festivo.devengado,v0.costo-v0.devengado,v0.costo,r.margen*100,v0.sugerido,
      r.ord||null,r.fest||null,r.efectivo,p.diasFacturados??d,r.efectivo*(p.diasFacturados??d),activa?'Activo':'Comparativo',p.tercerizado?'Días de nómina':p.porDemanda?'Cobertura por servicio':v0.ed+v0.en>2?'Revisar relevos':'Hasta 2 h',escenario);
    for(const [tipo,v,oferta] of [['Ordinario',r.normal,r.ord],['Festivo completo',r.festivo,r.fest],['Festivo hasta medianoche',r.soloInicio,null],['Festivo desde medianoche',r.soloFinal,null]] as const){
     if(!v)continue;
     const mostrar=activa&&tipo==='Ordinario';
     precios(f.id,p.nombre,r.nombre,v.salario,v.hora,tipo,v.od,v.on,v.ed,v.en,v.hFestivo,v.basico,v.noche,v.extraDia,v.extraNoche,v.festivo,v.devengado,v.auxilio,v.aportes,v.prestaciones,v.vacaciones,v.dotacion,v.costo,r.margen*100,v.sugerido,oferta||null,mostrar?r.efectivo:null,mostrar?p.puestos*d:null,mostrar?p.puestos*d*r.efectivo:null,escenario);
    }
   }
  }
 }
 return b;
}
