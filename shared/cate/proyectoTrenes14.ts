/** Planeación vial de frentes. Las toneladas de una ruta no completan el
 * último viaje de otra. Una configuración es una propuesta, nunca un permiso. */
import { prepararDespacho14 } from './despacho14';
import { baseTren14, buscarTren14, cargaJuego14, normaTren14, simularTren14, validarTren14 } from './trenes14';
import { perfilCiclo14 } from './ciclo14';

const ceil=(x:number)=>Math.ceil(x-1e-9);
const piso=(x:number)=>Math.floor(x+1e-9);
const sumar=(xs:any[],fn:(r:any)=>number)=>xs.reduce((s,x)=>s+fn(x),0);
const activo=(e:any)=>e.trenes?.activo===1;
const claves=['alce','patio','bahiasA','bahiasI','acopleA','acopleI','catalogo','reglas','tope','topeVia','comun','carga','semilla','rinde','vc','vv','peaje','intercambio','mensualA','mensualI'];
export function tomarTren14(c:any,fijar=false):any{
 return {...Object.fromEntries(claves.filter(k=>c[k]!=null).map(k=>[k,structuredClone(c[k])])),
  activo:1,composicion:fijar?1:0,...(fijar?{campo:c.a,ingenio:c.i}:{})};
}

function baseRuta(e:any,per:any,r:any,z:any) {
 const c:any=baseTren14({per,entrada:e},{t:r.tDia,modo:e.modo,km:r.km});
 for(const k of claves)if(z[k]!=null)c[k]=z[k];
 c.corredor=r.nombre;
 // Los tramos explícitos prevalecen sobre la velocidad homogénea.
 if(r.vial){c.vc=r.km/r.vial.hC;c.vv=r.km/r.vial.hV;}
 c.meta=Math.max(1,c.meta);
 // Margen y jornada son del presupuesto y no intervienen en la física.
 c.margen=0;c.semana=Math.max(12,e.semana);
 return c;
}
function tramo(r:any,c:any,s:any){
 const hC=c.km/c.vc,hV=c.km/c.vv, gC=c.vc/c.rinde,gV=c.vv/c.rinde;
 const servicios=(s.ciclo/60-hC-hV);
 const v=r.vial??{limitarTH:0,hC,hV,motor:0,gRalenti:0,galC:hC*gC,galV:hV*gV,
   segmentos:[{nombre:'Promedio de ruta',porcentaje:100,km:c.km,vC:c.vc,vV:c.vv,hC,hV,gC,gV,galC:hC*gC,galV:hV*gV}]};
 const hParadas=servicios*v.motor,galParadas=hParadas*v.gRalenti;
 return {...r,vial:{...v,servicios,hParadas,galParadas,ciclo:s.ciclo/60,hMotor:hC+hV+hParadas,
   galCiclo:v.galC+v.galV+galParadas,tren14:s}};
}

// Se simulan lotes físicos con enganche, espera, bahías y retorno al alce.
// El límite diario es el menor entre la ventana operativa y el flujo de patio.
function estudiar(c:any,r:any,v:number[],a:number,i:number,utiles:number,maxTH:number,fijo?:number){
 const peso=cargaJuego14(c,v,()=>.5,c.carga==='azar'?'min':c.carga);
 const viajes=ceil(r.tDia/peso);
 const objetivo=r.tDia;
 const km=c.km,ida=60*km/c.vc,vuelta=60*km/c.vv;
 const libre=ida+vuelta+(a?c.acopleA:c.alce)+(i?c.acopleI:c.patio);
 const vueltas=piso(utiles*60/libre);
 const min=vueltas?ceil(objetivo/Math.min(peso*vueltas,maxTH)):1;
 const maximo=Math.min(24,Math.max(1,min));
 let mejor:any;
 // A más unidades, las colas pueden crecer. Se conserva el mejor despacho
 // observado y se detiene al cumplir la cuota con la menor flota del diseño.
 const inicio=fijo??maximo;
 for(let m=inicio;m<=Math.min(24,fijo??(maximo+3));m++){
  const cap=simularTren14({...c,comun:v,mulas:m,a,i});
  const ciclo=Math.max(libre,cap.ciclo);
  const posibles=piso(60*utiles/ciclo);
  const capacidad=Math.min(posibles*peso,piso(cap.min/peso)*peso/m,maxTH);
  const limite=capacidad*m;
  const s={m,a,i,ciclo,ida,vuelta,patio:cap.estancia,alce:cap.estanciaA,espera:cap.espera,
   viajes,peso,posibles,capacidad,limite,objetivo:r.tDia,dias:c.dias,capMedia:cap.media,capMin:cap.min,
   peaje:c.peaje,intercambio:c.intercambio,mensualA:c.mensualA,mensualI:c.mensualI,
   servicioIngenio:c.patio,servicioAlce:c.alce,unidades:v.length,completo:limite>=r.tDia-1e-7,
   // El vagón sigue cargándose o descargándose mientras el cabezote circula.
   minutosVagon:Math.max(ciclo,ida+vuelta+c.alce+c.patio)};
  if(!mejor||limite>mejor.limite+.000001)mejor=s;
  if(s.completo||!vueltas||viajes>piso(1440*c.bahiasI/c.patio)||viajes>piso(1440*c.bahiasA/c.alce))break;
 }
 return mejor;
}

