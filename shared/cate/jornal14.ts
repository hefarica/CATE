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
export function guia14(e:any,id:string){
 const per={...PERIODO_BASE,...e.ajustes}, c=CARGOS_BASE.find(x=>x.id===id)!;
 const s=e.salarios?.[id]??c.salarioBase, pct=per.pctDominicalFestivo;
 const tarifa=e.preciosJornal?.[id]??{}, margen=e.margenJornal?.[id]??0;
 return franjas14.map(x=>{
  const ordDia=x.horas===12?(e.ord12Apoyo??7):(e.ord8Apoyo??8);
  const con=(hf:number,sal=s,rec=margen)=>precioJornal14(per,sal,x.inicio,x.horas,hf,c.auxilio,rec,ordDia);
  const normal=con(0),festivo=con(x.horas);
  const precio=e[(id==='C3'?'ayu':'rec')+x.horas]||0;
  const ord=tarifa[x.id]||precio,fest=tarifa[x.id+'F']||precio;
  const ofertado=(pct===1||!!ord)&&(pct===0||!!fest);
  const cotOrd=ord||normal.sugerido,cotFest=fest||festivo.sugerido;
  const efectivo=cotOrd*(1-pct)+cotFest*pct,estimado=normal.sugerido*(1-pct)+festivo.sugerido*pct;
  const minimo=con(0,per.smmlv,0).costo*(1-pct)+con(x.horas,per.smmlv,0).costo*pct;
  const individual=!!(tarifa[x.id]||tarifa[x.id+'F']);
  const cubre=(!tarifa[x.id]||pct===1||ord>=con(0,per.smmlv,0).costo)&&
              (!tarifa[x.id+'F']||pct===0||fest>=con(x.horas,per.smmlv,0).costo);
  return {...x,normal,festivo,margen,ord,fest,estimado,efectivo,ofertado,cubre,individual,minimo,
   soloInicio:normal.manana?con(x.horas-normal.manana):null,soloFinal:normal.manana?con(normal.manana):null};
 });
}
export function vincular14(e:any,key:'C3'|'C16',op:any,filas:ReturnType<typeof guia14>){
 const fr=filas.filter(x=>x.horas===op.hTurno);
 const avg=(campo:'efectivo'|'estimado'|'minimo')=>fr.reduce((n,r)=>n+r[campo],0)/fr.length;
 const jornal=avg('efectivo'), jornalMinimo=Math.ceil(avg('minimo'));
 const jornalCotizado=fr.every(r=>r.ofertado);
 const jornalApto=jornal>=jornalMinimo&&fr.every(r=>r.cubre);
 const costoTercero=op.jornales*jornal;
 const eleccion=key==='C3'?e.vinculoAyu:e.vinculoRec;
 const oferta=jornalCotizado&&jornalApto;
 const externo=eleccion==='Tercero'||(eleccion==='Auto'&&oferta&&costoTercero<op.costoPropio);
 return {...op,jornal,jornalMinimo,jornalCotizado,jornalApto,jornalSugerido:avg('estimado'),costoTercero,
  ahorroTercero:op.costoPropio-costoTercero,externo,costo:externo?costoTercero:op.costoPropio,
  admisible:!externo||oferta,aprobable:op.aprobable&&(!externo||oferta),
  proveedor:externo?e.proveedoresApoyo?.[key]||'':'',eleccion,
  porTurno:fr.map(r=>({id:r.id,turno:r.nombre,ord:r.ord||r.normal.sugerido,fest:r.fest||r.festivo.sugerido,
    valor:r.efectivo,ofertado:r.ofertado,costo:op.puestos*op.dias*r.efectivo}))};
}
