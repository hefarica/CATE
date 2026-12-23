/** Ciclos completos por jornada. Las velocidades y el consumo por tramo son
 * parámetros de operación. No sustituyen los límites de la vía o del equipo. */
export const superficies14=[['Asf','Asfalto'],['Car','Carreteable'],['Int','Vía interna']];
export const fases14=[['cargar','Carga y enganche'],['esperar','Fila y espera'],['pesar','Báscula y muestreo'],['vaciar','Descarga y retorno a vía']];
export const densidades14={larga:290,troceada:416}; // Cenicaña, Serie Técnica 40, cuadro 26. CC 01-1940.
const valor=(v:any,titulo:string,min=0,max=1e6,entero=false):number=>{
 if(!Number.isFinite(v)||v<min||v>max||(entero&&!Number.isInteger(v)))throw Error('Revisá '+titulo+' ('+min+' a '+max+').');
 return v;
};
const objeto=(v:any,label:string)=>{
 if(v!=null&&(typeof v!=='object'||Array.isArray(v)))throw Error('Revisá '+label+'.');
};
export function cargaTren14(c:any,per:any,vagones:number) {
 objeto(c,'la configuración del tren');
 const forma=valor(c.forma??0,'método de carga',0,2,true);
 const semis=valor(c.semis??1,'semirremolques',0,50,true),coleros=valor(c.coleros??Math.max(0,vagones-1),'coleros',0,50,true);
 const unidades=valor(semis+coleros,'vagones conectados por tractomula',1,100,true);
 const tope=valor(c.maxTren??per.tViaje,'carga neta máxima del conjunto en t',.01,1000);
 const ficha=(key:string,cantidad:number,nombre:string)=>{
  const m3=valor(c['m3'+key]??46,'m³ de '+nombre,.01,1000);
  const limite=c['lim'+key]==null?null:valor(c['lim'+key],'carga útil del '+nombre,.01,1000);
  return {nombre,cantidad,m3,limite};
 };
 const fichas=[ficha('S',semis,'Semirremolque'),ficha('C',coleros,'Colero')].filter(z=>z.cantidad);
 const casos=(esLarga:boolean)=>{
  const suf=esLarga?'L':'T',nombre=esLarga?'Larga':'Troceada';
  const densidad=valor(c['rho'+suf]??(esLarga?densidades14.larga:densidades14.troceada),'densidad de caña '+nombre,.01,2000);
  const llenado=valor(c['lleno'+suf]??100,'llenado de caña '+nombre,.01,100)/100;
  const pesaje=c['peso'+suf]==null?null:valor(c['peso'+suf],'peso neto del tren para '+nombre,.01,1000);
  const items=fichas.map(a=>{
   const teorica=a.m3*densidad*llenado/1000;
   const neta=Math.min(teorica,a.limite??Infinity);
   return {...a,teorica,neta,subtotal:neta*a.cantidad};
  });
  const volumen=items.reduce((s,r)=>s+r.subtotal,0);
  const limites=items.reduce((s,r)=>s+r.cantidad*(r.limite??Infinity),0);
  const origen=forma===1?volumen:forma===2?pesaje:tope;
  const carga=origen==null?null:Math.min(tope,limites,origen);
  return {nombre,densidad,llenado,pesaje,items,volumen,carga,limitada:origen!=null&&carga!=null&&carga<origen-1e-7,
   recorte:forma===1&&items.some(a=>a.neta<a.teorica-1e-7)};
 };
 return {forma,semis,coleros,unidades,tope,casos:[casos(true),casos(false)],limitesPendientes:fichas.some(x=>x.limite==null)};
}

