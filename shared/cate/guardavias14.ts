/** Una misma liquidación vial para el optimizador, la vista previa y la comparación.
 * Los turnos son coberturas. En planta se dimensionan personas y relevos por separado.
 */
import { PERIODO_BASE, CARGOS_BASE } from './seed';
import { periodoCivil14 } from './calendario14';
import { jornadas13 } from './jornadas13';
import { precioJornal14, clavesApoyo14, guia14, vincular14, servicioRotativo14, baseApoyo14 } from './jornal14';

export type IdApoyo14='C1'|'C3'|'C16'|'C10';
export const cargosComparables14:Record<IdApoyo14,string>={C1:'Guardavías',C3:'Ayudantes',C16:'Recogedores',C10:'Despachadores'};
type Guía=ReturnType<typeof guia14>;
export function detalleVial14(e:any,guia:Guía){
 return !!(e.pago==='Tercerizado'||e.porFranjaApoyo||e.jornadaDetallada||e.mesJornal||e.utilidadJornal>0||(e.baseJornal||'Cargo')!=='Cargo'||
  e.basePorApoyo?.C1||Object.values(e.preciosJornal?.C1||{}).some(Boolean)||e.margenJornal?.C1!=null||guia.some(x=>x.historial));
}
export function opcionesViales14(e:any,per:any,puestos:number,turno:string,guia:Guía,vialPorFranja:boolean,id:IdApoyo14='C1'){
 const vial=id==='C1';
 const c=CARGOS_BASE.find(x=>x.id===id)!,s=baseApoyo14(e,id,true);
 const jornada=jornadas13({puestos,esquema:turno,per,semana:e.semana,dias:e.dias,pagados:e.pagados,
  diasSemana:e.diasSemana,reserva:e.reserva,salario:s.salario,auxilio:c.auxilio,turnosCubiertos:turno==='3x8'?3:2,
  jornal8:vial?e.jornal8:0,jornal12:vial?e.jornal12:0,recargoTercero:c.recargoTercero,
  horasOrdinariasDia:(!vial||e.jornadaDetallada)?(turno==='3x8'?e.ord8Apoyo:e.ord12Apoyo):undefined});
 const j={...jornada,cargoId:id,origenPlanta:s.fuente,nombre:c.nombre,salarioSolicitado:s.salario,externo:false,costo:jornada.costoPropio};
 return ['Propio',e[clavesApoyo14[id]]==='Tercerizado'?'Tercerizado':'Tercero'].map(pago=>{
  const ext=pago!=='Propio',g=vialPorFranja?vincular14({...e,[clavesApoyo14[id]]:pago},id,j,guia):j;
  const admisible=(!vial||puestos>=e.minimo)&&(!ext||g.jornalApto);
  return servicioRotativo14({...g,pago,externo:ext,costo:ext?g.costoTercero:g.costoPropio,admisible,
    proveedor:ext?e.proveedoresApoyo?.[id]||'':'',vialPorFranja});
 });
}

