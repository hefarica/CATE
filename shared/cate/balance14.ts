/** Una corrida representa una jornada operativa. No altera los vehículos contratados. */
export interface Zona14 {
 id:string; frente:string; nombre:string; grupo:string; meta:number; mulas:number;comun?:boolean;viajes?:number;
 capacidad:number; ciclo:number; horas:number; peso:number;
 piso?:number; maxExtra?:number; techo?:number; libre?:number;
}
const arriba14=(x:number)=>Math.max(0,Math.ceil(x-1e-9));
function dato14(n:number,nombre:string,lim=1e9){
 if(!Number.isFinite(n)||n<0||n>lim)throw Error('Revisá '+nombre+'. Debe ser un número entre 0 y '+lim+'.');
 return n;
}
/** Valor marginal con ciclos enteros. Un conjunto se mueve a lo sumo una vez.
 * Se prioriza la demanda recuperable, limitada por el faltante y por la ruta. */
export function mover14(zonas:Zona14[],minutos:number){
 dato14(minutos,'los minutos totales de traslado',1440);
 if(new Set(zonas.map(z=>z.id)).size!==zonas.length)throw Error('Hay rutas duplicadas en la misma jornada.');
 const filas=zonas.map(z=>{
  for(const v of [z.mulas,z.piso??0,z.maxExtra??0,z.libre??0])if(!Number.isInteger(v)||v<0||v>1e6)throw Error('Verificá las unidades enteras de '+z.nombre+'.');
  dato14(z.meta,'la demanda');dato14(z.capacidad,'la capacidad');dato14(z.horas,'las horas',24);dato14(z.peso,'la carga');dato14(z.ciclo,'el ciclo');
  if(z.techo!=null)dato14(z.techo,'el límite de entrega');
  const cap=(t:number)=>z.comun?z.capacidad:z.ciclo>0?Math.min(z.capacidad,z.peso*Math.max(0,Math.floor(t/z.ciclo+1e-9))):0;
  const unidad=cap(z.horas*60),extra=cap(z.horas*60-minutos);
  const antes=Math.min(z.mulas*unidad,z.techo??Infinity);
  const falta=Math.max(0,z.meta-antes);
  const piso=Math.max(z.piso??0,z.meta>0?unidad?arriba14(z.meta/unidad):z.mulas:0);
  const ofrece=unidad>0?Math.min(z.libre??z.mulas,Math.max(0,z.mulas-piso)):0;
  const mejora=Math.min(falta,Math.max(0,(z.techo??Infinity)-antes));
  return {...z,antes,unidad,extra,falta,ofrece,mejora,cedidas:0,recibidas:0,incremento:0,despues:antes,pendiente:falta};
 });
 const movimientos:{de:string;a:string;unidades:number;toneladasRecuperadas:number;minutos:number;viajes:number}[]=[];
 const donantes=filas.filter(r=>r.ofrece>0).sort((a,b)=>b.ofrece-a.ofrece||a.id.localeCompare(b.id));
 // Cada receptor tiene un tramo de cargas completas y, a lo sumo, una parcial.
 const tramos=filas.flatMap(r=>{
  if(!r.extra||!r.mejora||r.maxExtra===0)return [];
  const n=Math.min(Math.floor(r.mejora/r.extra),r.maxExtra??Infinity);
  const saldo=r.mejora-n*r.extra;
  return [...(n?[{r,n,t:r.extra}]:[]),...(saldo>1e-7&&n<(r.maxExtra??Infinity)?[{r,n:1,t:saldo}]:[])];
 }).sort((a,b)=>b.t-a.t||a.r.id.localeCompare(b.r.id));
 for(const tramo of tramos){
  const {r,t}=tramo;
  for(const d of donantes){
   if(!tramo.n)break;
   if(!d.grupo||d.grupo!==r.grupo||d.frente===r.frente)continue;
   const n=Math.min(d.ofrece-d.cedidas,tramo.n);
   if(!n)continue;
   d.cedidas+=n;r.recibidas+=n;tramo.n-=n;
   const incremento=Math.min(r.mejora-r.incremento,n*t);
   r.incremento+=incremento;
   movimientos.push({de:d.id,a:r.id,unidades:n,toneladasRecuperadas:incremento,minutos,viajes:n*arriba14(t/r.peso)});
  }
 }
 for(const r of filas){
  r.despues=r.cedidas?Math.min(r.antes,(r.mulas-r.cedidas)*r.unidad):r.antes+r.incremento;
  r.pendiente=Math.max(0,r.meta-r.despues);
  if(r.pendiente>r.falta+1e-6)throw Error('La propuesta afecta al donante '+r.nombre);
 }
 const antes=filas.reduce((s,r)=>s+Math.min(r.antes,r.meta),0);
 const despues=filas.reduce((s,r)=>s+Math.min(r.despues,r.meta),0);
 return {filas,movimientos,antes,despues};
}

