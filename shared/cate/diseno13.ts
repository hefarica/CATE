/** Diseño de un frente nuevo. El objeto de entrada normalizado se puede volver a utilizar.
 * Los precios de oferta son propuestas, nunca ingresos reales ni compromisos.
 */
import { perfilCampo11, validarCampo11 } from './campoV11';
import { simularBalance14 } from './balance14';
import { validarMovilidad14, planRelevo14, rutaPersonal14, administracion14 } from './movilidad14';
import { PERIODO_BASE, INGENIOS_BASE, CARGOS_BASE, EQUIPOS_BASE, MIX_BASE } from './seed';
import { MUNICIPIOS, INGENIOS_UBICACIONES, distanciaKm } from './ubicacion';
import { clavesApoyo14, basesApoyo14, baseApoyo14, clavesJornal14, guia14, vincular14, validarSoportes14, servicioRotativo14 } from './jornal14';
import { periodoCivil14, calendario14 } from './calendario14';
import { puestos14, especialidades14, referenciaHora14, demandaTecnica14 } from './demanda14';
import { opcionesViales14, detalleVial14 } from './guardavias14';
import { jornadas13 } from './jornadas13';
import { paquete13 } from './paquete13';
import { seleccion13 } from './seleccion13';
import { fletes14, ruta14 } from './fletes14';
import { calcularCorte14 } from './corte14';
import { perfilCiclo14 } from './ciclo14';
import { opcionesProyecto14, compararTrenes14, nuevaCapacidad14 } from './proyectoTrenes14';
import { flota13 } from './flota13';
export const clases13=['Cosechadora','Alzadora','Tractor cadeneo','Tractomula','Vagón cañero'];
export const turnos13=['3x8','12x24','2x12'];
export const labs13=['Corte','Cadeneo','Alce','Transporte'];
export const ops13:Record<string,string>={'Cosechadora':'C6','Alzadora':'C2','Tractor cadeneo':'C7','Tractomula':'C9'};
export function ficha13(tipo:string) {
 const eq=EQUIPOS_BASE.find(x=>x.tipo===tipo)!;
 return {...eq,...Object.fromEntries(especialidades14.flatMap(id=>[['pm'+id,null],['corr'+id,null],['hora'+id,0]])),modeloMtto:0,calcularOperador:0,operadorEnCanon:0,...(ops13[tipo]?{salarioP5:0,salarioP9:0,salarioP10:0}:{}),horaExterna:MIX_BASE.find(x=>x.equipoId===eq.id)?.operadorTerceroH??0,intervalo:250,horometro:0};
}
function require13(ok:any,msg:string){if(!ok)throw new Error(msg);}
function suma13(lista:any[],campo:string){return lista.reduce((a,x)=>a+x[campo],0);}
const seria=(n:any,lo=0,hi=1e12)=>typeof n==='number'&&Number.isFinite(n)&&n>=lo&&n<=hi;
function validarMapa(d:any,permitidas:string[],variable:string){
 for(const key of Object.keys(d))require13(permitidas.includes(key),'Revisá el campo de '+variable+' «'+key+'».');
}
export function normalizar13(x:any){
 const e:any={nombre:'Proyecto de cosecha',modo:'Mecanizado',t:400,ingenio:'INCAUCA',municipios:['cauca-miranda'],tarifas:'Rentable',
 dias:25,pagados:30,horas:24,semana:42,diasSemana:7,reserva:.05,turno:'Auto',pago:'Auto',paquete:0,guardas:0,minimo:5,
 cobertura:1,jornal8:0,jornal12:0,turnosGuardas:0,diasGuardas:null,numero:1,tHa:115,vagones:1,cortePersona:3.5,ayudantes:3,
 supervisores:1,despachadores:1,monitores:0,recogedores:-1,minimoRecogedores:2,vinculoRec:"Auto",rec8:0,rec12:0,vinculoAyu:"Auto",ayu8:0,ayu12:0,baseJornal:'Cargo',basePorApoyo:{},soportesJornal:[],vinculoDes:'Propio',des8:0,des12:0,utilidadJornal:0,mesJornal:'',descansoJornal:0,tarifaOperador:'Contrato',tarifaTaller:'Contrato',turnoTaller:'Dia',jornadaDetallada:0,ord12Apoyo:7,ord8Apoyo:8,preciosJornal:{},margenJornal:{},proveedoresApoyo:{},plazo:30,capital:0,retenido:0,tenencia:0,
 rendimientos:{},campoV11:{},metodoCampo:x?.trenes?.activo===1?'Ciclos':'Ficha',repartoFlota:x?.trenes?.activo===1?'Periodo':'Diario',politicaRuta:'DosCambios',cobroRuta:x?.trenes?.activo===1&&!x.precioRuta?'Apoyo':'Pendiente',precioRuta:0,vehiculosRuta:1,administracion:[],
 fleteCalculo:'Lineal',fleteTabla:'Integral',km:{},pesos:{},precios:{},ofertas:{},salarios:{},equipos:{},fijas:{},ajustes:{},paquetes:{},frentes:{},...structuredClone(x)};
 e.nombre=String(e.nombre||'').trim()||'Proyecto de cosecha';
 require13(seria(e.meta,0.000001,.999999),'Ingresá una meta de margen sobre ventas superior a 0 % e inferior a 100 %.');
 require13(seria(e.t,.01,100000),'La demanda debe ser positiva y estar dentro de la escala operativa.');
 require13(['Mecanizado','Manual'].includes(e.modo)&&['Auto',...turnos13].includes(e.turno),'Revisá el tipo de corte y el turno.');
 require13(['Auto','Tercero','Propio','Tercerizado'].includes(e.pago)&&['Rentable','Referencia','Ingresar'].includes(e.tarifas),'Revisá el pago y las tarifas.');
 require13(INGENIOS_UBICACIONES.some(i=>i.id===e.ingenio),'Seleccioná el ingenio.');
 require13(Array.isArray(e.municipios)&&e.municipios.length,'Elegí uno o más municipios.');
 const ids=Array.from(new Set<string>(e.municipios)).sort();
 require13(ids.every(id=>MUNICIPIOS.some(m=>m.id===id)),'Hay un municipio sin identificar.');
 e.municipios=ids;
 for(const [key,l,h] of [['dias',1,e.mesJornal?31:30],['pagados',1,30],['numero',1,32],['semana',8,42],['diasSemana',1,7],['minimo',3,1000],['guardas',0,1000],['turnosGuardas',0,3],['paquete',0,10],['cobertura',1,5],['vagones',1,100],['recogedores',-1,20],['minimoRecogedores',0,3],['supervisores',0,100],['ayudantes',0,999],['despachadores',0,100],['monitores',0,100],['plazo',0,730]] as const)
  require13(seria(e[key],l,h)&&Number.isInteger(e[key]),'Revisá '+key+'. Rango entero de '+l+' a '+h+'.');
 require13(e.dias<=e.pagados||(e.mesJornal&&e.dias===31&&e.pagados===30),'Los días pagados deben cubrir los días de operación.');
 require13(e.diasGuardas==null||e.diasGuardas===e.dias,'La cobertura de 24 h exige guardavías todos los días operativos.');
 require13(!e.guardas||e.guardas>=e.minimo,'La cantidad de puestos debe cubrir el mínimo configurado.');
 require13(e.turnoGuardavias==null&&e.turnosGuardavias==null,'La cobertura de 24 h se deriva del esquema del frente.');
 require13(!e.turnosGuardas||(e.turno!=='Auto'&&e.turnosGuardas===(e.turno==='3x8'?3:2)),'La cobertura de guardavías es de 24 h. Se requieren dos turnos de 12 h o tres de 8 h.');
 e.turnosGuardas=0;e.diasGuardas=null;
 require13([0,1].includes(e.jornadaDetallada),'Revisá el esquema de horas del personal.');
  require13(seria(e.horas,.01,24)&&seria(e.tHa,.01)&&seria(e.cortePersona,.01),'Las horas de flota y rendimientos deben ser positivos.');
 for(const k of ['reserva','retenido','tenencia'])require13(seria(e[k],0,1),'Revisá el porcentaje de '+k+'.');
 calendario14(e);
 require13(['Periodo','Diario','Dedicada'].includes(e.repartoFlota),'Revisá el reparto de los orígenes del frente.');
 validarMovilidad14(e);
 require13(seria(e.utilidadJornal,0,1),'La utilidad sobre costo debe estar entre 0 y 100 %.');
 require13(['Contrato','Jornal'].includes(e.tarifaOperador)&&['Contrato','Demanda'].includes(e.tarifaTaller)&&['Dia','Ciclo'].includes(e.turnoTaller),'Revisá el método de valoración de equipos y taller.');
 require13(['Auto','Propio','Tercero','Tercerizado'].includes(e.vinculoDes),'Verificá el vínculo de los despachadores.');
 require13(['Auto','Propio','Tercero','Tercerizado'].includes(e.vinculoRec),'Verificá el vínculo de los recogedores.');
 require13(['Auto','Propio','Tercero','Tercerizado'].includes(e.vinculoAyu),'Verificá el vínculo de los ayudantes.');
 require13([7,8].includes(e.ord12Apoyo)&&[7,8].includes(e.ord8Apoyo),'Elegí 7 u 8 horas ordinarias para ayudantes y recogedores.');
 require13(basesApoyo14.includes(e.baseJornal),'Revisá la base salarial de los jornales.');
 validarMapa(e.basePorApoyo,Object.keys(clavesApoyo14),'base salarial por cargo');
 for(const v of Object.values(e.basePorApoyo))require13(basesApoyo14.includes(String(v)),'Revisá la base salarial por cargo.');
 if(e.porFranjaApoyo!=null)require13([0,1].includes(e.porFranjaApoyo),'Revisá el cálculo de apoyo por franja.');
 if(e.baseJornal==='Manual')baseApoyo14({...e,basePorApoyo:{}},'C1');
 if(e.salarioJornal!=null)require13(seria(e.salarioJornal),'Revisá la base mensual en COP.');
 for(const id of Object.keys(clavesApoyo14))baseApoyo14(e,id);
 validarSoportes14(e.soportesJornal,e.numero);
 for(const k of ['preciosJornal','margenJornal','proveedoresApoyo'])validarMapa(e[k],k==='margenJornal'?puestos14:['C1','C3','C16','C10'],k);
 for(const [id,d] of Object.entries(e.preciosJornal)){
  validarMapa(d,clavesJornal14,'franja de '+id);
  for(const v of Object.values(d as any))require13(seria(v),'Revisá el valor por jornada de '+id+'.');
 }
 for(const v of Object.values(e.margenJornal))require13(seria(v,0,1),'El margen del proveedor debe estar entre 0 y 100 %.');
 for(const v of Object.values(e.proveedoresApoyo))require13(typeof v==='string'&&v.length<=120,'Revisá el nombre del proveedor.');
 for(const k of ['saludPct','pensionPct','arlPct','cajaPct','icbfPct','senaPct','cesantiasPct','interesesCesantiasPct','primaPct','vacacionesPct','pctDominicalFestivo','recargoNocturno','horaExtraDiurna','horaExtraNocturna','dominicalFestivo'])require13(seria(e.ajustes[k]??(PERIODO_BASE as any)[k],0,1),'Revisá el porcentaje de '+k+'.');
 for(const k of ['jornal8','jornal12','rec8','rec12','ayu8','ayu12','des8','des12','capital'])require13(seria(e[k]),'Revisá '+k+'.');
 for(const d of ['km','pesos','precios','salarios','fijas','ajustes','paquetes']){
  for(const k of Object.keys(e[d]))require13(seria(e[d][k]),'Revisá '+d+' · '+k+'.');
 }
 validarMapa(e.ofertas,clases13,'oferta');
 for(const key of Object.keys(e.ofertas)){
  validarMapa(e.ofertas[key],['5','6','7','8','9','10'],'oferta por paquete');
  for(const val of Object.values(e.ofertas[key]))require13(seria(val,0),'Verificá el precio por contrato.');
 }
 require13(['Ciclos','Ficha'].includes(e.metodoCampo),'Seleccioná ciclos de campo o rendimiento de la ficha.');
 validarCampo11(e.campoV11);
 validarMapa(e.rendimientos,['Alzadora','Cosechadora','Tractor cadeneo'],'rendimientos de campo');
 for(const [tipo,f] of Object.entries<any>(e.rendimientos)){
  validarMapa(f,['horas','uso','disponible','eficiencia','netas','paradas','carga','minutos','rendimiento'],'parámetros de '+tipo);
  for(const k of ['uso','disponible','eficiencia'])if(f[k]!=null)require13(seria(f[k],.001,1),'Revisá '+k+' entre 0,1 y 100 % en '+tipo+'.');
  require13(seria(f.horas??e.horas,.01,e.horas)&&(f.netas==null||seria(f.netas,.01,f.horas??e.horas)),'Revisá que las horas útiles de '+tipo+' quepan en su ventana y en la del frente.');
  if(f.paradas!=null)require13(f.netas==null&&seria(f.paradas,0,(f.horas??e.horas)-.01),'Indicá solo horas netas o paradas menores que la ventana de '+tipo+'.');
  if(f.rendimiento!=null)require13(seria(f.rendimiento,.001,10000),'El rendimiento de '+tipo+' debe ser positivo.');
  if(f.carga!=null||f.minutos!=null)require13(seria(f.carga,.001,1000)&&seria(f.minutos,.01,1440),'Completá toneladas y minutos por ciclo de '+tipo+'.');
 }
 validarMapa(e.ajustes,Object.keys(PERIODO_BASE),'periodo');
 validarMapa(e.precios,['corte','cadeneo','alce','fleteFijo','fleteKm'],'tarifas');
 validarMapa(e.equipos,clases13,'equipos');validarMapa(e.paquetes,clases13,'paquetes');
 validarMapa(e.fijas,[...clases13,'Cortador manual'],'cantidades');
 validarMapa(e.salarios,CARGOS_BASE.map(x=>x.id),'cargos');
 for(const key of Object.keys(e.equipos)){
  require13([0,1,2].includes(e.equipos[key].modeloMtto??0)&&[0,1,2].includes(e.equipos[key].calcularOperador??0),'Verificá el método de costos en '+key);
  require13((e.equipos[key].intervalo??250)>0,'El intervalo de PM debe ser positivo.');
  for(const metodo of ['modeloMtto','calcularOperador'])require13([0,1,2].includes(e.equipos[key][metodo]??0),'Revisá la fuente de la tarifa de '+key+'.');
  require13([0,1].includes(e.equipos[key].operadorEnCanon??0),'Revisá la inclusión del operador en el canon.');
  validarMapa(e.equipos[key],Object.keys(ficha13(key)).filter(k=>!['tipo','id','labor','frenteId','unidades'].includes(k)),key);
  for(const i of [5,9,10]){
   const base=e.equipos[key]['salarioP'+i];
   require13(!base||seria(base,e.ajustes.smmlv??PERIODO_BASE.smmlv),'Básico del operador de '+key+' en P'+i+' por debajo del mínimo configurado. Revisá el salario de tiempo completo o dejalo vacío para estimar.');
  }
  for(const val of Object.values(e.equipos[key]))require13(seria(val),'Revisá los parámetros de '+key+'.');
 }
 for(const val of Object.values(e.paquetes))require13(seria(val,1,10)&&Number.isInteger(val),'Paquete inválido.');
 for(const key of ids)require13(seria(e.km[key]??1,0.001,3000)&&seria(e.pesos[key]??1,0.00001),'Distancia o ponderación inválida.');
 if(e.tarifas==='Ingresar')for(const k of ['corte','cadeneo',...(e.modo==='Manual'?['alce']:[]),...(!e.fleteCalculo||e.fleteCalculo==='Lineal'?['fleteFijo','fleteKm']:[])])require13(seria(e.precios[k]),'Ingresá el componente '+k+' en COP. Se admite cero explícito.');
 return e;
}
function dimension13(e:any,id:string,per:any,ingenio:any,baseReal:boolean,elegido?:any):any{
 const manual=e.modo==='Manual',t=e.t,d=e.dias;
 const ubicacion=INGENIOS_UBICACIONES.find(x=>x.id===e.ingenio)!;
 const pesos=e.municipios.reduce((a:number,key:string)=>a+(e.pesos[key]??1),0);
 const rutas=e.municipios.map((key:string)=>{
  const m=MUNICIPIOS.find(x=>x.id===key)!;
  return {...(e.municipios.length>1&&e.repartoFlota!=='Dedicada'?{comun14:{modo:e.repartoFlota,dias:d}}:{}),nombre:m.nombre,municipioId:key,tDia:t*(e.pesos[key]??1)/pesos,...ruta14(e,key,distanciaKm(m,ubicacion))};
 });
 const fichas=clases13.map(tipo=>({...ficha13(tipo),...e.equipos[tipo]}));
 const tractor=fichas.find(x=>x.tipo==='Tractomula')!;
 if(e.trenes?.activo===1&&e.equipos.Tractomula?.precioGal==null)tractor.precioGal=11763;
 const perfil=elegido??perfilCiclo14(e,per,rutas,tractor);
 if(!elegido&&e.trenes?.activo===1){
  const opciones=opcionesProyecto14(e,per,rutas,tractor,perfil);
  return compararTrenes14(opciones,e,p=>dimension13(e,id,per,ingenio,baseReal,p));
 }
 const ciclos=perfil?{...perfil,trayectos:undefined}:undefined;
 const flota=flota13({modo:e.modo,t,dias:d,rendimientos:e.trenes!=null||e.metodoCampo==='Ciclos'||Object.keys(e.rendimientos).length?perfilCampo11(e,ciclos):undefined,horas:e.horas,netas:e.relevo?.netas,per,ciclos,rutas:perfil?.trayectos??rutas,equipos:fichas,fijas:e.fijas,cortePersona:e.cortePersona,vagonesPorTracto:e.vagones});
 if(perfil)flota.alertas.push(...perfil.advertencias);
 const tm=flota.toneladasMes,km=flota.km;
 // El contratista cobra las toneladas realizables. La cuadrilla limita la capacidad
 // incluso cuando el frente no tiene corteros en nómina.
 const corteManual=manual?calcularCorte14(e.corteManual,tm,d):null;
 const costoCorte=corteManual?.costo??0;
 const cot=e.tarifas==='Ingresar'?e.precios:{};
 const flete=fletes14(e,flota.rutas,cot.fleteFijo??ingenio.fleteFijo,cot.fleteKm??ingenio.fleteKm);
 const refs=[cot.corte??(manual?ingenio.corteManual:ingenio.corteMecanico),cot.cadeneo??(manual?ingenio.cadeneoManual:ingenio.cadeneoMecanico),manual?(cot.alce??e.precios.alce??ingenio.alce):0,flete.activa];
 const tarifaRef=refs.reduce((a,b)=>a+b,0), ingreso=tm*tarifaRef;
 const salario=(key:string)=>baseApoyo14(e,key,true).salario;
 const cargar=(key:string,puestos:number,turno:string,extras:any={})=>{
  const cargo=CARGOS_BASE.find(c=>c.id===key)!;
  const j=jornadas13({puestos,esquema:turno,per,semana:e.semana,dias:d,pagados:e.pagados,diasSemana:e.diasSemana,reserva:e.reserva,salario:salario(key),auxilio:cargo.auxilio,...(e.jornadaDetallada?{horasOrdinariasDia:turno==='3x8'?e.ord8Apoyo:e.ord12Apoyo}:{}),...extras});
  return {...j, cargoId:key,origenPlanta:clavesApoyo14[key]?baseApoyo14(e,key,true).fuente:undefined,nombre:({C16:'Recogedores manuales detrás de la alzadora',C2:'Alzador · operador de la alzadora'} as Record<string,string>)[key]||cargo.nombre,salarioSolicitado:extras.salario??salario(key),salario:j.salario,externo:false,costo:j.costoPropio};
 };
 const operativo={...e,frenteJornal:id};
 const guias={C1:guia14(operativo,'C1'),C3:guia14(operativo,'C3'),C16:guia14(operativo,'C16'),C10:guia14(operativo,'C10')};
 const vialPorFranja=detalleVial14(e,guias.C1);
 const apoyoTurno=(key:'C3'|'C16'|'C10',n:number,turno:string)=>servicioRotativo14(vincular14(e,key,cargar(key,n,turno,{horasOrdinariasDia:turno==='3x8'?e.ord8Apoyo:e.ord12Apoyo}),guias[key]));
 const recoger=(n:number,turno:string)=>apoyoTurno('C16',n,turno);
 const administracion=administracion14(e,id,per), costoAdm=suma13(administracion,'costo');
 const plazasAdm=suma13(administracion,'cantidad');
 const todos:any[]=[];let probados=0;
 for(const turno of turnos13){
  const guardias:any[]=[];
  for(const puestos of [...new Set([3,5,e.minimo,e.guardas||e.minimo])].sort((a,b)=>a-b)){
   guardias.push(...opcionesViales14(e,per,puestos,turno,guias.C1,vialPorFranja));
  }
  const posibles=guardias.filter(j=>(!e.guardas||j.puestos===e.guardas)&&(e.pago==='Auto'||j.pago===e.pago));
  posibles.sort((a,b)=>Number(b.admisible)-Number(a.admisible)||a.costo-b.costo||a.puestos-b.puestos);
  const guardia=posibles[0];
  const comunes:any[]=[guardia];
  const agregar=(key:string,z:number,extras:any={})=>{if(z)comunes.push(cargar(key,z,turno,extras))};
  if(e.ayudantes)comunes.push(apoyoTurno('C3',e.ayudantes,turno));
  if(e.despachadores){
   if(e.vinculoDes==='Propio'&&!e.jornadaDetallada)agregar('C10',e.despachadores);
   else comunes.push(apoyoTurno('C10',e.despachadores,turno));
  }
  agregar('C11',e.supervisores);agregar('C12',e.monitores);
  if(manual){
   const alz=flota.filas.find(q=>q.tipo==='Alzadora')!;
   const n=e.recogedores>=0?e.recogedores:e.minimoRecogedores;
   if(n&&alz.unidades)comunes.push(recoger(alz.unidades*n,turno));
   if(!corteManual&&flota.corteros)comunes.push(cargar('C5',flota.corteros,'3x8',{turnosCubiertos:1}));
  }
  const hTurno=turno==='3x8'?8:12;
  const tarifasTec=Object.fromEntries(especialidades14.map(k=>[k,referenciaHora14(e,k,e.turnoTaller==='Dia'?8:hTurno,e.turnoTaller==='Dia')]));
  const clases=flota.filas.map(fila=>{
   const original=fichas.find(x=>x.tipo===fila.tipo)!;
   const tecnica=demandaTecnica14(original,fila,per,tarifasTec);
   const porDemandaPM=original.modeloMtto===1||(!original.modeloMtto&&e.tarifaTaller==='Demanda');
   const personaId=ops13[fila.tipo];
   const turnoOp=personaId==='C9'&&turno==='3x8'?'12x24':turno;
   const horaGuia=personaId?referenciaHora14(e,personaId,turnoOp==='3x8'?8:12):0;
   const estimar=original.calcularOperador===1||(!original.calcularOperador&&e.tarifaOperador==='Jornal');
   const eq={...original,horaExterna:estimar?horaGuia:original.horaExterna,mttoTerceroH:porDemandaPM?tecnica.porHora:original.mttoTerceroH,
    ...(porDemandaPM?{horasTecnicasCalculadas:tecnica.horas}: {})};
   const operador=ops13[fila.tipo]?cargar(ops13[fila.tipo],fila.unidades,turnoOp):null;
   const paquetes=Array.from({length:10},(_,i)=>{
    const oferta=e.ofertas[fila.tipo]?.[i+1];
    const parametro=i===8?'canonMes':i===9?'precioOfertaT':'alquilerH';
    const precio=oferta??eq[parametro];
    const valorado=paquete13({equipo:{...eq,[parametro]:precio},fila,operador:operador?.costoPropio??0,horaExterna:eq.horaExterna,per,numero:i+1,retenido:e.retenido,tenencia:e.tenencia,intervalo:eq.intervalo,horometro:eq.horometro});
    return {...valorado,horasOficio:porDemandaPM&&!valorado.contrataTaller?tecnica.filas.map(x=>x.hh):null,precio:i<4?eq.costoPropioH:precio,oferta:oferta!=null,unidad:i===8?'mes':i===9?'t':'h'};
   });
   return {...fila,eq,tecnica,porDemandaPM,personaId,horaGuia,origenHora:estimar?'Jornal por hora':'Precio del equipo',horaExterna:eq.horaExterna,persona:operador,paquetes};
  });
  const ruta=rutaPersonal14(e,turno);
  const costoApoyo=suma13(comunes.filter(z=>clavesApoyo14[z.cargoId]),'costo');
  const gastoComun=suma13(comunes,'costo')+costoCorte+costoAdm+ruta.costo;
  const escala=new Map<string,any>();
  function taller(hh:number,ps:any[]){
   const capacidad=per.horasOrdinariasMes;
   const escalon=hh>0?Math.max(1,Math.ceil(hh/(4*capacidad))):0;
   // La dotación fija del Maestro cubre 2 mecánicos, 1 soldador y 1 eléctrico.
   // El exceso de una especialidad no se cubre con horas libres de otra.
   const detallado=ps.some(q=>q.horasOficio);
   const cantidad=especialidades14.map((_,k)=>{
    const base=k===0?2:1;
    if(!detallado||!escalon)return escalon*base;
    const requeridas=ps.reduce((a,p)=>a+(p.horasOficio?.[k]??p.horasTecnico*base/4),0);
    return Math.max(base,Math.ceil(requeridas/capacidad-1e-10));
   });
   const clave=cantidad.join('/');
   if(!escala.has(clave)){
    const staff=escalon?especialidades14.map((key,x)=>cargar(key,cantidad[x],'3x8',{turnosCubiertos:1,diasSemana:5,reserva:0})):[];
    const movilidad=Math.max(escalon,Math.ceil(cantidad.reduce((a,b)=>a+b,0)/4))*per.camionetaTallerMes;
    escala.set(clave,{staff,movilidad,total:suma13(staff,'costo')+movilidad});
   }
   return escala.get(clave);
  }
  // Todas las combinaciones por clase. El taller se activa por escalones y se valora una sola vez.
  const evaluar=(ps:any[],libre:boolean)=>{
   probados++;
   const horasT=suma13(ps,'horasTecnico'), w=taller(horasT,ps);
   const directo=gastoComun+suma13(ps,'total')+w.total;
   const costo=directo*(1+per.ggPct);
   const cobertura=Math.min(...ps.map(x=>x.cobertura));
   const valida=ps.every(x=>x.valido)&&cobertura>=e.cobertura&&guardia.admisible;
   const permitida=ps.every((q,i)=>!(e.paquetes[clases[i].tipo]||e.paquete)||q.numero===(e.paquetes[clases[i].tipo]||e.paquete));
   return {turno,ruta,costoApoyo,paquete:libre?'Selección':('P'+ps[0].numero),guardas:guardia.puestos,pago:guardia.pago,costo,tarifa:tm?costo/tm/(1-e.meta):null,margen:ingreso?(ingreso-costo)/ingreso:null,cobertura,valida,permitida,horasT,apta:ruta.permitida&&!ruta.pendiente&&ruta.modo!=='Referencia'&&valida&&turno==='3x8'&&flota.factible&&comunes.every(z=>z.aprobable),ps,w};
  };
  const comparativo=Array.from({length:10},(_,k)=>evaluar(clases.map(x=>x.paquetes[k]),false));
  let best:any=null;
  const recorrer=(ps:any[])=>{
   if(ps.length===clases.length){
    const q=evaluar(ps,true);
    if(!best||Number(q.valida)>Number(best.valida)||(q.valida===best.valida&&(q.costo<best.costo-1e-6||(Math.abs(q.costo-best.costo)<1e-6&&q.cobertura>best.cobertura))))best=q;
    return;
   }
   const fila=clases[ps.length],p=e.paquetes[fila.tipo]||e.paquete;
   for(const q of fila.paquetes)if(!p||p===q.numero)recorrer([...ps,q]);
  };
  recorrer([]);
  todos.push({turno,guardias,guardia,comunes,clases,best,comparativo,taller});
 }
 const preferidos=todos.filter(y=>e.turno==='Auto'?y.best.ruta.permitida:e.turno===y.turno);
 preferidos.sort((a,b)=>Number(b.best.valida)-Number(a.best.valida)||a.best.costo-b.best.costo||Number(b.best.apta)-Number(a.best.apta));
 const {turno,clases,comunes,guardia,best,taller:calculoTaller}=preferidos[0];
 const personal:any[]=[...comunes,...best.w.staff];
 const equipos=clases.map((row:any,i:number)=>{
  const paq=best.ps[i],op=row.persona;
  if(op&&row.unidades){
   // La nómina del proveedor explica el monto incluido, sin modificar el contrato
   // ni usar el salario del tercero para retener personal propio.
   let integral=null;
   if(paq.operadorEnCanon||[5,10].includes(paq.numero)){
    const informado=row.eq['salarioP'+paq.numero]||0;
    const base=informado||op.salario;
    const sim=cargar(op.cargoId,row.unidades,op.esquema,{salario:base,horasOrdinariasDia:op.esquema==='3x8'?e.ord8Apoyo:e.ord12Apoyo});
    const pago=paq.maquina, nomina=sim.costoPropio;
    const volumen=paq.numero===9?row.unidades:paq.numero===10?row.toneladas:row.horasMes;
    const desg=sim.detalle;
    // Contraste con un proveedor que comparte su personal. Imputación proporcional
    // por tiempo de máquina, sin modificar el salario ni la cobertura del plan.
    const fraccion=sim.horasCubiertas>0?Math.min(1,row.horasMes/sim.horasCubiertas):0;
    integral={equipo:row.tipo,unidades:row.unidades,paquete:'P'+paq.numero,salario:sim.salario,hora:sim.horaBase,
     origen:informado?'Básico informado por proveedor':'Estimación por cargo',informado:!!informado,
     ordinarias:sim.horasOrdinariasDia,detalle:desg,desgloseHoras:sim.desgloseHoras,extras:sim.extraHorasPlan,
     bruto:desg.basico+desg.nocturno+desg.extras+desg.festivo,nomina,costoPersona:nomina/sim.plantilla,
     hMaquina:row.horasMes,hCobertura:sim.horasCubiertas,fraccion,parteUso:nomina*fraccion,saldoUso:pago-nomina*fraccion,
     pago,resto:pago-nomina,porcentaje:pago>0?nomina/pago:null,precio:paq.precio,unidad:paq.unidad,
     volumen,costoUnidad:volumen>0?nomina/volumen:null,origenPrecio:paq.oferta?'Ingresado':'Referencia'};
   }
   personal.push({...op,integral,externo:paq.externo,costo:paq.externo?paq.nominaRetenida:paq.operador,referencia:op.costoPropio,incluido:true});
  }
  const {persona,...resto}=row;
  return {...resto,paq};
 });
 const alzadoras=equipos.find((q:any)=>q.tipo==='Alzadora')?.unidades??0;
 const alzador=personal.find(p=>p.cargoId==='C2');
 const ayudante=personal.find(p=>p.cargoId==='C3');
 const recogedor=personal.find(p=>p.cargoId==='C16');
 const alce={unidades:alzadoras,operadoresTurno:alzador?.puestos??0,operadoresBase:alzador?.base??0,operadoresActivos:alzador?.activosDia??0,plantaOperadores:alzador?.plantilla??0,
  cobertura:alzador?.externo?'Tercero':'Propio',recogedoresTurno:recogedor?.puestos??0,recogedoresActivos:recogedor?.activosDia??0,plantaRecogedores:recogedor?.plantilla??0};
 require13(alce.operadoresTurno===alzadoras&&alce.operadoresActivos===alzadoras*guardia.turnos&&alce.operadoresBase===alzadoras*guardia.grupos,'Se requiere un alzador por alzadora y turno, separado de los recogedores.');
 const directoEquipo=suma13(best.ps,'total');
 const apoyo=suma13(comunes.filter((q:any)=>!['C16','C5','C10','C12'].includes(q.cargoId)),'costo');
 const laborActiva=manual?4:3;
 const labores=labs13.map((labor,k)=>{
  const activa=manual||k!==2;
  const activos=equipos.filter((q:any)=>q.labor===labor);
  const equipo=activos.reduce((s:number,x:any)=>s+x.paq.total,0);
  const hh=activos.reduce((s:number,x:any)=>s+x.paq.horasTecnico,0);
  const taller=best.horasT?best.w.total*hh/best.horasT:0;
  const asignados=comunes.filter((c:any)=>({C16:2,C5:0,C10:3,C12:0} as Record<string,number>)[c.cargoId]===k);
  const mo=(activa?apoyo/laborActiva:0)+suma13(asignados,'costo');
  const servicio=k===0?costoCorte:0;
  const rutaPersonal=activa?best.ruta.costo/laborActiva:0;
  const administracionPlanta=activa?costoAdm/laborActiva:0;
  const directo=equipo+mo+taller+servicio+rutaPersonal+administracionPlanta,gg=directo*per.ggPct,costo=directo+gg;
  const costoT=tm?costo/tm:0;
  const piso=costoT/(1-e.meta);
  const propuesta=Math.ceil(piso*100-1e-7)/100;
  const referencia=refs[k],venta=tm*referencia,ingresoMeta=tm*propuesta;
  const variable=(servicio+suma13(asignados.filter((x:any)=>x.cargoId==='C10'&&x.porDemanda),'costo')+activos.reduce((s:number,x:any)=>s+x.paq.variable,0)+(activa?((guardia.porDemanda?guardia.costo:0)+(ayudante?.porDemanda?ayudante.costo:0))/laborActiva:0)+(k===2&&recogedor?.porDemanda?recogedor.costo:0))*(1+per.ggPct);
  const ligado=activos.reduce((s:number,x:any)=>s+x.paq.operador+x.paq.nominaRetenida,0);
  return {labor,activa,rutaPersonal,administracionPlanta,referencia,costoT,propuesta,piso,brecha:propuesta-referencia,tarifaComercial:Math.max(referencia,propuesta),costo,personal:mo,servicio,equipo,ligado,taller,gg,fijo:costo-variable,variable,ingreso:venta,ingresoMeta,utilidad:venta-costo,utilidadMeta:ingresoMeta-costo};
 });
 // Comparación marginal. Cambia una clase y recalcula la participación de taller y el GG.
 const recomendacion:any[]=[];
 const dotacion=manual?(e.recogedores>=0?e.recogedores:e.minimoRecogedores):0;
 const costoRec=comunes.find((q:any)=>q.cargoId==='C16')?.costo||0;
 const costoComun=suma13(comunes,'costo')+costoCorte+costoAdm+best.ruta.costo;
 for(const fila of equipos){
  const l=labores.find(x=>x.labor===fila.labor)!;
  const alce=fila.tipo==='Alzadora';
  const ns=alce?[...new Set([0,1,2,3,dotacion])].sort((a,b)=>a-b):[0];
  const ft=e.paquetes[fila.tipo]||e.paquete;
  for(const n of ns){
   const reco=alce&&n?recoger(n*fila.unidades,turno):null;
   const rec=reco?.costo??0;
   const sobre=alce?rec-costoRec:0;
   for(const alt of fila.paquetes){
    const ps=equipos.map((x:any)=>x===fila?alt:x.paq);
    const hh=suma13(ps,'horasTecnico'),taller=calculoTaller(hh,ps);
    const ocupacion=equipos.reduce((s:number,x:any,k:number)=>s+(x.labor===l.labor?ps[k].horasTecnico:0),0);
    const asignado=hh?taller.total*ocupacion/hh:0;
    const costoLabor=(l.personal+l.servicio+l.rutaPersonal+l.administracionPlanta+sobre+l.equipo-fila.paq.total+alt.total+asignado)*(1+per.ggPct);
    const costoFrente=(costoComun+sobre+suma13(ps,'total')+taller.total)*(1+per.ggPct);
    const precio=tm?Math.ceil(costoLabor/tm/(1-e.meta)*100-1e-7)/100:null;
    const elegida=fila.paq.numero===alt.numero&&(!alce||n===dotacion);
    const cumpleRec=!alce||(e.recogedores>=0?e.recogedores===n:n>=e.minimoRecogedores);
    const incluida=[5,10].includes(alt.numero);
    const seleccionable=cumpleRec&&(!reco||reco.admisible)&&(!ft||ft===alt.numero)&&alt.valido&&alt.cobertura>=e.cobertura;
    recomendacion.push({tipo:fila.tipo,labor:l.labor,unidades:fila.unidades,numero:alt.numero,nombre:alt.nombre,recogedores:alce?n:null,precio:alt.precio,unidad:alt.unidad,oferta:alt.oferta,
     maquina:alt.numero<5?'Propia':alt.numero===9?'Canon':alt.numero===10?'Por t':'Alquiler',
     operador:fila.tipo==='Vagón cañero'?'No aplica':alt.operadorEnCanon?'Incluido en canon':incluida?'Incluido':alt.numero===4?'Administrador':alt.externo?'Tercero por hora':'Propio',
     taller:incluida||alt.numero===8?'Incluido':alt.numero===4?'Administrador':alt.contrataTaller?'Tercero por hora':'Propio',
     diesel:fila.tipo==='Vagón cañero'?'No aplica':incluida?'Incluido':alt.numero===4?'Administrador':'A cargo',
     vinculoRec:!reco?'—':reco.externo?'Tercero':'Propio',costoRec:rec,costoClase:alt.total,costoLabor,costoFrente,delta:costoFrente-best.costo,precioObjetivo:precio,
     costoT:tm?costoLabor/tm:null,referencia:l.referencia,brecha:precio!=null?precio-l.referencia:null,
     margen:l.referencia*tm>0?1-costoLabor/(l.referencia*tm):null,elegida,seleccionable,observacion:!alt.valido?'Precio inválido':!cumpleRec?'Dotación fuera del rango':ft&&ft!==alt.numero?'Paquete fijado':alt.cobertura<e.cobertura?'Cobertura baja':elegida?'Elegida':'Alternativa'});
   }
  }
 }
  const costo=suma13(labores,'costo'),ingresoMeta=suma13(labores,'ingresoMeta'),tarifa=suma13(labores,'propuesta');
 require13(Math.abs(costo-best.costo)<.05,'No concilian labores y frente.');
 const fijo=suma13(labores,'fijo'),variable=suma13(labores,'variable'),aporte=tarifaRef-(tm?variable/tm:0);
 const pe=tm&&aporte>0?fijo/(aporte*d):null, peMeta=tm&&aporte>e.meta*tarifaRef?fijo/(d*(aporte-e.meta*tarifaRef)):null;
 const alertas=[...flota.alertas];
 for(const x of equipos){
  if([5,10].includes(x.paq.numero)&&x.paq.galones*x.eq.precioGal>x.paq.maquina+.01)
   alertas.push(x.tipo+' · P'+x.paq.numero+' queda por debajo del valor estimado del diésel incluido. Revisá consumo, horas de ralentí, precio y alcance con el proveedor.');
 }
 if(best.ruta.modo==='Referencia')alertas.push('Ruta estimada con el fondo anual CATE de dos frentes manuales. Validá el costo real por trayecto de la flota.');
 if(best.ruta.pendiente)alertas.push('Transporte de personal por cotizar. Costos, piso y márgenes parciales. El tercer cambio queda excluido de la sugerencia.');
 if(!best.ruta.permitida)alertas.push('Solo comparación. La operación no admite el tercer cambio de personal.');
 if(administracion.some((a:any)=>a.vinculo==='Incluido')&&!per.ggPct)alertas.push('Se indicaron cargos incluidos en generales con un porcentaje de gastos igual a cero. Revisá su cobertura.');
 for(const p of personal)if(p.integral?.resto<-.005)
  alertas.push(p.integral.equipo+' · '+p.integral.paquete+' queda por debajo del costo de dedicar la plantilla completa de operadores. Verificá jornada, dedicación y oferta integral.');
 if(personal.some(p=>p.cargoId==='C10'&&p.externo&&!p.admisible))alertas.push('El precio del despacho se estima hasta confirmar la cotización.');
 if(ayudante?.externo&&!ayudante.admisible)alertas.push('Los ayudantes externos requieren una cotización completa que cubra el costo guía. Revisá los jornales.');
 if(recogedor?.externo&&!recogedor.admisible)alertas.push('Los recogedores externos requieren un jornal cotizado que cubra la referencia. Se presenta la estimación para revisión.');
 if(manual&&dotacion<2)alertas.push('Dotación reducida de recogedores. Validá en campo la seguridad, la recuperación de caña y el rendimiento antes de operar.');
 if(manual&&dotacion<e.minimoRecogedores)alertas.push('Se simuló una dotación inferior al mínimo de recogedores configurado.');
 for(const opt of recomendacion.filter(x=>x.elegida)){
   require13(Math.abs(opt.delta)<.05&&Math.abs(opt.costoLabor-labores.find(l=>l.labor===opt.labor)!.costo)<.05,'No concilia la combinación de '+opt.tipo);
 }

 if(!baseReal&&e.tarifas!=='Ingresar')alertas.push('Este ingenio carece de tarifa propia en la base. La comparación usa el promedio de INCAUCA y Manuelita.');
 if(rutas.some((a:any)=>a.origen==='Estimada'))alertas.push('Distancia entre cabeceras y plantas con factor vial 1,30. Confirmá el trayecto a cada suerte.');
 if(guardia.puestos<e.minimo)alertas.push('Los guardavías no cubren los puestos indicados. Validá los cruces.');
 if(guardia.externo&&!guardia.jornalApto)alertas.push('Se usa el precio externo de guardavías por debajo de la guía de costos. Revisá el alcance con el proveedor.');
 if(!guardia.jornalCotizado&&guardia.externo)alertas.push('Servicio de guardavías estimado con carga laboral. Falta cotización.');
 if(e.minimo<5)alertas.push('La reducción de puestos de seguridad vial requiere validar los cruces en campo.');
 require13(guardia.turnos*guardia.hTurno===24&&guardia.activosDia===guardia.puestos*guardia.turnos&&guardia.jornales*guardia.hTurno===guardia.puestos*24*d,'Falta cobertura de 24 h en guardavías.');
 if(!best.valida&&(guardia.admisible||best.cobertura<e.cobertura||best.ps.some((x:any)=>!x.valido)))alertas.push('La configuración fijada incumple cobertura o tarifas válidas. Se presenta solo para análisis.');
 if(personal.some(p=>!p.externo&&p.hTurno===12&&p.puestos))alertas.push('Verificá la jornada del personal propio y sus relevos antes de programar. Los jornales externos se valoran por cobertura.');
 const demanda=personal.filter(p=>p.porDemanda),mensual=personal.filter(p=>p.tercerizado);
 const tercerizados={puestosDia:suma13(mensual,'activosDia'),dias:e.pagados,jornales:suma13(mensual,'jornalesFacturados'),
   jornalesActivos:suma13(mensual,'jornales'),importe:suma13(mensual,'costo'),sinActividad:suma13(mensual,'jornalesSinActividad'),importeSinActividad:suma13(mensual,'costoSinActividad')};
 const porDemanda={puestosDia:suma13(demanda,'activosDia'),jornales:suma13(demanda,'jornales'),importe:suma13(demanda,'costo'),
   horas:suma13(demanda,'horasCubiertas'),dias:d,inactivos:per.calCATE?per.calCATE.lim-d:e.pagados-d};
 // El precio pagado puede estar por debajo de la guía salarial teórica.
 // Se conserva en la proyección sin convalidar una decisión de contratación.
 const presupuestoPosible=best.ruta.permitida&&flota.factible&&tm>0&&best.cobertura>=e.cobertura&&best.ps.every((x:any)=>x.valido)&&guardia.puestos>=e.minimo&&(!manual||dotacion>=e.minimoRecogedores);
 if([...demanda,...mensual].some(p=>p.fuenteServicio.includes('Histórico')))alertas.push('Se proyectan jornales con pagos históricos. Confirmá la vigencia del precio con el proveedor.');
 if(best.ps.some((p:any)=>p.numero!==1))alertas.push('El alcance y el precio de los servicios externos son supuestos del modelo. Pedí cotización antes de contratar.');
 if(!tm)alertas.push('Sin toneladas realizables no hay una tarifa calculable. Revisá el equipo limitado o la ventana de transporte.');
 if(tm&&ingreso<costo/(1-e.meta))alertas.push('La referencia no cubre la meta. La columna de propuesta calcula la tarifa necesaria con el volumen realizable.');
 for(const p of best.ps)alertas.push(...p.alertas);
 if(personal.some(q=>q.salarioSolicitado<per.smmlv))alertas.push('Se aplicó el piso salarial configurado. Revisá los salarios ingresados.');
 const resumen=(q:any)=>({turno:q.turno,transportePersonal:q.ruta,costoApoyo:q.costoApoyo,paquete:q.paquete,guardas:q.guardas,pago:q.pago,costo:q.costo,tarifa:q.tarifa,margen:q.margen,apta:q.apta,permitida:q.permitida,cobertura:q.cobertura,mezcla:q.ps.map((r:any)=>'P'+r.numero).join(' · ')});
 const seleccion=seleccion13({labores,corteManual,personal,equipos,flota,costo,recomendacion,toneladas:tm,candidatosTaller:calculoTaller},e.meta,per.ggPct);
 return {id,ciclos,administracion,plazasAdm,costoAdm,relevosMuleros:planRelevo14(e,per,flota),transportePersonal:best.ruta,seleccion,alce,corteManual,flete,nombre:e.nombre+' · '+id,t,modo:e.modo,turno,km,rutas:flota.rutas,flota,tHa:e.tHa,ha:t*d/e.tHa,toneladas:tm,
   costo,ingreso,ingresoMeta,tarifa,referencia:tarifaRef,utilidad:ingreso-costo,utilidadMeta:ingresoMeta-costo,margen:ingreso?(ingreso-costo)/ingreso:null,
   alternativas:todos.flatMap(x=>[resumen(x.best),...x.comparativo.map(resumen)]),comparacionTurnos:todos.map(x=>resumen(x.best)),comparacionGuardas:todos.flatMap(x=>x.guardias),
   fijo,variable,pe,peMeta,aporte,guardas:guardia.puestos,pago:guardia.pago,guardia,tarifaComercial:suma13(labores,'tarifaComercial'),
   personal,equipos,labores,recomendacion,dotacion,capital:costo*e.plazo/e.pagados,brechaCaja:Math.max(0,costo*e.plazo/e.pagados-e.capital/e.numero),movilidad:best.w.movilidad,
   porDemanda,tercerizados,presupuestoPosible,plazasTotales:plazasAdm+suma13(personal,'plantilla')+(corteManual?flota.corteros:0),puestos:suma13(personal,'base'),plantilla:suma13(personal,'plantilla'),probados,alertas:[...new Set(alertas)],apta:(!perfil?.propuesta||perfil.propuesta.permitida)&&best.apta&&(!manual||dotacion>=e.minimoRecogedores)&&tm>0&&personal.every(x=>x.aprobable),directoEquipo};
}

