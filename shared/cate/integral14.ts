import { sabana14, personal14 } from './sabana14';
import { calcular13, ops13 } from './diseno13';
import { hoja14,lista14,type Libro14 } from './archivo14';
import { CARGOS_BASE } from './seed';
import { PAQUETES } from './paquetes';
import { PARAMS_PLAN, calcularCredito, alquilerJusto, planMateriales } from './plan';
const sum=(xs:any[],k:string)=>xs.reduce((s,x)=>s+(x[k]??0),0);
const pct=(n:any)=>Number.isFinite(n)?n*100:null;
const ratio=(a:number,b:number)=>b>0?a/b:null;
const nit=(x:any)=>typeof x==='number'?x:0;
const lab=(p:any)=>CARGOS_BASE.find(x=>x.id===p.cargoId)?.labor||'Apoyo';
export function variantes14(e:any){
 const ts=Array.from(new Set([e.t,300,400,600])).sort((a:number,b:number)=>a-b);
 const cfg:any[]=[];
 for(const t of ts)for(const turno of ['3x8','2x12','12x24'])for(let paquete=0;paquete<=10;paquete++){
  const id='T'+t+'-'+turno+'-'+(paquete?'P'+paquete:'Mix');
  cfg.push({id,t,turno,paquete});
 }
 return cfg;
}
export function entrada14(e:any,c:any){
 const nuevo=structuredClone(e);
 for(const v of Object.values(nuevo.frentes||{}) as any[]){delete v.turno;delete v.paquete;delete v.paquetes;}
 return {...nuevo,t:c.t,turno:c.turno,paquete:c.paquete,paquetes:{},turnosGuardas:0};
}
export function matriz14(plan:any){
 const b:Libro14={};
 const tot=hoja14(b,'Simulaciones','Escenario|t solicitadas día|Turno|Paquete|t servidas día|t período|Plazas|Costo COP|Ingreso ref. COP|Utilidad ref. COP|Margen ref. %|Piso COP por t|Venta al piso COP|Utilidad al piso COP|Capital COP|Cobertura operativa|Meta a referencia|Estado|Alertas');
 const fr=hoja14(b,'Frentes simulados','Escenario|Frente|Modalidad|Ingenio|Turno|t solicitadas día|Capacidad t día|t servidas día|Faltan t día|Restricción|t período|ha|km|Plazas|Fijo COP|Variable COP|Costo COP|Costo COP por t|Ref. COP por t|Utilidad ref. COP|Piso COP por t|Equilibrio t día|Meta t día|Déficit caja COP|Alternativas evaluadas|Observaciones|Corte manual|COP/t contratada|Costo corte contratado COP|Tabla de flete|Criterio de flete|Tarifa por km medios COP/t|Tarifa por municipios COP/t|Flete aplicado COP/t|Venta transporte COP');
 const lf=hoja14(b,'Labores simuladas','Escenario|Frente|Labor|Activa|t período|Personal COP|Flota COP con operadores|Taller COP|GG COP|Fijo COP|Variable COP|Costo COP|Costo COP por t|Referencia COP por t|Piso COP por t|Brecha COP por t|Ingreso ref. COP|Utilidad ref. COP|Utilidad al piso COP|Margen ref. %|Corte contratado COP|Ruta personal COP|Planta administrativa COP');
 const cm=hoja14(b,'Corte contratado simulado','Escenario|Frente|Fuente|Tipo de corte|Participación %|Tarifa COP/t|Aporte COP/t|Días activos|Días sin caña|t día activo|Costo diario COP|t periodo|Costo periodo COP');
 const pp=hoja14(b,'Personal simulado','Escenario|Frente|Cargo|Nombre|Labor|Vínculo|Esquema|Puestos por turno|Turnos día|h turno|Grupos|Activos día|Base|Reserva|Relevos|Plazas|h semana con relevo|Horas extra plan|Jornales|Jornal COP|Salario base unidad COP|Básico planta COP|Auxilio COP|Nocturno COP|Festivos COP|Extras COP|Aportes COP|Prestaciones COP|Vacaciones COP|Dotación COP|Referencia propia COP|Importe del cargo COP|Cuenta de costo|Avisos|Básico dentro del paquete COP|Fuente del básico|Costo laboral incluido COP|Saldo del paquete COP');
 const eq=hoja14(b,'Equipos simulados','Escenario|Frente|Clase|Labor|Paquete|Régimen|Operador|Taller|Diésel incluido|Unidades|Requeridas|t por h nominal|t por h efectiva|Capacidad t día|t servidas|h día flota|h semana|h periodo flota|h periodo unidad|h año|Cantidad PM|h técnico|Galones|Tarifa base COP|Unidad|Máquina COP|Operador COP|Taller PM COP|Correctivo COP|ACPM COP|Seguro COP|Llantas COP|Administración COP|Nómina retenida COP|Tenencia retenida COP|Total COP|COP por t|COP por h|Cotización ingresada');
 const rr=hoja14(b,'Rutas simuladas','Escenario|Frente|Municipio|km ida|Fuente|t solicitadas día|h ciclo|Viajes por tracto|Viajes necesarios|Viajes posibles|Tractos|Capacidad t día|t día atendidas|h flota día|h flota periodo|km día|Peso %|t periodo|Desde km|Hasta km|Fuente del tramo|Tramo COP/t|Tarifa aplicada COP/t|Venta periodo COP');
 const qa=hoja14(b,'Pruebas de cierre','Escenario|Frente|Diferencia equipo COP|Diferencia plantilla COP|Diferencia labores COP|Diferencia ingreso COP|Diferencia F más V COP|Jornales requeridos|Jornales presupuestados|Operadores por turno|Alzadoras|Diferencia corte contratado COP|Diferencia fletes COP|Verificación');
 for(const c of variantes14(plan.entrada)){
  const key=c.id;
  const q=calcular13(entrada14(plan.entrada,c));
  const pk=c.paquete?'P'+c.paquete:'Mix';
  tot(key,c.t,c.turno,pk,q.servidas,q.toneladas,q.plazasTotales,q.costo,q.ingreso,q.utilidad,pct(q.margen),q.tarifa,q.ingresoMeta,q.utilidadMeta,q.capital,q.aptoOperativo,q.referenciaCubre,q.estado,q.alertas);
  for(const f of q.frentes){
   const a=f.flota,corte=f.corteManual,flete=f.flete;
   fr(key,f.id,f.modo,q.ingenio.nombre,f.turno,f.t,a.capacidad,a.servidas,a.faltan,a.cuello,f.toneladas,f.ha,f.km,f.plazasTotales,f.fijo,f.variable,f.costo,ratio(f.costo,f.toneladas),f.referencia,f.utilidad,f.tarifa,f.pe,f.peMeta,f.brechaCaja,f.probados,f.alertas,
     f.modo!=='Manual'?'No aplica':corte?'Tercero':'Propio',corte?.tarifaPonderada,corte?.costo??0,flete?.tabla,flete?.criterio,flete?.promedio?.tarifa,flete?.ponderada,flete?.activa,flete?.total);
   for(const z of corte?.tipos??[])cm(key,f.id,corte.fuente,z.nombre,z.porcentaje,z.tarifa,z.aporte,corte.dias,q.entrada.pagados-corte.dias,z.toneladasDia,z.costoDia,z.toneladas,z.costo);
   for(const l of f.labores)lf(key,f.id,l.labor,l.activa,l.activa?f.toneladas:0,l.personal,l.equipo,l.taller,l.gg,l.fijo,l.variable,l.costo,l.costoT,l.referencia,l.propuesta,l.brecha,l.ingreso,l.utilidad,l.utilidadMeta,pct(ratio(l.utilidad,l.ingreso)),l.servicio??0,l.rutaPersonal??0,l.administracionPlanta??0);
   for(const p of f.personal){
    if(p.porServicio||p.porDemanda){
     pp(key,f.id,p.cargoId,p.nombre,lab(p),p.tercerizado?'Tercerizado · nómina':'Jornal por demanda',p.esquema,p.puestos,p.turnos,p.hTurno,null,p.activosDia,null,null,null,p.activosDia,null,null,p.jornalesFacturados??p.jornales,p.jornal,p.baseServicio,...Array(9).fill(null),p.costoPropio,p.costo,'Servicio por turno',p.fuenteServicio,null,null,null,null);
     continue;
    }
    const d=p.detalle||{};
    const paq=p.incluido?f.equipos.find((x:any)=>ops13[x.tipo]===p.cargoId)?.paq:null;
    const importe=p.costo+(p.externo&&paq?paq.operador+paq.detalleAdministracion.operador:0);
    const inc=paq&&(paq.operadorEnCanon||[5,10].includes(paq.numero));
    pp(key,f.id,p.cargoId,p.nombre,lab(p),inc?'Incluido':p.externo?'Tercero':'Propio',p.esquema,p.puestos,p.turnos,p.hTurno,p.grupos,p.activosDia,p.base,p.reserva,p.relevos,p.plantilla,p.horasConRelevo,p.extraHorasPlan,p.jornales,paq?null:p.jornal,p.salario,d.basico,d.auxilio,d.nocturno,d.festivo,d.extras,d.aportes,d.prestaciones,d.vacaciones,d.dotacion,d.total,importe,p.incluido?'Ya en equipo · P'+paq.numero:lab(p)==='Mantenimiento'?'Ya en taller':'Personal',p.alertas,p.integral?.salario,p.integral?.origen,p.integral?.nomina,p.integral?.resto);
   }
   if(corte&&a.corteros){
    pp(key,f.id,'C5T','Cortero de la cuadrilla contratada','Corte','Tercero','Por tonelada',a.corteros,1,null,1,a.corteros,a.corteros,0,0,a.corteros,...Array(15).fill(null),corte.costo,'Corte contratado','Puestos diarios equivalentes',null,null,null,null);
   }
   let deltaEq=0;
   for(const x of f.equipos){
    const p=x.paq,d=PAQUETES[p.numero-1];
    eq(key,f.id,x.tipo,x.labor,'P'+p.numero,d.maquina,x.operadoresPorTurno?p.operadorEnCanon?'Incluido en canon':d.operador:'No aplica',d.mtto,d.dieselIncluido,x.unidades,x.necesarias,x.nominal,x.efectivo,x.capacidad,x.toneladas,x.horasDiaFlota,x.horasSemana,x.horasMes,x.horasMesUnidad,x.horasAnio,p.eventos,p.horasTecnico,p.galones,p.precio,p.unidad,p.maquina,p.operador,p.preventivo,p.correctivo,p.combustible,p.seguro,p.llantas,p.administracion,p.nominaRetenida,p.tenenciaRetenida,p.total,p.copT,p.copH,p.oferta);
    deltaEq+=Math.abs(p.total-p.maquina-p.operador-p.preventivo-p.correctivo-p.combustible-p.seguro-p.llantas-p.administracion-p.nominaRetenida-p.tenenciaRetenida);
   }
   for(const [i,r] of f.rutas.entries()){
    const v=flete?.filas[i];
    rr(key,f.id,r.nombre,r.km,r.origen,r.tDia,r.ciclo,r.viajesPorTracto,r.viajesNecesarios,r.viajes,r.comun14?'Compartida':r.tractos,r.capacidad,r.tServidas,r.horasDiaFlota,r.horasMes,r.kmDia,
      pct(v?.proporcion),v?.toneladas,v?.banda?.desde,v?.banda?.hasta,v?.banda?.fuente,v?.tarifa,v?.aplicada,v?.total);
   }
   const g=f.guardia,al=f.alce,expected=g.puestos*24/g.hTurno*q.entrada.dias;
   const dif=[deltaEq,sum(f.labores,'personal')-sum(f.personal.filter((x:any)=>!x.incluido&&!['C13','C14','C15'].includes(x.cargoId)),'costo'),sum(f.labores,'costo')-f.costo,sum(f.labores,'ingreso')-f.ingreso,f.fijo+f.variable-f.costo].map(x=>Math.abs(x)<.01?0:x);
   const deltaCorte=sum(f.labores,'servicio')-(corte?.tipos??[]).reduce((n:number,z:any)=>n+z.tarifa*z.toneladas,0);
   const deltaFlete=flete?f.labores.find((l:any)=>l.labor==='Transporte').ingreso-sum(flete.filas,'total'):0;
   const servicios=[deltaCorte,deltaFlete].map(x=>Math.abs(x)<.01?0:x);
   const cuadra=[...dif,...servicios].every(v=>v===0)&&expected===g.jornales&&al.operadoresTurno===al.unidades;
   qa(key,f.id,...dif,expected,g.jornales,al.operadoresTurno,al.unidades,...servicios,cuadra?'Cuadra':'Revisar');
  }
 }
 if(b['Corte contratado simulado'].length===1)delete b['Corte contratado simulado'];
 return b;
}
export function supuestos14(){
 return {inicial:20,tasa:12,meses:60,vida:PARAMS_PLAN.vidaH,residual:PARAMS_PLAN.residual*100,recargo:0,seguridad:PARAMS_PLAN.seguridadStock*100};
}
export function detalle14(q:any,extra:any={}){
 const b:Libro14={};
 const conf={...supuestos14(),...extra.supuestos};
 const plaza=hoja14(b,'Plazas','Frente|ID plaza|Cargo|Nombre del cargo|Labor|Vínculo|Cobertura|Puesto base|Grupo base|Identificación registrada|Persona registrada|Importe asignado COP|Registro de costo');
 const activo=hoja14(b,'Unidades','Frente|ID unidad|Tipo|Labor|Paquete|Placa o serie|Contratista|t periodo asignadas|h día|h periodo|PM periodo|Galones|Costo periodo COP|Costo día activo COP|Componente COP por t|Operador');
 const renta=hoja14(b,'Alquiler y compra','Frente|Equipo|Unidades|Inversión por unidad COP|Residual %|Vida h|h por unidad|Depreciación COP por h|Operador COP por h|PM COP por h|Correctivo COP por h|Gal por h|COP por gal|Seguro anual %|Recargo %|Integral COP por h|Canon equivalente COP|Integral COP por t|Cuota inicial COP|Interés nominal anual %|Meses|Cuota mensual COP|Intereses totales COP|Cuota flota COP');
 const amort=hoja14(b,'Amortización','Frente|Equipo|Mes|Saldo inicial COP|Cuota COP|Interés COP|Capital COP|Saldo final COP');
 const stock=hoja14(b,'Pedidos y mantenimiento','Frente|Equipo|Unidades|Horómetro de partida|h unidad|Intervalo PM|Rutinas por unidad|Rutinas flota|h técnico internas|Próximo PM en h al cierre|ACPM incluido|Gal periodo|Reserva gal|Stock gal|Tránsito gal|Pedido gal antes de redondeo|Compra COP');
 const campo=hoja14(b,'Datos de campo','Frente|Equipo|Variable|Supuesto|Medición|Soporte|Diferencia COP por h|Impacto absoluto COP periodo|Efecto −20 % COP por h|Efecto +20 % COP por h');
 const of=hoja14(b,'Cotizaciones','Frente|Equipo|Proveedor|Paquete|Precio COP|Unidad|Origen|Responsable operador|Responsable taller|Combustible incluido|Costo total COP|Diferencia vs elegido COP|Admisible|Motivos|Precio en edición COP|Básico operador COP/mes|Origen básico en el cálculo|Básico en edición COP');
 const ls:any[]=[];
 const audit=hoja14(b,'Presupuesto por labor','Frente|Labor|Toneladas|Ingreso según referencia COP|Venta propuesta COP|Costo de personal COP|Costo de equipos COP|Taller COP|Gastos generales COP|Costo total COP|Resultado según referencia COP|Resultado propuesto COP|Equilibrio t día|Meta t día|Método|Corte contratado COP|Ruta personal COP|Planta administrativa COP');
 for(const f of q.frentes){
  for(const r of personal14(f,extra).lineas){
   plaza(f.id,r.plaza,r.key,r.cargo,r.labor,r.tipo,r.cobertura,r.puesto,r.grupo,r.documento,r.nombre,r.total,r.cuenta);
  }
  for(const l of f.labores) {
   const unit=l.referencia-l.variable/f.toneladas,unitMeta=unit-q.entrada.meta*l.referencia;
   const pe=(x:number)=>!l.activa?null:x>0?l.fijo/(q.entrada.dias*x):'Sin contribución';
   audit(f.id,l.labor,l.activa?f.toneladas:0,l.ingreso,l.ingresoMeta,l.personal,l.equipo,l.taller,l.gg,l.costo,l.utilidad,l.utilidadMeta,pe(unit),pe(unitMeta),l.activa?'A estructura constante':'Sin actividad',l.servicio??0,l.rutaPersonal??0,l.administracionPlanta??0);
  }
  for(const x of f.equipos){
   const p=x.paq,k=x.eq,n=x.unidades,h=x.horasMotor!=null&&n?x.horasMotor/n:x.horasMesUnidad,kg=x.toneladasUnidad;
   const line=f.id+' · '+x.tipo,s=extra.equipos?.[line]||{},diesel=x.tipo==='Vagón cañero'?0:x.horasMotor?p.galones/x.horasMotor:k.diarioGalH;
   const gasto=(x.paquetes[0].operador||0)/Math.max(1,x.horasMes);
   const base={valor:k.valorEquipo,residual:conf.residual/100,vidaH:conf.vida,preventivoH:k.pmH,correctivoH:k.correctivoH,galH:diesel,precioGal:k.precioGal,operadorH:gasto,seguroAdminAnual:q.per.seguroAdminPctAnual,recargo:conf.recargo/100};
   const c=alquilerJusto(base,h),cr=calcularCredito(k.valorEquipo,conf.inicial/100,conf.tasa/100,conf.meses);
   renta(f.id,x.tipo,n,k.valorEquipo,conf.residual,conf.vida,h,k.valorEquipo*(1-base.residual)/base.vidaH,gasto,k.pmH,k.correctivoH,diesel,k.precioGal,100*base.seguroAdminAnual,conf.recargo,h?c.justoH:null,h?c.justoMes:null,h?ratio(c.justoMes,kg):null,k.valorEquipo*conf.inicial/100,conf.tasa,conf.meses,cr.cuota,cr.totalIntereses,n*cr.cuota);
   for(const a of cr.tabla)amort(f.id,x.tipo,a.mes,a.saldoInicial,a.cuota,a.interes,a.capital,a.saldoFinal);
   const pv=planMateriales(x.horasMotor??x.horasMes,diesel,s.stock||0,s.transito||0,conf.seguridad/100);
   const pedido=p.consumoIncluido?0:pv.pedido;
   stock(f.id,x.tipo,n,k.horometro,h,k.intervalo,x.usosRuta?p.eventos/n:p.eventosUnidad,p.eventos,p.horasTecnico,k.intervalo?x.usosRuta?.length?Math.min(...x.usosRuta.map((z:any)=>k.intervalo-((k.horometro+z.h)%k.intervalo))):k.intervalo-((k.horometro+h)%k.intervalo):null,p.consumoIncluido,p.galones,pv.seguridad,s.stock||0,s.transito||0,pedido,pedido*k.precioGal);
   for(const variable of ['valor','galH','precioGal','preventivoH','correctivoH','vidaH','operadorH'] as const){
    const med=extra.campo?.[line+' · '+variable]||{};
    const dif=(v:number)=>alquilerJusto({...base,[variable]:v},h).justoH-c.justoH;
    const delta=Number.isFinite(med.valor)&&h>0?dif(med.valor):null;
    campo(f.id,x.tipo,variable,base[variable],med.valor,med.soporte,delta,delta==null?null:Math.abs(delta*x.horasMes),h?dif(base[variable]*.8):null,h?dif(base[variable]*1.2):null);
   }
   for(const a of x.paquetes){
    const d=PAQUETES[a.numero-1];
    const integral=x.operadoresPorTurno&&([5,10].includes(a.numero)||a.operadorEnCanon);
    const informado=integral&&k['salarioP'+a.numero];
    of(f.id,x.tipo,extra.proveedores?.[line+' · P'+a.numero],d.id,a.precio,a.unidad,a.oferta?'Ingresado':'Supuesto',x.operadoresPorTurno?a.operadorEnCanon?'Incluido en canon':d.operador:'No aplica',d.mtto,d.dieselIncluido,a.total,a.total-p.total,a.valido,a.alertas,extra.precios?.[line+' · P'+a.numero],integral?(informado||f.personal.find((p:any)=>p.cargoId===ops13[x.tipo])?.salario):null,
     integral?(informado?'Proveedor':'Estimado por cargo'):'',integral?extra.basicos?.[line+' · P'+a.numero]:null);
   }
   for(let i=1;i<=n;i++){
    const id=f.id+'-'+x.tipo+'-'+String(i).padStart(2,'0'),u=extra.unidades?.[id]||{};
    let indice=i;
    const loc=x.usosRuta?.find((a:any)=>{if(indice<=a.unidades)return true;indice-=a.unidades;return false;});
    const uso=x.usosRuta?(loc?.h??0):h;
    const pm=Math.floor((k.horometro+uso)/k.intervalo+1e-10)-Math.floor(k.horometro/k.intervalo+1e-10);
    activo(f.id,id,x.tipo,x.labor,'P'+p.numero,u.serie,u.tercero,kg,uso/q.entrada.dias,uso,pm,loc?.galones??p.galones/n,p.total/n,p.total/n/q.entrada.dias,ratio(p.total,x.toneladas),x.operadoresPorTurno?p.operadorEnCanon?'Incluido en canon':(p.externo?'Tercero':'Propio'):'No aplica');
   }
   for(const a of f.recomendacion.filter((a:any)=>a.tipo===x.tipo))ls.push({frente:f.id,...a});
  }
 }
 Object.assign(b,sabana14(q,extra));
 lista14(b,'Negociación detallada',ls);
 lista14(b,'Financiación',Object.entries(conf).map(([variable,valor])=>({variable,valor})));
 b['Datos de campo'].splice(1,Infinity,...b['Datos de campo'].slice(1).sort((a,b)=>Math.abs(nit(b[9]))-Math.abs(nit(a[9]))));
 return b;
}
