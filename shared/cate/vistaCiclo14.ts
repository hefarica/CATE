import { superficies14, fases14, actividadRuta14, rutina14 } from './ciclo14';
import { PERIODO_BASE } from './seed';
import { ficha13 } from './diseno13';

// El formulario y los informes leen el perfil que usa el cálculo de despacho.
export function formCiclo14(e:any,h:any) {
 const {inp,sel,col,grid,titulo,ayuda,nota,idsFrentes,MUNICIPIOS,esc,leer}=h;
 const tramo=(pre:string,id:string,speed:any,gal:any,med:boolean)=>grid(
  inp(pre+'vV'+id,'Vacío · km/h',speed[0])+inp(pre+'vC'+id,'Cargado · km/h',speed[1])+
  inp(pre+(med?'kV':'gV')+id,'Vacío · '+(med?'km/gal':'gal/h'),gal[0])+inp(pre+(med?'kC':'gC')+id,'Cargado · '+(med?'km/gal':'gal/h'),gal[1]));
 const superficie=(pre:string,alt:string,speed:number,gal:number)=>superficies14.map(([id,t])=>{
  const med=leer(alt+'unidad')===1;
  const ref=(k:string)=>leer(alt+(med?'k':'g')+k+id)??(med?'Heredar '+gal+' gal/h':gal);
  return titulo(t)+tramo(pre,id,[leer(alt+'vV'+id)??speed,leer(alt+'vC'+id)??speed],[ref('V'),ref('C')],med);
 }).join('');
 const para=(fr:string)=>{
  const local=fr?e.frentes?.[fr]:null;
  const pre=(fr?'frentes.'+fr+'.':'')+'logistica.',c=leer(pre.slice(0,-1))??{};
  const modo=grid(sel(pre+'activo',fr?'Perfil de '+fr:'Método de transporte',[
   ...(fr?[['','Heredar del proyecto']]:[]),[0,'Promedio del proyecto'],[1,'Detallado por vía y tipo de caña']]));
  const per={...PERIODO_BASE,...e.ajustes},base=local?.equipos?.Tractomula?.diarioGalH??e.equipos?.Tractomula?.diarioGalH??ficha13('Tractomula').diarioGalH;
  if(!c.activo)return modo+ayuda(fr&&c.activo==null?'Este frente sigue los cambios del perfil general.':
   'El promedio usa '+esc(per.velKmh)+' km/h en ambos sentidos, '+esc(per.tCargaDescarga)+' h de servicio y '+esc(per.tViaje)+' t por viaje. Seleccioná el detalle para cambiar el tren y los recorridos.');
  return modo+titulo('1 · Configuración de cada tren')+
   grid(sel(pre+'forma','Carga de cada viaje',[[0,'Capacidad neta del conjunto'],[1,'Volumen × densidad × llenado'],[2,'Pesaje neto en báscula']])+
    sel(pre+'limitarTH','Capacidad de transporte',[[0,'Viajes completos por ciclo'],[1,'Ciclo con tope adicional en t/h']])+
    inp(pre+'maxTren','Tope neto del conjunto · t',per.tViaje))+
   [['S','Semirremolques','semis',1],['C','Coleros','coleros',Math.max(0,e.vagones-1)]].map(([id,t,key,cant])=>grid(
    inp(pre+key,t+' por tractomula',cant)+inp(pre+'m3'+id,'Volumen por unidad · m³',46)+inp(pre+'lim'+id,'Carga útil por unidad · t','Ficha técnica'))).join('')+
   (c.forma===1?grid(inp(pre+'rhoL','Caña larga · kg/m³',290)+inp(pre+'llenoL','Llenado larga · %',100)+
    inp(pre+'rhoT','Troceada · kg/m³',416)+inp(pre+'llenoT','Llenado troceada · %',100))+
    ayuda('Referencia de Cenicaña, Serie Técnica 40, cuadro 26. Corresponde a un vagón de 46 m³ y a la variedad CC 01-1940. Ajustá con pesajes de tu operación.'):
    c.forma===2?grid(inp(pre+'pesoL','Caña larga · t netas por tren')+inp(pre+'pesoT','Troceada · t netas por tren')):'')+
   nota('Manual usa caña larga. Mecanizado usa troceada. Confirmá tara, carga útil de cada vagón y límite del conjunto para la ruta. Solo el cabezote lleva conductor.')+
   titulo('2 · Tramos de ida y regreso')+ayuda('Indicá porcentajes de la distancia de ida. El resto es asfalto. La vuelta recorre los mismos kilómetros. Los campos vacíos toman el valor gris. Ajustá las velocidades con GPS y el consumo con tanqueos y horómetro.')+
   grid(inp(pre+'car','Carreteable sin pavimentar · %',0)+inp(pre+'int','Vía interna · %',0)+
    sel(pre+'unidad','Medición del diésel en movimiento',[[0,'Galones por hora'],[1,'Kilómetros por galón']]))+
   ayuda('En km/gal se divide la velocidad del tramo por el rendimiento para obtener gal/h. Cada unidad de medida conserva su propia serie de entradas. Ingresá los datos sin el ralentí que se contabiliza en servicios.')+
   superficie(pre,pre,per.velKmh,base)+
   col('Ajustar las vías de cada municipio',(local?.municipios??e.municipios).map((m:string)=>{
    const ruta=pre+'rutas.'+m+'.';
    return col(MUNICIPIOS.find((x:any)=>x.id===m)?.nombre??m,grid(inp(ruta+'car','Carreteable · %',c.car??0)+inp(ruta+'int','Interna · %',c.int??0))+
     superficie(ruta,pre,per.velKmh,base),'perfil'+fr+m);
   }).join(''),'via'+fr)+
   titulo('3 · Servicios y consumo en espera')+grid(sel(pre+'etapas','Tiempos por viaje',[[0,'Usar '+per.tCargaDescarga+' h del proyecto'],[1,'Desglosar en minutos']])+
    inp(pre+'encendido','Motor encendido en paradas · %',100)+inp(pre+'ralenti','Ralentí · gal/h',base))+
   (c.etapas?grid(fases14.map(([id,t])=>inp(pre+id,t+' · min',0)).join('')):'')+
   ayuda('El desglose sustituye el tiempo global de servicio. Ajustá el precio del galón, el horómetro inicial, las rutinas y el costo del taller en Equipos, contratos P1–P10.');
 };
 return para('')+col('Perfiles independientes por frente',ayuda('Si elegís detalle propio se crea una copia de los valores generales. Podés volver a heredar el perfil del proyecto.')+
  idsFrentes().map((id:string)=>col(id,para(id),'viaPropia'+id)).join(''),'perfiles');
}