export function balanceCana14(entradas:number[],metas:number[],inicio:number,minimo=0){
 if(entradas.length!==metas.length)throw Error('Entrada y molienda deben cubrir las mismas jornadas.');
 let saldo=dato14(inicio,'el inventario inicial'),fisico=saldo;dato14(minimo,'la reserva');
 return entradas.map((entrada,i)=>{
  const apertura=fisico,meta=dato14(metas[i],'la molienda');
  const disponible=apertura+dato14(entrada,'la recepción');
  const atendida=Math.min(meta,disponible);
  fisico=disponible-atendida;saldo+=entrada-meta;
  return {dia:i+1,apertura,entrada,meta,atendida,faltante:meta-atendida,fisico,saldo,reserva:Math.max(0,minimo-fisico)};
 });
}

function calendario14(e:any,frentes:any[]){
 const x=e.balance??{};
 const bloques=new Map<number,{oferta:number[],meta:number|null}>();
 if(x.programa!=null&&(typeof x.programa!=='string'||x.programa.length>16000))throw Error('Revisá la longitud de la programación.');
 for(const linea of (x.programa||'').trim().split(/\r?\n/)){
  if(!linea.trim())continue;
  const partes=linea.split(';').map((p:string)=>p.trim().replace(',','.'));
  if(partes.length!==2+frentes.length||partes.some((p:string,i:number)=>!(i===1&&!p)&&!/^\d+(\.\d+)?$/.test(p)))throw Error('Usá una fila por jornada con día, molienda y t disponibles en cada frente. Separá los campos con punto y coma.');
  const dia=Number(partes[0]);
  if(!Number.isInteger(dia)||dia<1||dia>e.dias||bloques.has(dia))throw Error('Día de operación repetido o fuera de 1 a '+e.dias+'.');
  bloques.set(dia,{meta:partes[1]?dato14(+partes[1],'la molienda'):null,oferta:partes.slice(2).map((s:string)=>dato14(+s,'las toneladas disponibles',1e6))});
 }
 return Array.from({length:e.dias},(_,i)=>{
  const fila=bloques.get(i+1);
  return {dia:i+1,meta:fila?.meta??x.molienda??null,oferta:fila?.oferta??frentes.map(f=>f.t),manual:!!fila};
 });
}

/** El plan mantiene la mezcla de municipios. La caña queda sujeta al corte,
 * alce y cadeneo. El inventario solo recibe toneladas que llegan al ingenio. */
