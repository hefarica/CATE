/** Calendario civil de Colombia. El día operativo va de las 06 a las 06.
 * La fracción después de medianoche conserva la fecha civil del recargo.
 * Ley 51 de 1983, CST 160, 161, 168 y 179, leyes 2101 y 2466.
 */
const dia=86400000;
const iso=(ms:number)=>new Date(ms).toISOString().slice(0,10);
export function festivos14(y:number) {
 const dias=new Map<string,string>();
 const agregar=(ms:number,n:string,alLunes=false)=>{
  const k=iso(ms+(alLunes?(8-new Date(ms).getUTCDay())%7:0)*dia);
  dias.set(k,[dias.get(k),n].filter(Boolean).join(' + '));
 };
 const fijos:[number,number,string,boolean?][]=[
  [1,1,'Año Nuevo'],[1,6,'Reyes',true],[3,19,'San José',true],[5,1,'Trabajo'],
  [6,29,'San Pedro y San Pablo',true],[7,20,'Independencia'],[8,7,'Boyacá'],
  [8,15,'Asunción',true],[10,12,'Diversidad',true],[11,1,'Todos los Santos',true],
  [11,11,'Cartagena',true],[12,8,'Inmaculada'],[12,25,'Navidad']
 ];
 for(const [m,d,n,l] of fijos)agregar(Date.UTC(y,m-1,d),n,!!l);
 // Pascua gregoriana, algoritmo de Meeus, Jones y Butcher.
 const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4;
 const g=Math.floor((b-Math.floor((b+8)/25)+1)/3),h=(19*a+b-d-g+15)%30;
 const l=(32+2*e+2*Math.floor(c/4)-h-c%4)%7,m=Math.floor((a+11*h+22*l)/451);
 const n=h+l-7*m+114,pascua=Date.UTC(y,Math.floor(n/31)-1,n%31+1);
 for(const [offset,nombre] of [[-3,'Jueves Santo'],[-2,'Viernes Santo'],[43,'Ascensión'],[64,'Corpus Christi'],[71,'Sagrado Corazón']] as const)
  agregar(pascua+offset*dia,nombre);
 return dias;
}
export function calendario14(e:any){
 if(!e.mesJornal)return null;
 if(!/^20(?:2[6-9]|[3-9]\d)-(0[1-9]|1[0-2])$/.test(e.mesJornal))throw Error('Elegí un mes desde enero de 2026.');
 const [y,m]=e.mesJornal.split('-').map(Number),lim=new Date(Date.UTC(y,m,0)).getUTCDate();
 const dias=Number(e.dias),rest=e.descansoJornal??0;
 if(!Number.isInteger(rest)||rest<0||rest>6)throw Error('Revisá el día de descanso.');
 if(dias>lim)throw Error('El mes tiene '+lim+' días. Seleccioná las fechas activas.');
 const elegidos:number[]=e.diasJornal??Array.from({length:dias},(_,k)=>k+1);
 if(!Array.isArray(elegidos)||new Set(elegidos).size!==dias||elegidos.length!==dias||
   elegidos.some(v=>!Number.isInteger(v)||v<1||v>lim))throw Error('Las fechas activas deben corresponder a los días con caña del mes.');
 const fs=new Map([...festivos14(y),...festivos14(y+1)]);
 const diasMes=Array.from({length:lim+1},(_,i)=>{
  const t=Date.UTC(y,m-1,i+1),fecha=iso(t),sem=new Date(t).getUTCDay();
  const feriado=fs.get(fecha)||'',des=sem===rest;
  const divisor=e.ajustes?.horasOrdinariasMes??(fecha<'2026-07-15'?220:210);
  const recargo=e.ajustes?.dominicalFestivo??(fecha<'2026-07-01'?.8:fecha<'2027-07-01'?.9:1);
  return {fecha,n:i+1,sem,feriado,des,f:des||!!feriado,divisor,recargo,activo:i<lim&&elegidos.includes(i+1)};
 });
 const activos=diasMes.filter(z=>z.activo);
 return {mes:e.mesJornal,lim,diasMes,activos,auto:e.diasJornal==null,descanso:rest};
}
// Agrupa turnos idénticos sin perder las dos fechas, el divisor ni el recargo de cada tramo.
export function distribuir14(cal:any,fr:any,pct:number){
 if(!cal)return [];
 const grupos=new Map<string,any>();
 for(const a of cal.activos){
  const cruza=fr.inicio+fr.horas>24,b=cruza?cal.diasMes[a.n]:a;
  const clase=a.f?(b.f?'Festivo completo':'Festivo hasta 00 h'):(b.f?'Festivo desde 00 h':'Hábil');
  const k=[clase,a.divisor,b.divisor,a.recargo,b.recargo].join('/');
  if(!grupos.has(k))grupos.set(k,{clase,a,b,veces:0,fechas:[]});
  const r=grupos.get(k);r.veces++;r.fechas.push(a.fecha);
 }
 return Array.from(grupos.values()).sort((a,b)=>Number(a.a.f)+Number(a.b.f)-Number(b.a.f)-Number(b.b.f));
}
export function periodoCivil14(e:any,base:any) {
 const cal=calendario14(e);
 if(!cal||!cal.activos.length)return {...base,...e.ajustes};
 const a=cal.activos[0];
 return {...base,...e.ajustes,calCATE:cal,horasOrdinariasMes:a.divisor,dominicalFestivo:a.recargo,
  pctDominicalFestivo:cal.activos.reduce((s,r)=>s+(r.f?18:0)+(cal.diasMes[r.n].f?6:0),0)/(24*cal.activos.length)};
}
// Factores medios por hora de cobertura, relativos a la base del primer día.
// La suma salarial ordinaria de planta se sigue causando por días pagados.
export function factores14(cal:any,inicio:number,horas:number,turnos:number,ord:number,divisor:number){
 let fest=0,hf=0,n=0,ed=0,en=0;
 for(const a of cal.activos){
  for(let j=0;j<horas*turnos;j++){
   const t=inicio+j,h=t%24,noct=h>=19||h<6,x=t>=24?cal.diasMes[a.n]:a;
   const w=divisor/x.divisor;
   if(x.f){fest+=w*x.recargo;hf++;}
   if(j%horas<ord){if(noct)n+=w;}else if(noct)en+=w;else ed+=w;
  }
 }
 const k=cal.activos.length;
 return {fest:fest/(k*horas*turnos),hf:hf/k,n:n/k,ed:ed/k,en:en/k};
}