const div=(x:number,y:number)=>y?x/y:0;
const operadores=(f:any)=>f.personal.filter((p:any)=>['C2','C6','C7','C9'].includes(p.cargoId)&&p.puestos>0);
const taller=(p:any)=>p.preventivo+p.correctivo+p.detalleAdministracion.taller;
const combustible=(p:any)=>p.combustible+p.detalleAdministracion.combustible;
const vehiculos=(f:any)=>f.equipos.filter((x:any)=>x.unidades||x.necesarias);
function datosRuta(q:any,f:any,r:any){
 const v=r.vial,truck=f.equipos.find((x:any)=>x.tipo==='Tractomula');
 const hV=v?.hV??r.km/q.per.velKmh,hC=v?.hC??hV,serv=v?.servicios??q.per.tCargaDescarga;
 const act=v?actividadRuta14(r):{hMotor:r.horasDiaFlota,galones:r.horasDiaFlota*truck.eq.diarioGalH,ajuste:Math.max(0,r.horasDiaFlota-r.viajes*r.ciclo)};
 return {...r,hV,hC,serv,...act,precio:truck.eq.precioGal,uso:div(r.horasDiaFlota,r.tractos)};
}
function programa(f:any,d:number){
 return vehiculos(f).flatMap((x:any)=>{
  const inicio=x.eq.horometro??0,int=x.eq.intervalo??250;
  const lista=x.usosRuta??(x.unidades?[{ruta:'Frente',unidades:x.unidades,h:div(x.horasMotor??x.horasMes,x.unidades),hCiclo:div(x.horasMes,x.unidades),galones:div(x.paq.galones,x.unidades)}]:[]);
  return lista.map((z:any)=>{
   const n=rutina14(inicio,int,z.h),primero=(Math.floor(inicio/int)+1)*int;
   const proximo=primero+n*int;
   const dia=n&&d?Math.ceil((primero-inicio)*d/z.h-1e-9):0;
   return {...z,tipo:x.tipo,inicio,int,primero,n,eventos:n*z.unidades,proximo,dia,final:inicio+z.h};
  });
 });
}

