/** Una copia del diseño y dos traducciones explícitas para los simuladores anteriores.
 * No se copia la ejecución ni se acepta el presupuesto. Los datos de una negociación
 * siguen separados de los precios de referencia. Se conservan las rutas completas,
 * las rotaciones y las propuestas originales dentro de proyecto13.
 */
import type { ModeloInput, Cargo, Equipo, Labor, Turno, Ingenio } from './types';

function copiarPlan13(plan: any) {
  if (!(plan?.entrada?.meta > 0 && plan.entrada.meta < 1) || !plan?.per ||
      !Array.isArray(plan.frentes) || !plan.frentes.length) throw new Error('Falta un plan calculado con meta de margen.');
  for (const f of plan.frentes) {
    const alzadoras=f.equipos.filter((x:any)=>clase13(x.tipo)==='Alzadora').reduce((n:number,x:any)=>n+x.unidades,0);
    const operador=dotacion13(f,'C2');
    if(alzadoras>0 && (!operador || operador.puestos!==alzadoras ||
        operador.activosDia!==alzadoras*(turno13(f)==='3x8'?3:2) ||
        operador.base!==alzadoras*(turno13(f)==='2x12'?2:3))) {
      throw new Error('Recalculá la dotación de '+f.id+'. Cada alzadora requiere un operador por turno, independiente de los recogedores.');
    }
    const g=dotacion13(f,'C1');
    const turnos=turno13(f)==='3x8'?3:2;
    const esperados=g?.puestos*turnos*plan.entrada.dias;
    const dias=plan.entrada.dias;
    const horas=esperados*24/turnos;
    for(const id of ['C3','C16','C10']){
    const rec=dotacion13(f,id);
    if(rec?.externo && (!(rec.jornal>0) || rec.jornales!==rec.puestos*turnos*dias ||
       Math.abs(rec.jornal*rec.puestos*turnos*(rec.tercerizado?plan.entrada.pagados:dias)-rec.costo)>.01)) {
      throw new Error('Revisá el jornal contratado y los turnos cubiertos de '+(id==='C3'?'ayudantes':id==='C10'?'despachadores':'recogedores')+' en '+f.id+'.');
    }
    }
    const propio=!(g?.externo || f.pago==='Tercero');
    const base=g?.puestos*(turno13(f)==='2x12'?2:3);
    if (!Number.isInteger(dias) || dias<1 || !Number.isInteger(g?.puestos) || g.puestos<3 ||
        g.jornales!==esperados || g.horasCubiertas!==horas || g.turnos!==turnos ||
        (propio && !(g.plantilla>=base)) || (!propio && (!(g.jornal>0)||Math.abs(g.jornal*g.puestos*turnos*(g.tercerizado?plan.entrada.pagados:dias)-g.costo)>.01))) {
      throw new Error('Volvé a generar '+f.id+' con guardavías las 24 horas de cada día operativo, en dos turnos de 12 h o tres de 8 h.');
    }
  }
  return JSON.parse(JSON.stringify(plan));
}

