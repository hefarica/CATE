/** Una flota por frente. Las rutas son orígenes. Un vehículo solo puede
 * iniciar su siguiente viaje una vez que ha entregado el conjunto anterior.
 * Un día de programa comienza y termina en el ingenio (vacío hacia campo).
 * La agrupación por período es una hipótesis de secuencia, no un parte real.
 */
type Parada={indice:number,t:number};
type Vuelta={indice:number,mula:number,t:number,desde:number,hasta:number,
  carga:number,patio:number,cola:number,descarga:number};
type Dia={dia:number,viajes:Vuelta[],mulas:number,horas:number,fin:number,t:number,demora?:number,anticipo?:number};
export type Programa14={anticipo?:number,dias:Dia[],viajes:number,horas:number,periodo:boolean,necesarias:number,
  unidades:number,capacidad:number,objetivo:number,usadas:number,utiles:number,conUnaMenos?:number};
const EPS=1e-7;
const arriba=(x:number)=>Math.max(0,Math.ceil(x-1e-9));
const suma=(l:number[])=>l.reduce((s,x)=>s+x,0);

/** Prueba de umbral para un ciclo homogéneo. Se sigue exigiendo el viaje
 * entero hasta confirmar los nuevos tiempos y la disponibilidad de patios. */
export function umbralCiclo14(t:number,peso:number,horas:number,minutos:number){
 if(!(t>0&&peso>0&&horas>0&&minutos>0))return null;
 const viajes=arriba(t/peso),porTiempo=arriba(t*minutos/(peso*horas*60));
 const vueltas=arriba(viajes/porTiempo),limite=horas*60/vueltas;
 const recuperar=Math.max(0,minutos-limite);
 return {porTiempo,viajes,vueltas,limite,recuperar,extraMin:recuperar*vueltas};
}

function agenda(rutas:any[],dias:number,periodo:boolean,orden:number[]){
 const total=suma(rutas.map(r=>r.tDia));
 const matriz=Array.from({length:dias},()=>[] as Parada[]);
 let ini=0;
 for(const indice of orden){
  const r=rutas[indice];
  const fr=r.tDia/total;
  if(!(fr>0))continue;
  const fin=ini+dias*fr;
  for(let k=0;k<dias;k++){
   const t=periodo?Math.max(0,Math.min(k+1,fin)-Math.max(k,ini)):fr;
   if(t>1e-12)matriz[k].push({indice,t});
  }
  ini=fin;
 }
 return matriz;
}

// Una bahía de despacho atiende un juego a la vez. Los avances liberan
// el cabezote, pero siguen ocupando vagones y capacidad de servicio.
function estacion(n:number,avances:number,servicio:number,enganche:number,campo:boolean){
 const bahias=Array<number>(n).fill(0),juegos:number[]=[];
 let libre=0;
 function atender(min:number){
  const b=bahias.indexOf(Math.min(...bahias));
  bahias[b]=Math.max(bahias[b],min)+servicio;
  return bahias[b];
 }
 for(let j=0;j<avances;j++)juegos.push(campo?atender(0):0);
 return (llega:number)=>{
  const fin=atender(llega);
  if(!avances)return {sale:fin,cola:fin-llega-servicio,fin};
  const j=juegos.indexOf(Math.min(...juegos));
  libre=Math.max(llega,libre,juegos[j])+enganche;
  juegos[j]=fin;
  return {sale:libre,cola:libre-llega-enganche,fin};
 };
}