export function tablasCiclo14(q:any,f:any):Record<string,(string|number)[][]>{
 const d=q.per.diasOperacion,b=f.flota,c=f.ciclos;
 const hoja=(t:string,datos:any[][])=>[['Frente',...t.split('|')],...datos.map(r=>[f.id,...r.map(v=>v??'')])];
 const rutas=b.rutas.map((r:any)=>datosRuta(q,f,r));
 const tren=f.trenes?f.trenes.mezcla.map((k:number,j:number)=>{
  const a=f.trenes.ajustes.catalogo[k];
  return [f.modo,'Sí',f.trenes.control,(j?'Colero · ':'Semi · ')+a.nombre,1,'',a.limite,'','','','','',f.trenes.ajustes.tope||'',b.tViaje];
 }):c?c.tren.casos.flatMap((x:any,i:number)=>x.items.map((z:any)=>[x.nombre,i===c.producto?'Sí':'Comparativo',['Neto del tren','Densidad','Báscula'][c.tren.forma],z.nombre,z.cantidad,z.m3,z.limite,x.densidad,x.llenado*100,z.teorica,z.subtotal,x.pesaje,c.tren.tope,x.carga])):[[f.modo,'Sí','General','Vagón',b.vagonesPorTracto,'','','','','','','',b.tViaje,b.tViaje]];
 const auto:Record<string,(string|number)[][]>={};
 if(f.trenes){
  const t=f.trenes;
  auto['Flota cañera']=hoja('Municipio|Caña|Semi y coleros|Ejes|Peso t|Meta t/día|Servidas t/día|Mulas|Avances campo|Avances ingenio|Juegos|Vagones|Cargue min|Cargado min|Ingenio min|Vacío min|Ciclo min|Viajes/día|Viajes período|Permiso',rutas.map((r:any)=>{
   const z=r.vial.tren14,juegos=r.tractos+z.a+z.i;
   return [r.nombre,f.modo,t.denominacion,t.codigo,z.peso,r.tDia,r.tServidas,...(b.programa?['Compartida','','','','']:[r.tractos,z.a,z.i,juegos,juegos*z.unidades]),z.alce,z.ida,z.patio,z.vuelta,z.ciclo,r.viajes,r.viajes*d,z.permiso||'Declarado'];
  }));
  auto['Avance en campo']=hoja('Municipio|Día 06 a 06|Mulas|Avance campo|Avance ingenio|Conjuntos|Vagones|Semirremolques|Coleros|Capacidad de avance t|Autonomía min|Cargando min|De ellos sin mula min|Cargadas t|De ellas sin mula t', (t.planAvance??[]).flatMap((x:any)=>x.diario.map((y:any)=>[x.nombre,y.dia,x.mulas,x.alce,x.ingenio,x.juegos,x.vagones,x.juegos,x.vagones-x.juegos,x.capacidad,x.autonomia,y.minCargando,y.minSinMula,y.cargadas,y.tSinMula])));
  auto['Comparar trenes']=hoja('Selección|Mulas|Avances campo|Avances ingenio|Vagones|Composición|Ejes|Conductores|Viajes/día|t/día|Cuota|Transporte COP|Frente COP|Piso transporte COP/t',t.alternativas.map((z:any,k:number)=>[k?'Alternativa':'Plan',z.mulas,z.campo,z.ingenio,z.vagones,z.denominacion,z.codigo,z.conductores,z.viajes,z.tDia,z.completo?'Cubre':'Déficit',z.transporte,z.costo,z.piso]));
 }
 return {...auto,
 'Ciclo por ruta':hoja('Municipio|Base de km|Km ida|t objetivo por día|t servidas por día|t por tren|h vacío|h cargado|h servicios|h por ciclo|h útiles por unidad|Viajes posibles por unidad al día|Viajes requeridos al día|Tractos necesarios|Asignados|Viajes planificados por día|Viajes del período|Km flota al día|h flota al día|h por unidad al día|h motor flota al día|h adicionales por rendimiento al día|gal al día|gal por h motor|gal por t|gal período|COP físicos período',
 rutas.map((r:any)=>[r.nombre,r.origen,r.km,r.tDia,r.tServidas,r.vial?.tren14?.peso??b.tViaje,r.hV,r.hC,r.serv,r.ciclo,b.horasUtiles,r.viajesPorTracto,b.programa?r.viajes:r.viajesNecesarios,b.programa?'':r.necesarias,b.programa?'Compartida':r.tractos,r.viajes,r.viajes*d,r.kmDia,r.horasDiaFlota,r.uso,r.hMotor,r.ajuste,r.galones,div(r.galones,r.hMotor),div(r.galones,r.tServidas),r.galones*d,r.galones*d*r.precio])),
 'Servicios por viaje':hoja('Fase|Minutos por ciclo|% encendido|gal/h al ralentí|h de motor|gal por ciclo',
 (c?.tiempos??[{nombre:'Carga y espera',minutos:q.per.tCargaDescarga*60}]).map((s:any)=>[s.nombre,s.minutos,(c?.motor??1)*100,c?.gRalenti??'Promedio de ficha',s.minutos/60*(c?.motor??1),s.minutos/60*(c?.motor??1)*(c?.gRalenti??f.equipos.find((x:any)=>x.tipo==='Tractomula').eq.diarioGalH)])),
 'Vías y sentidos':hoja('Municipio|Tramo|% de km|Km ida|Vacío km/h|Cargado km/h|h vacío|h cargado|Vacío gal/h|Cargado gal/h|gal vacío|gal cargado|Unidad',
 rutas.flatMap((r:any)=>r.vial?r.vial.segmentos.filter((s:any)=>s.km).map((s:any)=>[r.nombre,s.nombre,s.porcentaje,s.km,s.vV,s.vC,s.hV,s.hC,s.gV,s.gC,s.galV,s.galC,'Por viaje']):
 [[r.nombre,'Promedio general',100,r.km,q.per.velKmh,q.per.velKmh,r.hV,r.hC,'','','','','Por viaje']])),
 'Capacidad del tren':hoja('Caña|En uso|Cálculo|Vagón|Cantidad|m³ por unidad|Límite t unidad|kg/m³|Llenado %|t teóricas por unidad|t por tipo según volumen|Báscula neta t|Tope tren t|Carga neta tren t',tren),
 'Operadores de flota':hoja('Cargo|Puestos por turno|Turnos al día|Servicios al día|Grupos base en personas|Reserva|Relevos adicionales|Plantilla de cobertura|Contrato',
 operadores(f).map((p:any)=>[p.nombre,p.puestos,p.turnos,p.activosDia,p.base,p.reserva,p.relevos,p.plantilla,p.integral?'Incluido en tarifa':p.externo?'Externo':'Propio'])),
 'Consumo y mantenimiento':hoja('Clase|Paquete|Requeridas|Asignadas|h ciclo por equipo al día|h uso por unidad en día activo|h uso semanal medio por unidad|h uso período por unidad|h uso total|gal por h uso|gal por t|gal período|COP diésel físico|COP diésel separado o administrado|Eventos PM|COP PM o taller|COP correctivo|COP directa total de equipo|h persona taller físicas|COP guía mano de obra taller',
 vehiculos(f).map((x:any)=>{
  const p=x.paq,u=x.horasMotor??x.horasMes,hu=div(u,x.unidades);
  return [x.tipo,'P'+p.numero,x.necesarias,x.unidades,div(x.horasMesUnidad,d),div(hu,d),div(hu*7,q.per.diasPagados),hu,u,div(p.galones,u),div(p.galones,f.toneladas),p.galones,p.galones*x.eq.precioGal,combustible(p),p.eventos,taller(p)-p.correctivo,p.correctivo,p.total,x.tecnica?.horas,x.tecnica?.total];
 })),
 'Control de integrales':hoja('Clase|Servicio|Pago del paquete COP|Galones estimados|COP por galón|Diésel físico COP|Saldo antes de demás costos COP|Techo de gal por hora solo diésel|Dictamen',
 vehiculos(f).filter((x:any)=>[5,10].includes(x.paq.numero)).map((x:any)=>{
  const p=x.paq,acpm=p.galones*x.eq.precioGal;
  return [x.tipo,'P'+p.numero,p.maquina,p.galones,x.eq.precioGal,acpm,p.maquina-acpm,div(p.maquina,(x.horasMotor??x.horasMes)*x.eq.precioGal),acpm>p.maquina+.01?'Verificar precio y consumo con proveedor':'Validar otros costos'];
 })),
 'Programación de rutinas':hoja('Clase|Ruta|Unidades|Viajes por unidad|Lectura inicial|Intervalo h|h ocupadas por unidad|h de uso por unidad|Lectura final|gal por unidad|Día activo estimado primer PM|Primera lectura PM|Eventos PM por unidad|Total PM|Siguiente lectura después del período',
 programa(f,d).map((z:any)=>[z.tipo,z.ruta,z.unidades,z.viajes,z.inicio,z.int,z.hCiclo,z.h,z.final,z.galones,z.dia||'',z.primero,z.n,z.eventos,z.proximo]))
 };
}