const clase13 = (tipo: string) => String(tipo).split(' · ')[0].replace('Tractor cadeneo','Tractor').replace('Vagón cañero','Vagón');
const claseCargo13: Record<string,string> = { Cosechadora:'C6', Alzadora:'C2', Tractor:'C7', Tractomula:'C9' };
const laborCargo13: Record<string,Labor> = {
 C1:'Todas', C2:'Alce', C3:'Todas', C4:'Corte manual', C16:'Alce', C5:'Corte manual', C6:'Corte mecanico',
 C7:'Cadeneo', C8:'Transporte', C9:'Transporte', C10:'Transporte', C11:'Todas', C12:'Todas',
 C13:'Mantenimiento', C14:'Mantenimiento', C15:'Mantenimiento'
};
const turno13 = (f:any):Turno => f.turno==='3x8'?'3x8':['12x24','12/24'].includes(f.turno)?'12/24':'2x12';
const num13 = (v:any, defecto=0):number => Number.isFinite(v) ? +v : defecto;
const rutasKm13 = (f:any) => num13(f.km,num13(f.flota?.km));
const paq13 = (eq:any) => {
 const n=Number(String(eq.paq?.numero ?? eq.paquete ?? '1').replace(/^P/,''));
 if (!Number.isInteger(n)||n<1||n>10) throw new Error('Revisá el paquete de '+eq.tipo+'.');
 return n;
};
const atributos13 = (x:any) => x?.jornada ? {...x.jornada,...x} : x;
const dotacion13 = (f:any, id:string) => atributos13(f.personal.find((r:any)=>r.cargoId===id));
const dia13 = (f:any) => Math.max(0, Math.min(f.t,num13(f.flota?.servidas,f.t)));
// Se traduce el precio de la modalidad elegida. La propuesta del frente
// prevalece sobre la general y ambas prevalecen sobre la tarifa base de equipo.
function preciosEquipo13(e:any, f:any, row:any) {
 const n=paq13(row), eq=row.eq, clase=row.tipo;
 const ofertas={...e.ofertas?.[clase],...e.frentes?.[f.id]?.ofertas?.[clase]};
 const precio=(k:number,base:number)=>num13(ofertas[k],num13(row.paquetes?.find((x:any)=>x.numero===k)?.precio,base));
 return {...eq,alquilerH:n>=5&&n<=8?precio(n,eq.alquilerH):eq.alquilerH,
   canonMes:precio(9,eq.canonMes),precioOfertaT:precio(10,eq.precioOfertaT)};
}
function destino13(plan:any,f:any):Ingenio {
 const ing=f.ingenio?.id ? f.ingenio : plan.ingenio;
 const tarifa=(l:string)=>num13(f.labores.find((x:any)=>x.labor===l)?.referencia);
 const km=rutasKm13(f);
 const flete=tarifa('Transporte');
 const kmPrecio=plan.entrada.tarifas==='Ingresar'?num13(plan.entrada.precios?.fleteKm):num13(ing.fleteKm);
 const porKm = (!f.flete||f.flete.criterio==='Lineal') && flete >= km*kmPrecio-1e-6 ? kmPrecio : 0;
 // El modelo clásico identifica el destino por nombre. Los precios editados por
 // frente no se deben perder al compartir un mismo ingenio entre dos rutas.
 const sufijo=plan.frentes.length>1?' · '+f.id:'';
 const manual=f.modo==='Manual';
 return {...ing, id:String(ing.id)+(sufijo?'-'+f.id:''),nombre:ing.nombre+sufijo,
  corteManual:manual?tarifa('Corte'):ing.corteManual, corteMecanico:manual?ing.corteMecanico:tarifa('Corte'),
  cadeneoManual:manual?tarifa('Cadeneo'):ing.cadeneoManual, cadeneoMecanico:manual?ing.cadeneoMecanico:tarifa('Cadeneo'),
  alce:manual?tarifa('Alce'):0, fleteFijo:Math.max(0,flete-porKm*km), fleteKm:porKm, pagoCaña:0};
}
export function aCRM13(plan:any):ModeloInput {
 const copia=copiarPlan13(plan);
 const e=plan.entrada;
 const periodo={...plan.per,nombre:e.nombre,diasOperacion:e.dias,diasConCaña:e.dias,diasPagados:e.pagados,
  turno:turno13(plan.frentes[0]), horasPorDia:turno13(plan.frentes[0])==='3x8'?8:12,
  factorHorasPersona:turno13(plan.frentes[0])==='12/24'?2/3:1,operadoresPorEquipo:turno13(plan.frentes[0])==='2x12'?2:3,
  metaMargen:e.meta,liberarNominaOperadores:false};
 const m: ModeloInput={periodo,frentes:[],ingenios:[],distancias:[],cargos:[],equipos:[],mix:[],proyecto13:copia};
 for(const f of plan.frentes) {
  const ing=destino13(plan,f);
  const tch=num13(f.tHa,num13(e.tHa));
  m.ingenios.push({...ing});
  const g=dotacion13(f,'C1');
  const servicio = g && (g.externo || f.pago==='Tercero') ? {
    guardaviasPorDemanda: {puestos:g.puestos,jornal:g.jornal,...(g.tercerizado?{facturaNomina:true}:{})}
  } : {
    guardaviasPropios: {puestos:g.puestos,diasSemana:num13(g.diasSemana,7),reserva:num13(e.reserva)}
  };
  m.frentes.push({...servicio,...(f.corteManual?{corteContratadoT:f.corteManual.tarifaPonderada}:{}),id:f.id,nombre:f.nombre,modalidad:f.modo,ingenio:ing.nombre,turno:turno13(f),
    tDia:dia13(f),tHa:tch,hectareas:num13(f.hectareas,tch>0?f.t*e.dias/tch:0),activo:true});
  m.distancias.push({frenteId:f.id,ingenioId:ing.id,km:rutasKm13(f)});
  const idsCargo: Record<string,string> = {};
  for (const item of f.personal) {
   const r=atributos13(item);
   const externo=!!r.externo || (r.cargoId==='C1' && f.pago==='Tercero');
   const id=String(r.cargoId);
   const propietario=externo?'Tercero':'Propio';
   const jornalCuadrilla=(id==='C3'||id==='C10')&&externo?r.jornal:undefined;
   const jornalRecogedor=id==='C16'&&externo?r.jornal:undefined;
   const horasJornalRecogedor:8|12|undefined=(jornalCuadrilla||jornalRecogedor)?(turno13(f)==='3x8'?8:12):undefined;
   let c=m.cargos.find(x=>(x.id===id||x.id.startsWith(id+'-')) && x.salarioBase===r.salario &&
    x.propietario===propietario && !!x.facturaNomina===!!r.tercerizado && x.jornalCuadrilla===jornalCuadrilla && x.jornalRecogedor===jornalRecogedor && x.horasJornalRecogedor===horasJornalRecogedor);
   if(!c) {
    const unique=m.cargos.some(x=>x.id===id)?id+'-'+f.id:id;
    const cargo:Cargo={id:unique,nombre:r.nombre,labor:laborCargo13[id]||'Todas',
     ...(id==='C2'&&externo?{servicioEnEquipo13:true}:{}),
     ...(r.tercerizado?{facturaNomina:true}:{}),
     ...(jornalCuadrilla?{jornalCuadrilla,horasJornalRecogedor}:{}),
     ...(jornalRecogedor?{jornalRecogedor,horasJornalRecogedor}:{}),
     salarioBase:num13(r.salario),auxilio:r.salario<=2*periodo.smmlv,
     propietario,recargoTercero:0,esGuardavia:id==='C1',personasPorFrente:{}};
    m.cargos.push(cargo);c=cargo;
   }
   idsCargo[id]=c.id;
   // El servicio de un operador externo ya se incluye en el paquete. Los
   // jornales por demanda se asignan al frente y quedan fuera de la nómina.
   c.personasPorFrente[f.id]=(jornalCuadrilla||jornalRecogedor)?r.jornales/e.dias:externo&&id!=='C2'?0:num13(r.plantilla);
  }
  for (const [i,row] of f.equipos.entries()) {
   const n=paq13(row), cl=clase13(row.tipo);
   const labor:Labor=cl==='Cosechadora'?'Corte mecanico':cl==='Tractor'?'Cadeneo':cl==='Alzadora'?'Alce':'Transporte';
   const op=dotacion13(f,claseCargo13[cl]);
   const operacion13={campo:row.campo?.ajuste,netas:f.relevosMuleros?.netasManuales?f.flota.horasUtiles:undefined,turnoMulero:cl==='Tractomula'&&op?.hTurno===12,cargo:claseCargo13[cl]||'',idCargo:idsCargo[claseCargo13[cl]],porTurno:op?row.unidades:0,grupos:num13(op?.grupos),
      plantilla:num13(op?.plantilla),nomina:num13(op?.costoPropio),ordinarias:op?.horasOrdinariasDia,salario:num13(op?.salario),
      retenido:num13(e.retenido),tenencia:num13(e.tenencia),diasSemana:num13(e.diasSemana,7),
      reserva:num13(e.reserva),horas:num13(e.frentes?.[f.id]?.horas,num13(e.horas,24)),
      paquetes:{...e.ofertas?.[row.tipo],...e.frentes?.[f.id]?.ofertas?.[row.tipo]},
      seleccionado:n,alquilerBase:row.eq.alquilerH,
      ...(row.horasMotor!=null||f.flota.programa&&cl==='Tractomula'?{grupoRuta:{vagon:cl==='Vagón',relacion:f.flota.vagonesPorTracto,carga:f.flota.tViaje,
        recorridos:f.rutas.map(({nombre,km,tDia,vial,comun14}:any)=>({nombre,km,tDia,vial,comun14}))}}:{}),
      hTransporte:(cl==='Tractomula'||cl==='Vagón'&&f.ciclos)&&row.toneladas>0?row.horasMes/row.toneladas:0};
   const equipo:Equipo={...preciosEquipo13(e,f,row),rendTH:row.campo?.nominal??row.eq.rendTH,id:f.id+'-E'+(i+1),frenteId:f.id,tipo:row.tipo,labor,unidades:row.unidades,operacion13};
   if(cl==='Vagón') equipo.diarioGalH=0;
   m.equipos.push(equipo);
   m.mix.push({equipoId:equipo.id,
    modoMaquina:n<5?'Propio':n===9?'Canon':n===10?'Pago por t':'Alquiler',
    modoOperador:row.paq.operadorEnCanon||[4,5,10].includes(n)?'Tercero incluido':[2,8].includes(n)?'Tercero hora':'Propio',
    modoMtto:[4,5,8,10].includes(n)?'Tercero alquilante':[3,7].includes(n)?'Tercero rutina':'Propio',
    dieselIncluido:[4,5,10].includes(n),
    operadorPropioH:0,operadorTerceroH:cl==='Vagón'?0:num13(row.horaExterna)});
  }
 }
 for(const c of m.cargos)for(const f of m.frentes)c.personasPorFrente[f.id]??=0;
 return m;
}

