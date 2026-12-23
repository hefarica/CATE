/** Movilidad para relevos. No incluye caña, auxilio salarial ni camioneta de taller. */
import { jornadas13 } from './jornadas13';

// MODELO ECONOMICO CATE PROYECTO 2026 / Resum. Costos. Cuatro partidas anuales.
// Equivalente de toda la flota por sentido, no es el precio de un solo vehículo.
export const referenciaRuta14=(59940747*3+360899000)/(301*2*2*2);
export function validarMovilidad14(e:any) {
 validarRelevo14(e);
 const natural=(x:any,max=1000)=>Number.isInteger(x)&&x>0&&x<=max;
 const pesos=(x:any)=>Number.isFinite(x)&&x>=0&&x<=1e11;
 if(!['DosCambios','Comparar'].includes(e.politicaRuta)||!['Apoyo','Pendiente','Trayecto','Cambio','Extra','Incluido','Referencia'].includes(e.cobroRuta))
  throw Error('Revisá la cobertura y el cobro del transporte de personal.');
 if(!natural(e.vehiculosRuta)||!pesos(e.precioRuta))throw Error('Revisá los vehículos por cambio y la tarifa de movilidad del personal.');
 if(!['Apoyo','Pendiente','Incluido','Referencia'].includes(e.cobroRuta)&&!e.precioRuta)
  throw Error('Ingresá el precio por vehículo o dejá el transporte por cotizar.');
 if(!Array.isArray(e.administracion)||e.administracion.length>100)throw Error('Revisá los cargos de administración.');
 for(const a of e.administracion){
  if(!a||typeof a.nombre!=='string'||!a.nombre.trim()||a.nombre.length>120||!natural(a.cantidad,500)
   ||typeof (a.proveedor??'')!=='string'||(a.proveedor??'').length>120
   ||!['Propio','Jornal','Tercerizado','Incluido'].includes(a.vinculo)
   ||!pesos(a.salario??0)||!pesos(a.tarifa??0)
   ||(a.frente!=='Todos'&&!(typeof a.frente==='string'&&/^F[1-9]\d*$/.test(a.frente)&&Number(a.frente.slice(1))<=e.numero)))
    throw Error('Completá cargo, vínculo, frente y cantidad de la administración.');
  if(['Jornal','Tercerizado'].includes(a.vinculo)&&!a.tarifa)throw Error('Falta la tarifa diaria de '+a.nombre+'.');
 }
}
export function rutaPersonal14(e:any,turno:string){
 const cambios=turno==='3x8'?3:2,dias=e.dias,vehiculos=e.cobroRuta==='Apoyo'?0:e.vehiculosRuta;
 const trayectosDia=vehiculos*cambios*2,trayectos=trayectosDia*dias;
 const modo=e.cobroRuta,pendiente=modo==='Pendiente';
 const precio=modo==='Referencia'?referenciaRuta14:pendiente||modo==='Incluido'||modo==='Apoyo'?0:e.precioRuta;
 const facturados=modo==='Referencia'?cambios*2*dias:modo==='Trayecto'?trayectos:modo==='Cambio'?trayectos/2:modo==='Extra'?(cambios-2)*2*vehiculos*dias:0;
 const costo=precio*facturados;
 const permitida=cambios===2||(e.politicaRuta==='Comparar'&&!pendiente);
 return {modo,politica:e.politicaRuta,pendiente,permitida,cambios,dias,vehiculos,trayectosDia,trayectos,facturados,precio,costo,
   unidad:modo==='Apoyo'?'Supervisión y apoyo':modo==='Referencia'?'Flota por trayecto':modo==='Cambio'?'Ida y vuelta':modo==='Extra'?'Trayecto adicional':modo==='Trayecto'?'Trayecto':modo==='Incluido'?'Incluido':'Sin cotización',
   adicional:(cambios-2)*2*(modo==='Referencia'?1:vehiculos)*dias*precio/(modo==='Cambio'?2:1)};
}

// Una unidad administrativa es una plaza diurna. La nómina propia es mensual y
// el proveedor informa su tarifa por jornada. Lo ya cubierto por GG se informa aparte.
export function administracion14(e:any,id:string,per:any){
 return e.administracion.flatMap((a:any,i:number)=>{
  if(a.frente!=='Todos'&&a.frente!==id)return [];
  const propio=a.vinculo==='Propio', incluido=a.vinculo==='Incluido', cantidad=a.cantidad;
  const dias=a.vinculo==='Jornal'?e.dias:e.pagados;
  const j=propio?jornadas13({puestos:cantidad,esquema:'3x8',turnosCubiertos:1,inicio:7,per:{...per,calCATE:undefined,pctDominicalFestivo:0},
   semana:42,dias:e.dias,pagados:e.pagados,diasSemana:5,reserva:0,salario:a.salario||per.smmlv}):null;
  const costo=j?j.costoPropio:incluido?0:a.tarifa*cantidad*dias;
  return [{id:'ADM'+(i+1),nombre:a.nombre.trim(),cantidad,salario:j?.salario??(a.salario||null),vinculo:a.vinculo,
   costo,tarifa:propio||incluido?0:a.tarifa,proveedor:propio?'':a.proveedor||'',dias,horas:8,detalle:j?.detalle??null,
   fuente:propio?(a.salario?'Básico ingresado con piso del período':'Mínimo del período'):a.salario?'Básico informado':'Sin básico informado'}];
 });
}

