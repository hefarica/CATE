import { CARGOS_BASE, PERIODO_BASE } from './seed';

import { periodoCivil14, distribuir14 } from './calendario14';
// Régimen ordinario. Ley 2466/2025, arts. 10 a 14 y CST arts. 160, 161, 168 y 179.
// Horas civiles desde las 06. Un festivo al pasar medianoche cambia solo su tramo.
export const franjas14 = [
 {id:'D12',inicio:6,horas:12,nombre:'06–18 · día'},
 {id:'N12',inicio:18,horas:12,nombre:'18–06 · noche'},
 {id:'D8',inicio:6,horas:8,nombre:'06–14 · mañana'},
 {id:'T8',inicio:14,horas:8,nombre:'14–22 · tarde'},
 {id:'N8',inicio:22,horas:8,nombre:'22–06 · noche'}
];
export const clavesJornal14=franjas14.flatMap(x=>[x.id,x.id+'F']);
export function horas14(inicio:number,horas:number,ordinarias=horas===12?7:8){
 let od=0,on=0,ed=0,en=0,manana=0;
 for(let i=0;i<horas;i++){
  const h=(inicio+i)%24, noct=h>=19||h<6;
  if(inicio+i>=24)manana++;
  if(i<ordinarias){if(noct)on++;else od++;}
  else if(noct)en++;else ed++;
 }
 return {od,on,ed,en,manana};
}
export function precioJornal14(per:any,sueldo:number,inicio:number,horas:number,hFestivo:number,conAux=true,comision=0,ordinarias=horas===12?7:8,civil?:any){
 const b=horas14(inicio,horas,ordinarias);
 const salario=Math.max(per.smmlv,sueldo), hora=salario/per.horasOrdinariasMes;
 const tramos:any[]=[];
 let basico=0,noche=0,extraDia=0,extraNoche=0,festivo=0;
 for(let i=0;i<horas;i++){
  const h=(inicio+i)%24, esNoche=h>=19||h<6,extra=i>=ordinarias;
  const segundo=inicio+i>=24;
  const fecha=civil?(segundo?civil.b:civil.a):null;
  const fest=fecha?fecha.f:hFestivo===horas||hFestivo>0&&(hFestivo===b.manana?segundo:!segundo);
  const base=salario/(fecha?.divisor??per.horasOrdinariasMes);
  const plus=extra?(esNoche?per.horaExtraNocturna:per.horaExtraDiurna):esNoche?per.recargoNocturno:0;
  const desc=fest?(fecha?.recargo??per.dominicalFestivo):0,unit=base*(1+plus+desc);
  const tipo=(extra?'Extra ':'Ordinaria ')+(esNoche?'nocturna':'diurna')+(fest?' festiva':'');
  const reloj=(n:number)=>String(n%24).padStart(2,'0')+':00';
  const ultimo=tramos.at(-1);
  if(ultimo&&ultimo.tipo===tipo&&ultimo.unit===unit&&h!==0){
   ultimo.hasta=reloj(h+1);ultimo.cantidad++;ultimo.importe+=unit;
  }else tramos.push({tipo,fest,extra,nocturna:esNoche,desde:reloj(h),hasta:reloj(h+1),cantidad:1,base,plus,desc,unit,importe:unit});
  if(extra){if(esNoche)extraNoche+=base*(1+plus);else extraDia+=base*(1+plus);}
  else {basico+=base;noche+=base*plus;}
  festivo+=base*desc;
 }
 const devengado=basico+noche+extraDia+extraNoche+festivo;
 // Un día salarial equivale a 1/30. Una extra no causa otro auxilio ni otra dotación.
 const proporcion=1/30, bajo=salario<=2*per.smmlv;
 const auxilio=conAux&&bajo?per.auxilioTransporte*proporcion:0;
 const dotacion=bajo?(per.dotacionMensual||per.dotacionPct*salario)*proporcion:0;
 const aportes=devengado*(per.saludPct+per.pensionPct+per.arlPct+per.cajaPct+per.icbfPct+per.senaPct);
 const prestaciones=(devengado+auxilio)*(per.cesantiasPct+per.interesesCesantiasPct+per.primaPct);
 const vacaciones=(basico+noche)*per.vacacionesPct;
 const costo=devengado+auxilio+dotacion+aportes+prestaciones+vacaciones;
 const tarifaHora=[1,1+per.recargoNocturno,1+per.horaExtraDiurna,1+per.horaExtraNocturna]
   .map(f=>hora*(f+(hFestivo===horas?per.dominicalFestivo:0)));
 const utilidad=costo*comision;
 return {...b,horas,hFestivo,salario,hora,dia:salario/30,tarifaHora,basico,noche,extraDia,extraNoche,festivo,devengado,
  auxilio,dotacion,aportes,prestaciones,vacaciones,costo,utilidad,sugerido:Math.ceil(costo+utilidad-1e-8),tramos};
}
// Presupuesto de cobertura. Una línea por concepto de factura o de pago.
// Se pondera por cantidad comparable, sin usar la identidad de los trabajadores.
export const turnosServicio14=['U8','U12',...franjas14.map(x=>x.id)];
export function validarSoportes14(rows:any,numero:number){
 if(!Array.isArray(rows)||rows.length>3000)throw Error('Revisá la lista de pagos de jornales.');
 const vistos=new Set<string>();
 for(const [i,x] of rows.entries()){
  const msg='Pago de jornales · fila '+(i+1)+'. ';
  if(!x||!['C1','C3','C16','C10'].includes(x.cargo)||!turnosServicio14.includes(x.franja)||
    !(x.frente==='Todos'||(/^F[1-9][0-9]*$/.test(x.frente)&&Number(x.frente.slice(1))<=numero)))throw Error(msg+'Revisá el frente, el cargo y la franja.');
  if(!Number.isSafeInteger(x.cantidad)||x.cantidad<=0||!Number.isFinite(x.importe)||x.importe<=0||x.importe>1e12||
    typeof x.soporte!=='string'||!x.soporte.trim()||x.soporte.length>120)throw Error(msg+'Ingresá referencia, cantidad de jornales completos y valor total pagado.');
  const key=[x.cargo,x.franja,x.frente,x.soporte.trim().toUpperCase()].join('|');
  if(vistos.has(key))throw Error(msg+'Se repite el mismo soporte, cargo, franja y frente.');
  vistos.add(key);
 }
}
function precioPagado14(e:any,cargo:string,b:typeof franjas14[number]){
 const rows=Array.isArray(e.soportesJornal)?e.soportesJornal:[];
 for(const frente of (e.frenteJornal?[e.frenteJornal,'Todos']:['Todos'])){
  for(const franja of [b.id,'U'+b.horas]){
   const grupo=rows.filter((r:any)=>r?.cargo===cargo&&r.frente===frente&&r.franja===franja&&r.cantidad>0&&r.importe>0&&r.soporte?.trim());
   if(grupo.length){
    const unidades=grupo.reduce((a:number,r:any)=>a+r.cantidad,0),total=grupo.reduce((a:number,r:any)=>a+r.importe,0);
    return {frente,franja,unidades,total,precio:total/unidades,fuente:grupo.map((x:any)=>x.soporte).join(' · ')};
   }
  }
 }
 return null;
}
// Estos cuatro cargos cubren puestos por turno. Operadores, taller y corte
// mantienen la decisión de su paquete, rutina o tarifa por tonelada.
export const clavesApoyo14:Record<string,string>={C1:'pago',C3:'vinculoAyu',C16:'vinculoRec',C10:'vinculoDes'};
export const basesApoyo14=['Minimo','Manual','Transporte','Cargo'];
export function vinculoApoyo14(e:any){
 const valores=Object.values(clavesApoyo14).map(k=>e[k]);
 return valores.every(v=>v==='Propio')?'Propio':valores.every(v=>v==='Tercero')?'Tercero':valores.every(v=>v==='Tercerizado')?'Tercerizado':'PorCargo';
}
export function elegirVinculo14(e:any,modo:string){
 if(!['Propio','Tercero','Tercerizado'].includes(modo))throw Error('Elegí personal propio o contratista.');
 return {...e,porFranjaApoyo:1,...Object.fromEntries(Object.values(clavesApoyo14).map(k=>[k,modo]))};
}
export function baseApoyo14(e:any,id:string,planta=false){
 const cargo=CARGOS_BASE.find(c=>c.id===id);
 if(!cargo)throw Error('Cargo de apoyo desconocido.');
 const esApoyo=Object.hasOwn(clavesApoyo14,id);
 const local=esApoyo&&e.basePorApoyo?.[id];
 const elegido=esApoyo?local||e.baseJornal||'Cargo':'Cargo';
 // La tarifa fija estimada parte del mínimo, salvo una base manual expresa.
 const modo=esApoyo&&!planta&&e[clavesApoyo14[id]]==='Tercerizado'&&elegido!=='Manual'?'Minimo':elegido;
 const piso=e.ajustes?.smmlv??PERIODO_BASE.smmlv;
 const editado=e.salarios?.[id];
 if(modo==='Minimo')return {salario:piso,fuente:'Salario mínimo del período'};
 if(modo==='Manual'){
  const salario=local?editado:e.salarioJornal;
  const contexto=local?' de '+cargo.nombre:' del personal de apoyo';
  if(!Number.isFinite(salario)||salario<=0||salario>1e12)throw Error('Ingresá el salario base mensual'+contexto+' en COP.');
  if(salario<piso)throw Error('La base manual'+contexto+' debe ser como mínimo $'+piso.toLocaleString('es-CO')+' al mes.');
  return {salario,fuente:local?'Base manual del cargo':'Base manual de apoyo'};
 }
 // En los diseños anteriores los básicos individuales tenían prioridad.
 const transporte=!planta&&modo==='Transporte'&&['C1','C3','C16'].includes(id);
 const salario=editado??(transporte?2000000:cargo.salarioBase);
 const fuente=editado!=null?'Básico indicado':!transporte?'Cargo del proyecto':id==='C16'?'Ayudante homologado · revisar':'Transporte 2026 · '+(id==='C1'?'F72':'F73');
 return {salario,fuente};
}
export function guia14(e:any,id:string,simulado?:number){
 const per=periodoCivil14(e,PERIODO_BASE), c=CARGOS_BASE.find(x=>x.id===id)!;
 const {salario:s,fuente:baseOrigen}=simulado==null?baseApoyo14(e,id):{salario:simulado,fuente:'Básico simulado'};
 const dias=e.dias??25,pct=per.pctDominicalFestivo;
 const tarifa=e.preciosJornal?.[id]??{}, margen=e.margenJornal?.[id]??e.utilidadJornal??0;
 const pref=({C1:'jornal',C3:'ayu',C16:'rec',C10:'des'} as Record<string,string>)[id];
 return franjas14.map(x=>{
  const ordDia=x.horas===12?(e.ord12Apoyo??7):(e.ord8Apoyo??8);
  const con=(hf:number,sal=s,rec=margen,civil?:any)=>precioJornal14(per,sal,x.inicio,x.horas,hf,c.auxilio,rec,ordDia,civil);
  const normal=con(0),festivo=con(x.horas);
  const historial=pref?precioPagado14(e,id,x):null;
  const precio=pref?e[pref+x.horas]||0:0;
  const ord=tarifa[x.id]||precio||historial?.precio||0,fest=tarifa[x.id+'F']||precio||historial?.precio||0;
  const fuente=(f:string)=>tarifa[f]?'Oferta por horario':precio?'Oferta única':historial?'Histórico de pagos':'Estimación por básico';
  const fo=fuente(x.id),ff=fuente(x.id+'F');
  const mix=(izq:boolean)=>({a:{f:izq},b:{f:!izq}});
  const soloInicio=normal.manana?con(x.horas-normal.manana,s,margen,mix(true)):null;
  const soloFinal=normal.manana?con(normal.manana,s,margen,mix(false)):null;
  const grupos:any[]=per.calCATE?distribuir14(per.calCATE,x,pct):[
   {clase:'Hábil',veces:dias*(1-pct),fechas:[]},{clase:'Festivo completo',veces:dias*pct,fechas:[]}];
  const escenarios=grupos.filter(a=>a.veces>0).map(a=>{
    const hf=a.a?(a.a.f?x.horas-normal.manana:0)+(a.b.f?normal.manana:0):a.clase==='Hábil'?0:x.horas;
    const v=a.a?con(hf,s,margen,a):hf?festivo:normal;
    const minimo=con(hf,per.smmlv,0,a.a?a:undefined).costo;
    const factor=hf/x.horas;
    const origen=hf===0||fo===ff?fo:hf===x.horas?ff:fo+' / '+ff;
    // Con dos precios completos el contrato se prorratea por horas civiles.
    // Sin ofertas se valorizan los tramos reales antes del único redondeo.
    const aplicado=(!ord&&!fest)?v.sugerido:ord&&ord===fest?ord:(ord||normal.sugerido)*(1-factor)+(fest||festivo.sugerido)*factor;
    return {clase:a.clase,veces:a.veces,fechas:a.fechas,v,minimo,aplicado,origen,hf,
      cotizado:(!hf||!!fest)&&(hf===x.horas||!!ord)};
  });
  const prom=(fn:(t:any)=>number)=>escenarios.reduce((n,r)=>n+fn(r)*r.veces,0)/dias;
  const efectivo=escenarios.every(z=>z.aplicado===escenarios[0]?.aplicado)?(escenarios[0]?.aplicado??0):prom(r=>r.aplicado);
  const estimado=prom(r=>r.v.sugerido),minimo=prom(r=>r.minimo);
  const origen=[...new Set(escenarios.map(z=>z.origen))].join(' / ');
  const individual=!!(tarifa[x.id]||tarifa[x.id+'F']);
  const cubre=!individual||escenarios.every(z=>z.aplicado+.005>=z.minimo);
  return {...x,normal,festivo,margen,ord,fest,estimado,efectivo,ofertado:escenarios.every(z=>z.cotizado),cubre,individual,minimo,origen,baseOrigen,
   historial:origen.includes('Histórico')?historial:null,soloInicio,soloFinal,escenarios,brutoMedio:prom(z=>z.v.devengado),empresaMedia:prom(z=>z.v.costo)};
 });
}
// Mayor básico entero que cabe en el presupuesto de cobertura, sin modificar
// el básico acordado. Se revisan ambos tramos de la regla del auxilio.
export function optimizarBase14(e:any,id:string,h:number,tope:number){
 const piso=Math.ceil(e.ajustes?.smmlv??PERIODO_BASE.smmlv);
 if(!(tope>0&&Number.isFinite(tope)&&tope<=1e10)||![8,12].includes(h))throw Error('Indicá un tope de precio por jornal de 8 o 12 horas.');
 const medir=(s:number)=>guia14(e,id,s)
   .filter(r=>r.horas===h).reduce((a,r)=>a+r.estimado*h/24,0);
 let maximo=0;
 for(const [ini,fin] of [[piso,2*piso],[2*piso+1,Math.max(2*piso+1,Math.ceil(tope*100))]]){
  let a=ini,b=fin;
  while(a<=b){const m=Math.floor((a+b)/2);if(medir(m)<=tope){maximo=Math.max(maximo,m);a=m+1;}else b=m-1;}
 }
 return {maximo,precio:medir(maximo||piso),piso};
}
export function vincular14(e:any,key:'C1'|'C3'|'C16'|'C10',op:any,filas:ReturnType<typeof guia14>){
 const fr=filas.filter(x=>x.horas===op.hTurno);
 const avg=(campo:'efectivo'|'estimado'|'minimo')=>fr.reduce((n,r)=>n+r[campo],0)/fr.length;
 const jornal=avg('efectivo'), jornalMinimo=Math.ceil(avg('minimo'));
 const jornalCotizado=fr.every(r=>r.ofertado);
 // La guía redondea al peso cada bloque antes de ponderar días. No redondear
 // otra vez solo el piso, pues rechazaría su propia tarifa por centavos.
 const jornalApto=jornal+.005>=avg('minimo')&&fr.every(r=>r.cubre);
 const eleccion=e[clavesApoyo14[key]];
 const tercerizado=eleccion==='Tercerizado';
 // La cobertura física siempre sigue la agenda. La factura mensual amplía
 // la cantidad a la tarifa media por franja, sin crear horas trabajadas.
 const diasFacturados=tercerizado?op.pagados:op.dias;
 const jornalesFacturados=op.activosDia*diasFacturados;
 const costoTercero=jornalesFacturados*jornal;
 const oferta=jornalCotizado&&jornalApto;
 const externo=tercerizado||eleccion==='Tercero'||(eleccion==='Auto'&&oferta&&costoTercero<op.costoPropio);
 return {...op,tercerizado,jornalTope:jornalesFacturados?op.costoPropio/jornalesFacturados:0,diasFacturados,jornalesFacturados,jornal,jornalMinimo,jornalCotizado,jornalApto,jornalSugerido:avg('estimado'),costoTercero,
  ahorroTercero:op.costoPropio-costoTercero,externo,costo:externo?costoTercero:op.costoPropio,
  admisible:!externo||oferta,aprobable:externo?oferta:op.aprobable,
  baseServicio:fr[0].normal.salario,fuenteBase:fr[0].baseOrigen,
  proveedor:externo?e.proveedoresApoyo?.[key]||'':'',eleccion,
  porTurno:fr.map(r=>({id:r.id,turno:r.nombre,ord:r.ord||r.normal.sugerido,fest:r.fest||r.festivo.sugerido,
    valor:r.efectivo,origen:r.origen,soporte:r.historial?.fuente||'',ofertado:r.ofertado,costo:op.puestos*diasFacturados*r.efectivo}))};
}

