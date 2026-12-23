/**
 * Jornada de flota del frente. Se resuelve la cuota por ruta antes de calcular
 * costos. No usa la media de kilómetros para redondear viajes de rutas distintas.
 * Sin efectos secundarios. Los resultados de horas son por periodo operativo.
 */
import { aplicarDespacho14, prepararDespacho14 } from './despacho14';
import type { Programa14 } from './despacho14';
import { usoVial14 } from './ciclo14';
// La disponibilidad reduce la ventana del equipo, no multiplica el consumo.
// El horómetro avanza solo durante el tiempo requerido para mover la caña.
export function capacidadCampo14(rendimiento:number,ventana:number,per:any,ajuste:any){
 const horas=ajuste.horas??ventana,uso=ajuste.uso??per.factorUso;
 const disponible=ajuste.disponible??per.disponibilidadMecanica;
 const eficiencia=ajuste.eficiencia??per.eficienciaOperacional;
 const nominal=ajuste.minutos?60*ajuste.carga/ajuste.minutos:ajuste.rendimiento??rendimiento;
 const utiles=ajuste.netas??horas*uso*disponible;
 const tHora=nominal*eficiencia,capacidad=utiles*tHora;
 return {ajuste,horas,uso,disponible,eficiencia,nominal,utiles,netas:ajuste.netas!=null,
  tHora,capacidad,efectivo:capacidad/horas};
}
export function flota13(p: any) {
  type Labor13 = 'Corte' | 'Alce' | 'Cadeneo' | 'Transporte';
  type Equipo13 = { tipo: string; rendTH: number };
  const alertas: string[] = [];
  const per = p.per || {};
  const entrada = (v: unknown, nombre: string, min=0, max=1e8, entero=false): number => {
    if (typeof v!=='number'||!Number.isFinite(v)||v<min||v>max||(entero&&!Number.isInteger(v)))
      throw new Error('Revisá '+nombre+'. Debe estar entre '+min+' y '+max+(entero?' y ser entero.':'.'));
    return v;
  };
  const t = entrada(p.t,'las toneladas por día',0.000001);
  const dias = entrada(p.dias,'los días de actividad',1,31,true);
  const horas = entrada(p.horas,'la ventana de flota',0.000001,24);
  const uso = entrada(per.factorUso,'el factor de uso',0,1);
  const disponible = entrada(per.disponibilidadMecanica,'la disponibilidad',0,1);
  const eficiencia = entrada(per.eficienciaOperacional,'la eficiencia',0,1);
  const horasUtiles = p.netas==null?horas*uso*disponible:entrada(p.netas,'las horas netas de transporte',.01,horas);
  const factor = uso*disponible*eficiencia;
  const avanzado=!!p.ciclos;
  const tViaje = entrada(p.ciclos?.tViaje??per.tViaje,'la capacidad por viaje',0.000001);
  const velocidad = entrada(per.velKmh,'la velocidad',0.000001);
  const cola = entrada(per.tCargaDescarga,'las horas de carga y espera',0);
  const relacion = entrada(p.ciclos?.tren.unidades??p.vagonesPorTracto??1,'los vagones por cabezote',1,100,true);
  const manual = p.modo==='Manual';
  if(!manual && p.modo!=='Mecanizado')throw new Error('Seleccioná cosecha manual o mecanizada.');
  const equipo = (tipo:string) => {
    const e = (p.equipos as Equipo13[]).find(f=>f.tipo.split(' · ')[0]===tipo);
    if(!e)throw new Error('Falta la ficha de '+tipo+'.');
    return entrada(e.rendTH,'el rendimiento de '+tipo,0);
  };
  const fijas = p.fijas??{};
  const cantidad=(tipo:string,automatico:number)=>fijas[tipo]==null||fijas[tipo]===''?automatico:entrada(fijas[tipo],'las unidades de '+tipo,0,1e6,true);
  const tractor = 'Tractor cadeneo', camion='Tractomula', vagon='Vagón cañero';
  const principal = manual?'Alzadora':'Cosechadora';
  const posiciones: {campo?:ReturnType<typeof capacidadCampo14>;tipo:string;labor:Labor13; nominal:number; efectivo:number; capacidadUnidad:number; necesarias:number; unidades:number; capacidad:number}[]=[];
  function agregar(tipo:string,labor:Labor13,minimo=0) {
    const campo=tipo!==vagon&&p.rendimientos?capacidadCampo14(equipo(tipo),horas,per,p.rendimientos[tipo]??{}):undefined;
    const nominal=campo?.nominal??equipo(tipo);
    const efectivo=campo?.efectivo??nominal*factor;
    const capacidadUnidad=campo?.capacidad??efectivo*horas;
    const necesarias=avanzado&&tipo===vagon?minimo:Math.max(minimo,capacidadUnidad>0?arriba(t/capacidadUnidad):0);
    const unidades=cantidad(tipo,necesarias);
    if(!capacidadUnidad)alertas.push(tipo+' sin rendimiento efectivo. Revisá horas y factores.');
    else if(unidades<necesarias)alertas.push(tipo+' requiere '+necesarias+' unidades para la meta y hay '+unidades+'.');
    const fila={tipo,labor,campo,nominal,efectivo,capacidadUnidad,necesarias,unidades,capacidad:capacidadUnidad*unidades};
    posiciones.push(fila);
    return fila;
  }
  agregar(principal,manual?'Alce':'Corte');
  agregar(tractor,'Cadeneo');
  const cortePersona=manual?entrada(p.cortePersona??3.5,'las t/día por cortero',0.000001):0;
  const corterosNecesarios=manual?arriba(t/cortePersona):0;
  const corteros=manual?(p.corterosFijos==null?cantidad('Cortador manual',corterosNecesarios):entrada(p.corterosFijos,'los corteros',0,1e6,true)):0;
  if(corteros<corterosNecesarios)alertas.push('Se requieren '+corterosNecesarios+' corteros diarios para el volumen solicitado.');
  if(!Array.isArray(p.rutas)||!p.rutas.length)throw new Error('Elegí al menos un municipio para calcular la flota.');
  const recorridos=(p.rutas as Ruta13[]).map(r=>({...r,
    km:entrada(r.km,'los km de '+r.nombre),
    tDia:entrada(r.tDia??(p.rutas.length===1?t:NaN),'las t/día de '+r.nombre)}));
  const transporte=transporteDiario13({recorridos,dias,horasUtiles,efectivo:equipo(camion)*factor,
    horas,velocidad,cola,tViaje});
  const {rutas}=transporte;
  for (const r of rutas) if(r.tDia>0&&!r.capacidadUnidad)alertas.push(r.nombre+(r.km>0?' no completa un ciclo diario con la ventana y el rendimiento elegidos.':' necesita una distancia vial positiva.'));
  const suma=rutas.reduce((a,b)=>a+b.tDia,0);
  if(Math.abs(suma-t)>1e-6*Math.max(t,1))throw new Error('El reparto municipal debe sumar la cuota del frente.');
  const necesarias=transporte.necesarias;
  const tractos=cantidad(camion,necesarias);
  if(tractos<necesarias)alertas.push('Se requieren '+necesarias+' tractomulas para la mezcla. Hay '+tractos+'.');
  const sugerencia=p.ciclos?.propuesta;
  const avances=sugerencia?sugerencia.campo+sugerencia.ingenio:0;
  const vagones=agregar(vagon,'Transporte',(Math.max(necesarias,tractos)+avances)*relacion);
  const habilitados=Math.min(tractos,Math.max(0,Math.floor(vagones.unidades/relacion)-avances));
  const topeRuta=transporte.asignar(habilitados);
  posiciones.push({tipo:camion,labor:'Transporte',nominal:equipo(camion),efectivo:equipo(camion)*factor,capacidadUnidad:habilitados?topeRuta/habilitados:0,necesarias,unidades:tractos,capacidad:topeRuta});
  if(avanzado){
    // Cada vagón acoplado recorre el mismo ciclo. No imponer además un
    // rendimiento horario genérico por vagón independiente de la carga del tren.
    const tractora=posiciones[posiciones.length-1];
    if(!p.ciclos.limitarTH)tractora.efectivo=tractora.capacidadUnidad/horas;
    vagones.capacidad=topeRuta;
    vagones.capacidadUnidad=habilitados?topeRuta/(habilitados*relacion):0;
    vagones.efectivo=vagones.capacidadUnidad/horas;
    vagones.nominal=vagones.efectivo/factor||0;
  }
  const limites=posiciones.map(e=>({nombre:e.tipo,t:e.capacidad}));
  if(manual)limites.push({nombre:'Cortadores',t:cortePersona*corteros});
  const capacidad=Math.min(...limites.map(a=>a.t));
  const cuello=limites.filter(a=>Math.abs(a.t-capacidad)<1e-7).map(a=>a.nombre).join(' + ');
  const factible=capacidad>=t-1e-7&&(!sugerencia||vagones.unidades>=vagones.necesarias);
  const servidas=factible?t:Math.min(t,capacidad);
  const faltan=t-servidas;
  const {viajesDia:viajes,horasDia:horasCamiones,horasVagon,recargosTren,programa}=transporte.despachar(servidas,dias);
  const usoRuta=avanzado?usoVial14(rutas,dias,tractos,relacion):null;
  const filas=posiciones.map(e=>{
    const horasDiaFlota=e.tipo===camion?horasCamiones:avanzado&&e.tipo===vagon?(horasVagon??horasCamiones*relacion):e.campo?e.campo.tHora>0?servidas/e.campo.tHora:0:e.efectivo>0?servidas/e.efectivo:0;
    const horasDia=e.unidades?horasDiaFlota/e.unidades:0;
    const horasMes=horasDiaFlota*dias;
    const cicloActual=e.campo?.ajuste?.minutos;
    const cicloLimite=cicloActual&&e.unidades>1?60*e.campo!.ajuste.carga*e.campo!.eficiencia*e.campo!.utiles*(e.unidades-1)/t:null;
    const campo=e.campo?{...e.campo,cicloLimite,segundos:cicloLimite!=null?Math.max(0,(cicloActual-cicloLimite)*60):null,horasPorEquipo:horasDia,horasMeta:e.campo.tHora?t/e.campo.tHora:0,
      horasLibres:e.campo.utiles*e.unidades-horasDiaFlota,
      sinUna:Math.max(0,t-Math.max(0,e.unidades-1)*e.capacidadUnidad),
      falta:Math.max(0,t-e.capacidad),saldo:e.capacidad-t,
      ritmoNecesario:e.unidades?t/(e.unidades*e.campo.utiles*e.campo.eficiencia):null}:undefined;
    const log=usoRuta&&e.tipo===camion?{horasMotor:usoRuta.hMotor,galonesCiclo:usoRuta.galones,usosRuta:usoRuta.porRuta}:
      usoRuta&&e.tipo===vagon?{...(recargosTren?{recargosTren}:{}),horasMotor:horasMes,usosRuta:usoRuta.vagones.map(x=>({...x,unidades:x.hCiclo>0?x.unidades:0})).filter(x=>x.unidades)}:{};
    return {...e,...log,campo,horasDia,horasDiaFlota,horasMes,horasMesUnidad:horasDia*dias,horasSemana:horasDiaFlota*Math.min(7,dias),
      horasAnio:horasMes*12,toneladas:servidas*dias,carga:e.capacidad?servidas/e.capacidad:0,
      operadoresPorTurno:e.tipo===vagon?0:e.unidades,toneladasUnidad:e.unidades?servidas*dias/e.unidades:0};
  });
  // Contraste de flujo. Para un despacho seguido, desplazar la salida de la
  // flota hasta el último inicio posible dentro de la jornada. Determinar
  // cuánta caña debería estar lista antes de arrancar el corte. Es una
  // condición operativa. No se vuelve a vender ni a cargar ese inventario.
  if(programa&&servidas>0){
    const tasas=filas.filter(x=>x.campo).map(x=>x.campo!.tHora*x.unidades);
    if(tasas.length&&Math.min(...tasas)>0){
      const ritmo=Math.min(...tasas);
      for(const jornada of programa.dias){
        const entregas=jornada.viajes.map(v=>{
          const r=rutas[v.indice];
          return {min:v.desde+60*(r.vial?.hV??r.km/velocidad)+v.carga,t:v.t};
        }).sort((a,b)=>a.min-b.min);
        let t=0,demora=0;
        for(const salida of entregas){
          t+=salida.t;
          demora=Math.max(demora,60*t/ritmo-salida.min);
        }
        const fin=jornada.viajes.reduce((m,v)=>Math.max(m,v.descarga),jornada.fin);
        jornada.demora=Math.min(demora,Math.max(0,horas*60-fin));
        jornada.anticipo=Math.max(0,demora-jornada.demora)*ritmo/60;
      }
      programa.anticipo=Math.max(0,...programa.dias.map(x=>x.anticipo??0));
    }
  }
  return {filas,rutas,programa,ventana:horas,uso,disponible,eficiencia,capacidad,tViaje,corteros,corterosNecesarios,cortePersona,alertas,factible,servidas,faltan,toneladasMes:servidas*dias,cuello,
    km:rutas.reduce((a,r)=>a+r.km*r.tDia,0)/suma,viajes,tractos,tractosHabilitados:habilitados,horasUtiles,vagonesPorTracto:relacion,
    criterio:programa?'Una flota por frente. El reparto conserva los pesos por municipio y los viajes enteros.':sugerencia?'Conjuntos por ruta. Los avances rotan sin conductor adicional.':'Flota dedicada por ruta, viajes completos por jornada y mezcla fija. Cada vagón se imputa al transporte sin conductor adicional.'};
}