export function prepararDespacho14(rutas:any[],utiles:number,tonViaje:number,efectivo:number,periodoDias?:number){
 const conf=rutas[0].comun14, periodo=conf.modo==='Periodo', dias=periodoDias??conf.dias;
 const objetivo=suma(rutas.map(r=>r.tDia)),ventana=utiles*60;
 const pesos=rutas.map(r=>r.vial?.tren14?.peso??tonViaje);
 const limites=rutas.map(r=>r.vial&&!r.vial.limitarTH?Infinity:efectivo);
 const base=rutas[0].vial?.tren14;
 // En un reparto de campaña la secuencia es parte de la propuesta. Probar
 // rotaciones y alternancia de recorridos largos/cortos evita que el salto
 // de sector se concentre arbitrariamente en la jornada más exigente.
 const indices=rutas.map((_,i)=>i);
 let patrones=agenda(rutas,dias,periodo,indices);
 if(periodo&&dias>1&&rutas.length>1&&ventana>0){
  const largos=indices.slice().sort((a,b)=>rutas[b].ciclo-rutas[a].ciclo);
  const mixtos=indices.map(k=>largos[k%2?indices.length-1-(k>>1):k>>1]);
  let mejor=Infinity;
  for(const serie of [indices,largos,mixtos])for(let i=0;i<serie.length;i++){
   const propuesta=agenda(rutas,dias,true,serie.slice(i).concat(serie.slice(0,i)));
   let pico=0,total=0,cambios=0;
   for(const ps of propuesta){
    const minutos=suma(ps.map(p=>{
     const j=p.indice,cuota=objetivo*p.t;
     return Math.max(arriba(cuota/pesos[j])*rutas[j].ciclo*60,cuota/limites[j]*60);
    }));
    pico=Math.max(pico,minutos);total+=minutos;cambios+=ps.length-1;
   }
   const medida=arriba(pico/ventana)*1e9+total*100+pico+cambios;
   if(medida<mejor-EPS){mejor=medida;patrones=propuesta;}
  }
 }
 const grupos=new Map<string,number[]>();
 for(const [k,tramos] of patrones.entries()){
  const id=tramos.map(p=>p.indice+'='+p.t.toFixed(10)).join(',');
  if(!grupos.has(id))grupos.set(id,[]);
  grupos.get(id)!.push(k);
 }
 // Programa verificable de viajes enteros. Para el mismo tren se conservan
 // por separado el recorrido en vacío, el cargado y las colas de los dos patios.
 function probar(lotes:Parada[],t:number,m:number,detalle:boolean):Dia|null{
  if(!m||!ventana||!t)return null;
  if(m>1000)throw Error('Revisá la cantidad de tractomulas. El despacho admite hasta 1.000 por frente.');
  const usos=Array<number>(m).fill(0),destinos:Vuelta[]=[];
  const alce=base&&estacion(base.bahiasA,base.a,base.servicioAlce,base.acopleA,true);
  const patio=base&&estacion(base.bahiasI,base.i,base.servicioIngenio,base.acopleI,false);
  let horas=0,fin=0;
  for(const lote of lotes){
   const i=lote.indice,r=rutas[i],v=r.vial,z=v?.tren14;
   const max=Math.min(pesos[i],utiles*limites[i]);
   const cuota=lote.t*t, n=arriba(cuota/max);
   if(!max||r.km<=0||n>5000||n>m*Math.floor((ventana+EPS)/(r.ciclo*60)))return null;
   for(let k=0;k<n;k++){
    const mula=usos.indexOf(Math.min(...usos)),desde=usos[mula];
    const peso=Math.min(max,cuota-k*max);
    const rec=limites[i]===Infinity?0:peso/limites[i]*60;
    let hasta=desde+Math.max(rec,r.ciclo*60),carga=0,estancia=0,cola=0,descarga=hasta;
    if(z){
     const campo=alce(desde+z.vuelta),arribo=campo.sale+z.ida;
     const ing=patio(arribo);
     carga=campo.sale-desde-z.vuelta;
     estancia=ing.sale-arribo;
     cola=campo.cola+ing.cola;
     hasta=Math.max(ing.sale,desde+rec);
     descarga=ing.fin;
    }
    if(hasta>ventana+EPS||descarga>1440+EPS)return null;
    usos[mula]=hasta;
    horas+=(hasta-desde)/60;
    fin=Math.max(fin,hasta);
    if(detalle)destinos.push({indice:i,mula:mula+1,t:peso,desde,hasta,carga,patio:estancia,cola,descarga});
   }
  }
  return {dia:0,viajes:destinos,mulas:usos.filter(v=>v>0).length,horas,fin,t};
 }
 function corrida(lotes:Parada[],t:number,m:number,detalle=false){
  // En reparto diario se pueden secuenciar los orígenes. En campaña se
  // conserva el orden de transición. Las cargas nunca mezclan municipios.
  if(!periodo&&lotes.length>1){
   const largos=[...lotes].sort((a,b)=>rutas[b.indice].ciclo-rutas[a.indice].ciclo);
   return probar(largos,t,m,detalle)??probar(lotes,t,m,detalle)??probar(largos.reverse(),t,m,detalle);
  }
  return probar(lotes,t,m,detalle);
 }
 function cabe(t:number,m:number){
  if(!t)return true;
  for(const ks of grupos.values())if(!corrida(patrones[ks[0]],t,m))return false;
  return true;
 }
 const tope=base?24:Math.min(1000,Math.max(1,...patrones.map(ps=>suma(ps.map(p=>arriba(p.t*objetivo/Math.min(pesos[p.indice],utiles*limites[p.indice])))))));
 let inferior=1;
 if(ventana>0)for(const ks of grupos.values()){
  const minimo=suma(patrones[ks[0]].map(p=>{
    const peso=pesos[p.indice],minutos=rutas[p.indice].ciclo*60;
    return Math.max(arriba(objetivo*p.t/peso)*minutos,objetivo*p.t/limites[p.indice]*60);
  }));
  inferior=Math.max(inferior,arriba(minimo/ventana));
 }
 function capacidad(m:number,arribaMeta:boolean){
  if(m<=0||ventana<=0)return 0;
  const ok=cabe(objetivo,m);
  if(ok&&!arribaMeta)return objetivo;
  let lo=ok?objetivo:0,hi=ok?objetivo*2:objetivo;
  if(ok)while(hi<1e6&&cabe(hi,m)){lo=hi;hi*=2;}
  for(let k=0;k<36;k++){
   const x=(lo+hi)/2;
   if(cabe(x,m))lo=x;else hi=x;
  }
  return Math.abs(lo-Math.round(lo))<1e-6&&cabe(Math.round(lo),m)?Math.round(lo):lo;
 }
 let necesarias=0;
 for(let m=Number.isFinite(inferior)?inferior:tope;m<=tope;m++){
  if(cabe(objetivo,m)){necesarias=m;break;}
 }
 if(!necesarias){
  // Saturación de bahías o ruta imposible. Nunca vender el faltante.
  let mayor=0;
  for(let m=1;m<=tope;m++){
   const valor=capacidad(m,false);
   if(valor>mayor+EPS){mayor=valor;necesarias=m;}
   if(!base&&m>=24&&mayor===0)break;
  }
 }
 function programar(t:number,m:number,topeT:number):Programa14{
  if(m>1000)throw Error('Revisá la cantidad de tractomulas. El despacho admite hasta 1.000 por frente.');
  const lista:Dia[]=Array(dias);
  for(const ks of grupos.values()){
   let d:Dia|null=null;
   // La flota del pico es una sola. Los días cortos solo se despacha lo necesario.
   if(t>EPS)for(let u=1;u<=m;u++){
    d=corrida(patrones[ks[0]],t,u,true);
    if(d)break;
   }
   if(!d&&t>EPS)throw Error('Verificá el despacho del frente. La ventana no alcanza para terminar los viajes.');
   for(const k of ks){
    const viajes=d?.viajes.map(v=>({...v,mula:1+(v.mula-1+k)%m}))??[];
    lista[k]={dia:k+1,t,viajes,mulas:d?.mulas??0,horas:d?.horas??0,fin:d?.fin??0};
   }
  }
  return {dias:lista,viajes:suma(lista.map(x=>x.viajes.length)),horas:suma(lista.map(x=>x.horas)),periodo,necesarias,unidades:m,
    capacidad:topeT,objetivo,usadas:Math.max(...lista.map(x=>x.mulas)),utiles};
 }
 return {necesarias,capacidad,programar};
}

