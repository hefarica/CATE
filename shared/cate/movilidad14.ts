/** Movilidad para relevos. No incluye caña, auxilio salarial ni camioneta de taller. */
import { jornadas13 } from './jornadas13';

// MODELO ECONOMICO CATE PROYECTO 2026 / Resum. Costos. Cuatro partidas anuales.
// Equivalente de toda la flota por sentido, no es el precio de un solo vehículo.
export const referenciaRuta14=(59940747*3+360899000)/(301*2*2*2);
export function validarMovilidad14(e:any) {
 const natural=(x:any,max=1000)=>Number.isInteger(x)&&x>0&&x<=max;
 const pesos=(x:any)=>Number.isFinite(x)&&x>=0&&x<=1e11;
 if(!['DosCambios','Comparar'].includes(e.politicaRuta)||!['Pendiente','Trayecto','Cambio','Extra','Incluido','Referencia'].includes(e.cobroRuta))
  throw Error('Revisá la cobertura y el cobro del transporte de personal.');
 if(!natural(e.vehiculosRuta)||!pesos(e.precioRuta))throw Error('Revisá los vehículos por cambio y la tarifa de movilidad del personal.');
 if(!['Pendiente','Incluido','Referencia'].includes(e.cobroRuta)&&!e.precioRuta)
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
 const cambios=turno==='3x8'?3:2,dias=e.dias,vehiculos=e.vehiculosRuta;
 const trayectosDia=vehiculos*cambios*2,trayectos=trayectosDia*dias;
 const modo=e.cobroRuta,pendiente=modo==='Pendiente';
 const precio=modo==='Referencia'?referenciaRuta14:pendiente||modo==='Incluido'?0:e.precioRuta;
 const facturados=modo==='Referencia'?cambios*2*dias:modo==='Trayecto'?trayectos:modo==='Cambio'?trayectos/2:modo==='Extra'?(cambios-2)*2*vehiculos*dias:0;
 const costo=precio*facturados;
 const permitida=cambios===2||(e.politicaRuta==='Comparar'&&!pendiente);
 return {modo,politica:e.politicaRuta,pendiente,permitida,cambios,dias,vehiculos,trayectosDia,trayectos,facturados,precio,costo,
   unidad:modo==='Referencia'?'Flota por trayecto':modo==='Cambio'?'Ida y vuelta':modo==='Extra'?'Trayecto adicional':modo==='Trayecto'?'Trayecto':modo==='Incluido'?'Incluido':'Sin cotización',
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
