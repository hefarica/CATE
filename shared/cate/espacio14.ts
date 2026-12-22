import { MUNICIPIOS, INGENIOS_UBICACIONES } from './ubicacion';

// El usuario conserva su alias. Los datos operativos siempre se leen del borrador.
export function alias14(e:any){
 if(e.aliasProyecto!=null)return String(e.aliasProyecto).trim().slice(0,100);
 const t=String(e.nombre||'').trim();
 if(/^(Proyecto de cosecha|Nuevo frente de cosecha|Alce · Miranda a INCAUCA|Cobertura vial de 24 horas)$/i.test(t))return '';
 if(/t(?:oneladas?)?\s*\/\s*d[ií]a|^F\d+\s*·\s*.+·/i.test(t))return t.includes(' | ')?t.split(' | ')[0].slice(0,100):'';
 return t.slice(0,100);
}
export function nombreProyecto14(e:any){
 const cantidad=Number.isInteger(e.numero)&&e.numero>0&&e.numero<=1000?e.numero:1;
 const partes=Array.from({length:cantidad},(_,i)=>e.frentes?.['F'+(i+1)]||{});
 const pueblos=new Set(partes.flatMap(x=>x.municipios||e.municipios||[]));
 const sitios=MUNICIPIOS.filter(m=>pueblos.has(m.id)).map(m=>m.nombre);
 const desde=sitios.slice(0,3).join(', ')+(sitios.length>3?' +'+(sitios.length-3):'');
 const modos=Array.from(new Set(partes.map(x=>x.modo||e.modo)));
 const ingenio=INGENIOS_UBICACIONES.find(i=>i.id===e.ingenio)?.nombre;
 const valor=(n:number)=>Number.isFinite(n)?n.toLocaleString('es-CO',{maximumFractionDigits:6}):'—';
 const alias=alias14(e);
 return (alias?alias+' | ':'')+[cantidad===1?'F1':cantidad+' frentes',desde||'Sin municipio',ingenio||'Sin ingenio',
  (modos.length===1?modos[0]:'Mixto')+' '+valor(e.t)+' t/día',valor(e.meta==null?NaN:e.meta*100)+' %'].join(' · ');
}
export function tituloEspacio14(s:any){
 const e=s.z?.proyecto13?.entrada;
 return e&&(s.name===e.nombre||/t\s*\/\s*d[ií]a/i.test(s.name))?nombreProyecto14(e):s.name;
}

const reales=['Entrada','Jornadas','Bitacora','Servicios','Costos','Caja'];
export function infoEspacio14(s:any){
 const registros=reales.reduce((n,k)=>n+(s.z[k]?.length||0),0);
 const existe=!s.inicial||registros>0||!!s.z.proyecto13||['Frentes','Ingenios','Equipos','Apoyos','Rutas'].some(k=>s.z[k]?.length);
 return {existe,nombre:s.name,registros,aprobaciones:Object.keys(s.approved||{}).length};
}
// Se prepara una copia antes de reemplazar un solo índice. Nunca se mezclan
// tarifas, flotas o autorizaciones de la simulación anterior con la nueva.
export function reemplazo14(anterior:any,nuevo:any){
 const z=nuevo.z,ids=new Set(z.Frentes.map((v:any)=>v.id));
 for(const k of reales){
  const datos=anterior.z[k]||[];
  if(datos.some((v:any)=>v.frente&&!ids.has(v.frente)&&anterior.z.Frentes.some((f:any)=>f.id===v.frente)))
    throw Error('Hay registros de '+k+' en un frente que desaparecería. Conservá ese frente o creá un espacio aparte.');
  z[k]=structuredClone(datos);
 }
 const hist=[...anterior.hist];
 for(const h of Object.values(anterior.approved||{})){
  if(!hist.some(x=>JSON.stringify(h)===JSON.stringify(x)))hist.unshift(h);
 }
 const previo=anterior.z.proyecto13;
 const nombre=nombreProyecto14(z.proyecto13.entrada);
 return {...nuevo,name:nombre,hist,approved:{},anterior:{
   nombre:anterior.name,entrada:previo?.entrada,datos14:previo?.datos14,
   maestra:Object.fromEntries(['Periodo','Ingenios','Rutas','Frentes','Equipos','Apoyos'].map(k=>[k,anterior.z[k]]))
 }};
}