// Registro de horas por cabezote para combustible, mantenimiento y costos.
// El mismo cabezote puede atender varios orígenes sin duplicarse en la planta.
export function aplicarDespacho14(plan:Programa14,rutas:any[]){
 const d=plan.dias.length;
 const detalle=rutas.map(()=>({viajes:0,horas:0,ids:new Set<number>(),dias:new Set<number>(),alce:0,patio:0,cola:0}));
 const flota=Array.from({length:plan.unidades},(_,j)=>({ruta:'Tractomula '+(j+1),unidades:1,viajes:0,h:0,hCiclo:0,galones:0}));
 for(const dia of plan.dias)for(const v of dia.viajes){
  const r=rutas[v.indice],t=detalle[v.indice],a=flota[v.mula-1],perfil=r.vial;
  const h=(v.hasta-v.desde)/60;
  t.viajes++;t.horas+=h;t.ids.add(v.mula);t.dias.add(dia.dia);t.alce+=v.carga;t.patio+=v.patio;t.cola+=v.cola;
  a.viajes++;a.hCiclo+=h;
  if(perfil){
   const espera=perfil.hParadas+Math.max(0,h-r.ciclo)*perfil.motor;
   a.h+=perfil.hV+perfil.hC+espera;
   a.galones+=perfil.galV+perfil.galC+espera*perfil.gRalenti;
  }else a.h+=h;
 }
 for(const [j,r] of rutas.entries()){
  const t=detalle[j];
  r.viajes=t.viajes/d;r.horasMes=t.horas;r.horasDiaFlota=t.horas/d;r.kmDia=2*r.km*r.viajes;
  r.tServidas=plan.dias[0].t*r.tDia/plan.objetivo;
  r.tractos=t.ids.size;r.capacidad=plan.capacidad*r.tDia/plan.objetivo;
  r.diasRuta=t.dias.size;r.viajesPeriodo=t.viajes;r.colaMin=t.viajes?t.cola/t.viajes:0;
  r.unidadesCompartidas=plan.unidades;
  if(j===0)r.usoComun=flota;
 }
}