/** El llamador entrega fresh(). No se escribe en ningún espacio existente. */
export function aLocal13(plan:any,z:any) {
 const copia=copiarPlan13(plan);
 if(!z?.Periodo?.length)throw new Error('Se requiere una maestra inicial vacía con parámetros.');
 const p=plan.per,e=plan.entrada;
 const base={dias:e.dias,pagados:e.pagados,gg:p.ggPct,margen:e.meta,cobertura:p.coberturaMin,
  uso:p.factorUso,disponibilidad:p.disponibilidadMecanica,eficiencia:p.eficienciaOperacional,velocidad:p.velKmh,
  espera:p.tCargaDescarga,carga:p.tViaje,minimo:p.smmlv,auxilio:p.auxilioTransporte,semana:p.jornadaMaxSemanal,
  jornadaMes:p.horasOrdinariasMes,nocturno:p.recargoNocturno,extraDia:p.horaExtraDiurna,extraNoche:p.horaExtraNocturna,
  festivo:p.dominicalFestivo,salud:p.saludPct,pension:p.pensionPct,arl:p.arlPct,caja:p.cajaPct,icbf:p.icbfPct,
  sena:p.senaPct,cesantias:p.cesantiasPct,intereses:p.interesesCesantiasPct,prima:p.primaPct,vacaciones:p.vacacionesPct,
  dotacion:p.dotacionPct,capital:num13(e.capital),cxcc:0,cxpc:0};
 const local:any={Periodo:[base],Frentes:[],Rutas:[],Ingenios:[],Equipos:[],Apoyos:[],Entrada:[],Jornadas:[],
  Bitacora:[],Servicios:[],Costos:[],Caja:[],origen:'Diseño V13 · simulación clásica independiente',proyecto13:copia};
 for(const f of plan.frentes){
  const ing=destino13(plan,f),frente=f.id,turnos=turno13(f)==='3x8'?3:2;
  const tch=num13(f.tHa,num13(e.tHa)),manual=f.modo==='Manual';
  const vinculo=e.frentes?.[frente]?.corteManual?.vinculo??e.corteManual?.vinculo;
  const destajo=manual&&vinculo!=='Propio'?(f.corteManual?.tarifaPonderada??num13(e.destajo)):0;
  local.Ingenios.push({id:ing.id,corteManual:ing.corteManual,corteMec:ing.corteMecanico,cadManual:ing.cadeneoManual,
   cadMec:ing.cadeneoMecanico,alce:ing.alce,flete:ing.fleteFijo,fleteKm:ing.fleteKm,cana:0,costoCana:0});
  local.Rutas.push({frente,ingenio:ing.id,km:rutasKm13(f)});
  local.Frentes.push({id:frente,ingenio:ing.id,modo:manual?'Manual':'Mecánico',pctManual:manual?1:0,
   ...(f.relevosMuleros?.netasManuales?{horasNetasRuta:f.flota.horasUtiles}:{}),rotacion13:turno13(f),grupos13:turno13(f)==='2x12'?2:3,horasPorTurno13:24/turnos,
   ha:num13(f.hectareas,tch>0?f.t*e.dias/tch:0),tch,meta:f.t,turnos,horas:num13(e.frentes?.[frente]?.horas,num13(f.horas,num13(e.horas,p.horasPorDia))),diasSemana:num13(e.diasSemana,7),
   destinoValidado:'No',ciclo:'Completos',destajo,corteros:f.flota.corteros,tCortero:num13(e.cortePersona),
   relevos:'No',rutaPropia:'Sí',velocidad:p.velKmh,espera:p.tCargaDescarga,carga:f.ciclos?.tViaje??p.tViaje});
  for(const row of f.equipos) {
   const eq=preciosEquipo13(e,f,row),n=paq13(row),cl=clase13(row.tipo),op=dotacion13(f,claseCargo13[cl]);
   const tenencia=num13(e.tenencia),retenido=num13(e.retenido);
   // El simulador previo multiplica el costo por su propio número de personas.
   // Sus campos se expresan como equivalentes del periodo para el paquete elegido.
   const externo=row.paq.operadorEnCanon||[2,4,5,8,10].includes(n);
   const need=op?Math.max(row.unidades*turnos,Math.ceil(row.unidades*24*num13(e.diasSemana,7)/p.jornadaMaxSemanal)):0;
   const nomina=need?num13(op.costoPropio)/need:0;
   const opMes=externo&&retenido>0?nomina*retenido:nomina;
   const fijo=eq.costoPropioH*p.horasMesCanon+eq.valorEquipo*p.seguroAdminPctAnual/12;
   const libre=tenencia===0 || retenido===0;
   local.Equipos.push({frente,clase:cl,unidades:row.unidades,tph:row.campo?.nominal??eq.rendTH,
    fijo:n>=5&&tenencia>0?fijo*tenencia:fijo,
    hora:eq.alquilerH,canon:eq.canonMes,tonelada:eq.precioOfertaT,galHora:cl==='Vagón'?0:eq.diarioGalH,precioGal:eq.precioGal,
    preventivo:eq.pmH,correctivo:eq.correctivoH,otros:row.horasMes?num13(row.paq?.llantas)/row.horasMes:0,
    tallerExt:eq.mttoTerceroH,opExt:cl==='Vagón'?0:num13(row.horaExterna),sueldo:num13(op?.salario),
    operadorEnCanon:eq.operadorEnCanon,opMes,paquete:'P'+n,soltarOp:retenido===0?'Sí':'No',
    soltarActivo:tenencia===0?'Sí':'No',rutina:num13(eq.intervalo),horometro:num13(eq.horometro),ultimoPM:0,
    soporte:libre?'Diseño V13 · escenario inicial sin obligación en los rubros marcados. Validar antes de aprobar.':''});
  }
  for(const item of f.personal) {
   const r=atributos13(item);
   if(Object.values(claseCargo13).includes(r.cargoId)||r.cargoId==='C8')continue;
   const guard=r.cargoId==='C1'&&(r.externo||f.pago==='Tercero');
   if(r.cargoId==='C5'&&destajo>0)continue;
   const recTercero=['C3','C16','C10'].includes(r.cargoId)&&r.externo;
   const cnt=guard?num13(r.puestos,f.guardas):recTercero?r.jornales/e.dias:num13(r.plantilla);
   const labor=r.cargoId==='C16'?'Alce':['C4','C5'].includes(r.cargoId)?'Corte':r.cargoId==='C10'?'Transporte':'Apoyo';
   local.Apoyos.push({frente,cargo:r.nombre,labor,base:guard?'Guardavías':'Fijo',puestos:cnt,reserva:0,
    salario:num13(r.salario),porPersona:!guard&&cnt?num13(r.costo)/cnt:0,
    diasJornal:guard||recTercero?(r.tercerizado?e.pagados:e.dias):0,...(r.tercerizado?{facturaNomina:true}:{}),jornal:guard||recTercero?num13(r.jornal):0});
  }
 }
 return local;
}
