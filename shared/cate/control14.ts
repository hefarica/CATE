import { hoja14, lista14, type Libro14 } from './archivo14';
import { evaluarModelo } from './engine';
export const esquemas14:Record<string,string>={
 Entrada:'fecha hora frente suerte toneladas tarifa ticket',Jornadas:'fecha frente labor cargo puesto persona turno plan horas extraDia extraNoche',Bitacora:'fecha frente clase equipo labor horas galones toneladas mtto',Servicios:'fecha frente ingenio contrato factura valor vencimiento',Costos:'fecha frente labor concepto tercero documento valor vencimiento',Caja:'fecha frente tipo ref valor recibo'
};
const add=(xs:any[],key:string)=>xs.reduce((s,x)=>s+Number(x[key]||0),0);
const norm=(x:string)=>String(x||'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().split(' ')[0];
export function fecha14(fecha:string,hora?:string){
 const d=new Date(fecha+'T00:00:00Z');
 if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==fecha)throw Error('Fecha no válida '+fecha);
 if(hora&&!/^([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(hora))throw Error('Hora no válida '+hora);
 if(hora&&Number(hora.slice(0,2))<6)d.setUTCDate(d.getUTCDate()-1);
 return d.toISOString().slice(0,10);
}
export function deCRM14(m:any,t:any,capital:any={}){
 const out=evaluarModelo(m);
 const rows=(k:string)=>t?.[k]??[];
 const fecha=(v:any)=>String(v.fecha instanceof Date?v.fecha.toISOString():v.fecha).slice(0,10);
 return {
  Periodo:[{capital:Number(capital.capital??capital.capitalInicial??0),cxcc:Number(capital.cxcc??capital.carteraInicial??0),cxpc:Number(capital.cxpc??capital.cxpInicial??0)}],
  Entrada:rows('registros').map((x:any)=>({...x,fecha:fecha(x),hora:x.hora||'',frente:x.frenteId,tarifa:x.tarifa??out.frentes.find(f=>f.frente.id===x.frenteId)?.tarifa,origenTarifa:x.tarifa==null?'Estimación CRM':'Capturada'})),
  Jornadas:rows('horas').map((x:any)=>({...x,fecha:fecha(x),frente:x.frenteId,cargo:x.cargoId,puesto:x.puesto??x.equipoId,horas:Number(x.horasOrdinarias||0)+Number(x.horasExtraDiurnas||0)+Number(x.horasExtraNocturnas||0),extraDia:x.horasExtraDiurnas,extraNoche:x.horasExtraNocturnas})),
  Bitacora:rows('registros').filter((x:any)=>Number(x.galones)).map((x:any)=>({fecha:fecha(x),frente:x.frenteId,galones:x.galones,toneladas:x.toneladas,equipo:x.equipoId||'Total del frente'})),
  Servicios:rows('facturas').map((x:any)=>({...x,fecha:fecha(x),frente:x.frenteId,ingenio:x.ingenioId,factura:x.numero})),
  Costos:rows('gastos').map((x:any)=>({...x,fecha:fecha(x),frente:x.frenteId||'',concepto:x.categoria,tercero:x.proveedor,documento:x.descripcion})),
  Caja:rows('pagos').map((x:any)=>({...x,fecha:fecha(x),frente:x.frenteId||'',ref:x.concepto,recibo:x.contraparte}))
 };
}
export function presupuestoCRM14(m:any){
 const out=evaluarModelo(m),p=m.periodo;
 return {entrada:{dias:p.diasConCaña,meta:p.metaMargen,pagados:p.diasPagados},frentes:out.frentes.map(x=>{
  const grupos:Record<string,any>={};
  for(const l of x.labores){
   const k=norm(l.labor), g=grupos[k]??={labor:l.labor,activa:true,costo:0};
   g.costo+=(l.equipos+l.materiales+l.manoObra)*(1+p.ggPct);
  }
  const gap=x.costo-add(Object.values(grupos),'costo');
  if(Math.abs(gap)>.01)grupos.comun={labor:'Común CRM',activa:true,costo:gap};
  const mezclaBase=m.proyecto13?.frentes?.find((f:any)=>f.id===x.frente.id)?.corteManual;
  const corteManual=x.frente.modalidad==='Manual'&&x.frente.corteContratadoT===mezclaBase?.tarifaPonderada?mezclaBase:null;
  return {id:x.frente.id,costo:x.costo,toneladas:x.toneladas,referencia:x.tarifa,labores:Object.values(grupos),corteManual};
 })};
}
export function control14(q:any,z:any={},desde='',hasta=''):Libro14{
 const b:Libro14={},a:any={},obs:any[]=[];
 if(desde&&hasta&&desde>hasta)throw Error('Revisá el intervalo de fechas.');
 const p=z?.Periodo?.[0]||{},ini=Number(p.capital??q?.entrada?.capital??0);
 const seen=new Set<string>();
 const es=(fecha:string)=>(!desde||fecha>=desde)&&(!hasta||fecha<=hasta);
 for(const k of Object.keys(esquemas14)){
  const head=esquemas14[k].split(' ');
  const xs=(z?.[k]||[]).map((v:any,i:number)=>{
   const x={...v};
   try{x.contable=fecha14(x.fecha,k==='Entrada'?x.hora:undefined);}catch(e:any){obs.push({tabla:k,fila:i+1,problema:e.message});x.contable='';}
   const unique=String(({Entrada:x.ticket,Servicios:x.factura,Caja:x.recibo} as any)[k]??'').trim();
   const id=[k,x.frente,x.ingenio,x.tipo,unique].join('/');
   if(unique&&seen.has(id))obs.push({tabla:k,fila:i+1,problema:'Comprobar posible duplicado '+unique+'. Se conservan las filas.'});
   if(unique)seen.add(id);
   if(x.frente&&!q.frentes.some((f:any)=>f.id===x.frente))obs.push({tabla:k,fila:i+1,problema:'Frente fuera del presupuesto '+x.frente});
   if(k==='Entrada'){
    const v=Number(x.tarifa);
    x.devengado=x.tarifa!==''&&x.tarifa!=null&&Number.isFinite(v)?v*Number(x.toneladas):null;
    if(x.devengado==null||!v)obs.push({tabla:k,fila:i+1,problema:'Entrada sin tarifa positiva. Resultado provisional.'});
   }
   return x;
  });
  lista14(b,'Registro '+k,xs,head);
  a[k]=xs.filter((r:any)=>r.contable&&es(r.contable));
 }
 const caja=hoja14(b,'Flujo de caja','Concepto|COP|Tratamiento');
 const ingreso=add(a.Entrada,'devengado'),costos=add(a.Costos,'valor'),ventas=add(a.Servicios,'valor'),recibos=add(a.Caja.filter((x:any)=>x.tipo==='Cobro'),'valor'),pagos=add(a.Caja.filter((x:any)=>x.tipo==='Pago'),'valor');
 // Saldos de apertura del rango incorporan los movimientos anteriores.
 const antes=(k:string,tipo='')=>(z[k]||[]).filter((x:any)=>desde&&x.fecha<desde&&(!tipo||x.tipo===tipo));
 const c0=ini+add(antes('Caja','Cobro'),'valor')-add(antes('Caja','Pago'),'valor');
 const ar=Number(p.cxcc||0)+add(antes('Servicios'),'valor')-add(antes('Caja','Cobro'),'valor');
 const ap=Number(p.cxpc||0)+add(antes('Costos'),'valor')-add(antes('Caja','Pago'),'valor');
 caja('Caja inicial',c0,'Capital y movimientos anteriores al rango');
 caja('Servicio producido',ingreso,'t × tarifa de la entrada. El CRM estima la tarifa cuando el registro carece de precio.');
 caja('Facturado',ventas,'Documentos expedidos');
 caja('Producción menos facturación',ingreso-ventas,'Saldo del intervalo. Puede incluir desfases entre cortes.');
 caja('Costo causado',costos,'Solo comprobantes de costos. Horas y combustible físico sirven de control.');
 caja('Resultado causado',ingreso-costos,'Provisional hasta registrar todos los costos');
 caja('Cobros',recibos,'Entradas a caja');caja('Pagos',pagos,'Salidas de caja');
 caja('Cartera al cierre',ar+ventas-recibos,'Cartera inicial más facturas menos cobros');
 caja('Por pagar al cierre',ap+costos-pagos,'Saldo inicial más costos menos pagos');
 caja('Caja final',c0+recibos-pagos,'Caja inicial más cobros menos pagos');
 const frente=hoja14(b,'Ejecución por frente','Frente|Meta t periodo|t ingresadas|Días con caña|Días activos restantes|t por día restantes|Capacidad t día|Recuperación|Devengado COP|Facturas COP|Por facturar COP|Presupuesto COP|Causado COP|Resultado provisional COP|Gal|Gal por t|Horas persona|Horas extra|Horas equipo|t adicionales equilibrio|t adicionales meta');
 const labor=hoja14(b,'Control por labor','Frente|Labor|Presupuesto periodo COP|Flexible periodo a t recibidas COP|Causado COP|Presupuesto menos causado COP|Flexible menos causado COP|Clasificación');
 const diario=hoja14(b,'Seguimiento diario','Frente|Día contable|t recibidas|t acumuladas|Meta acumulada t|Desvío t|Cuota futura t día|Devengado COP|Causado COP|Facturado COP|Resultado provisional COP|Galones|Horas equipo|Horas persona|Extras');
 const mezcla=q.frentes.some((f:any)=>f.corteManual)
   ?hoja14(b,'Corte por día','Frente|Fecha contable|Modalidad de corte|Peso proyectado %|t estimadas del tipo|Tarifa COP/t|Costo estimado COP antes de GG|Base del cálculo'):null;
 const lineas=hoja14(b,'Indicadores de campo','Frente|Unidad|Horas registradas|Galones|Toneladas del equipo|Gal por h|Gal por t|t por h|Trabajos reportados');
 const horas=hoja14(b,'Horas por persona','Frente|Labor|Cargo|Puesto|Persona|Turno|Horas plan|Horas trabajadas|Extra diurna|Extra nocturna');
 const vistos=Array.from(new Set(Object.values(a).flatMap((r:any)=>r.map((x:any)=>String(x.frente||''))))) as string[];
 for(const id of Array.from(new Set<string>([...q.frentes.map((f:any)=>f.id),...vistos]))){
  const f=q.frentes.find((x:any)=>x.id===id),v=(k:string)=>a[k].filter((x:any)=>(x.frente||'')===id);
  const nombre=id||'Sin distribuir';
  const ent=v('Entrada'),cos=v('Costos'),bit=v('Bitacora'),fact=v('Servicios'),jor=v('Jornadas');
  const dias=q.entrada.dias,ts=add(ent,'toneladas'),use=new Set(ent.filter((x:any)=>x.toneladas>0).map((x:any)=>x.contable)).size,restan=Math.max(0,dias-use),tplan=f?.toneladas||0;
  const cubre=add(ent,'devengado'),causa=add(cos,'valor'),w=add(fact,'valor'),gal=add(bit,'galones');
  const cuota=restan?Math.max(0,tplan-ts)/restan:null;
  const faltan=(meta:number)=>{
   if(!f||f.fijo==null||!tplan)return null;
   const variable=f.variable/tplan,contrib=f.referencia*(1-meta)-variable;
   const margen=f.fijo+variable*ts-cubre*(1-meta);
   return margen<=0?0:contrib>0?margen/contrib:'Sin contribución';
  };
  frente(nombre,tplan,ts,use,restan,cuota,f?.flota?.capacidad,!f?'Sin presupuesto':ts>=tplan?'Cumplido':!restan?'Sin días':f.flota==null?'Revisar capacidad':cuota!>f.flota.capacidad?'Excede capacidad':'Dentro de capacidad',cubre,w,cubre-w,f?.costo,causa,cubre-causa,gal,ts?gal/ts:null,add(jor,'horas'),add(jor,'extraDia')+add(jor,'extraNoche'),add(bit,'horas'),faltan(0),faltan(q.entrada.meta));
  const noAsignado=new Set(cos);
  for(const l of f?.labores||[]){
   const costo=add(cos.filter((x:any)=>{if(noAsignado.has(x)&&norm(x.labor)===norm(l.labor)){noAsignado.delete(x);return true;}return false;}),'valor');
   const flexible=l.fijo!=null&&tplan?l.fijo+l.variable*ts/tplan:null;
   labor(nombre,l.labor,l.costo,flexible,costo,l.costo-costo,flexible==null?null:flexible-costo,l.activa?'Activa':'Sin actividad');
  }
  if(noAsignado.size)labor(nombre,'Sin distribuir',null,null,add([...noAsignado],'valor'),null,null,'Revisar imputación');
  let acumulado=0,trabajados=0;
  for(const dt of [...new Set<string>([...ent,...cos,...bit,...fact,...jor].map(x=>x.contable))].sort()){
   const sub=(ys:any[],k:string)=>add(ys.filter(x=>x.contable===dt),k);
   const t=sub(ent,'toneladas'),c=sub(ent,'devengado'),d=sub(cos,'valor');acumulado+=t;if(t>0)trabajados++;
   // No convertir una estimación por mezcla en un egreso ni en un comprobante.
   if(mezcla&&f?.corteManual)for(const tipo of f.corteManual.tipos){
    const estimadas=t*tipo.porcentaje/100;
    mezcla(nombre,dt,tipo.nombre,tipo.porcentaje,estimadas,tipo.tarifa,estimadas*tipo.tarifa,'t recibidas × participación proyectada');
   }
   diario(nombre,dt,t,acumulado,tplan*trabajados/dias,acumulado-tplan*trabajados/dias,dias>trabajados?Math.max(0,tplan-acumulado)/(dias-trabajados):null,c,d,sub(fact,'valor'),c-d,sub(bit,'galones'),sub(bit,'horas'),sub(jor,'horas'),sub(jor,'extraDia')+sub(jor,'extraNoche'));
  }
  const group=(xs:any[],keys:string[])=>{
   const gr=new Map<string,any[]>();
   for(const x of xs){const s=JSON.stringify(keys.map(k=>x[k]??''));if(!gr.has(s))gr.set(s,[]);gr.get(s)!.push(x);}
   return [...gr.values()];
  };
  for(const xs of group(bit,['equipo','clase'])){
   const h=add(xs,'horas'),g=add(xs,'galones'),t=add(xs,'toneladas');
   lineas(nombre,xs[0].equipo||xs[0].clase,h,g,t,h?g/h:null,t?g/t:null,h?t/h:null,xs.filter(x=>x.mtto).length);
  }
  for(const xs of group(jor,['labor','cargo','puesto','persona','turno'])){
   const x=xs[0];horas(nombre,x.labor,x.cargo,x.puesto,x.persona,x.turno,add(xs,'plan'),add(xs,'horas'),add(xs,'extraDia'),add(xs,'extraNoche'));
  }
 }
 if(!a.Costos.length)obs.push({tabla:'Costos',problema:'Sin costos registrados en el intervalo. El resultado causado aún no es concluyente.'});
 if(!a.Entrada.length)obs.push({tabla:'Entrada',problema:'Sin caña registrada en el intervalo.'});
 lista14(b,'Observaciones de datos',obs,['tabla','fila','problema']);
 return b;
}
