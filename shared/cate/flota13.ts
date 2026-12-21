/**
 * Jornada de flota del frente. Se resuelve la cuota por ruta antes de calcular
 * costos. No usa la media de kilómetros para redondear viajes de rutas distintas.
 * Sin efectos secundarios. Los resultados de horas son por periodo operativo.
 */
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
  const horasUtiles = horas*uso*disponible;
  const factor = uso*disponible*eficiencia;
  const tViaje = entrada(per.tViaje,'la capacidad por viaje',0.000001);
  const velocidad = entrada(per.velKmh,'la velocidad',0.000001);
  const cola = entrada(per.tCargaDescarga,'las horas de carga y espera',0);
  const relacion = entrada(p.vagonesPorTracto??1,'los vagones por cabezote',1,100,true);
  const manual = p.modo==='Manual';
  if(!manual && p.modo!=='Mecanizado')throw new Error('Seleccioná cosecha manual o mecanizada.');
  const equipo = (tipo:string) => {
    const e = (p.equipos as Equipo13[]).find(f=>f.tipo.split(' · ')[0]===tipo);
    if(!e)throw new Error('Falta la ficha de '+tipo+'.');
    return entrada(e.rendTH,'el rendimiento de '+tipo,0);
  };
  const arriba = (x:number) => x>0?Math.max(1,Math.ceil(x-1e-9)):0;
  const fijas = p.fijas??{};
  const cantidad=(tipo:string,automatico:number)=>fijas[tipo]==null||fijas[tipo]===''?automatico:entrada(fijas[tipo],'las unidades de '+tipo,0,1e6,true);
  const tractor = 'Tractor cadeneo', camion='Tractomula', vagon='Vagón cañero';
  const principal = manual?'Alzadora':'Cosechadora';
  const tecnico = equipo(camion)*factor*horas;
  const posiciones: {tipo:string;labor:Labor13; nominal:number; efectivo:number; capacidadUnidad:number; necesarias:number; unidades:number; capacidad:number}[]=[];
  function agregar(tipo:string,labor:Labor13,minimo=0) {
    const nominal=equipo(tipo);
    const efectivo=nominal*factor;
    const capacidadUnidad=efectivo*horas;
    const necesarias=Math.max(minimo,capacidadUnidad>0?arriba(t/capacidadUnidad):0);
    const unidades=cantidad(tipo,necesarias);
    if(!capacidadUnidad)alertas.push(tipo+' sin rendimiento efectivo. Revisá horas y factores.');
    else if(unidades<necesarias)alertas.push(tipo+' requiere '+necesarias+' unidades para la meta y hay '+unidades+'.');
    const fila={tipo,labor,nominal,efectivo,capacidadUnidad,necesarias,unidades,capacidad:capacidadUnidad*unidades};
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
  const rutas=(p.rutas as {nombre:string;km:number;tDia:number}[]).map(r=>{
    const km=entrada(r.km,'los km de '+r.nombre);
    const tDia=entrada(r.tDia??(p.rutas.length===1?t:NaN),'las t/día de '+r.nombre);
    const ciclo=2*km/velocidad+cola;
    const turnosCiclo=km>0&&ciclo>0?Math.floor(horasUtiles/ciclo+1e-10):0;
    // Límite por rendimiento y por tiempo. Se mantiene la capacidad máxima de
    // carga en cada viaje completo, aunque se despache una última carga parcial.
    const capacidadUnidad=Math.min(tecnico,turnosCiclo*tViaje);
    const viajesPorTracto=capacidadUnidad>0?Math.min(turnosCiclo,arriba(capacidadUnidad/tViaje)):0;
    const necesarias=capacidadUnidad>0?arriba(tDia/capacidadUnidad):0;
    if(tDia>0&&!capacidadUnidad)alertas.push(r.nombre+(km>0?' no completa un ciclo diario con la ventana y el rendimiento elegidos.':' necesita una distancia vial positiva.'));
    return {...r,nombre:r.nombre,km,tDia,ciclo,viajesPorTracto,capacidadUnidad,necesarias,viajesNecesarios:arriba(tDia/tViaje),
      tractos:0,viajes:0,capacidad:0,tServidas:0,horasDiaFlota:0,horasMes:0,kmDia:0};
  });
  const suma=rutas.reduce((a,b)=>a+b.tDia,0);
  if(Math.abs(suma-t)>1e-6*Math.max(t,1))throw new Error('El reparto municipal debe sumar la cuota del frente.');
  const activas=rutas.filter(r=>r.tDia>0);
  const necesarias=rutas.reduce((a,b)=>a+b.necesarias,0);
  const tractos=cantidad(camion,necesarias);
  if(tractos<necesarias)alertas.push('Se requieren '+necesarias+' tractomulas para la mezcla. Hay '+tractos+'.');
  const vagones=agregar(vagon,'Transporte',Math.max(necesarias,tractos)*relacion);
  const habilitados=Math.min(tractos,Math.floor(vagones.unidades/relacion));
  const hayRutas=activas.length>0&&activas.every(r=>r.capacidadUnidad>0);
  // Máximo volumen de dos o más rutas dedicadas manteniendo el mismo reparto.
  // El mínimo de unidades para cada volumen es una función escalonada monótona.
  if(hayRutas && habilitados>=activas.length) {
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
  for(const r of activas)r.capacidad=r.tractos*r.capacidadUnidad;
  const topeRuta=activas.length?Math.min(...activas.map(r=>r.capacidad*suma/r.tDia)):0;
  posiciones.push({tipo:camion,labor:'Transporte',nominal:equipo(camion),efectivo:equipo(camion)*factor,capacidadUnidad:habilitados?topeRuta/habilitados:0,necesarias,unidades:tractos,capacidad:topeRuta});
  const limites=posiciones.map(e=>({nombre:e.tipo,t:e.capacidad}));
  if(manual)limites.push({nombre:'Cortadores',t:cortePersona*corteros});
  const capacidad=Math.min(...limites.map(a=>a.t));
  const cuello=limites.filter(a=>Math.abs(a.t-capacidad)<1e-7).map(a=>a.nombre).join(' + ');
  const factible=capacidad>=t-1e-7;
  const servidas=factible?t:Math.min(t,capacidad);
  const faltan=t-servidas;
  for(const r of activas){
    r.tServidas=servidas*r.tDia/suma;
    if(!r.capacidadUnidad||!r.tServidas)continue;
    // Cargas completas por camión y un remanente. Ningún camión excede
    // su techo técnico, aunque este sea menor que viajes × capacidad de carga.
    const llenos=Math.min(r.tractos,Math.floor(r.tServidas/r.capacidadUnidad+1e-10));
    const resto=Math.max(0,r.tServidas-llenos*r.capacidadUnidad);
    r.viajes=llenos*r.viajesPorTracto+(resto>1e-8?arriba(resto/tViaje):0);
    r.horasDiaFlota=Math.max(r.viajes*r.ciclo,r.tServidas/(equipo(camion)*factor));
    r.horasMes=r.horasDiaFlota*dias;
    r.kmDia=2*r.km*r.viajes;
  }
  const viajes=rutas.reduce((a,r)=>a+r.viajes,0);
  const horasCamiones=rutas.reduce((a,r)=>a+r.horasDiaFlota,0);
  const filas=posiciones.map(e=>{
    const horasDiaFlota=e.tipo===camion?horasCamiones:e.efectivo>0?servidas/e.efectivo:0;
    const horasDia=e.unidades?horasDiaFlota/e.unidades:0;
    const horasMes=horasDiaFlota*dias;
    return {...e,horasDia,horasDiaFlota,horasMes,horasMesUnidad:horasDia*dias,horasSemana:horasDiaFlota*Math.min(7,dias),
      horasAnio:horasMes*12,toneladas:servidas*dias,carga:e.capacidad?servidas/e.capacidad:0,
      operadoresPorTurno:e.tipo===vagon?0:e.unidades,toneladasUnidad:e.unidades?servidas*dias/e.unidades:0};
  });
  return {filas,rutas,capacidad,corteros,corterosNecesarios,cortePersona,alertas,factible,servidas,faltan,toneladasMes:servidas*dias,cuello,
    km:rutas.reduce((a,r)=>a+r.km*r.tDia,0)/suma,viajes,tractos,tractosHabilitados:habilitados,horasUtiles,vagonesPorTracto:relacion,
    criterio:'Flota dedicada por ruta, viajes completos por jornada y mezcla fija. Cada vagón se imputa al transporte sin conductor adicional.'};
}
