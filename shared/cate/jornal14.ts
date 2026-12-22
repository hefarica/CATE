import { CARGOS_BASE, PERIODO_BASE } from './seed';

// Régimen ordinario. Ley 2466/2025, arts. 10 a 14, CST art. 168 y Circular 101/2025.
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
export function precioJornal14(per:any,sueldo:number,inicio:number,horas:number,hFestivo:number,conAux=true,comision=0,ordinarias=horas===12?7:8){
 const b=horas14(inicio,horas,ordinarias);
 const salario=Math.max(per.smmlv,sueldo), hora=salario/per.horasOrdinariasMes;
 const basico=(b.od+b.on)*hora,noche=b.on*hora*per.recargoNocturno;
 const extraDia=b.ed*hora*(1+per.horaExtraDiurna),extraNoche=b.en*hora*(1+per.horaExtraNocturna);
 const festivo=hFestivo*hora*per.dominicalFestivo,devengado=basico+noche+extraDia+extraNoche+festivo;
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
 return {...b,horas,hFestivo,salario,hora,dia:salario/30,tarifaHora,basico,noche,extraDia,extraNoche,festivo,devengado,
  auxilio,dotacion,aportes,prestaciones,vacaciones,costo,sugerido:Math.ceil(costo*(1+comision))};
}
// Presupuesto de cobertura. Una línea por concepto de factura o de pago.
// Se pondera por cantidad comparable, sin usar la identidad de los trabajadores.
export const turnosServicio14=['U8','U12',...franjas14.map(x=>x.id)];
export function validarSoportes14(rows:any,numero:number){
 if(!Array.isArray(rows)||rows.length>3000)throw Error('Revisá la lista de pagos de jornales.');
 const vistos=new Set<string>();
 for(const [i,x] of rows.entries()){
  const msg='Pago de jornales · fila '+(i+1)+'. ';
  if(!x||!['C1','C3','C16'].includes(x.cargo)||!turnosServicio14.includes(x.franja)||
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
export function guia14(e:any,id:string){
 const per={...PERIODO_BASE,...e.ajustes}, c=CARGOS_BASE.find(x=>x.id===id)!;
 // Modelo de transporte 2026, ESCENARIO BASE F72:F73. No repetir los
 // 1,2 MM mixtos de E72:E73 (extras e incentivos), ni volver a cargar G.
 const transporte=e.baseJornal==='Transporte';
 const editado=e.salarios?.[id];
 const s=editado??(transporte?2000000:c.salarioBase), pct=per.pctDominicalFestivo;
 const baseOrigen=editado!=null?'Básico indicado':!transporte?'Cargo del proyecto':id==='C16'?'Ayudante homologado · revisar':'Transporte 2026 · '+(id==='C1'?'F72':'F73');
 const tarifa=e.preciosJornal?.[id]??{}, margen=e.margenJornal?.[id]??0;
 return franjas14.map(x=>{
  const ordDia=x.horas===12?(e.ord12Apoyo??7):(e.ord8Apoyo??8);
  const con=(hf:number,sal=s,rec=margen)=>precioJornal14(per,sal,x.inicio,x.horas,hf,c.auxilio,rec,ordDia);
  const normal=con(0),festivo=con(x.horas);
  const historial=precioPagado14(e,id,x);
  const precio=e[(id==='C1'?'jornal':id==='C3'?'ayu':'rec')+x.horas]||0;
  const ord=tarifa[x.id]||precio||historial?.precio||0,fest=tarifa[x.id+'F']||precio||historial?.precio||0;
  const fuente=(f:string)=>tarifa[f]?'Oferta por horario':precio?'Oferta única':historial?'Histórico de pagos':'Estimación por básico';
  const fo=fuente(x.id),ff=fuente(x.id+'F');
  const origen=pct===0||fo===ff?fo:pct===1?ff:fo+' / '+ff;
  const ofertado=(pct===1||!!ord)&&(pct===0||!!fest);
  const cotOrd=ord||normal.sugerido,cotFest=fest||festivo.sugerido;
  const efectivo=cotOrd===cotFest?cotOrd:cotOrd*(1-pct)+cotFest*pct,estimado=normal.sugerido*(1-pct)+festivo.sugerido*pct;
  const minimo=con(0,per.smmlv,0).costo*(1-pct)+con(x.horas,per.smmlv,0).costo*pct;
  const individual=!!(tarifa[x.id]||tarifa[x.id+'F']);
  const cubre=(!tarifa[x.id]||pct===1||ord>=con(0,per.smmlv,0).costo)&&
              (!tarifa[x.id+'F']||pct===0||fest>=con(x.horas,per.smmlv,0).costo);
  return {...x,normal,festivo,margen,ord,fest,estimado,efectivo,ofertado,cubre,individual,minimo,origen,baseOrigen,historial:origen.includes('Histórico')?historial:null,
   soloInicio:normal.manana?con(x.horas-normal.manana):null,soloFinal:normal.manana?con(normal.manana):null};
 });
}
export function vincular14(e:any,key:'C1'|'C3'|'C16',op:any,filas:ReturnType<typeof guia14>){
 const fr=filas.filter(x=>x.horas===op.hTurno);
 const avg=(campo:'efectivo'|'estimado'|'minimo')=>fr.reduce((n,r)=>n+r[campo],0)/fr.length;
 const jornal=avg('efectivo'), jornalMinimo=Math.ceil(avg('minimo'));
 const jornalCotizado=fr.every(r=>r.ofertado);
 const jornalApto=jornal>=jornalMinimo&&fr.every(r=>r.cubre);
 const costoTercero=op.jornales*jornal;
 const eleccion=key==='C1'?e.pago:key==='C3'?e.vinculoAyu:e.vinculoRec;
 const oferta=jornalCotizado&&jornalApto;
 const externo=eleccion==='Tercero'||(eleccion==='Auto'&&oferta&&costoTercero<op.costoPropio);
 return {...op,jornal,jornalMinimo,jornalCotizado,jornalApto,jornalSugerido:avg('estimado'),costoTercero,
  ahorroTercero:op.costoPropio-costoTercero,externo,costo:externo?costoTercero:op.costoPropio,
  admisible:!externo||oferta,aprobable:externo?oferta:op.aprobable,
  baseServicio:fr[0].normal.salario,fuenteBase:fr[0].baseOrigen,
  proveedor:externo?e.proveedoresApoyo?.[key]||'':'',eleccion,
  porTurno:fr.map(r=>({id:r.id,turno:r.nombre,ord:r.ord||r.normal.sugerido,fest:r.fest||r.festivo.sugerido,
    valor:r.efectivo,origen:r.origen,soporte:r.historial?.fuente||'',ofertado:r.ofertado,costo:op.puestos*op.dias*r.efectivo}))};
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
 return {...p,porDemanda:true,plantillaPropia:p.plantilla,plantilla:p.activosDia,porTurno:periodos,
  alertas:p.jornalApto?[]:['Verificá el alcance del precio cotizado frente a la referencia.'],
  aprobable:p.admisible,fuenteServicio:[...new Set(periodos.map((z:any)=>z.origen))].join(' · '),
  baseServicio:p.baseServicio??p.salario,fuenteBase:p.fuenteBase??'Cargo del proyecto'};
}