export function opcionesProyecto14(e:any,p:any,rutas:any[],tractor:any,perfil:any){
 if(!activo(e))return [];
 const z={...e.trenes};
 if(perfil&&e.logistica?.etapas){
  const c=e.logistica;
  z.alce??=c.cargar;
  const minutos=(c.esperar??0)+(c.pesar??0)+(c.vaciar??0);
  if(minutos)z.patio??=minutos;
 }
 const fijo=e.fijas.Tractomula;
 if(![0,1,undefined].includes(z.composicion))throw Error('Revisá el método de armado de trenes.');
 for(const k of ['campo','ingenio'])if(z[k]!=null&&(!Number.isInteger(z[k])||z[k]<0||z[k]>8))throw Error('Revisá los avances de '+k+'.');
 const viales=perfil?.trayectos??rutas;
 const cfg=viales.map((r:any)=>baseRuta(e,p,r,z));
 const base=cfg[0];
 const forzado=!!perfil||z.composicion===1;
 const armado=perfil?Array.from({length:perfil.tren.unidades},()=>1):base.comun;
 if(perfil){
  // Con ficha explícita manda su pesaje y configuración, sin inferir otro
  // volumen a partir de la referencia genérica H20.
  if(armado.length>5||perfil.tren.semis!==1)throw Error('El optimizador requiere un semi y hasta cuatro coleros. Revisá el tren configurado.');
  for(const c of cfg){
   c.catalogo=perfil.tren.casos[perfil.producto].items.flatMap((x:any)=>Array.from({length:x.cantidad},()=>(
    {nombre:x.nombre,s:2,r:3,limite:0,usar:true,larga:[1,1],picada:[1,1]})));
   const peso=perfil.tViaje/armado.length;
   for(const k of c.catalogo)k.larga=k.picada=[peso,peso];
   c.reglas=[];c.tope=perfil.tViaje;
  }
  armado.forEach((_:any,j:number)=>armado[j]=j);
 }
 for(const c of cfg){
  if(!Array.isArray(c.reglas)||!Array.isArray(c.catalogo))throw Error('Revisá el catálogo y los permisos del tren cañero.');
  const uno=c.catalogo.findIndex((w:any)=>w.usar&&w[c.picada?'picada':'larga']?.[0]>0);
  if(!forzado&&uno<0)throw Error('Activá un vagón con peso para esta modalidad de caña.');
  validarTren14({...c,comun:forzado?armado:[uno]});
 }
 const opciones=forzado?[armado]:buscarTren14(base).map(x=>x.v);
 // Misma composición en las rutas del frente. Solo se admite una combinación
 // con datos contradictorios si se corrigen sus soportes antes de simular.
 const mezclas=opciones.map((v:number[])=>{
  const normas=cfg.map((c:any)=>normaTren14(c,v));
  const permitida=normas.every((x:any)=>x.ok);
  const excluida=normas.some((x:any)=>x.ejes>17||x.reg&&!x.ok&&x.razon!=='Documentación o límites incompletos');
  const cargas=cfg.map((c:any)=>cargaJuego14(c,v,()=>.5,c.carga==='azar'?'min':c.carga));
  return {v,normas,permitida,excluida,cargas};
 }).filter((x:any)=>!x.excluida&&x.cargas.every((v:number)=>v>0));
 if(!mezclas.length)throw Error('Ningún armado pasa los límites declarados. Revisá los modelos, los ejes y la información del corredor.');
 const alguna=mezclas.some((x:any)=>x.permitida);
 // A igual cantidad y costo de vagones, descartar la mezcla dominada en
 // todos los trayectos. La búsqueda conserva el orden del semirremolque.
 const elegidas:any[]=[];
 for(const x of mezclas){
  if(alguna&&!x.permitida)continue;
  const domina=(a:any,b:any)=>a.v.length<=b.v.length&&a.cargas.every((z:number,k:number)=>z>=b.cargas[k]-1e-8);
  if(elegidas.some(a=>domina(a,x)))continue;
  for(let j=elegidas.length-1;j>=0;j--)if(domina(x,elegidas[j]))elegidas.splice(j,1);
  elegidas.push(x);
 }
 const utiles=e.relevo?.netas??(e.horas*p.factorUso*p.disponibilidadMecanica);
 const maxTH=perfil?.limitarTH?tractor.rendTH*utiles*p.eficienciaOperacional:Infinity;
 const escenarios:any[]=[];
 const opcionesCampo=z.campo!=null?[z.campo]:[0,1,2], opcionesIng=z.ingenio!=null?[z.ingenio]:[0,1,2];
 for(const {v,normas,permitida} of elegidas){
  for(const a of opcionesCampo)for(const i of opcionesIng){
   const compartida=!!viales[0]?.comun14;
   const trayectos=viales.map((r:any,j:number)=>{
    const c=cfg[j];
    if(compartida){
     const peso=cargaJuego14(c,v,()=>.5,c.carga==='azar'?'min':c.carga);
     const ida=60*c.km/c.vc,vuelta=60*c.km/c.vv,alce=a?c.acopleA:c.alce,patio=i?c.acopleI:c.patio;
     const ciclo=ida+vuelta+alce+patio,posibles=piso(60*utiles/ciclo);
     const capacidad=Math.min(posibles*peso,maxTH);
     return tramo(r,c,{a,i,m:0,ciclo,ida,vuelta,alce,patio,espera:0,viajes:ceil(r.tDia/peso),peso,posibles,capacidad,
      limite:capacidad,objetivo:r.tDia,dias:c.dias,permiso:normas[j].razon,peaje:c.peaje,intercambio:c.intercambio,
      mensualA:c.mensualA,mensualI:c.mensualI,servicioIngenio:c.patio,servicioAlce:c.alce,unidades:v.length,
      bahiasA:c.bahiasA,bahiasI:c.bahiasI,acopleA:c.acopleA,acopleI:c.acopleI,minutosVagon:Math.max(ciclo,ida+vuelta+c.alce+c.patio)});
    }
    const s=estudiar(c,r,v,a,i,utiles,maxTH,viales.length===1&&fijo>=1&&fijo<=24?fijo:undefined);
    return tramo(r,c,{...s,permiso:normas[j].razon});
   });
   const planes=trayectos.map((r:any)=>r.vial.tren14);
   const motor=compartida?prepararDespacho14(trayectos.map((r:any)=>({...r,ciclo:r.vial.ciclo})),utiles,planes[0].peso,maxTH/utiles):null;
   const mulas=motor?(fijo??motor.necesarias):sumar(planes,r=>r.m),campo=compartida?a:a*planes.length,ingenio=compartida?i:i*planes.length;
   const capacidadComun=motor?.capacidad(mulas,false);
   const agenda=motor?.programar(Math.min(e.t,capacidadComun!),mulas,capacidadComun!);
   const vagones=(mulas+campo+ingenio)*v.length;
   const topeI=piso(1440*base.bahiasI/base.patio);
   const topeA=piso(1440*base.bahiasA/base.alce);
   // El ingenio comparte sus bahías. No se multiplica su capacidad por la
   // cantidad de municipios. El alce también se contrasta a nivel de frente.
   const slots=Math.min(topeI,topeA,a&&base.acopleA?piso(1440/base.acopleA):Infinity,i&&base.acopleI?piso(1440/base.acopleI):Infinity);
   const viajes=agenda?agenda.viajes/e.dias:sumar(planes,r=>r.viajes);
   let fraccion=1;
   if(!compartida&&viajes>slots){
    let li=0,ls=1;
    for(let j=0;j<48;j++){
     const medio=(li+ls)/2;
     if(sumar(planes,r=>ceil(r.objetivo*medio/r.peso))<=slots)li=medio;else ls=medio;
    }
    fraccion=li<1e-7?0:li;
   }
   for(const r of planes){
    if(compartida)continue;
    if(fraccion<1)r.capacidad=Math.min(r.capacidad,ceil(r.objetivo*fraccion/r.peso)*r.peso/r.m);
    r.limite=r.m*r.capacidad;
    r.completo=r.limite>=r.objetivo-1e-7;
   }
   const capacidad=capacidadComun??Math.min(...planes.map((r:any)=>r.limite/r.objetivo))*e.t;
   const h=agenda?agenda.horas/e.dias:sumar(planes,r=>r.viajes*r.ciclo)/60;
   const hV=agenda?sumar(agenda.dias,d=>sumar(d.viajes,w=>Math.max(w.hasta-w.desde,planes[w.indice].minutosVagon)*v.length/60))/e.dias:sumar(planes,r=>r.viajes*r.minutosVagon*v.length)/60;
   const denominacion=v.map((k:number)=>base.catalogo[k].nombre).join(' + ');
   const extras=(a?base.mensualA:0)+(i?base.mensualI:0)+viajes*e.dias*(base.peaje+((a?1:0)+(i?1:0))*base.intercambio);
   const tecnico={extras,mulas,campo,ingenio,vagones,viajes,capacidad,slots,h,hV,codigo:normas[0].codigo,permitida,
    mezcla:v,denominacion,unidades:v.length,toneladas:Math.min(...planes.map((r:any)=>r.peso)),patio:base.patio,alce:base.alce,
    control:forzado?'Armado definido':'Catálogo',ajustes:tomarTren14({...base,comun:v}),nRutas:planes.length};
   const detalle=perfil??perfilCiclo14({...e,logistica:{activo:1,semis:1,coleros:v.length-1,maxTren:tecnico.toneladas,encendido:0,ralenti:0}},p,rutas,tractor)!;
   const advertencias=perfil?[...perfil.advertencias]:['Carga de catálogo y consumo vial de referencia. Verificá las básculas, el recorrido y el consumo del frente.'];
   if(!permitida)advertencias.push('Tren cañero en prefactibilidad. Verificá permiso por corredor, peso, dimensiones y ejes antes de despachar.');
   if(viajes>slots)advertencias.push('El alce o el ingenio limita los viajes. Revisá las bahías y los tiempos de servicio.');
   const tiempos=[{nombre:'Alce · servicio completo',minutos:base.alce},{nombre:'Ingenio · servicio completo',minutos:base.patio}];
   escenarios.push({...detalle,tiempos,trayectos,advertencias,propuesta:tecnico});
  }
 }
 return escenarios;
}