// La semana de un empleado del proveedor no se infiere de la jornada cubierta.
// El comparativo de contratación directa se conserva exclusivamente para cotizar.
export function servicioRotativo14(p:any) {
 if(!p.externo)return p;
 const periodos=p.porTurno||p.bloques.map((b:any,i:number)=>({
   id:(p.hTurno===12?['D12','N12']:['D8','T8','N8'])[i],turno:b.inicio+' – '+b.fin,
   ord:p.jornal,fest:p.jornal,valor:p.jornal,origen:p.jornalCotizado?'Oferta única':'Estimación previa del proyecto',
   soporte:'',ofertado:p.jornalCotizado,costo:p.puestos*p.dias*p.jornal
 }));
 const total=periodos.reduce((s:number,z:any)=>s+z.costo,0);
 if(periodos.length!==p.turnos||Math.abs(total-p.costoTercero)>.005||p.jornales!==p.activosDia*p.dias)throw Error('No concilia el servicio de '+p.nombre+'.');
 const diasFacturados=p.tercerizado?p.pagados:p.dias;
 const jornalesFacturados=p.activosDia*diasFacturados;
 if(Math.abs(jornalesFacturados*p.jornal-total)>.005)throw Error('Revisá la base de facturación de '+p.nombre+'.');
 const sinActividad=Math.max(0,jornalesFacturados-p.jornales);
 return {...p,porServicio:true,porDemanda:!p.tercerizado,diasFacturados,jornalesFacturados,
  jornalesSinActividad:sinActividad,costoSinActividad:sinActividad*p.jornal,plantillaPropia:p.plantilla,plantilla:p.activosDia,porTurno:periodos,
  alertas:p.jornalApto?[]:['Verificá el alcance del precio cotizado frente a la referencia.'],
  aprobable:p.admisible,fuenteServicio:[...new Set(periodos.map((z:any)=>z.origen))].join(' · '),
  baseServicio:p.baseServicio??p.salario,fuenteBase:p.fuenteBase??'Cargo del proyecto'};
}