// El relevo se desplaza en los vehículos de supervisión y apoyo. La tractomula
// puede continuar el ciclo. La ruta contratada del resto de la cuadrilla se
// valora, si existe, en rutaPersonal14. Estas ventanas no son jornales.
export function validarRelevo14(e:any){
 const a=e.relevo??{};
 const limites:Record<string,number[]>={km:[0,1000],ida:[1,150],regreso:[1,150],margen:[0,180],netas:[.01,e.horas]};
 if(typeof a!=='object'||Array.isArray(a))throw Error('Revisá los datos del relevo.');
 for(const [k,v] of Object.entries(a)){
   const b=limites[k];
   if(!b||typeof v!=='number'||!Number.isFinite(v)||v<b[0]||v>b[1])
    throw Error(k==='netas'?'Las horas útiles de transporte deben ser positivas y caber en la ventana de la flota.':'Revisá '+k+' en el traslado de los conductores.');
 }
}
function reloj14(m:number){
 const d=Math.floor(m/1440),t=m-d*1440;
 const fmt=(n:number)=>String(n).padStart(2,'0');
 return fmt(Math.floor(t/60))+':'+fmt(t%60)+(d?' ('+(d>0?'+':'')+d+' d)':'');
}

// Contraste de ingeniería a igual distancia y carga. Las paradas V11 son
// alternativas al servicio simulado, nunca se vuelven a sumar al ciclo activo.
export function contrasteV11(t:number,km:number,peso:number){
 if(!(peso>0&&km>=0&&t>=0))throw Error('El contraste necesita una carga útil positiva.');
 const carretera=120*km/21.9, fijos=23+22+5+5+5+10, ciclo=carretera+fijos;
 const viajes=t/peso, requeridos=Math.ceil(viajes-1e-10),horas=viajes*ciclo/60;
 const posibles=Math.floor(17*60/ciclo+1e-10);
 return {carretera,fijos,ciclo,viajes,requeridos,horas,continuas:horas/17,posibles,
  enteras:posibles?Math.ceil(requeridos/posibles):null};
}
export function planRelevo14(e:any,per:any,flota:any){
 const a=e.relevo??{},dias=e.dias;
 const rutas=flota.rutas.filter((r:any)=>r.tDia>0).map((r:any)=>{
  // Compatibilidad con recorridos de apoyo que sí fueron medidos. Jamás
  // deducir la base, la distancia ni el horario a partir de la ruta de caña.
  const declarado=a.km!=null&&a.ida!=null&&a.regreso!=null;
  const km=a.km??null, vIda=a.ida??null, vRegreso=a.regreso??null;
  const ida=km!=null&&vIda!=null?60*km/vIda:0, regreso=km!=null&&vRegreso!=null?60*km/vRegreso:0,margen=a.margen??0;
  const franjas=(!declarado||flota.programa?[]:[360,1080]).map(m=>({turno:m===360?'06–18':'18–06',
   salir:reloj14(m-Math.ceil(ida-1e-9)-Math.ceil(margen)),cambio:reloj14(m),
   retorno:reloj14(m+Math.ceil(regreso-1e-9))}));
  const z=r.vial?.tren14,peso=z?.peso??flota.tViaje;
  const vueltasMin=r.tractos>0?Math.ceil(r.viajesNecesarios/r.tractos):0;
  const maxMin=vueltasMin>0?60*flota.horasUtiles/vueltasMin:null;
  const holgura=maxMin==null?null:maxMin-60*r.ciclo;
  const cargado=60*(r.vial?.hC??r.km/per.velKmh),vacio=60*(r.vial?.hV??r.km/per.velKmh);
  const cobertura=r.capacidad/r.tDia;
  // Cota con el ciclo observado. Cuando cambia la flota se debe volver a
  // simular el intercambio, las bahías, los vagones y la demanda de la ruta.
  const minimo=flota.programa?null:r.capacidadUnidad>0?Math.ceil(r.tDia/r.capacidadUnidad-1e-10):null;
  const revisar=minimo!=null&&cobertura>=1-1e-9?Math.max(0,r.tractos-minimo):0;
  const ventanas=[['Día',1],['15 días',Math.min(15,dias)],['Período',dias]].map(([nombre,d])=>{
   const n=Number(d);
   return {nombre,dias:n,objetivo:n*r.tDia,capacidad:n*r.capacidad,entrega:n*r.tServidas,
     faltaRuta:n*Math.max(0,r.tDia-r.capacidad),faltante:n*Math.max(0,r.tDia-r.tServidas),
     viajes:n*r.viajes,horas:n*r.horasDiaFlota,tonKm:n*r.tServidas*r.km};
  });
  return {cobertura,minimo,revisar,ventanas,nombre:r.nombre,estimado:a.km==null||a.ida==null||a.regreso==null,
   km,vIda,vRegreso,ida,regreso,margen,franjas,horasTraslado:(ida+regreso)/60,kmCana:r.km,
   mulas:r.tractos,cargado,vacio,servicios:Math.max(0,r.ciclo*60-cargado-vacio),
   alce:z?.alce??null,patio:z?.patio??null,ciclo:r.ciclo*60,peso,viajes:r.viajes,
   meta:r.tDia,servidas:r.tServidas,viajesNecesarios:r.viajesNecesarios,
   vueltasMin,maxMin,holgura,viajesEnteros:r.ciclo>0?Math.floor(flota.horasUtiles/r.ciclo+1e-10):0,referencia:contrasteV11(r.tDia,r.km,peso)};
 });
 const mulas=flota.tractos;
 return {horas:12,cambiosDia:mulas?2:0,cambios:mulas?2*dias:0,puestos:mulas,
  coberturas:2*mulas*dias,dias,costoAdicional:0,utiles:flota.horasUtiles,
  netasManuales:a.netas!=null,kmEstimado:a.km==null,rutas};
}