type Ruta13 = {nombre:string; km:number; tDia:number;vial?:any;comun14?:any};
type ParametrosRuta13 = {
  recorridos:Ruta13[]; dias?:number; horasUtiles:number; efectivo:number; horas:number;
  velocidad:number; cola:number; tViaje:number; continuo?:boolean;
};
const arriba = (x:number) => x>0?Math.max(1,Math.ceil(x-1e-9)):0;

/** Motor común del diseño y del presupuesto editable. Las cuotas municipales
 * son pesos relativos. Se cobra el último viaje de cada jornada y recorrido
 * antes de extender el despacho a los días con caña. El arrastre fraccional
 * solo se permite si se seleccionó expresamente el modo continuo. */
export function transporteDiario13({recorridos,dias:periodo,horasUtiles,efectivo,horas,
  velocidad,cola,tViaje,continuo=false}:ParametrosRuta13) {
  const tecnico=efectivo*horas;
  const cargas=(t:number)=>continuo?t/tViaje:arriba(t/tViaje);
  const rutas=recorridos.map(r=>{
    const {km,tDia}=r;
    const ciclo=r.vial?.ciclo??(2*km/velocidad+cola);
    const turnosCiclo=km>0&&ciclo>0?(continuo?horasUtiles/ciclo:Math.floor(horasUtiles/ciclo+1e-10)):0;
    // Límite por rendimiento y por tiempo. Se mantiene la capacidad máxima de
    // carga en cada viaje completo, aunque se despache una última carga parcial.
    const s=r.vial?.tren14;
    const capacidadUnidad=s?s.capacidad:r.vial&&!r.vial.limitarTH?turnosCiclo*tViaje:Math.min(tecnico,turnosCiclo*tViaje);
    const viajesPorTracto=s?s.posibles:capacidadUnidad>0?Math.min(turnosCiclo,cargas(capacidadUnidad)):0;
    const necesarias=s?s.m:capacidadUnidad>0?arriba(tDia/capacidadUnidad):0;
    return {...r,nombre:r.nombre,km,tDia,ciclo,viajesPorTracto,capacidadUnidad,necesarias,viajesNecesarios:s?s.viajes:cargas(tDia),
      tractos:0,viajes:0,capacidad:0,tServidas:0,horasDiaFlota:0,horasMes:0,kmDia:0};
  });
  const activas=rutas.filter(r=>r.tDia>0);
  const suma=activas.reduce((s,r)=>s+r.tDia,0);
  const comun=activas.length>1&&activas[0].comun14?prepararDespacho14(activas,horasUtiles,tViaje,efectivo,periodo):null;
  const necesarias=comun?.necesarias??activas.reduce((a,b)=>a+b.necesarias,0);
  let asignadas=0,topeComun=0;
  function asignar(habilitados:number){
    if(comun){
      asignadas=habilitados;
      topeComun=comun.capacidad(asignadas,true);
      return topeComun;
    }
    for(const r of activas)r.tractos=0;
    const hayRutas=activas.length>0&&activas.every(r=>r.capacidadUnidad>0);
    // Máximo volumen de dos o más rutas dedicadas manteniendo el mismo reparto.
    // El mínimo de unidades para cada volumen es una función escalonada monótona.
    if(activas.every(r=>r.vial?.tren14)&&habilitados>=activas.reduce((s,r)=>s+r.necesarias,0)){
      for(const r of activas)r.tractos=r.necesarias;
    }else if(hayRutas && activas.length===1)activas[0].tractos=habilitados;
    else if(hayRutas && habilitados>=activas.length) {
      let bajo=0,alto=habilitados*Math.max(...activas.map(r=>r.capacidadUnidad));
      for(let i=0;i<60;i++){
        const test=(bajo+alto)/2;
        const n=activas.reduce((a,r)=>a+arriba(test*(r.tDia/suma)/r.capacidadUnidad),0);
        if(n<=habilitados)bajo=test; else alto=test;
      }
      for(const r of activas)r.tractos=arriba(bajo*(r.tDia/suma)/r.capacidadUnidad);
      let libres=habilitados-activas.reduce((s,r)=>s+r.tractos,0);
      while(libres-->0){
        const destino=activas.reduce((a,b)=>a.tractos*a.capacidadUnidad/a.tDia<=b.tractos*b.capacidadUnidad/b.tDia?a:b);
        destino.tractos++;
      }
    }
    for(const r of activas)r.capacidad=Math.min(r.tractos*r.capacidadUnidad,r.vial?.tren14?.limite??Infinity);
    const topeRuta=activas.length?Math.min(...activas.map(r=>r.capacidad*suma/r.tDia)):0;
    return topeRuta;
  }
  function despachar(servidas:number,dias:number){
    let programa:Programa14|undefined;
    if(comun){
      programa=comun.programar(Math.min(servidas,topeComun),asignadas,topeComun);
      programa.conUnaMenos=asignadas>0?comun.capacidad(asignadas-1,false):0;
      aplicarDespacho14(programa,activas);
    }else
    for(const r of activas){
      r.viajes=r.horasDiaFlota=r.horasMes=r.kmDia=0;
      r.tServidas=servidas*r.tDia/suma;
      if(!r.capacidadUnidad||!r.tServidas)continue;
      // Cargas completas por camión y un remanente. Ningún camión excede
      // su techo técnico, aunque este sea menor que viajes × capacidad de carga.
      const llenos=Math.min(r.tractos,Math.floor(r.tServidas/r.capacidadUnidad+1e-10));
      const resto=Math.max(0,r.tServidas-llenos*r.capacidadUnidad);
      r.viajes=llenos*r.viajesPorTracto+(resto>1e-8?cargas(resto):0);
      // Distribuir las cargas completas entre vehículos antes de recurrir
      // a un viaje parcial por unidad limitada por su rendimiento en t/h.
      if(r.vial&&!continuo){
        const completos=Math.floor(r.capacidadUnidad/tViaje+1e-10);
        const limite=completos*tViaje*r.tractos;
        const parcial=r.capacidadUnidad-completos*tViaje;
        r.viajes=r.tServidas<=limite+1e-8||parcial<=1e-8?cargas(r.tServidas):
          completos*r.tractos+Math.min(r.tractos,arriba((r.tServidas-limite)/parcial));
      }
      if(r.vial?.tren14)r.viajes=arriba(r.tServidas/r.vial.tren14.peso);
      r.horasDiaFlota=r.vial&&!r.vial.limitarTH?r.viajes*r.ciclo:Math.max(r.viajes*r.ciclo,r.tServidas/efectivo);
      r.horasMes=r.horasDiaFlota*dias;
      r.kmDia=2*r.km*r.viajes;
    }
    const viajes=programa?programa.viajes/dias:rutas.reduce((a,r)=>a+r.viajes,0);
    const horasCamiones=rutas.reduce((a,r)=>a+r.horasDiaFlota,0);
    const usoRuta=activas.length&&activas.every(x=>x.vial)?usoVial14(activas,dias,0,1):undefined;
    const horasVagon=activas.length&&activas.every(r=>r.vial?.tren14)?activas.reduce((s,r)=>s+r.vial.tren14.unidades*Math.max(r.horasDiaFlota,r.viajes*r.vial.tren14.minutosVagon/60),0):undefined;
    const origen=activas[0]?.vial?.tren14;
    const recargosTren=origen?{
      fijo:(origen.a?origen.mensualA:0)+(origen.i?origen.mensualI:0),
      variable:activas.reduce((s,r)=>{const z=r.vial.tren14;return s+dias*r.viajes*(z.peaje+z.intercambio*(Number(z.a>0)+Number(z.i>0)));},0)
    }:undefined;
    return {horasVagon,recargosTren,programa,viajesDia:viajes, viajesPeriodo:programa?.viajes??viajes*dias, horasDia:horasCamiones, horasPeriodo:horasCamiones*dias, usoRuta};
  }
  return {rutas,asignar,despachar,necesarias};
}