export function calcular13(datos:any):any{
 const e=normalizar13(datos);
 const per:any={...periodoCivil14(e,PERIODO_BASE),metaMargen:e.meta,diasOperacion:e.dias,diasConCaña:e.dias,diasPagados:e.pagados,jornadaMaxSemanal:e.semana,coberturaMin:e.cobertura};
 for(const k of ['factorUso','disponibilidadMecanica','eficienciaOperacional'])require13(seria(per[k],.001,1),'Revisá '+k+' entre 0 y 100 %.');
 require13(per.smmlv>0&&per.horasOrdinariasMes>0&&per.horasMesCanon>0&&per.ggPct<=1&&per.tViaje>0&&per.velKmh>0,'Verificá los parámetros de periodo y ciclo.');
 const base=INGENIOS_BASE.find(q=>q.id===e.ingenio);
 const ingenio:any={...INGENIOS_BASE[0],id:e.ingenio,nombre:INGENIOS_UBICACIONES.find(x=>x.id===e.ingenio)!.nombre};
 for(const key of ['corteManual','corteMecanico','cadeneoManual','cadeneoMecanico','alce','fleteFijo','fleteKm'])ingenio[key]=base?(base as any)[key]:((INGENIOS_BASE[0] as any)[key]+(INGENIOS_BASE[2] as any)[key])/2;
 const ids=Array.from({length:e.numero},(_,j)=>'F'+(j+1));
 validarMapa(e.frentes,ids,'frentes');
 const pesos=ids.map(id=>e.frentes[id]?.peso??1);
 require13(pesos.every(q=>seria(q,.0001)),'Cada frente debe tener una participación positiva.');
 const frentes=ids.map((id,j)=>{
  const overrides=e.frentes[id]||{};
  validarMapa(overrides,['metodoCampo','campoV11','rendimientos','repartoFlota','trenes','relevo','logistica','politicaRuta','cobroRuta','vehiculosRuta','precioRuta','peso','modo','municipios','fijas','turno','pago','porFranjaApoyo','baseJornal','salarioJornal','basePorApoyo','vinculoDes','despachadores','des8','des12','utilidadJornal','guardas','minimo','paquete','horas','paquetes','equipos','tHa','jornal8','jornal12','recogedores','minimoRecogedores','ofertas','rec8','rec12','vinculoRec','ayudantes','vinculoAyu','ayu8','ayu12','ord8Apoyo','ord12Apoyo','preciosJornal','proveedoresApoyo','margenJornal','salarios','corteManual','fleteTabla','fleteCalculo'],'frente');
  const det={...e,...overrides,...(e.trenes||overrides.trenes?{trenes:{...e.trenes,...overrides.trenes}}:{}),t:e.t*pesos[j]/pesos.reduce((s,x)=>s+x,0),fijas:{...e.fijas,...overrides.fijas},paquetes:{...e.paquetes,...overrides.paquetes}};
  for(const k of ['relevo','campoV11','proveedoresApoyo','margenJornal','salarios','basePorApoyo'])det[k]={...e[k],...overrides[k]};
  for(const k of ['rendimientos','equipos','ofertas','preciosJornal'])det[k]=Object.fromEntries([...new Set([...Object.keys(e[k]),...Object.keys(overrides[k]||{})])].map(key=>[key,{...e[k][key],...overrides[k]?.[key]}]));
  const mist=det.municipios;
  if(overrides.municipios)require13(mist.every((key:string)=>e.municipios.includes(key)),'Las rutas del frente deben pertenecer a los municipios del proyecto.');
  const entrada=normalizar13(det);
  const actual=dimension13(entrada,id,per,ingenio,!!base);
  // Una restricción explícita jamás cambia en el presupuesto. Cotizar una
  // alternativa sin los bloqueos de cantidades, con las mismas demás reglas.
  const fijadas=Object.keys(entrada.fijas).filter(k=>clases13.includes(k)&&entrada.fijas[k]!=null&&entrada.fijas[k]!=='');
  if(fijadas.length){
   const libres={...entrada.fijas};
   for(const k of fijadas)delete libres[k];
   const sugerido=dimension13({...entrada,fijas:libres},id,per,ingenio,!!base);
   actual.alternativaFlota={fijadas,unidades:sugerido.equipos.map((w:any)=>({tipo:w.tipo,n:w.unidades})),
    costo:sugerido.costo,t:sugerido.flota.servidas,cubre:sugerido.flota.factible,
    ahorro:actual.flota.factible&&sugerido.flota.factible?actual.costo-sugerido.costo:null};
  }
  return actual;
 });
 const total=(k:string)=>suma13(frentes,k);
 const toneladas=total('toneladas'),costo=total('costo'),ingreso=total('ingreso'),ingresoMeta=total('ingresoMeta'),capital=total('capital');
 const sinBase=frentes.some(f=>!f.toneladas);
 const metaValida=!sinBase&&ingresoMeta>0&&(ingresoMeta-costo)/ingresoMeta+1e-10>=e.meta;
 const alertas=[...new Set<string>(frentes.flatMap(f=>f.alertas))];
 if(sinBase)alertas.push('Hay frentes con costos y sin capacidad. Primero resolvé las restricciones, luego cotizá el conjunto.');
 const tarifa=sinBase?null:ingresoMeta/toneladas;
 const factible=frentes.every(f=>f.flota.factible);
 const aptoOperativo=frentes.every(f=>f.apta);
 const referenciaCubre=frentes.every(f=>f.ingreso*(1-e.meta)+.01>=f.costo);
 const presupuestoPosible=frentes.every(f=>f.presupuestoPosible)&&metaValida&&(e.tarifas==='Rentable'||referenciaCubre);
 const aprueba=aptoOperativo&&metaValida&&(e.tarifas==='Rentable'||referenciaCubre);
 const ingresoSeleccionado=e.tarifas==='Rentable'?ingresoMeta:ingreso;
 return {version:13,balance:simularBalance14(e,frentes,(f,r,m)=>nuevaCapacidad14(e,per,f,r,m)),presupuestoPosible,entrada:e,per,ingenio,frentes,rutas:frentes.flatMap(f=>f.rutas),toneladas,costo,ingreso,ingresoMeta,tarifa,utilidad:ingreso-costo,utilidadMeta:ingresoMeta-costo,margen:ingreso?(ingreso-costo)/ingreso:null,margenVenta:!sinBase&&ingresoMeta?(ingresoMeta-costo)/ingresoMeta:null,alertas,capital,
   brechaCaja:Math.max(0,capital-e.capital),servidas:toneladas/e.dias,plazasTotales:total('plazasTotales'),plantilla:total('plantilla'),evaluados:total('probados'),factible,aprueba,metaValida,
   ingresoSeleccionado,utilidadSeleccionada:ingresoSeleccionado-costo,tarifaSeleccionada:sinBase?null:ingresoSeleccionado/toneladas,margenSeleccionado:ingresoSeleccionado&&!sinBase?1-costo/ingresoSeleccionado:null,aptoOperativo,referenciaCubre,
   estado:sinBase?'Sin volumen':!factible?'Capacidad insuficiente':frentes.some(f=>!f.transportePersonal.permitida)?'Turno solo comparativo':frentes.some(f=>f.transportePersonal.pendiente)?'Falta cotizar la ruta':!aptoOperativo?'Revisar condiciones':!referenciaCubre?'Negociar tarifa':'Referencia cubre meta'};
}
export function escenarios13(e:any){
 e=normalizar13(e);
 return [...new Set([300,e.t,400,600])].sort((a,b)=>a-b).map(t=>{
  const q=calcular13({...e,t});
  return {t,servidas:q.servidas,toneladas:q.toneladas,costo:q.costo,ingreso:q.ingreso,utilidad:q.utilidad,tarifa:q.tarifa,margen:q.margen,ingresoMeta:q.ingresoMeta,utilidadMeta:q.utilidadMeta,
   alzadoras:suma13(q.frentes.flatMap((f:any)=>f.equipos.filter((x:any)=>x.tipo==='Alzadora')),'unidades'),
   tractores:suma13(q.frentes.flatMap((f:any)=>f.equipos.filter((x:any)=>x.tipo==='Tractor cadeneo')),'unidades'),
   vagones:suma13(q.frentes.flatMap((f:any)=>f.equipos.filter((x:any)=>x.tipo==='Vagón cañero')),'unidades'),
   cosechadoras:suma13(q.frentes.flatMap((x:any)=>x.equipos.filter((z:any)=>z.tipo==='Cosechadora')),'unidades'),
   camiones:suma13(q.frentes.flatMap((x:any)=>x.equipos.filter((z:any)=>z.tipo==='Tractomula')),'unidades'),plazasTotales:q.plazasTotales,plantilla:q.plantilla,estado:q.estado};
 });
}