export function simularBalance14(e:any,frentes:any[],verificar?:(f:any,r:any,m:number)=>number){
 const memoria=new Map<string,number>();
 const capacidad=(f:any,r:any,m:number)=>{
  const clave=[f.id,r.municipioId,m].join('|');
  if(!memoria.has(clave))memoria.set(clave,verificar?.(f,r,m)??0);
  return memoria.get(clave)!;
 };
 const x=e.balance??{};
 for(const k of ['inicial','minimo','molienda','traslado'])if(x[k]!=null)dato14(x[k],k,k==='traslado'?1440:1e9);
 const dias=calendario14(e,frentes).map(d=>{
  let campo=0,preparada=0;
  const zonas:Zona14[]=[];
  for(const [j,f] of frentes.entries()){
   const fl=f.flota,tren=f.ciclos?.propuesta;
   const pedido=d.oferta[j];
   const limite=Math.min(...fl.filas.filter((a:any)=>a.labor!=='Transporte').map((a:any)=>a.capacidad),
    f.modo==='Manual'?fl.corteros*fl.cortePersona:Infinity);
   const lista=Math.min(pedido,limite);
   campo+=pedido;preparada+=lista;
   const rutas=f.rutas.filter((r:any)=>r.tDia>0);
   if(fl.programa){
    // La flota compartida es indivisible en el balance hasta comprobar una
    // nueva secuencia. Ningún municipio puede ceder otra vez la misma mula.
    const turno=fl.programa.dias[d.dia-1];
    const origenes=Array.from(new Set(turno.viajes.map((v:any)=>rutas[v.indice].nombre))).join(' + ');
    const mulas=fl.tractosHabilitados;
    const capacidad=fl.programa.capacidad;
    const nombre=origenes||'Flota del frente';
    zonas.push({id:f.id+' · '+nombre,frente:f.id,nombre,grupo:'',meta:lista,mulas,
     capacidad:mulas?capacidad/mulas:0,ciclo:0,horas:fl.horasUtiles,peso:fl.tViaje,
     techo:capacidad,piso:mulas,maxExtra:0,comun:true,viajes:turno.viajes.length});
    continue;
   }
   const reserva=Math.max(0,fl.tractosHabilitados-rutas.reduce((s:number,r:any)=>s+r.tractos,0));
   for(const [k,r] of rutas.entries()){
    const z=r.vial?.tren14, carga=z?.peso??fl.tViaje;
    const mulas=r.tractos+(k===0?reserva:0);
    const grupo=tren&&!tren.permitida?'':JSON.stringify([f.modo,tren?.codigo??'base',tren?.denominacion,tren?.mezcla,fl.vagonesPorTracto,carga]);
    let techo=z?.limite,piso=z&&lista>0?Math.min(r.tractos,z.m):0;
    let maxExtra=z?Math.max(0,z.m-mulas):undefined;
    // En una ruta con tren ya simulado, comparar también una unidad adicional.
    if(verificar&&tren?.permitida&&z&&frentes.length>1&&rutas.length===1&&lista>0){
      if(r.capacidad<lista-1e-7&&mulas<24){
       techo=Math.max(r.capacidad,capacidad(f,r,mulas+1));maxExtra=1;
      }else{
       while(piso>1&&capacidad(f,r,piso-1)>=lista-1e-7)piso--;
      }
    }
    zonas.push({id:f.id+' · '+r.nombre,frente:f.id,nombre:r.nombre,grupo,meta:lista*r.tDia/f.t,
      mulas,capacidad:r.capacidadUnidad,ciclo:r.ciclo*60,horas:fl.horasUtiles,peso:carga,
      // Las bahías y avances solo están comprobados hasta el tope simulado.
      techo,piso,maxExtra});
   }
  }
  // Una sola ruta deficitaria puede recibir hasta el siguiente cuello.
  // Si varias rutas del mismo frente fallan, se preserva la mezcla contratada
  // y se deja la combinación de traslados como rediseño de rutas.
  const porFrente=new Map<string,Zona14[]>();
  for(const z of zonas){
   if(!porFrente.has(z.frente))porFrente.set(z.frente,[]);
   porFrente.get(z.frente)!.push(z);
  }
  const repetidos=Array.from(porFrente.values()).filter(g=>g.length>1);
  for(const g of repetidos){
    const fallas=g.filter(r=>Math.min(r.techo??Infinity,r.mulas*r.capacidad)<r.meta-1e-6);
    if(fallas.length>1)for(const r of fallas)r.maxExtra=0;
  }
  const a=mover14(zonas,x.traslado??0);
  for(const g of repetidos){
    const rutas=a.filas.filter(z=>z.frente===g[0].frente&&z.meta>0);
    const meta=rutas.reduce((s,z)=>s+z.meta,0);
    for(const k of ['antes','despues'] as const){
      const atendido=meta*Math.min(1,...rutas.map(z=>z[k]/z.meta));
      a[k]+=atendido-rutas.reduce((s,z)=>s+Math.min(z.meta,z[k]),0);
    }
  }
  return {...d,campo,preparada,...a,recuperada:a.despues-a.antes};
 });
 const completo=x.inicial!=null&&dias.every(d=>d.meta!=null);
 const serie=(k:'antes'|'despues')=>completo?balanceCana14(dias.map(d=>d[k]),dias.map(d=>d.meta),x.inicial,x.minimo??0):[];
 return {dias,base:serie('antes'),propuesta:serie('despues'),completo,traslado:x.traslado??null,minimo:x.minimo??0};
}
