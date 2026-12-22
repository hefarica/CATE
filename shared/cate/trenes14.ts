/** CATE · Transporte cerrado. Minutos desde las 06:00, t netas, COP.
 * Un identificador pertenece al juego de vagones durante toda la simulación.
 * La siguiente mula libre puede tomarlo. Ni el cabezote ni el juego se clonan.
 */
export type VagonTren = {nombre:string, larga:number[], picada:number[], s:number,r:number,usar:boolean,limite:number};
export type ParamTren = {
 reglas:any[], corredor:string, dias:number, meta:number, km:number, vc:number, vv:number, alce:number, patio:number,
 acopleA:number, acopleI:number, bahiasA:number,bahiasI:number,mulas:number,a:number,i:number,
 picada:boolean, catalogo:VagonTren[], comun:number[], propios:Record<string,number[]>,
 inicio:boolean, semilla:number, carga:string,tope:number, topeVia:number,
 precio:number, rinde:number, margen:number, referencia:number, baseChofer:number, gg:number,
 apoyos:number, movilidad:number, peaje:number, intercambio:number, mensualA:number,mensualI:number, taller:number, precioTracto:number, precioSemi:number,
 precioCol:number, leasing:number, mantT:number, mantS:number,mantC:number,llantaT:number,llantaS:number,llantaC:number,
 seguroT:number, seguroV:number, permisos:number, diasSemana:number,semana:number,reserva:number,
};
export function baseTren14(q:any,f:any):ParamTren{
 const ref=f?.labores?.find((l:any)=>l.labor==='Transporte');
 const camion=f?.personal?.find((p:any)=>p.cargoId==='C9');
 const entrada=q?.entrada;
 const cat=[
  {s:1,r:2,usar:true,limite:12,nombre:'HD 12.000',larga:[10,10],picada:[12,12]},
  {s:2,r:3,usar:true,limite:20,nombre:'HD 20.000',larga:[15,16],picada:[20,20]},
  {s:2,r:3,usar:false,limite:24,nombre:'HD 24.000',larga:[18.27,18.27],picada:[22,22]},
  {s:2,r:3,usar:false,limite:26,nombre:'HD 26.000',larga:[0,0],picada:[26,26]},
 ];
 return {corredor:'',reglas:[],dias:entrada?.dias??25, meta:f?.t??400,km:f?.km??61.19978306209232, vc:q?.per?.velKmh??30,
  vv:q?.per?.velKmh??30, alce:120,patio:120,acopleA:40,acopleI:40,bahiasA:1,bahiasI:1,
  mulas:2,a:0,i:1,picada:f?.modo==='Mecanizado', catalogo:cat,comun:[1,1,1,1],propios:{},
  inicio:true,semilla:2026,carga:'media',tope:0,topeVia:5,
  precio:11763,rinde:1.09*3.785411784,margen:(entrada?.meta??.08)*100,referencia:ref?.referencia??24092.571428571435,
  baseChofer:camion?.integral?.costoPersona||6660000,gg:(q?.per?.ggPct??.06)*100,
  apoyos:ref?.personal??37066813.36517343,movilidad:ref?.rutaPersonal??5613800.259551494,
  peaje:0,intercambio:0,mensualA:0,mensualI:0,taller:63061233.216,precioTracto:160000000,precioSemi:31410000,precioCol:40040000,
  leasing:76392136.29165736/2980830000*100, mantT:3500000,mantS:1000000,mantC:1000000,
  llantaT:2023000*10/6,llantaS:2000000,llantaC:3000000,seguroT:1,seguroV:2/12,permisos:3167997/7,
  diasSemana:entrada?.diasSemana??7,semana:entrada?.semana??42,reserva:(entrada?.reserva??.05)*100};
}
export function validarTren14(c:ParamTren){
 const n=(x:number,min:number,max:number,t:string,ent=false)=>{
  if(!Number.isFinite(x)||x<min||x>max||(ent&&!Number.isInteger(x))) throw Error('Revisá '+t+' ('+min+' a '+max+').');
 };
 for(const [k,v] of Object.entries(c))if(typeof v==='number')n(v,0,1e11,k);
 n(c.mulas,1,24,'tractomulas',true); n(c.a,0,8,'avances de campo',true);n(c.i,0,8,'avances de ingenio',true);
 n(c.dias,1,31,'días',true); n(c.vc,1,120,'velocidad cargado');n(c.vv,1,120,'velocidad vacío');
 n(c.km,.5,400,'distancia');n(c.meta,1,50000,'t/día');n(c.margen,0,95,'margen');n(c.rinde,.1,100,'km/gal');
 n(c.diasSemana,1,7,'días por semana',true);n(c.semana,12,168,'h por semana');n(c.precio,1,100000,'ACPM');
 n(c.alce,5,720,'cargue');n(c.patio,5,720,'descargue');n(c.acopleA,0,720,'cambio en campo');n(c.acopleI,0,720,'cambio en ingenio');
 n(c.bahiasA,1,8,'puestos de alce',true);n(c.bahiasI,1,8,'puestos de descargue',true);
 n(c.topeVia,0,5,'máximo de vagones por vía',true);n(c.semilla,1,2147483646,'semilla',true);
 if(!['media','min','max','azar'].includes(c.carga))throw Error('Elegí un tipo de llenado.');
 if(!Array.isArray(c.catalogo)||!c.catalogo.length||c.catalogo.length>100)throw Error('Revisá el catálogo.');
 c.catalogo.forEach(x=>{if(!x.nombre.trim()||x.nombre.length>60)throw Error('Revisá el nombre del vagón.');
  n(x.s,1,4,"ejes del semi",true);n(x.r,1,4,"ejes del colero",true);n(x.limite,0,100,"carga de ficha");for(const par of [x.larga,x.picada]){n(par[0],0,100,'carga mínima');n(par[1],par[0],100,'carga máxima');}
 });
 const cada=(v:number[])=>{
  if(!Array.isArray(v)||!v.length||v.length>5)throw Error('Se ensayan entre uno y cinco vagones. Revisá la configuración y el permiso del corredor.');
  if(c.topeVia>0&&v.length>c.topeVia)throw Error('El conjunto excede el número de vagones que autorizaste para la vía.');
  for(const k of v){
   n(k,0,c.catalogo.length-1,'modelo de vagón',true);
   const x=c.catalogo[k];
   if(!(x[c.picada?'picada':'larga'][0]>0))throw Error('Falta el peso de '+x.nombre+' en caña '+(c.picada?'picada':'larga')+'. Editá el catálogo o cambiá el tipo de vagón.');
  }
 };
 cada(c.comun);
 for(const t of listaTren14(c))cada(t.v);
}
export function listaTren14(c:ParamTren) {
 return [['M',c.mulas],['A',c.a],['I',c.i]].flatMap(([p,m])=>Array.from({length:+m},(_,j)=>{
  const id=p+String(j+1).padStart(2,'0');
  return {id,v:c.propios[id]??c.comun};
 }));
}
export function cargaJuego14(c:ParamTren,v:number[],aleatorio=()=>.5,modo=c.carga){
 const toneladas=v.reduce((s,k)=>{
  const [a,b]=c.catalogo[k][c.picada?'picada':'larga'];
  return s+Math.min(c.catalogo[k].limite||Infinity,modo==='min'?a:modo==='max'?b:modo==='azar'?a+(b-a)*aleatorio():(a+b)/2);
 },0);
 return Math.min(toneladas,c.tope||Infinity,limiteTren14(c,v));
}
// Intervalos físicos del frente. Solo se acredita avance mientras se está
// cargando un conjunto y no queda ningún cabezote dentro del alce.
export function balanceAvance14(cargas:any[],presencias:any[],dias:number){
 const fin=dias*1440;
 const tramos:{min:number,cambio:number,ritmo:number,puestos:number}[]=[];
 function evento(inicio:number,cierre:number,cambio:number,ritmo:number,puestos:number){
  const a=Math.max(0,inicio),b=Math.min(fin,cierre);
  if(b<=a)return;
  tramos.push({min:a,cambio,ritmo,puestos},{min:b,cambio:-cambio,ritmo:-ritmo,puestos:-puestos});
 }
 for(const x of cargas)evento(x.desde,x.hasta,0,x.t/(x.hasta-x.desde),1);
 for(const x of presencias)evento(x.desde,x.hasta,1,0,0);
 const diario=Array.from({length:dias},(_,dia)=>({dia:dia+1,minCargando:0,minSinMula:0,tSinMula:0,cargadas:0}));
 for(let k=0;k<=dias;k++)tramos.push({min:k*1440,cambio:0,ritmo:0,puestos:0});
 tramos.sort((a,b)=>a.min-b.min);
 let h=0,n=0,ritmo=0,puestos=0;
 for(const x of tramos){
  if(x.min>h&&puestos>0){
   const d=diario[Math.floor(h/1440)],min=x.min-h;
   d.cargadas+=min*ritmo;
   d.minCargando+=min;
   if(!n){d.minSinMula+=min;d.tSinMula+=min*ritmo;}
  }
  n+=x.cambio;puestos+=x.puestos;ritmo+=x.ritmo;if(!puestos)ritmo=0;h=x.min;
 }
 return {diario,minSinMula:diario.reduce((a,x)=>a+x.minSinMula,0),tSinMula:diario.reduce((a,x)=>a+x.tSinMula,0)};
}
export function simularTren14(c:ParamTren,limitar=false,medir=limitar){
 validarTren14(c);
 const fin=1440*c.dias, ini=c.inicio?-7*1440:0, ida=60*c.km/c.vc,vuelta=60*c.km/c.vv;
 let seed=c.semilla, cargaSeed=(c.semilla+811)%2147483646+1;
 const azar=()=>((seed=seed*16807%2147483647)-1)/2147483646;
 const peso=()=>((cargaSeed=cargaSeed*48271%2147483647)-1)/2147483646;
 const lista=listaTren14(c);
 const zona=(n:number)=>({libres:Array<number>(n).fill(ini),acople:ini,fila:[] as any[]});
 const campo=zona(c.bahiasA),ingenio=zona(c.bahiasI);
 const cola:any[]=[], viajes:any[]=[],agenda=Array.from({length:c.dias},(_,j)=>({dia:j+1,t:0,viajes:0,regresos:0}));
 const cargas:any[]=[],presencias:any[]=[];
 let diaAbasto=-Infinity, saldo=0;
 const cargar=(juego:any,llegada:number)=>{
  const b=campo.libres.indexOf(Math.min(...campo.libres));
  let inicio=Math.max(llegada,campo.libres[b]);
  let t=cargaJuego14(c,juego.v,peso);
  if(limitar){
   let d=Math.floor((inicio+1e-8)/1440);
   if(d<diaAbasto){d=diaAbasto;inicio=d*1440;}
   if(d>diaAbasto){saldo=c.meta;diaAbasto=d;}
   if(saldo<=1e-8){inicio=(d+1)*1440;diaAbasto=d+1;saldo=c.meta;}
   t=Math.min(t,saldo);saldo-=t;
  }
  const listo=inicio+c.alce;
  campo.libres[b]=listo;
  if(medir)cargas.push({desde:inicio,hasta:listo,t});
  return {juego,listo,t,cargaDesde:inicio};
 };
 // El andén queda ocupado por el tren desenganchado hasta finalizar el servicio.
 // La tractomula usa una zona de enganche distinta. Espera si falta inventario.
 const visita=(sitio:ReturnType<typeof zona>,tiempo:number,actual:any,min:number,cambio:boolean)=>{
  if(!cambio)return {toma:actual,salida:actual.listo,espera:actual.listo-tiempo};
  const pronto=Math.max(tiempo,sitio.acople);
  const primero=Math.min(...sitio.fila.map(x=>x.listo));
  const posibles=sitio.fila.filter(x=>x.listo<=Math.max(pronto,primero)+1e-7);
  const toma=posibles[Math.floor(azar()*posibles.length)];
  sitio.fila.splice(sitio.fila.indexOf(toma),1);
  sitio.fila.push(actual);
  const desde=Math.max(pronto,toma.listo);
  sitio.acople=desde+min;
  return {toma,salida:sitio.acople,espera:desde-tiempo};
 };
 for(const u of lista){
  if(u.id.startsWith('A'))campo.fila.push(cargar(u,ini));
  else if(u.id.startsWith('I'))ingenio.fila.push({juego:u,listo:ini});
  else cola.push({h:ini,mula:'T'+u.id.slice(1),juego:u,enA:true,sort:azar()});
 }
 let rep=0;
 while(cola.length){
  if(++rep>250000)throw Error('Demasiados eventos. Revisá los tiempos.');
  cola.sort((x,y)=>x.h-y.h||x.sort-y.sort);
  const ev=cola.shift(),h=ev.h;
  if(h>=fin-1e-8)break;
  if(ev.enA){
   const w=visita(campo,h,cargar(ev.juego,h),c.acopleA,c.a>0);
   if(medir)presencias.push({desde:h,hasta:w.salida});
   cola.push({h:w.salida+ida,mula:ev.mula,enA:false,sort:azar(),abierto:h,cargado:w.toma,sale:w.salida,entrega:ev.juego.id,waitA:w.espera});
  }else{
   const b=ingenio.libres.indexOf(Math.min(...ingenio.libres));
   const inicio=Math.max(h,ingenio.libres[b]),finDesc=inicio+c.patio;
   ingenio.libres[b]=finDesc;
   const w=visita(ingenio,h,{juego:ev.cargado.juego,listo:finDesc},c.acopleI,c.i>0);
   const regreso=w.salida+vuelta;
   const dia=Math.floor((finDesc+1e-8)/1440);
   if(regreso>=-1e-8&&regreso<fin-1e-8)agenda[Math.floor((regreso+1e-8)/1440)].regresos++;
   if(dia>=0&&dia<c.dias){
    const z=ev.cargado;
    agenda[dia].t+=z.t;agenda[dia].viajes++;
    viajes.push({dia:dia+1,mula:ev.mula,id:z.juego.id,engancha:w.toma.juego.id,entrega:ev.entrega,
     vagones:z.juego.v.length,t:z.t,desde:ev.abierto,carga:z.cargaDesde,sale:ev.sale,llega:h,descarga:inicio,
     fin:finDesc,retira:w.salida,regreso,ciclo:regreso-ev.abierto,permanencia:w.salida-h,
     espera:c.i?w.espera:inicio-h,estanciaA:ev.sale-ev.abierto});
   }
   cola.push({h:regreso,mula:ev.mula,juego:w.toma.juego,enA:true,sort:azar()});
  }
 }
 const suma=(k:string)=>viajes.reduce((s,x)=>s+x[k],0), n=viajes.length;
 const prom=(k:string)=>n?suma(k)/n:0;
 const t=suma('t'), km=n*c.km*2;
 const avance=medir?balanceAvance14(cargas,presencias,c.dias):null;
 return {avance,agenda,viajes,t,media:t/c.dias,min:Math.min(...agenda.map(x=>x.t)),n,km,gal:km/c.rinde,
   diasOK:agenda.filter(x=>x.t+1e-6>=c.meta).length,estancia:prom('permanencia'),estanciaA:prom('estanciaA'),
   espera:prom('espera'),ciclo:prom('ciclo'),ida,vuelta,coleros:suma('vagones')-n};
}