export function perfilCiclo14(e:any,p:any,rutas:any[],tractor:any) {
 const c=e.logistica??{};
 objeto(c,'el perfil de transporte');
 if(!valor(c.activo??0,'el modo de transporte',0,1,true))return null;
 const tren=cargaTren14(c,p,e.vagones),indice=e.modo==='Manual'?0:1;
 const producto=tren.casos[indice],tViaje=producto.carga;
 if(tViaje===null)throw Error('Ingresá las toneladas netas de báscula por viaje de caña '+producto.nombre.toLowerCase()+'.');
 objeto(c.rutas,'las vías por municipio');
 const limitarTH=valor(c.limitarTH??0,'el control de rendimiento de transporte',0,1,true);
 const etapas=valor(c.etapas??0,'los tiempos en patio',0,1,true);
 const unidad=valor(c.unidad??0,'la unidad de consumo',0,1,true);
 const galBase=valor(tractor.diarioGalH,'galones por hora de tractomula',0,1000);
 const motor=valor(c.encendido??100,'porcentaje de motor encendido durante paradas',0,100)/100;
 const gRalenti=valor(c.ralenti??galBase,'gal/h de ralentí',0,1000);
 const advertencias:string[]=[];
 if(tren.limitesPendientes)advertencias.push('Verificá la capacidad útil de cada vagón y el peso neto admisible del tren en esta vía.');
 if(tren.forma===1&&(c['rho'+(indice?'T':'L')]==null||(tren.semis&&c.m3S==null)||(tren.coleros&&c.m3C==null)))
  advertencias.push('Densidad o volumen de referencia de Cenicaña. Calibrá con la báscula y los vagones del frente.');
 if(producto.limitada||producto.recorte)advertencias.push('La carga se limitó a la capacidad configurada del vagón o del tren.');
 const tiempos=etapas?fases14.map(([id,nombre])=>({nombre,minutos:valor(c[id]??0,'minutos de '+nombre,0,1440)})):
  [{nombre:'Servicios y esperas',minutos:60*valor(p.tCargaDescarga,'las horas de carga y espera',0,240)}];
 const servicios=tiempos.reduce((s,x)=>s+x.minutos,0)/60;
 if(!servicios)advertencias.push('No se han presupuestado tiempos de patio ni de carga.');
 let usaVel=false,usaGal=gRalenti===galBase&&c.ralenti==null&&!!(motor*servicios),sinVia=false;
 const trayectos=rutas.map(r=>{
  const loc=c.rutas?.[r.municipioId]??{};objeto(loc,'los tramos de '+r.nombre);
  const car=valor(loc.car??c.car??0,'porcentaje de carretera sin pavimento en '+r.nombre,0,100);
  const int=valor(loc.int??c.int??0,'porcentaje de vía interna en '+r.nombre,0,100);
  if(car+int>100+1e-8)throw Error(r.nombre+' · los tramos no pueden sumar más de 100 %.');
  if(loc.car==null&&loc.int==null&&c.car==null&&c.int==null)sinVia=true;
  const segmentos=superficies14.map(([id,nombre],k)=>{
   const porcentaje=[Math.max(0,100-car-int),car,int][k],km=r.km*porcentaje/100;
   const buscar=(clave:string)=>loc[clave+id]??c[clave+id];
   const v=(via:string)=>{
    if(km>0&&buscar(via)==null)usaVel=true;
    return valor(buscar(via)??p.velKmh,'velocidad en '+nombre+' · '+r.nombre,.1,180);
   };
   const consumo=(sentido:string,vel:number)=>{
    const dato=buscar((unidad?'k':'g')+sentido);
    if(km>0&&dato==null)usaGal=true;
    if(dato==null)return galBase;
    const base=valor(dato,(unidad?'km/gal':'gal/h')+' en '+nombre+' · '+r.nombre,.001,1000);
    return unidad?vel/base:base;
   };
   const vV=v('vV'),vC=v('vC'),gV=consumo('V',vV),gC=consumo('C',vC);
   const hV=km/vV,hC=km/vC;
   return {id,nombre,porcentaje,km,vV,vC,gV,gC,hV,hC,galV:gV*hV,galC:gC*hC};
  });
  const total=(k:'hV'|'hC'|'galV'|'galC')=>segmentos.reduce((s,z)=>s+z[k],0);
  const hV=total('hV'),hC=total('hC'),galV=total('galV'),galC=total('galC');
  const hParadas=servicios*motor,galParadas=hParadas*gRalenti;
  const vial={limitarTH,segmentos,hV,hC,galV,galC,hParadas,galParadas,motor,gRalenti,servicios,
   ciclo:hV+hC+servicios,hMotor:hV+hC+hParadas,galCiclo:galV+galC+galParadas};
  return {...r,vial};
 });
 if(sinVia)advertencias.push('La ruta sin reparto vial usa 100 % asfalto como hipótesis. Confirmá la superficie en campo.');
 if(usaVel)advertencias.push('Una o más velocidades se tomaron del promedio general del proyecto.');
 if(usaGal)advertencias.push('Uno o más consumos se tomaron del promedio de la máquina. Reemplazalos con datos por fase.');
 return {unidad,limitarTH,tren,producto:indice,tiempos,tViaje,trayectos,advertencias,galBase,motor,gRalenti};
}

