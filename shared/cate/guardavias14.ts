/** Una misma liquidación vial para el optimizador, la vista previa y la comparación.
 * Los turnos son coberturas. En planta se dimensionan personas y relevos por separado.
 */
import { PERIODO_BASE, CARGOS_BASE } from './seed';
import { periodoCivil14 } from './calendario14';
import { jornadas13 } from './jornadas13';
import { guia14, vincular14, servicioRotativo14, baseApoyo14 } from './jornal14';

type Guía=ReturnType<typeof guia14>;
export function detalleVial14(e:any,guia:Guía){
 return !!(e.porFranjaApoyo||e.jornadaDetallada||e.mesJornal||e.utilidadJornal>0||(e.baseJornal||'Cargo')!=='Cargo'||
  e.basePorApoyo?.C1||Object.values(e.preciosJornal?.C1||{}).some(Boolean)||e.margenJornal?.C1!=null||guia.some(x=>x.historial));
}
export function opcionesViales14(e:any,per:any,puestos:number,turno:string,guia:Guía,vialPorFranja:boolean){
 const c=CARGOS_BASE.find(x=>x.id==='C1')!,s=baseApoyo14(e,'C1',true);
 const jornada=jornadas13({puestos,esquema:turno,per,semana:e.semana,dias:e.dias,pagados:e.pagados,
  diasSemana:e.diasSemana,reserva:e.reserva,salario:s.salario,auxilio:c.auxilio,turnosCubiertos:turno==='3x8'?3:2,
  jornal8:e.jornal8,jornal12:e.jornal12,recargoTercero:c.recargoTercero,
  horasOrdinariasDia:e.jornadaDetallada?(turno==='3x8'?e.ord8Apoyo:e.ord12Apoyo):undefined});
 const j={...jornada,cargoId:'C1',origenPlanta:s.fuente,nombre:c.nombre,salarioSolicitado:s.salario,externo:false,costo:jornada.costoPropio};
 return ['Propio','Tercero'].map(pago=>{
  const ext=pago==='Tercero',g=vialPorFranja?vincular14({...e,pago},'C1',j,guia):j;
  const admisible=puestos>=e.minimo&&(!ext||g.jornalApto);
  return servicioRotativo14({...g,pago,externo:ext,costo:ext?g.costoTercero:g.costoPropio,admisible,
    proveedor:ext?e.proveedoresApoyo?.C1||'':'',vialPorFranja});
 });
}

// Los componentes de un servicio son una explicación de su precio guía.
// La diferencia con ofertas o pagos documentados sustituye ese precio una sola vez.
function componentesViales14(g:any,guia:Guía,p:any){
 const d=g.detalle,he=g.desgloseHoras;
 const cantidades=(campo:string)=>guia.filter(z=>z.horas===g.hTurno)
   .reduce((s,z)=>s+z.escenarios.reduce((a,v)=>a+v.veces*g.puestos*Number(v.v[campo as keyof typeof v.v]),0),0);
 const v=(key:string,propio:number)=>g.externo?cantidades(key):propio;
 const basico=v('basico',d.basico),noche=v('noche',d.nocturno),extraD=v('extraDia',he.extraDia),
   extraN=v('extraNoche',he.extraNoche),festivo=v('festivo',d.festivo),aux=v('auxilio',d.auxilio);
 const remuneracion=basico+noche+extraD+extraN+festivo;
 const utilidad=v('utilidad',0),teorico=v('costo',g.costo),sugerido=v('sugerido',g.costo);
 const rubros:Record<string,number>={
   'Básico ordinario':basico,'Recargo nocturno ordinario':noche,'Extras diurnas completas':extraD,
   'Extras nocturnas completas':extraN,'Descanso obligatorio y festivos':festivo,'Auxilio de transporte':aux,
   'Salud':remuneracion*p.saludPct,'Pensión':remuneracion*p.pensionPct,'Riesgos laborales':remuneracion*p.arlPct,
   'Caja de compensación':remuneracion*p.cajaPct,'ICBF':remuneracion*p.icbfPct,'SENA':remuneracion*p.senaPct,
   'Cesantías':(remuneracion+aux)*p.cesantiasPct,'Intereses de cesantías':(remuneracion+aux)*p.interesesCesantiasPct,
   'Prima de servicios':(remuneracion+aux)*p.primaPct,'Vacaciones':v('vacaciones',d.vacaciones),
   'Dotación':v('dotacion',d.dotacion),'Utilidad del contratista':utilidad,
   'Redondeo de los jornales':sugerido-teorico-utilidad,'Ajuste al precio aplicado':Math.abs(g.costo-sugerido)<.000001?0:g.costo-sugerido
 };
 if(Math.abs(Object.values(rubros).reduce((a,b)=>a+b,0)-g.costo)>.01)throw Error('Verificá el desglose de guardavías.');
 return rubros;
}
export function compararGuardavias14(e:any){
 const per=periodoCivil14(e,PERIODO_BASE),puestos=e.guardas||e.minimo;
 if(!Number.isInteger(puestos)||!Number.isInteger(e.minimo)||e.minimo<3||puestos<e.minimo||puestos>1000)
  throw Error('Revisá los puestos y el mínimo vial. Para simular tres puestos, fijá el mínimo en tres.');
 if(!Number.isInteger(e.dias)||e.dias<1||e.dias>(per.calCATE?.lim??30)||!Number.isInteger(e.pagados)||e.pagados<1||e.pagados>30||
   e.pagados<Math.min(e.dias,30)||!Number.isInteger(e.diasSemana)||e.diasSemana<1||e.diasSemana>7)
  throw Error('Revisá los días de operación, de pago y de la semana pico.');
 const guia=guia14(e,'C1'),detallado=detalleVial14(e,guia);
 if(guia.some(v=>!Number.isFinite(v.margen)||v.margen<0||v.margen>1))throw Error('La utilidad del contratista debe estar entre 0 y 100 %.');
 const comparar=(turno:string)=>opcionesViales14(e,per,puestos,turno,guia,detallado).map(g=>{
  const total=g.costo*(1+per.ggPct);
  return {g,total,costo:g.costo,gg:total-g.costo,porDia:g.costo/e.dias,hora:g.costo/g.horasCubiertas,
   porPuesto:g.costo/puestos,jornal:g.costo/g.jornales,desglose:componentesViales14(g,guia,per)};
 });
 const [pl8,ct8]=comparar('3x8'),[pl12,ct12]=comparar(e.turno==='12x24'?'12x24':'2x12');
 const alternativas=[pl8,ct8,pl12,ct12],ahorro=pl8.costo-ct8.costo;
 if(alternativas.some(r=>r.g.horasCubiertas!==puestos*24*e.dias||!Number.isFinite(r.costo)||r.costo<0))throw Error('Revisá la cobertura y los precios del servicio.');
 const franjas=[ct8,ct12].flatMap(r=>r.g.porTurno.map((z:any)=>({...z,cantidad:e.dias*puestos,horas:r.g.hTurno})));
 return {alternativas,franjas,puestos,horas:puestos*24*e.dias,dias:e.dias,pagados:e.pagados,pico:e.diasSemana,per,
  detallado,ahorro,umbral:pl8.costo/ct8.g.jornales,utilidad:guia[0].margen,basePlanta:pl8.g.salario,baseServicio:ct8.g.baseServicio};
}