// El presupuesto se basa en la caña realmente descargada. La nómina y
// el capital se causan por el período entero, aun si una unidad queda quieta.
export function costoTren14(c:ParamTren,plan:ReturnType<typeof simularTren14>){
 const sets=listaTren14(c),semis=sets.length,coleros=sets.reduce((s,r)=>s+r.v.length-1,0);
 const n=c.mulas,operadores=Math.max(n*3+Math.ceil(n*3*c.reserva/100-1e-10),Math.ceil(n*2*c.diasSemana/Math.floor(c.semana/12)));
 const k=c.km*2, kmT=11059.2,kmS=kmT*7/11,kmFlota=kmT*7;
 const ct=n*c.precioTracto, cv=semis*c.precioSemi+coleros*c.precioCol;
 const filas:[string,number][]=[
  ['Conductores y relevos',operadores*c.baseChofer],
  ['Capital de cabezotes',ct*c.leasing/100],
  ['Capital de los semirremolques y coleros',cv*c.leasing/100],
  ['Seguros y permisos',ct*c.seguroT/100+cv*c.seguroV/100+n*c.permisos],
  ['ACPM de las tractomulas',plan.gal*c.precio],
  ['Llantas',plan.km*c.llantaT/kmT+(plan.km*c.llantaS+plan.coleros*k*c.llantaC)/kmS],
  ['Mantenimiento de equipos',plan.km*c.mantT/kmT+(plan.km*c.mantS+plan.coleros*k*c.mantC)/kmS],
  ['Taller compartido y vehículos de apoyo',plan.km/kmFlota*(c.taller+8412480/11500*c.precio+483333.3333333333+2557500+194000000*(c.leasing+1)/100)],
  ['Peajes y otros por ciclo',plan.n*c.peaje],
  ['Maniobras y apoyo de patio',plan.n*((c.i>0?1:0)+(c.a>0?1:0))*c.intercambio+(c.i?c.mensualI:0)+(c.a?c.mensualA:0)],
 ];
 const directo=filas.reduce((s,x)=>s+x[1],0);
 filas.push(['Personal de apoyo del frente',c.apoyos],['Ruta del personal',c.movilidad],['Gastos generales',(directo+c.apoyos+c.movilidad)*c.gg/100]);
 const total=filas.reduce((s,x)=>s+x[1],0), t=plan.t,ingreso=t*c.referencia;
 const tarifa=t>0?total/t/(1-c.margen/100):Infinity;
 const techo=t?c.referencia*(1-c.margen/100)/(1+c.gg/100)-(c.apoyos+c.movilidad)/t:0;
 return {operadores,semis,coleros,filas,directo,total,tarifa,techo,ingreso,utilidad:ingreso-total,margen:ingreso?(1-total/ingreso)*100:null};
}
export function casoTren14(c:ParamTren){
 const cap=simularTren14(c),plan=simularTren14(c,true),coste=costoTren14(c,plan);
 const alcanza=plan.media+1e-6>=c.meta&&cap.media+1e-6>=c.meta;
 return {cap,plan,coste,alcanza};
}
export function alternativasTren14(c:ParamTren){
 const items:any[]=[], indices=new Set<string>();
 const add=(m:number,a:number,i:number)=>{
  if(m<1||m>24||a>8||i>8)return;
  const k=[m,a,i].join('/');
  if(indices.has(k))return;
  indices.add(k);
  const {cap,plan,coste,alcanza}=casoTren14({...c,mulas:m,a,i});
  items.push({k,m,a,i,activa:m===c.mulas&&a===c.a&&i===c.i,alcanza,cap:cap.media,min:cap.min,dias:cap.diasOK,
   media:plan.media,diasPlan:plan.diasOK,viajesPlan:plan.n,viajes:cap.n/c.dias,ciclo:cap.ciclo,estancia:cap.estancia,espera:cap.espera,
   enAlce:cap.estanciaA,minSinMula:plan.avance!.minSinMula/c.dias,tSinMula:plan.avance!.tSinMula/c.dias,
   tarifa:coste.tarifa,costo:coste.total,utilidad:coste.utilidad,conductores:coste.operadores,vagones:coste.semis+coste.coleros});
 };
 add(c.mulas,c.a,c.i);add(c.mulas,c.a,c.i+1);add(c.mulas+1,c.a,c.i);
 for(const m of new Set([1,2,3,4,5,6,c.mulas-1,c.mulas,c.mulas+1])){
  for(const a of new Set([0,1,2,c.a]))for(const i of new Set([0,1,c.i,c.i+1]))add(m,a,i);
 }
 const ordenar=(x:any,y:any)=>x.tarifa-y.tarifa||x.m-y.m||x.vagones-y.vagones;
 const mejor=items.filter(r=>r.alcanza&&r.diasPlan===c.dias).sort(ordenar)[0];
 const media=items.filter(r=>r.alcanza).sort(ordenar)[0];
 return {items,mejor,media};
}
export function codigoTren14(c:ParamTren,v:number[]){
 return 'C3-'+v.map((k,j)=>j?'R'+c.catalogo[k].r:'S'+c.catalogo[k].s).join('-');
}
export function firmaTren14(v:number[]){return v.join('-');}
export function normaTren14(c:ParamTren,v:number[]){
 const reg=c.reglas.find(r=>r.firma===firmaTren14(v)&&r.ruta===c.corredor&&r.km===c.km);
 const codigo=codigoTren14(c,v);
 const ejes=3+v.reduce((a,x,j)=>a+(j?c.catalogo[x].r:c.catalogo[x].s),0);
 let razon='';
 if(ejes>17)razon='Excede 17 ejes';
 else if(v.length>5||c.topeVia&&v.length>c.topeVia)razon='Excede el máximo de unidades del escenario';
 else if(!reg)razon='Falta permiso y medición de esta combinación';
 else if(reg.codigo.trim().toUpperCase()!==codigo)razon='Los ejes no coinciden con el permiso';
 else if(reg.largo>Math.min(56.90,reg.permitido)||reg.semi>13||reg.colero>10)razon='Exceso de longitud';
 else if(reg.ancho>Math.min(2.60,reg.anchoMax)||reg.alto>Math.min(4.40,reg.altoMax)||reg.separacion<2.5)razon='Revisar dimensiones o separación de ejes';
 else if(reg.bruto<=reg.tara)razon='Sin carga útil por peso bruto';
 else if(!reg.referencia.trim()||!reg.verificado||!c.corredor.trim()||
  !['largo','permitido','semi','ancho','alto','anchoMax','altoMax','bruto','tara','porEje','separacion',...(v.length>1?['colero']:[])].every(k=>Number.isFinite(reg[k])&&reg[k]>0))razon='Documentación o límites incompletos';
 return {ejes,codigo,ok:!razon,razon,reg};
}
function limiteTren14(c:ParamTren,v:number[]){
 const reg=c.reglas.find(r=>r.firma===firmaTren14(v)&&r.ruta===c.corredor&&r.km===c.km);
 return reg?Math.min(reg.bruto>reg.tara&&reg.tara>0?reg.bruto-reg.tara:Infinity,reg.porEje>0?reg.porEje:Infinity):Infinity;
}
// La serie de origen es de prefactibilidad. Solo son elegibles las combinaciones
// contrastadas con la geometría, la capacidad y el permiso declarados por el usuario.
export function buscarTren14(c:ParamTren){
 const ids=c.catalogo.map((_,i)=>i).filter(x=>c.catalogo[x].usar&&c.catalogo[x][c.picada?'picada':'larga'][0]>0);
 const max=Math.min(5,c.topeVia||5);
 const filas:any[]=[];
 const add=(v:number[])=>{
  const valor=normaTren14(c,v);
  if(valor.ejes>17)return;
  const neta=cargaJuego14(c,v,()=>.5,'media');
  const maxima=cargaJuego14(c,v,()=>.5,'max');
  const minima=cargaJuego14(c,v,()=>.5,'min');
  filas.push({...valor,v,neta,minima,maxima,viajes:Math.ceil(c.meta/neta-1e-9)});
 };
 if(ids.length>8)throw Error('Elegí hasta ocho modelos para combinar en una misma corrida.');
 const armar=(v:number[],j:number)=>{
  add(v);if(v.length===max)return;
  for(let k=j;k<ids.length;k++)armar([...v,ids[k]],k);
 };
 ids.forEach(i=>armar([i],0));
 for(const r of c.reglas){
  const v=r.firma.split('-').map(Number);
  if(r.km===c.km&&r.ruta===c.corredor&&v.length<=max&&v.every((x:number)=>ids.includes(x))&&!filas.some(x=>firmaTren14(x.v)===r.firma))add(v);
 }
 return filas.sort((x,y)=>Number(y.ok)-Number(x.ok)||y.neta-x.neta||x.v.length-y.v.length||y.minima-x.minima);
}
export function diagnosticoTren14(c:ParamTren){
 const planes=alternativasTren14(c);
 const fila=(m:number,a:number,i:number)=>planes.items.find(x=>x.m===m&&x.a===a&&x.i===i);
 const sin=fila(c.mulas,c.a,0),con=fila(c.mulas,c.a,1),mas=fila(c.mulas+1,c.a,0);
 const iguales=[fila(c.mulas,0,0),fila(c.mulas,c.a||1,0),fila(c.mulas,0,c.i||1),fila(c.mulas,c.a||1,c.i||1)];
 const mejor=planes.mejor??planes.media;
 const activo=planes.items[0];
 const extra=con.cap-sin.cap;
 const ahorro=mas&&con.diasPlan===c.dias&&mas.diasPlan===c.dias&&Math.abs(con.media-mas.media)<1e-5?mas.costo-con.costo:null;
 const topeManiobra=ahorro==null||!con.viajesPlan?null:ahorro/((1+c.gg/100)*con.viajesPlan);
 const activa=c.patio>=60||sin.estancia>=60-1e-7;
 const candidata=con.alcanza&&con.diasPlan===c.dias&&(!sin.alcanza||sin.diasPlan<c.dias||con.tarifa+.01<sin.tarifa)
  &&(!mas||mas.diasPlan<c.dias||!mas.alcanza||con.tarifa<mas.tarifa)&&extra>1e-6;
 const motivo=!activa&&sin.diasPlan===c.dias?'La permanencia está por debajo del umbral y ya se entrega la meta.':
  extra<=1e-6?'El cambio no aumenta el flujo. Revisá el alce, la cola de enganche y la capacidad del descargue.':
  con.diasPlan<c.dias?'El avance eleva la capacidad, pero no sostiene la cuota en todos los cortes diarios.':
  sin.diasPlan===c.dias&&sin.tarifa<=con.tarifa?'Con la misma flota ya se entrega la meta a menor costo sin el avance.':
  candidata?'La rotación con un vacío sostiene la cuota y cuesta menos que ampliar la flota de cabezotes.':'Otra combinación es más económica para el objetivo.';
 const mix=buscarTren14(c);
 const autorizadas=mix.filter(x=>x.ok);
 const validadas=autorizadas.map(x=>{
  // El mix propuesto es un avance, conserva cada uno de los trenes existentes.
  const i=c.i>0?c.i:1;
  const propuesta={...c,i,propios:{...c.propios,I01:x.v}};
  const g=casoTren14(propuesta);
  return {...x,cumple:listaTren14(propuesta).every(t=>normaTren14(c,t.v).ok)&&g.alcanza&&g.plan.diasOK===c.dias,tarifa:g.coste.tarifa,cap:g.cap.media};
 }).sort((x,y)=>Number(y.cumple)-Number(x.cumple)||x.tarifa-y.tarifa||y.neta-x.neta);
 const permisos=listaTren14(c).every(x=>normaTren14(c,x.v).ok);
 return {planes,iguales,mejor,activo,sin,con,mas,extra,activa,candidata,motivo,mix,validadas,permisos,ahorro,topeManiobra};
}
