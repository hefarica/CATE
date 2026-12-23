/** Tablas de valores de la propuesta. Las unidades se conservan en encabezados.
 * No usa reloj, identificadores aleatorios, datos del navegador o estado del CRM.
 */
import { tablasCiclo14 } from './vistaCiclo14';
import { sabana14 } from './sabana14';
import { organigrama14 } from './organigrama14';
import { estructura14 } from './estructura14';
import { tablasRelevos14 } from './relevos14';
export function tablas13(plan:any,extra:any=plan.datos14?.extra??{}):Record<string,(string|number)[][]> {
  type Cell=string|number;
  const out:Record<string,Cell[][]>={};
  const ok=(v:any):v is number=>typeof v==='number'&&Number.isFinite(v);
  const cell=(v:any):Cell=>ok(v)?v:v==null?'':typeof v==='boolean'?(v?'Sí':'No'):typeof v==='number'?'Sin base':String(v).slice(0,32767);
  const sum=(xs:any[],k:string)=>xs.every(x=>ok(x[k]))?xs.reduce((a,x)=>a+x[k],0):null;
  const div=(x:any,y:any)=>ok(x)&&ok(y)&&y>0?x/y:null;
  const pct=(x:any)=>ok(x)?x*100:null;
  const mm=(x:any)=>div(x,1e6);
  const diff=(x:any,y:any)=>ok(x)&&ok(y)?x-y:null;
  const add=(x:any,y:any)=>ok(x)&&ok(y)?x+y:null;
  const code=(x:any)=>typeof x==='number'?'P'+x:x;
  const sheet=(name:string,labels:string)=>{
    const fields=labels.split('|'), rows:Cell[][]=[fields];
    out[name]=rows;
    return (...values:any[])=>{
      if(values.length!==fields.length)throw new Error('Columnas incompatibles en '+name);
      rows.push(values.map(cell));
    };
  };
  const meta=plan.entrada.meta, d=plan.entrada.dias, list:any[]=plan.frentes;
  const resumen=sheet('Decisión','Indicador|Valor|Unidad o criterio');
  const fr=sheet('Frentes','Frente|Nombre|Modo|Turno|Objetivo t/d|Plan t/d|Tope t/d|Restricción|t/ha|ha del plan|km ida|t periodo|Costo MM|Venta ref. MM|Resultado ref. MM|Margen ref. %|Propuesta COP/t|Venta prop. MM|Utilidad prop. MM|Margen prop. %|PE t/d|Meta t/d|Venta sugerida COP/t|Capital COP|Brecha caja COP|Observaciones');
  const labor=sheet('Labores','Frente|Labor|t frente|Ref. COP/t|Prop. COP/t|Ajuste COP/t|Venta sugerida COP/t|Venta ref. COP|Personal COP|Equipo COP|Taller COP|GG COP|Fijo COP|Variable COP|Costo COP|Costo COP/t|Util. ref. COP|Venta prop. COP|Util. prop. COP|Margen prop. %|Corte contratado COP|Ruta personal COP|Planta administrativa COP');
  const corte=sheet('Corte manual','Frente|Vínculo|Origen del costo|Corteros por jornada|Días con caña|Días del periodo|Días sin caña|t día activo|t periodo|Tarifa ponderada COP/t|Costo medio COP/t|Costo directo día activo COP|Costo directo días sin caña COP|Costo directo periodo COP|Venta ref. corte COP/t');
  const mezcla=sheet('Mezcla de corte','Frente|Tipo de corte|Participación %|Tarifa COP/t|Aporte ponderado COP/t|t día activo|Costo día activo COP|t periodo|Costo periodo COP|Fuente');
  const flete=sheet('Flete por municipio','Frente|Municipio|Origen de km|km ida|Peso %|t día activo|t periodo|Tabla|Desde km|Hasta km|Fuente del tramo|Tramo COP/t|Importe del tramo COP|Criterio|Tarifa aplicada COP/t|Venta día activo COP|Venta periodo COP');
  const comparacion=sheet('Comparación de fletes','Frente|Tabla|t periodo|km ponderados|Desde km|Hasta km|Fuente del tramo medio|Tarifa por km medios COP/t|Venta por km medios COP|Tarifa por municipios COP/t|Venta por municipios COP|Municipios menos km medios COP|Tarifa lineal COP/t|Criterio elegido|Tarifa aplicada COP/t|Venta aplicada COP|Costo transporte COP|Resultado de referencia COP');
  const ventanas=sheet('Costo por ventana','Frente|Nivel|Concepto|Periodo COP|15 días activos COP|7 días activos COP|Día activo COP|Día pagado COP|h operación COP|Costo COP/t');
  const ventana=(id:string,nivel:string,titulo:string,monto:any,horas:any,ton:any)=>{
    const activo=div(monto,d);
    ventanas(id,nivel,titulo,monto,activo==null?'':activo*Math.min(15,d),activo==null?'':activo*Math.min(7,d),activo,div(monto,plan.entrada.pagados),div(monto,horas),div(monto,ton));
  };
  const rutas=sheet('Rutas','Frente|Municipio|km ida|Objetivo t/d|Plan t/d|h ciclo|Viajes por unidad|Viajes diarios|Mulas mín.|Mulas|Tope t/d|h flota/d|h flota periodo|km flota/d');
  const flota=sheet('Demanda','Frente|Clase|Labor|Unidades mín.|Unidades|Nominal t/h|Efectivo t/h|Tope unidad t/d|Tope t/d|Uso %|h unidad/d|h unidad periodo|h flota/d|h flota 7 días|h flota periodo|h flota año¹|t clase|t unidad|Puestos por turno');
  const equipo=sheet('Equipos COP','Frente|Clase|Paquete|Modalidad|Cobertura|Máquina|Operador|Diésel|Preventivo|Correctivo|Otros|Nómina retenida|Tenencia retenida|Fijo|Variable|Total|COP/unidad|COP/h|COP/t|Operador ext.|Taller ext.');
  const mant=sheet('Taller y consumo','Frente|Clase|Galones|gal/h|gal/t|ACPM incluido|Eventos PM|Eventos/ud.|h técnico|Seguro COP|Llantas COP|Administración COP|Adm. operador|Adm. combustible|Adm. taller');
  const pers=sheet('Personal','Frente|ID|Cargo|Externo|Turno|Puestos|Turnos/d|h turno|Grupos|Activos/d|Base|Reserva|Relevos|Planta|h/sem base|h extra/sem base|h/sem con relevos|Salario COP|Costo COP|Rotación');
  const nomina=sheet('Nómina de referencia','Frente|Cargo|Días pagados|Básico|Auxilio|Nocturno|Descanso|Extras|Aportes|Prestaciones|Vacaciones|Dotación|Total COP|Sin relevos COP|h extra sin relevo|h extra con relevo');
  const guard=sheet('Guardavías','Frente|Vínculo|Puestos|Turnos/d|h turno|Días activos|Días pagados|Jornales|Cotizado|Piso guía COP|Sugerido COP|Tope COP|Jornal COP|Planta COP|Tercero COP|Ahorro ext. COP|Costo elegido COP');
  const cruce=sheet('Puestos y jornales','Frente|Esquema|Vínculo|Puestos|Turnos/d|Grupos|h turno|Base|Reserva|Relevos|Planta|Días activos|Días pagados|Jornales|h cubiertas|Jornal COP|Planta COP|Tercero COP|Costo opción COP|Admisible¹|Revisar jornada|Elegida');
  const alt=sheet('Alternativas','Frente|Esquema|Paquete|Guardavías|Vínculo|Costo COP|Piso COP/t|Margen ref. %|Apta técnica|Permite paquete|Cobertura|Paquetes por clase');
  const contratos=sheet('Paquete por clase','Frente|Clase|Paquete|Modalidad|Cobertura|Máquina COP|Operador COP|ACPM COP|PM COP|Correctivo COP|Otros COP|Nómina retenida|Tenencia retenida|Total COP|Válido|Elegido');
  if(Array.isArray(plan.escenarios)){
    const escenario=sheet('Escenarios','Objetivo t/d|Plan t/d|t periodo|Cosechadoras|Camiones|Plazas|Costo MM|Venta ref. MM|Resultado ref. MM|Margen ref. %|Propuesta COP/t|Venta prop. MM|Utilidad prop. MM|Margen prop. %|Estado|Alzadoras|Tractores de cadeneo|Vagones');
    for(const a of plan.escenarios)escenario(a.t,a.servidas,a.toneladas,a.cosechadoras,a.camiones,a.plazasTotales??a.plantilla,mm(a.costo),mm(a.ingreso),mm(a.utilidad),pct(a.margen),a.tarifa??'Sin base',mm(a.ingresoMeta),mm(a.utilidadMeta),pct(div(a.utilidadMeta,a.ingresoMeta)),a.estado,a.alzadoras,a.tractores,a.vagones);
  }
  const control=sheet('Conciliación','Alcance|Comprobación|Valor|Reconstruido|Brecha|Estado');
  const alertas=sheet('Alertas','Alcance|Observación');
  const inputs=sheet('Supuestos','Alcance|Parámetro|Valor');
  const check=(scope:string,title:string,x:any,y:any,eps=.01)=>{
    const delta=diff(x,y);
    control(scope,title,x,y,delta,delta==null?'Sin base':Math.abs(delta)<=eps?'Cuadra':'Revisar');
  };
  const walk=(scope:string,v:any,path='')=>{
    if(v!==null&&typeof v==='object'){
      for(const k of Object.keys(v).sort())walk(scope,v[k],path?path+'.'+k:k);
    }else inputs(scope,path,v);
  };
  const warn=(scope:string,arr:any[])=>{for(const a of new Set(arr??[]))alertas(scope,a);};
  resumen('Proyecto',plan.entrada.nombre,'CATE 14');
  resumen('Ingenio',plan.ingenio?.nombre??plan.entrada.ingenio,'Destino');
  resumen('Rentabilidad mínima',pct(meta),'% sobre ventas');
  resumen('Días activos',d,'Días con caña');
  resumen('Días pagados',plan.entrada.pagados,'Personal de planta');
  resumen('Cantidad solicitada',plan.entrada.t,'t/día');
  resumen('Cantidad programada',div(plan.toneladas,d),'t/día');
  resumen('Volumen',plan.toneladas,'t del periodo');
  resumen('Costo operativo',plan.costo,'COP');
  resumen('Tarifa de referencia',div(plan.ingreso,plan.toneladas),'COP/t');
  resumen('Ventas de referencia',plan.ingreso,'COP');
  resumen('Resultado de referencia',diff(plan.ingreso,plan.costo),'COP');
  resumen('Margen de referencia',pct(div(diff(plan.ingreso,plan.costo),plan.ingreso)),'%');
  resumen('Tarifa propuesta',plan.tarifa,'COP/t');
  resumen('Ventas propuestas',plan.ingresoMeta,'COP');
  resumen('Utilidad propuesta',plan.utilidadMeta,'COP');
  resumen('Margen propuesto',pct(div(plan.utilidadMeta,plan.ingresoMeta)),'% sobre ventas');
  resumen('Estructura',plan.plazasTotales??plan.plantilla,'Plazas de cobertura propias y externas, incluido el corte contratado por tonelada');
  resumen('Capital requerido',plan.capital,'COP');
  resumen('Capital inicial',plan.entrada.capital,'COP');
  resumen('Faltante de caja',plan.brechaCaja,'COP');
  resumen('Cálculos',plan.evaluados,'Evaluaciones de estructura');
  resumen('Lectura financiera',plan.estado,'Validar condiciones antes de aprobar.');
  resumen('Propuesta','Piso técnico','Cubre el margen por labor al volumen realizable.');
  resumen('Venta sugerida','Negociación','Conserva la tarifa si supera el piso técnico.');
  resumen('Admisible¹','Guardavías','Revisar mínimos por puesto, jornada y cotización.');
  resumen('Paquete por clase','Mismo turno','Compara solo la clase, antes de apoyos y GG.');
  resumen('Montos','COP','MM equivale a un millón de COP.');
  resumen('Lectura','Escenario','Confirmar rutas, tarifas, jornadas y contratistas.');
  resumen('Base','Toneladas','Las toneladas por labor o equipo no se suman.');
  resumen('Soportes','Referencia','Nómina y taller desglosan costos ya considerados.');
  resumen('Ventanas','Promedios','El periodo se distribuye sobre días activos o pagados.');
  resumen('Horas','Denominador','Frente y labor usan la ventana operativa del frente.');
  resumen('Horas','Denominador','La clase usa las horas de la flota y el cargo las cubiertas.');
  resumen('Ventanas','Niveles','Solo sumar dentro de un nivel. Los equipos incluyen personal.');
  resumen('Proyección anual¹','Horas','Equivale a doce periodos iguales.');
  resumen('Supuestos','Fracciones','Los campos de corte manual terminados en porcentaje están en escala de 0 a 100. Los demás porcentajes sin % se expresan en fracción.');
  if(list.some(f=>f.modo==='Manual'))resumen('Corte manual','Costo de corteros antes de GG','En planta se prorratea el costo entre días pagados. El servicio externo solo se paga por toneladas. Los apoyos aparecen en Labores.');
  if(list.some(f=>f.corteManual))resumen('Mezcla de corte','Proyección','La participación se aplica a las toneladas realizables. La suma de los aportes en COP/t da la tarifa ponderada.');
  if(list.some(f=>f.flete))resumen('Flete','Venta de transporte','Solo la tarifa aplicada alimenta la venta de referencia. Las tablas y la curva lineal son alternativas. Los costos de máquina figuran en Equipos COP.');
  resumen('Alcance','Valores','Volvé a exportar al modificar el plan en CATE.');
  walk('Proyecto',plan.entrada);walk('Periodo',plan.per);walk('Ingenio',plan.ingenio);
  warn('Proyecto',plan.alertas);
  for(const k of ['toneladas','costo','ingreso','ingresoMeta','utilidadMeta'])check('Proyecto',k,plan[k],sum(list,k));
  for(const f of list){
    const id=f.id,fl=f.flota??{},ts=f.toneladas,util=diff(f.ingreso,f.costo);
    fr(id,f.nombre,f.modo,f.turno,f.t,fl.servidas,fl.capacidad,fl.cuello,f.tHa,div(ts,f.tHa),f.km,ts,mm(f.costo),mm(f.ingreso),mm(util),pct(div(util,f.ingreso)),ts?f.tarifa:'Sin base',mm(f.ingresoMeta),mm(f.utilidadMeta),pct(div(f.utilidadMeta,f.ingresoMeta)),f.pe??'Sin base',f.peMeta??'Sin base',ts?f.tarifaComercial:'Sin base',f.capital,f.brechaCaja,f.alertas?.length??0);
    const horas=(plan.entrada.frentes?.[id]?.horas??plan.entrada.horas)*d;
    ventana(id,'Frente',f.nombre,f.costo,horas,ts);
    warn(id,f.alertas);
    check(id,'Costo fijo y variable',f.costo,add(f.fijo,f.variable));
    check(id,'Resultado propuesto',f.utilidadMeta,diff(f.ingresoMeta,f.costo));
    for(const k of ['costo','ingreso','ingresoMeta','utilidadMeta'])check(id,'Labores · '+k,f[k],sum(f.labores,k));
    check(id,'Equipos con operadores',f.directoEquipo,sum(f.labores,'equipo'));
    check(id,'Planta y terceros',f.plantilla,sum(f.personal,'plantilla'));
    check(id,'Taller y movilidad',sum(f.labores,'taller'),add(f.movilidad,sum(f.personal.filter((p:any)=>['C13','C14','C15'].includes(p.cargoId)),'costo')));
    check(id,'Nómina de apoyo',sum(f.labores,'personal'),sum(f.personal.filter((p:any)=>!p.incluido&&!['C13','C14','C15'].includes(p.cargoId)),'costo'));
    for(const l of f.labores){
      check(id,'Costo de '+l.labor,l.costo,add(add(l.personal,l.equipo),add(add(l.taller,l.gg),(l.servicio??0)+(l.rutaPersonal??0)+(l.administracionPlanta??0))));
      ventana(id,'Labor',l.labor,l.costo,horas,ts);
      labor(id,l.labor,ts,l.referencia,ts?l.propuesta:'Sin base',ts?diff(l.propuesta,l.referencia):'',ts?l.tarifaComercial:'Sin base',l.ingreso,l.personal,l.equipo,l.taller,l.gg,l.fijo,l.variable,l.costo,div(l.costo,ts),diff(l.ingreso,l.costo),l.ingresoMeta,l.utilidadMeta,pct(div(l.utilidadMeta,l.ingresoMeta)),l.servicio??0,l.rutaPersonal??0,l.administracionPlanta??0);
    }
    if(f.modo==='Manual'){
      const c=f.corteManual,lab=f.labores.find((l:any)=>l.labor==='Corte');
      const planta=f.personal.filter((p:any)=>p.cargoId==='C5');
      const origen=c?(c.fuente==='Referencia'?'10_PARAMETROS · E6:H12':'Tarifa ingresada'):'Nómina C5';
      const directo=c?c.costo:sum(planta,'costo'),sinCana=plan.entrada.pagados-d;
      const diario=div(directo,c?d:plan.entrada.pagados),ocioso=c?0:diario==null?null:diario*sinCana;
      corte(id,c?'Contratado por tonelada':'Propio',origen,fl.corteros,d,plan.entrada.pagados,sinCana,div(ts,d),ts,c?.tarifaPonderada,
        div(directo,ts),diario,ocioso,directo,lab?.referencia);
      check(id,'Corteros · periodo',directo,diario==null?null:add(diario*d,ocioso));
      check(id,'Corte · servicio directo',c?.costo??0,lab?.servicio??0);
      if(c){
        for(const z of c.tipos)mezcla(id,z.nombre,z.porcentaje,z.tarifa,z.aporte,z.toneladasDia,z.costoDia,z.toneladas,z.costo,origen);
        check(id,'Corte · corteros en nómina',0,planta.length,0);
        check(id,'Corte · participación %',100,sum(c.tipos,'porcentaje'),1e-8);
        check(id,'Corte · t por jornada',div(ts,d),sum(c.tipos,'toneladasDia'),1e-7);
        check(id,'Corte · t del periodo',ts,sum(c.tipos,'toneladas'),1e-7);
        check(id,'Corte · tarifa ponderada',c.tarifaPonderada,sum(c.tipos,'aporte'),1e-7);
        check(id,'Corte · factura por tipo',lab?.servicio,sum(c.tipos,'costo'));
        check(id,'Corte · costo por tonelaje',lab?.servicio,c.tipos.reduce((s:number,z:any)=>s+z.toneladas*z.tarifa,0));
      }
    }
    if(f.flete){
      const v=f.flete,medio=v.promedio,lab=f.labores.find((l:any)=>l.labor==='Transporte');
      for(const [i,r] of v.filas.entries()){
        flete(id,r.nombre,f.rutas[i]?.origen,r.km,pct(r.proporcion),r.toneladasDia,r.toneladas,v.tabla,r.banda?.desde,r.banda?.hasta,
          r.banda?.fuente??'Fuera de tabla',r.tarifa,r.importe,v.criterio,r.aplicada,div(r.total,d),r.total);
      }
      comparacion(id,v.tabla,ts,v.km,medio?.desde,medio?.hasta,medio?.fuente??'Fuera de tabla',medio?.tarifa,medio?medio.tarifa*ts:null,
        v.ponderada,sum(v.filas,'importe'),v.diferencia,v.lineal,v.criterio,v.activa,v.total,lab?.costo,lab?.utilidad);
      check(id,'Flete · suma de pesos',1,sum(v.filas,'proporcion'),1e-8);
      check(id,'Flete · km ponderados',f.km,v.filas.reduce((s:number,r:any)=>s+r.km*r.proporcion,0),1e-7);
      check(id,'Flete · t por destino',ts,sum(v.filas,'toneladas'),1e-7);
      check(id,'Flete · ventas por municipio',lab?.ingreso,sum(v.filas,'total'));
      check(id,'Flete · tarifa elegida',lab?.referencia,v.activa,1e-7);
      if(ok(v.ponderada))check(id,'Flete · ingresos por tramos',v.ponderada*ts,sum(v.filas,'importe'));
    }
    for(const r of f.rutas)rutas(id,r.nombre,r.km,r.tDia,r.tServidas,r.ciclo,r.viajesPorTracto,r.viajes,f.flota.programa?"":r.necesarias,f.flota.programa?"Compartida":r.tractos,r.capacidad,r.horasDiaFlota,r.horasMes,r.kmDia);
    for(const e of f.equipos){
      const q=e.paq,adm=q.detalleAdministracion??{};
      ventana(id,'Equipo',e.tipo,q.total,e.horasMes,e.toneladas);
      flota(id,e.tipo,e.labor,e.necesarias,e.unidades,e.nominal,e.efectivo,e.capacidadUnidad,e.capacidad,pct(e.carga),e.horasDia,e.horasMesUnidad,e.horasDiaFlota,e.horasSemana,e.horasMes,e.horasAnio,e.toneladas,e.toneladasUnidad,e.operadoresPorTurno);
      equipo(id,e.tipo,code(q.numero),q.nombre,q.cobertura,q.maquina,q.operador,q.combustible,q.preventivo,q.correctivo,q.otros,q.nominaRetenida,q.tenenciaRetenida,q.fijo,q.variable,q.total,q.costoUnidad,q.copH,q.copT,q.externo,q.contrataTaller);
      mant(id,e.tipo,q.galones,div(q.galones,e.horasMotor??e.horasMes),div(q.galones,e.toneladas),q.consumoIncluido,q.eventos,e.usosRuta?div(q.eventos,e.unidades):q.eventosUnidad,q.horasTecnico,q.seguro,q.llantas,q.administracion,adm.operador,adm.combustible,adm.taller);
      check(id,e.tipo+' · costo',q.total,add(q.fijo,q.variable));
      for(const x of e.paquetes??[])contratos(id,e.tipo,code(x.numero),x.nombre,x.cobertura,x.maquina,x.operador,x.combustible,x.preventivo,x.correctivo,x.otros,x.nominaRetenida,x.tenenciaRetenida,x.total,x.valido,x.numero===q.numero);
      const key=id+' · '+e.tipo;
      walk(key,e.eq);inputs(key,'horaExterna',e.horaExterna);warn(key,q.alertas);
    }
    for(const p of f.personal){
      const j=p.jornada??p, c=j.detalle??{};
      ventana(id,'Cargo',p.nombre,p.costo,j.horasCubiertas,ts);
      if(p.porDemanda||p.tercerizado){
        pers(id,p.cargoId,p.nombre,true,j.esquema??f.turno,p.puestos,j.turnos,j.hTurno,null,j.activosDia,null,null,null,j.activosDia,null,null,null,p.baseServicio,p.costo,(p.tercerizado?'Tercerizado · nómina · ':'Por demanda · ')+p.fuenteServicio);
      }else pers(id,p.cargoId,p.nombre,p.externo,j.esquema??f.turno,p.puestos,j.turnos,j.hTurno,j.grupos,j.activosDia,j.base,j.reserva,j.relevos,j.plantilla,j.horasSemana,j.extraSemana,j.horasConRelevo,p.salario,p.costo,j.rotacion);
      if(!(p.porDemanda||p.tercerizado)&&ok(c.total))nomina(id,p.nombre,j.pagados,c.basico,c.auxilio,c.nocturno,c.festivo,c.extras,c.aportes,c.prestaciones,c.vacaciones,c.dotacion,c.total,j.costoSinRelevo,j.extraHoras,j.extraHorasPlan);
      if(!(p.porDemanda||p.tercerizado)&&ok(j.grupos)&&ok(j.puestos)&&ok(j.base))check(id,p.nombre+' · base',j.base,j.grupos*j.puestos);
      if(p.cargoId==='C1'||/guardav/i.test(p.nombre)){
        guard(id,f.pago,p.puestos,j.turnos,j.hTurno,j.dias,j.pagados,j.jornalesFacturados??j.jornales,j.jornalCotizado,j.jornalMinimo,j.jornalSugerido,j.jornalTope,j.jornal,j.costoPropio,j.costoTercero,diff(j.costoPropio,j.costoTercero),p.costo);
        if(ok(j.dias)&&ok(j.activosDia))check(id,'Jornales',j.jornales,j.dias*j.activosDia);
      }
      warn(id+' · '+p.nombre,j.alertas);
    }
    for(const j of f.comparacionGuardas??[]){
      const selected=j.esquema===f.turno&&j.puestos===f.guardas&&j.pago===f.pago;
      cruce(id,j.esquema,j.pago,j.puestos,j.turnos,(j.porDemanda||j.tercerizado)?null:j.grupos,j.hTurno,(j.porDemanda||j.tercerizado)?null:j.base,(j.porDemanda||j.tercerizado)?null:j.reserva,(j.porDemanda||j.tercerizado)?null:j.relevos,(j.porDemanda||j.tercerizado)?null:j.plantilla,j.dias,j.porDemanda?null:j.pagados,j.jornalesFacturados??j.jornales,j.horasCubiertas,j.jornal,j.costoPropio,j.costoTercero,j.costo,j.admisible,!j.aprobable,selected);
    }
    for(const a of f.alternativas??[])alt(id,a.turno,code(a.paquete),a.guardas,a.pago,a.costo,a.tarifa,pct(a.margen),a.apta,a.permitida,a.cobertura,a.mezcla);
  }
  if(out.Alertas.length===1)alertas('Proyecto','Sin observaciones registradas.');
  const negociar=sheet('Negociación por labor','Frente|Labor|Clase|Paquete|Vínculo|Operador|Taller|Diésel|Recogedores por alzadora y turno|Precio unitario|Unidad|Origen|Clase COP|Recogedores COP|Labor COP|Frente COP|Δ frente COP|Labor COP/t|Referencia COP/t|Piso meta COP/t|Brecha COP/t|Margen ref. %|Condición');
  for(const f of list)for(const a of f.recomendacion||[])negociar(f.id,a.labor,a.tipo,code(a.numero),a.maquina,a.operador,a.taller,a.diesel,a.recogedores,a.precio,a.unidad,a.oferta?'Ingresado':'Modelo',a.costoClase,a.costoRec,a.costoLabor,a.costoFrente,a.delta,a.costoT,a.referencia,a.precioObjetivo,a.brecha,pct(a.margen),a.observacion);
  resumen('Lectura de alternativas','Una clase a la vez','Se mantiene el resto del frente y se recalcula el taller. Los ahorros no son aditivos.');
  resumen('Guardavías','Cobertura obligatoria de 24 h','Puestos × turnos diarios × días con caña. Los relevos ya están en la planta propia.');
  resumen('Recolección','Sensibilidad a igual rendimiento','La opción sin recogedores requiere validación de las condiciones en campo.');
  const paquete=sheet('Paquetes completos','Frente|Labor|Equipos|Operación y coberturas|Recogedores por turno y alzadora|Costo labor COP|Costo frente COP|Costo COP/t|Tarifa justa COP/t|Ingenio COP/t|Ajuste COP/t|Admitido|Elegido|Mejor labor|Mejor frente');
  for(const f of list)for(const r of f.seleccion||[])paquete(f.id,r.labor,r.paquetes,r.detalle,r.recogedores,r.costoLabor,r.costoFrente,r.costoT,r.tarifa,r.referencia,r.brecha,r.permitida,r.elegida,r.mejorLabor,r.mejorFrente);
  const roles=sheet('Alzadores y recogedores','Frente|Paquete|Alzadoras|Alzadores por turno|Quién aporta el alzador|Grupos|Alzadores base|Alzadores activos por día|Alzadores con relevos|Recogedores por alzadora y turno|Recogedores por turno|Recogedores activos por día|Recogedores con relevos|Control');
  for(const f of list)if(f.alce?.unidades){
    const a=f.alce;
    roles(f.id,'P'+f.equipos.find((eq:any)=>eq.tipo==='Alzadora').paq.numero,a.unidades,a.operadoresTurno,a.cobertura,f.guardia.grupos,a.operadoresBase,a.operadoresActivos,a.plantaOperadores,f.dotacion,a.recogedoresTurno,a.recogedoresActivos,a.plantaRecogedores,a.operadoresTurno===a.unidades?'Cuadra':'Revisar');
    check(f.id,'Un alzador por alzadora y turno',a.operadoresTurno,a.unidades);
    check(f.id,'Recogedores manuales independientes',a.recogedoresTurno,a.unidades*f.dotacion);
  }
  if(!list.some(f=>f.alce?.unidades)) delete out['Alzadores y recogedores'];
  resumen('Alzador','Operador obligatorio de la alzadora','Uno por equipo en cada turno, propio o a cargo del proveedor.');
  resumen('Recogedores','Apoyo manual tras el paso de la máquina','Se dimensionan por separado. Cero recogedores mantiene todos los operadores.');
  for(const name of ['Corte manual','Mezcla de corte','Flete por municipio','Comparación de fletes'])if(out[name].length===1)delete out[name];
  const anexar=(nombre:string,tabla:(string|number)[][])=>{
    const filas=out[nombre]?tabla.slice(1):tabla;
    (out[nombre]??=[]).push(...filas.map(r=>r.map(cell)));
  };
  const cab=sheet('Flota del frente','Frente|Tractomulas|Mínimo calculado|Mulas pico|Vagones|Avance campo|Avance ingenio|Días|t por día|Viajes período|h útiles de transporte|Conductores por turno|Costo directo transporte COP|Reparto');
  const secuencia=sheet('Campo y despacho','Frente|Día|Meta t|Viajes|Tractomulas activas|Horas disponibles por TM|Horas pico|Holgura min|Diferir salida min|Inventario de avance t');
  const recursos=sheet('Demanda de campo','Frente|Equipo|t meta diaria|Horas programadas|Uso|Disponibilidad|Horas netas medidas|Horas útiles|Nominal t por h|Eficiencia|t por h de operación|t por unidad y día|Mínimo|Plan|h usadas por equipo al día|h flota semana|h flota período|h flota año|Operadores por turno|Faltan t con una menos|Paquete|Costo directo COP|Fuente|Carga t|Minutos por ciclo|Cálculo|Paradas h/d|Min por ciclo con una menos|Segundos a recuperar por ciclo');
  const despachos=sheet('Despacho de flota','Frente|Día activo|Viaje|Cabezal|Origen|t|Km por sentido|Inicio min|Fin min|Vacío min|En campo min|Cargado min|En ingenio min|Espera incluida min|Ocupación h|Fin de descarga min desde inicio de ventana');
  if(plan.balance?.dias){
    const b=plan.balance;
    const diario=sheet('Balance diario','Día activo 06 a 06|Oferta t|Lista en campo t|Escenario|Recepción t|Patio inicial t|Molienda objetivo t|Atendida t|Incumplida t|Patio final t|Saldo acumulado contra plan t|Reserva objetivo t|Alerta de reserva t|Origen');
    const mueve=sheet('Traslados diarios','Día|Frente y origen|Frente y destino|Mulas|Min perdidos por unidad|Viajes adicionales|t recuperadas|Estado');
    const detalle=sheet('Flota por jornada','Día|Frente|Origen|Caña lista t|Ciclo min|h útiles|t por viaje|Viajes completos por mula|Mulas iniciales|Cede|Recibe|Mulas al cierre|Capacidad t|Faltante t|Capacidad propuesta t|Faltante propuesta t');
    for(const [i,r] of b.dias.entries()){
      for(const k of ['base','propuesta']){
        const a=b[k][i];
        diario(r.dia,r.campo,r.preparada,k==='base'?'Base':'Sugerencia',k==='base'?r.antes:r.despues,a?.apertura,r.meta,a?.atendida,a?.faltante,a?.fisico,a?.saldo,b.minimo,a?.reserva,r.manual?'Programa':'Cuota del frente');
      }
      for(const v of r.movimientos)mueve(r.dia,v.de,v.a,v.unidades,b.traslado,v.viajes,v.toneladasRecuperadas,b.traslado==null?'Máximo teórico sin tiempo medido':'Confirmar corredor, permiso y operación');
      for(const v of r.filas)detalle(r.dia,v.frente,v.nombre,v.meta,v.ciclo,v.horas,v.peso,v.comun?'Compartida':v.ciclo>0?Math.floor(60*v.horas/v.ciclo+1e-9):0,v.mulas,v.cedidas,v.recibidas,v.mulas-v.cedidas+v.recibidas,v.antes,v.falta,v.despues,v.pendiente);
    }
  }
  const coberturaRuta=sheet('Cobertura de transporte','Frente|Origen|Ventana|Días activos|Meta t|Capacidad vial t|Entrega del plan t|Faltan por transporte t|Faltan en el plan t|Cobertura vial %|Mulas en ruta|Candidatas a revisar por turno|Viajes del plan|Horas de flota|t·km del plan');
  const paralelo=sheet('Contraste de transporte','Frente|Origen|Meta t/d|km a ingenio|t/viaje|Min cargado|Min vacío|Min servicios|Ciclo min|Horas útiles plan|Viajes plan/d|t plan/d|Mulas en ruta|V11 h útiles|V11 km/h|V11 fijos min|V11 ciclo min|V11 viajes medios|V11 h flota/d|V11 mulas medias|V11 viajes enteros/mula|V11 mulas enteras|Viajes/mula exigidos|Máx. min/ciclo del plan|Holgura min/ciclo del plan');
  const adm=sheet('Planta administrativa','Frente|Cargo|Plazas|Modalidad|Básico COP/mes|Fuente|Precio por día COP|Días|Costo COP|Proveedor');
  for(const f of list){
    for(const [k,rows] of Object.entries(tablasCiclo14(plan,f)))anexar(k,rows);
    const plantilla=organigrama14(plan,f,extra), tarifas=estructura14(plan,f,extra);
    anexar('Plantilla por puesto',plantilla.tabla);
    anexar('Tarifas por rubro',tarifas.filas);
    anexar('Cierre por tarifa',tarifas.resumen);
    if(f.relevosMuleros){
     const m=f.relevosMuleros;
     const b=f.flota,prog=b.programa,camion=f.equipos.find((u:any)=>u.tipo==='Tractomula');
     const vagones=f.equipos.find((u:any)=>u.tipo==='Vagón cañero');
     cab(f.id,b.tractos,camion.necesarias,prog?.usadas??b.tractos,vagones.unidades,f.trenes?.campo??0,f.trenes?.ingenio??0,m.dias,b.servidas,prog?.viajes??b.viajes*m.dias,m.utiles,camion.operadoresPorTurno,camion.paq.total+vagones.paq.total,prog?(prog.periodo?'Por sectores':'Cuotas diarias'):'Rutas independientes');
     for(const u of f.equipos)if(u.campo){
      const k=u.campo;
      recursos(f.id,u.tipo,f.t,k.horas,k.netas?'':k.uso,k.netas?'':k.disponible,k.netas?k.utiles:'',k.utiles,k.nominal,k.eficiencia,k.tHora,k.capacidad,u.necesarias,u.unidades,u.horasDia,u.horasSemana,u.horasMes,u.horasAnio,u.operadoresPorTurno,k.sinUna,'P'+u.paq.numero,u.paq.total,k.ajuste.origen,k.ajuste.carga,k.ajuste.minutos,k.ajuste.detalle,k.ajuste.paradas,k.cicloLimite,k.segundos);
     }
     if(prog)for(const d of prog.dias)secuencia(f.id,d.dia,d.t,d.viajes.length,d.mulas,prog.utiles,d.fin/60,prog.utiles*60-d.fin,d.demora,d.anticipo);
     if(prog)for(const d of prog.dias)for(const [j,v] of d.viajes.entries()){
      const r=f.rutas[v.indice],x=m.rutas[v.indice];
      despachos(f.id,d.dia,j+1,'TM'+v.mula,r.nombre,v.t,r.km,v.desde,v.hasta,x.vacio,x.alce==null?'':v.carga,x.cargado,x.patio==null?'':v.patio,v.cola,(v.hasta-v.desde)/60,v.descarga);
     }
     resumen(f.id+' · flota',b.tractos,'Tractomulas del frente. Cada conjunto de avance aporta vagones y no suma un conductor.');
     for(const x of m.rutas){
      const v=x.referencia;
      for(const w of x.ventanas)coberturaRuta(f.id,x.nombre,w.nombre,w.dias,w.objetivo,w.capacidad,w.entrega,w.faltaRuta,w.faltante,100*x.cobertura,prog?'Compartida':x.mulas,prog?'':x.revisar,w.viajes,w.horas,w.tonKm);
      paralelo(f.id,x.nombre,x.meta,x.kmCana,x.peso,x.cargado,x.vacio,x.servicios,x.ciclo,m.utiles,x.viajes,x.servidas,prog?'Compartida':x.mulas,17,21.9,v.fijos,v.ciclo,v.viajes,v.horas,v.continuas,v.posibles,prog?'Compartida':v.enteras??'Sin ciclo',prog?'':x.vueltasMin,prog?'':x.maxMin??'',prog?'':x.holgura??'');
     }
    }
    if(f.transportePersonal){
     const t=tablasRelevos14(plan,f);
     anexar('Rutas de personal',t.rutas);anexar('Modalidades y turnos',t.opciones);
     check(f.id,'Ruta de personal',f.transportePersonal.costo,sum(f.labores,'rutaPersonal'));
     check(f.id,'Planta administrativa',f.costoAdm,sum(f.labores,'administracionPlanta'));
     if(f.transportePersonal.pendiente)resumen(f.id+' · movilidad','Falta cotización','Costo y piso parciales');
     if(f.transportePersonal.modo==='Referencia')resumen(f.id+' · movilidad','Promedio modelo económico CATE 2026','540.721.241 COP / 301 días / 2 frentes / 2 cambios / 2 trayectos');
    }
    for(const a of f.administracion||[])adm(f.id,a.nombre,a.cantidad,a.vinculo,a.salario,a.fuente,a.tarifa,a.dias,a.costo,a.proveedor);
  }
  return {...out,...sabana14(plan,extra)};
}