/** Separación entre tiempo contratado, horómetro y combustible. No sumar otra
 * vez el ralentí cuando una tarifa integral o un promedio ya lo incluye. */
export function actividadRuta14(r:any) {
 const v=r.vial;
 const ajuste=Math.max(0,r.horasDiaFlota-r.viajes*r.ciclo);
 const espera=r.viajes*v.hParadas+ajuste*v.motor;
 const hMotor=r.viajes*(v.hV+v.hC)+espera;
 const galones=r.viajes*(v.galV+v.galC)+espera*v.gRalenti;
 return {hMotor,galones,ajuste,espera};
}
/** Horas de uso por activo de una ruta dedicada. Se rotan los viajes entre
 * las unidades de la misma ruta, sin promediar los kilómetros entre municipios. */
export function usoVial14(rutas:any[],dias:number,unidades:number,relacion:number) {
 const items=rutas.map(r=>({...actividadRuta14(r),ruta:r.nombre,tractos:r.tractos,horas:r.horasDiaFlota}));
 const hMotor=items.reduce((s,r)=>s+r.hMotor,0)*dias;
 const galones=items.reduce((s,r)=>s+r.galones,0)*dias;
 if(rutas[0]?.usoComun){
  const porRuta=rutas[0].usoComun as {ruta:string,unidades:number,viajes:number,h:number,hCiclo:number,galones:number}[];
  const z=rutas[0].vial.tren14;
  const n=(porRuta.length+(z?z.a+z.i:0))*(z?.unidades??relacion);
  const h=n?dias*rutas.reduce((s,r)=>s+Math.max(r.horasDiaFlota,r.viajes*(r.vial.tren14?.minutosVagon??0)/60)*(z?.unidades??relacion),0)/n:0;
  const vagones=n?[{ruta:'Conjuntos compartidos',unidades:n,viajes:porRuta.reduce((s,w)=>s+w.viajes,0)*(z?.unidades??relacion)/n,h,hCiclo:h,galones:0}]:[];
  return {hMotor,galones,porRuta,vagones,items};
 }
 // Los viajes enteros se rotan por ruta durante el período. Si dos máquinas
 // hacen 75 viajes, una recibe 38 y la otra 37 para planear cada horómetro.
 const porRuta=items.flatMap((z,i)=>{
  if(!z.tractos)return [];
  const total=rutas[i].viajes*dias;
  const base=total/z.tractos;
  const resto=Number.isInteger(total)?total%z.tractos:0;
  const grupo=(n:number,viajes:number)=>{
   const fr=total?viajes/total:0;
   return {ruta:z.ruta,unidades:n,viajes,h:z.hMotor*dias*fr,hCiclo:z.horas*dias*fr,galones:z.galones*dias*fr};
  };
  return resto?[grupo(resto,Math.ceil(base)),grupo(z.tractos-resto,Math.floor(base))]:[grupo(z.tractos,base)];
 });
 const libres=unidades-porRuta.reduce((a,x)=>a+x.unidades,0);
 if(libres>0)porRuta.push({ruta:'Fuera de ruta',unidades:libres,viajes:0,h:0,hCiclo:0,galones:0});
 const vagones=rutas.length&&rutas.every(r=>r.vial?.tren14)?rutas.map(r=>{
  const z=r.vial.tren14, n=(r.tractos+z.a+z.i)*z.unidades;
  const h=n?Math.max(r.horasDiaFlota,r.viajes*z.minutosVagon/60)*z.unidades*dias/n:0;
  return {ruta:r.nombre,unidades:n,viajes:n?r.viajes*dias*z.unidades/n:0,h,hCiclo:h,galones:0};
 }):porRuta.map(x=>({...x,unidades:x.unidades*relacion,h:x.hCiclo,galones:0}));
 return {hMotor,galones,porRuta,vagones,items};
}
export function rutina14(lectura:number,intervalo:number,horas:number){
 return intervalo>0&&horas>0?Math.floor((lectura+horas)/intervalo+1e-10)-Math.floor(lectura/intervalo+1e-10):0;
}
export function preventivos14(f:any,lectura:number,intervalo:number){
 const h=f.horasMotor??f.horasMes;
 const promedio=f.unidades?h/f.unidades:0;
 const unidad=rutina14(lectura,intervalo,promedio);
 const total=f.usosRuta?f.usosRuta.reduce((a:number,x:any)=>a+x.unidades*rutina14(lectura,intervalo,x.h),0):unidad*f.unidades;
 return {promedio,unidad,total};
}