// Equivalente por turno cubierto. Los fijos de planta se distribuyen entre todos
// los jornales de la cobertura, incluso si hay relevo o días pagados sin actividad.
// Únicamente los recargos y extras siguen la fecha y la hora de cada tramo.
export function proyeccionMensual14(g:any,guia:Guía,per:any){
 const d=g.detalle,jornales=g.externo?g.jornalesFacturados??g.jornales:g.jornales;
 if(!jornales||!g.puestos)throw Error('Falta la demanda de turnos.');
 const prest=per.cesantiasPct+per.interesesCesantiasPct+per.primaPct;
 const cargas=1+prest+per.saludPct+per.pensionPct+per.arlPct+per.cajaPct+per.icbfPct+per.senaPct;
 const fijo=g.externo?0:(d.basico*(cargas+per.vacacionesPct)+d.auxilio*(1+prest)+d.dotacion)/jornales;
 const lista=guia.filter(f=>f.horas===g.hTurno).slice(0,g.turnos);
 const franjas=lista.map((f,i)=>{
  const bloques=f.escenarios.map(z=>{
   const cant=g.puestos*z.veces;
   const a=per.calCATE?.activos.find((x:any)=>x.fecha===z.fechas[0]);
   const civil=a?{a,b:per.calCATE.diasMes[a.n]}:undefined;
   const legacy=g.cargoId==='C1'&&!g.vialPorFranja;
   const v=g.externo?z.v:precioJornal14(per,g.salario,f.inicio,f.horas,z.hf,false,0,g.horasOrdinariasDia,civil);
   const extra=v.extraDia+v.extraNoche;
   const variable=(extra+v.noche+v.festivo)*cargas+v.noche*per.vacacionesPct;
   const unitario=g.externo?(legacy?g.jornal:z.aplicado):fijo+variable;
   const origen=!g.externo?'Nómina prorrateada':legacy?g.porTurno[i].origen:z.origen;
   return {clase:z.clase,fechas:z.fechas,cant,horasFestivas:z.hf*cant,unitario,importe:cant*unitario,origen,
    fijo,recargos:g.externo?null:variable,devengado:g.externo?null:d.basico/jornales+extra+v.noche+v.festivo};
  });
  // La diferencia contractual se factura al promedio de la franja.
  // No se atribuyen festivos, horas trabajadas ni fechas ficticias a esa diferencia.
  if(g.tercerizado&&g.diasFacturados!==g.dias){
   const cant=g.puestos*(g.diasFacturados-g.dias),unitario=f.efectivo;
   bloques.push({clase:cant>0?'Disponibilidad sin operación':'Ajuste a mes de nómina',fechas:[],cant,horasFestivas:0,unitario,
    importe:cant*unitario,origen:'Promedio pactado por franja',fijo:0,recargos:null,devengado:null});
  }
  const cantidad=bloques.reduce((s,z)=>s+z.cant,0),total=bloques.reduce((s,z)=>s+z.importe,0);
  const contar=(cl:string)=>bloques.reduce((s,z)=>s+(z.clase===cl?z.cant:0),0);
  const habiles=contar('Hábil'),festivos=contar('Festivo completo');
  return {id:f.id,nombre:f.nombre,cantidad,habiles,festivos,mixtos:Math.max(0,g.puestos*g.dias-habiles-festivos),
    hFestivas:bloques.reduce((s,z)=>s+z.horasFestivas,0),medio:total/cantidad,total,bloques};
 });
 const suma=franjas.reduce((s,z)=>s+z.total,0),costo=g.externo?g.costoTercero:g.costoPropio;
 if(Math.abs(suma-costo)>Math.max(.005,Math.abs(costo)*1e-12)||!Number.isFinite(suma)||
    Math.abs(franjas.reduce((s,z)=>s+z.cantidad,0)-jornales)>.00001)throw Error('El costo por franja no concilia con '+g.nombre+'.');
 return {cargoId:g.cargoId,nombre:g.nombre,horas:g.hTurno,turnos:g.turnos,dias:g.dias,pagados:g.pagados,puestos:g.puestos,
  tipo:g.tercerizado?'Tercerizado':g.externo?'Contratista':'Propio',tercerizado:!!g.tercerizado,
  diasFacturados:g.externo?g.diasFacturados:g.pagados,jornalesOperativos:g.jornales,
  jornalesSinActividad:g.jornalesSinActividad||0,costoSinActividad:g.costoSinActividad||0,plantilla:g.externo?null:g.plantilla,
  salario:g.externo?g.baseServicio:g.salario,mes:per.calCATE?.mes||'Promedio',jornales,franjas,medio:costo/jornales,
  total:costo,conGG:costo*(1+per.ggPct),porPuesto:costo/g.puestos,dia:costo/g.dias,
  devengado:g.externo?null:d.basico+d.nocturno+d.extras+d.festivo,
  fuente:g.externo?g.fuenteServicio||'Por jornal':'Básico, cargas y relevos'};
}
// Los componentes de un servicio son una explicación de su precio guía.
// La diferencia con ofertas o pagos documentados sustituye ese precio una sola vez.
function componentesViales14(g:any,guia:Guía,p:any){
 const d=g.detalle,he=g.desgloseHoras;
 const cantidades=(campo:string)=>guia.filter(z=>z.horas===g.hTurno)
   .reduce((s,z)=>s+z.escenarios.reduce((a,v)=>a+v.veces*g.puestos*(g.tercerizado?g.diasFacturados/g.dias:1)*Number(v.v[campo as keyof typeof v.v]),0),0);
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
 if(Math.abs(Object.values(rubros).reduce((a,b)=>a+b,0)-g.costo)>.01)throw Error('Verificá el desglose de '+g.nombre+'.');
 return rubros;
}
export function compararGuardavias14(e:any){
 return compararApoyo14(e,'C1',e.guardas||e.minimo);
}
export function compararApoyo14(e:any,id:IdApoyo14,puestos:number){
 const per=periodoCivil14(e,PERIODO_BASE);
 if(!Object.hasOwn(cargosComparables14,id))throw Error('Revisá el cargo.');
 if(id==='C1'){
 if(!Number.isInteger(puestos)||!Number.isInteger(e.minimo)||e.minimo<3||puestos<e.minimo||puestos>1000)
  throw Error('Revisá los puestos y el mínimo vial. Para simular tres puestos, fijá el mínimo en tres.');
 }else if(!Number.isSafeInteger(puestos)||puestos<1)throw Error('Revisá los puestos de '+cargosComparables14[id]+'.');
 if(!Number.isInteger(e.dias)||e.dias<1||e.dias>(per.calCATE?.lim??30)||!Number.isInteger(e.pagados)||e.pagados<1||e.pagados>30||
   e.pagados<Math.min(e.dias,30)||!Number.isInteger(e.diasSemana)||e.diasSemana<1||e.diasSemana>7)
  throw Error('Revisá los días de operación, de pago y de la semana pico.');
 const guia=guia14(e,id),detallado=id!=='C1'||detalleVial14(e,guia);
 if(guia.some(v=>!Number.isFinite(v.margen)||v.margen<0||v.margen>1))throw Error('La utilidad del contratista debe estar entre 0 y 100 %.');
 const comparar=(turno:string)=>opcionesViales14(e,per,puestos,turno,guia,detallado,id).map(g=>{
  // Proyectos clásicos con despachador de planta y jornada sin personalizar.
  if(id==='C10'&&!g.externo&&!e.jornadaDetallada&&e.vinculoDes!=='Auto'&&g.horasOrdinariasDia!==8){
   g=opcionesViales14({...e,ord8Apoyo:8,ord12Apoyo:8},per,puestos,turno,guia,detallado,id)[0];
  }
  const total=g.costo*(1+per.ggPct);
  return {g,total,mes:proyeccionMensual14(g,guia,per),costo:g.costo,gg:total-g.costo,porDia:g.costo/e.dias,hora:g.costo/g.horasCubiertas,
   porPuesto:g.costo/puestos,jornal:g.costo/(g.jornalesFacturados??g.jornales),desglose:componentesViales14(g,guia,per)};
 });
 const [pl8,ct8]=comparar('3x8'),[pl12,ct12]=comparar(e.turno==='12x24'?'12x24':'2x12');
 const alternativas=[pl8,ct8,pl12,ct12],ahorro=pl8.costo-ct8.costo;
 if(alternativas.some(r=>r.g.horasCubiertas!==puestos*24*e.dias||!Number.isFinite(r.costo)||r.costo<0))throw Error('Revisá la cobertura y los precios del servicio.');
 const franjas=[ct8,ct12].flatMap(r=>r.g.porTurno.map((z:any)=>({...z,cantidad:(r.g.diasFacturados??e.dias)*puestos,horas:r.g.hTurno})));
 return {id,cargo:cargosComparables14[id],alternativas,franjas,puestos,horas:puestos*24*e.dias,dias:e.dias,pagados:e.pagados,pico:e.diasSemana,per,
  detallado,ahorro,umbral:pl8.costo/ct8.mes.jornales,utilidad:guia[0].margen,basePlanta:pl8.g.salario,baseServicio:ct8.g.baseServicio};
}