export function resumenFlota14(q:any,f:any,h:any){
 const {titulo,n,btn,tabla,ayuda}=h,b=f.flota;
 const motor=operadores(f),sum=(key:string)=>motor.reduce((s:number,x:any)=>s+x[key],0);
 return '<div class="row split">'+titulo('Dotación de flota · '+n(b.servidas,1)+' t/día')+btn('tab:11','Ver ciclos y vagones →')+'</div>'+
  tabla('Cargo|Puestos por turno|Coberturas/día|Base|Reserva|Relevos|Plantilla estimada|Vínculo',
   motor.map((p:any)=>[p.nombre,p.puestos,p.activosDia,p.base,p.reserva,p.relevos,p.plantilla,p.integral?'En tarifa '+p.integral.paquete:p.externo?'Tercero':'Propio']).concat([
    ['Total motrices',sum('puestos'),sum('activosDia'),sum('base'),sum('reserva'),sum('relevos'),sum('plantilla'),'']]),(r:any)=>r[0]==='Total motrices')+
  ayuda('La plantilla cubre la semana pico de '+n(q.entrada.diasSemana)+' días. Las plazas en tarifa son una estimación de cobertura del proveedor. Cada máquina motriz lleva un operador por turno. Los vagones y los recogedores se cuentan aparte.')+
  ayuda(n(b.tractos)+(b.tractos===1?' tractomula · ':' tractomulas · ')+n(b.vagonesPorTracto)+(b.vagonesPorTracto===1?' vagón':' vagones')+' por tren · '+n(b.viajes,2)+' viajes/día en promedio · '+n(b.viajes*q.per.diasOperacion)+' viajes en el período. Los viajes y las distancias corresponden a la caña.');
}
export function resultadoCiclo14(q:any,f:any,h:any){
 const {btn,col,titulo,nota,ayuda,tabla,n,cop,esc}=h,b=f.flota,c=f.ciclos,d=q.per.diasOperacion;
 const rutas=b.rutas.map((r:any)=>datosRuta(q,f,r)),eq=vehiculos(f);
 const camion=f.equipos.find((x:any)=>x.tipo==='Tractomula'),p=camion.paq;
 const tren=c?.tren;
 const ficha=f.trenes?tabla('Posición|Modelo|Caña larga t|Caña picada t|Tope de ficha t',f.trenes.mezcla.map((k:number,j:number)=>{
  const item=f.trenes.ajustes.catalogo[k];
  return [j?'Colero '+j:'Semirremolque',esc(item.nombre),item.larga.join(' – '),item.picada.join(' – '),item.limite||'Por verificar'];
 }))+ayuda('La carga útil es la del conjunto, limitada por la vía y las fichas disponibles. El costo del frente utiliza los paquetes seleccionados.'):tren?tabla('Caña|Método|Densidad kg/m³|Llenado|Por volumen t|Báscula t|Tope neto t|Carga aplicada t',
   tren.casos.map((x:any,i:number)=>[x.nombre+(i===c.producto?' · activa':''),['Tope','Volumen','Báscula'][tren.forma],n(x.densidad,1),n(x.llenado*100,1)+' %',n(x.volumen,3),n(x.pesaje,3),n(tren.tope,2),n(x.carga,3)]),(r:any,i:number)=>i===c.producto)+
   tabla('Vagón|Cantidad por tren|m³/unidad|Máximo t/unidad|Larga t/unidad|Troceada t/unidad|Unidades acopladas',
    tren.casos[0].items.map((a:any,i:number)=>[a.nombre,a.cantidad,n(a.m3,1),a.limite==null?'Verificar':n(a.limite,2),n(a.neta,3),n(tren.casos[1].items[i].neta,3),a.cantidad*b.tractosHabilitados]))+
   ayuda('Las toneladas por vagón se estiman por volumen antes del límite conjunto. Al usar báscula o capacidad neta prevalece el método seleccionado.')+
   (c.advertencias.length?nota(c.advertencias.map(esc).join('<br>')):''):
   ayuda('Se aplica la capacidad general del viaje. Activá el detalle por vía para comparar caña larga y troceada.');
 const desglose=rutas.map((r:any,i:number)=>{
  const v=r.vial;
  return col(r.nombre+' · '+n(r.km,2)+' km · '+r.origen,
   (v?tabla('Superficie|Km por sentido|Vacío km/h|Cargado km/h|Vacío min|Cargado min|Vacío gal/h|Cargado gal/h|gal/viaje',
    v.segmentos.filter((s:any)=>s.km).map((s:any)=>[s.nombre,n(s.km,2),n(s.vV,1),n(s.vC,1),n(60*s.hV,1),n(60*s.hC,1),n(s.gV,2),n(s.gC,2),n(s.galC+s.galV,2)]))+
    ayuda(c.tiempos.map((z:any)=>esc(z.nombre)+' '+n(z.minutos,1)+' min').join(' · ')+' · '+n(v.motor*100)+' % encendido a '+n(v.gRalenti,2)+' gal/h · '+n(v.galParadas,2)+' gal en paradas por ciclo.'):'')+
    nota(n(r.viajes,2)+' viajes medios × '+n(r.ciclo,3)+' h + '+n(r.ajuste,3)+' h por restricción de rendimiento = '+n(r.horasDiaFlota,2)+' h ocupadas en la ruta por día. De estas, '+n(r.hMotor,2)+' h son de motor. Capacidad diaria asignada '+n(r.capacidad,2)+' t.'),'tramoVia'+i);
 }).join('');
 const fuel=div(p.galones,camion.horasMotor??camion.horasMes);
 return '<div class="row split">'+titulo('Despacho diario · '+esc(f.id)+' · '+(c?'Perfil por tramos':'Promedio general'))+btn('configCiclo','Configurar ciclos y vagones',false,'main')+'</div>'+
  nota('<b>'+n(b.tractosHabilitados)+' trenes habilitados · '+n(b.tViaje,3)+' t/viaje · '+n(b.viajes,2)+' viajes/día en promedio · '+n(d*b.viajes)+' en '+n(d)+' días</b><br>'+
   n(b.servidas,2)+' t/día realizables de '+n(f.t,2)+' t/día solicitadas. '+n(b.horasUtiles,2)+' h útiles por tractomula. Límite del frente · '+esc(b.cuello)+'.')+
  tabla('Origen|Km ida|h vacío|h cargado|h servicios|h ciclo|Viajes máx./equipo|Tractos requeridos|Asignados|Viajes/día|t/día servidas',
   rutas.map((r:any)=>[r.nombre,n(r.km,2),n(r.hV,2),n(r.hC,2),n(r.serv,2),n(r.ciclo,2),r.viajesPorTracto,b.programa?'—':r.necesarias,b.programa?'Compartida':r.tractos,n(r.viajes,2),n(r.tServidas,2)]))+
  ayuda('Un ciclo incluye un viaje cargado y un regreso vacío. Cada tramo usa distancia ÷ velocidad por sentido. Los viajes completos se redondean hacia abajo por tractomula. Para la cuota se redondea hacia arriba por ruta, incluso con una última carga parcial. '+(c&&!c.limitarTH?'El ciclo determina la capacidad de transporte.':'También se verifica el rendimiento máximo en t/h.'))+desglose+
  titulo('Composición del tren y carga útil')+ficha+
  titulo('Diésel de transporte · '+n(fuel,2)+' gal/h de motor')+
  tabla('Ruta|Km/día|h motor/día|gal/día|gal/h motor|gal/t|gal período|COP físicos',
    rutas.map((r:any)=>[r.nombre,n(r.kmDia,1),n(r.hMotor,2),n(r.galones,2),n(div(r.galones,r.hMotor),2),n(div(r.galones,r.tServidas),3),n(r.galones*d,1),cop(r.galones*d*r.precio)]))+
  nota(n(p.galones,2)+' gal × '+cop(camion.eq.precioGal)+'/gal ≈ '+cop(p.galones*camion.eq.precioGal)+' en el período. '+([5,10].includes(p.numero)?'El combustible ya está dentro del contrato.':'El costo imputado por diésel es '+cop(combustible(p))+(p.numero===4?' dentro de administración.':'.')))+
  ([5,10].includes(p.numero)&&p.galones*camion.eq.precioGal>p.maquina+.01?
    nota('<b>Revisar contrato P'+p.numero+'</b> · El combustible teórico supera el precio integral de '+cop(p.maquina)+' en '+cop(p.galones*camion.eq.precioGal-p.maquina)+'. A ese precio, el diésel por sí solo agotaría el pago a '+n(div(p.maquina,(camion.horasMotor??camion.horasMes)*camion.eq.precioGal),2)+' gal/h. Verificá el alcance y los tanqueos por ruta.'):'')+
  titulo('Demanda de maquinaria · horas por unidad')+
  tabla('Equipo|Requiere|Tiene|h ocupadas/día|h uso/día|h uso/semana media|h uso/período|gal/h uso|gal período|PM flota',
   eq.map((x:any)=>{const hu=div(x.horasMotor??x.horasMes,x.unidades);return [x.tipo,x.necesarias,x.unidades,n(x.horasDia,2),n(div(hu,d),2),n(div(hu*7,q.per.diasPagados),2),n(hu,1),n(div(x.paq.galones,x.horasMotor??x.horasMes),2),n(x.paq.galones,1),x.paq.eventos];}))+
  ayuda('Día activo y semana media sobre días pagados. Las horas de ocupación incluyen paradas. En tractomulas con perfil detallado, el mantenimiento sigue el motor encendido. En vagones sigue las horas de arrastre y servicio del tren.')+
  titulo('Presupuesto de mantenimiento · período')+
  tabla('Equipo|Contrato|PM o taller COP|Correctivo COP|Total mtto. directo|h-persona técnicas|Referencia mano de obra',
   eq.map((x:any)=>{const a=x.paq;return [x.tipo,'P'+a.numero+([5,8,10].includes(a.numero)?' · incluido':a.contrataTaller?' · tercero':' · propio'),cop(taller(a)-a.correctivo),cop(a.correctivo),cop(taller(a)),n(x.tecnica?.horas,2),cop(x.tecnica?.total)];}))+
  ayuda('El taller integral figura con cero adicional. La referencia de mano de obra dimensiona los oficios. Sumársela otra vez al taller o a la nómina duplicaría el costo.')+
  col('Calendario preventivo por grupo de equipos',tabla('Equipo|Origen|Uds.|Viajes/ud.|Inicial h|Intervalo h|Uso por unidad h|Cierre h|Primer PM día activo|PM totales|Siguiente PM h',
    programa(f,d).map((z:any)=>[z.tipo,z.ruta,z.unidades,z.viajes??'—',n(z.inicio),n(z.int),n(z.h,1),n(z.final,1),z.dia||'—',z.eventos,n(z.proximo)]))+
    ayuda('Estimación con lectura inicial común por clase y viajes completos rotados por ruta. El contador de rutinas cruza múltiplos del intervalo. Verificá la lectura individual antes de emitir las órdenes.'),'pmRuta')+
  col('Demanda del taller por oficio',tabla('Equipo|Oficio|h preventivo|h correctivo|h-persona|COP/h|Costo guía',
    eq.flatMap((x:any)=>(x.tecnica?.filas??[]).map((y:any)=>[x.tipo,y.nombre,n(y.hPM,2),n(y.hCorr,2),n(y.hh,2),cop(y.tarifa),cop(y.importe)]))),'pmOficio')+
  resumenFlota14(q,f,h)+ayuda('Referencias técnicas · Cenicaña, Serie Técnica 40, cuadro 26 (Colombia) · UNESP, transporte de cana (Brasil) · USAC, T9562 (Guatemala). Los parámetros de campo son editables.');
}