// Al retirar o agregar un conjunto completo se repite el ciclo de patio y alce.
// Se mantiene la composición, los avances, la ruta y las restricciones originales.
export function nuevaCapacidad14(e:any,per:any,f:any,r:any,mulas:number){
 const t=f.ciclos.propuesta,s=r.vial.tren14;
 if(mulas===0)return 0;
 if(mulas===r.tractos)return r.capacidad;
 if(!t.permitida||mulas>24||mulas<0)return 0;
 const c=baseRuta({...e,modo:f.modo},per,r,t.ajustes);
 const horas=f.flota.horasUtiles;
 const tractor=f.flota.filas.find((x:any)=>x.tipo==='Tractomula');
 const limite=f.ciclos.limitarTH?tractor.nominal*horas*per.eficienciaOperacional:Infinity;
 const resultado=estudiar(c,r,t.mezcla,s.a,s.i,horas,limite,mulas);
 return Math.min(resultado.limite,t.slots*s.peso);
}

export function compararTrenes14(opciones:any[],e:any,calcular:(p:any)=>any) {
 // Poda por recursos para no repetir el cruce de los diez paquetes de cada
 // máquina. Entran al mismo presupuesto los finalistas con y sin avance.
 const agrega=(x:any)=>x.propuesta;
 const comp=(x:any)=>{const t=agrega(x);return Math.min(e.t,t.capacidad);};
 const elegibles=opciones.filter(x=>!e.fijas['Vagón cañero']||agrega(x).vagones<=e.fijas['Vagón cañero']);
 const lista=elegibles.length?elegibles:opciones;
 const domina=(a:any,b:any)=>{
  const x=agrega(a),y=agrega(b);
  return comp(a)+1e-7>=comp(b)&&x.mulas<=y.mulas&&x.vagones<=y.vagones&&x.viajes<=y.viajes&&x.extras<=y.extras&&x.h<=y.h+1e-7&&x.hV<=y.hV+1e-7;
 };
 const grupo=(a:any)=>2*Number(agrega(a).campo>0)+Number(agrega(a).ingenio>0);
 const orden=[...lista].sort((x,y)=>comp(y)-comp(x)||agrega(x).mulas-agrega(y).mulas||agrega(x).vagones-agrega(y).vagones);
 const finalistas:any[]=[];
 for(const x of orden){
  if(finalistas.some(y=>grupo(y)===grupo(x)&&(domina(y,x)||(!e.fijas.Tractomula&&!e.fijas['Vagón cañero']&&comp(y)>=e.t-1e-7&&comp(x)<e.t-1e-7))))continue;
  finalistas.push(x);
 }
 const casos=finalistas.map(p=>calcular(p));
 const criterio=(a:any,b:any)=>Number(b.flota.factible)-Number(a.flota.factible)||b.toneladas-a.toneladas||
  Number(b.presupuestoPosible)-Number(a.presupuestoPosible)||a.costo-b.costo||a.flota.tractos-b.flota.tractos||
  a.ciclos.propuesta.vagones-b.ciclos.propuesta.vagones;
 casos.sort(criterio);
 const frente=casos[0];
 const resumen=casos.map(f=>{
  const t=f.ciclos.propuesta,l=f.labores.find((x:any)=>x.labor==='Transporte');
  const prom=f.flota.programa;
  const promedio=(k:string)=>prom?sumar(prom.dias,d=>sumar(d.viajes,w=>k==='alce'?w.carga:k==='patio'?w.patio:w.hasta-w.desde))/Math.max(1,prom.viajes):sumar(f.rutas,r=>r.viajes*r.vial.tren14[k])/Math.max(1,f.flota.viajes);
  return {alceMin:promedio('alce'),patioMin:promedio('patio'),cicloMin:promedio('ciclo'),mulas:f.flota.tractos,campo:t.campo,ingenio:t.ingenio,vagones:f.equipos.find((x:any)=>x.tipo==='Vagón cañero').unidades,
   codigo:t.codigo,denominacion:t.denominacion,viajes:f.flota.viajes,capacidad:t.capacidad,tDia:f.flota.servidas,
   costo:f.costo,transporte:l.costo,piso:l.propuesta,completo:f.flota.factible,conductores:f.personal.find((x:any)=>x.cargoId==='C9')?.plantilla??0};
 });
 const t=frente.ciclos.propuesta;
 const campo=frente.flota.programa?[]:frente.rutas.map((r:any)=>{
  const z=r.vial.tren14;
  const juegos=z.a+z.i+r.tractos;
  const c={...baseTren14({entrada:e},{modo:e.modo,t:r.tServidas,km:r.km}),...t.ajustes,a:z.a,i:z.i,mulas:r.tractos,corredor:r.nombre,
   vc:r.km/r.vial.hC,vv:r.km/r.vial.hV,margen:0,semana:Math.max(12,e.semana)};
  const sim=r.tractos>0&&r.tractos<=24&&r.tServidas>=1?simularTren14(c,true):null;
  const diario=sim?.avance?.diario??[];
  return {nombre:r.nombre,juegos,vagones:juegos*z.unidades,capacidad:z.a*z.peso,
   autonomia:z.a?Math.ceil(z.a/c.bahiasA)*c.alce:0,alce:z.a,ingenio:z.i,mulas:r.tractos,
   tiempo:sim?(sim.avance?.minSinMula??0)/e.dias:0,toneladas:sim?(sim.avance?.tSinMula??0)/e.dias:0,diario};
 });
 const comparativa=[0,1,2,3].map(k=>resumen.find(x=>2*Number(x.campo>0)+Number(x.ingenio>0)===k)).filter(Boolean);
 frente.trenes={...t,planAvance:campo,comparativa,explorados:opciones.length,alternativas:resumen,
  sin:resumen.find(x=>!x.ingenio)??null,con:resumen.find(x=>x.ingenio)??null};
 return frente;
}
