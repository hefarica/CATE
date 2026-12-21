/** Servicio de corte. Los porcentajes representan toneladas, no jornadas ni ingresos.
 * Maestro CATE y CATE-Multifrente-V12, 10_PARAMETROS!E6:H12. COP por tonelada.
 */
export interface TipoCorte14 { nombre:string; tarifa:number; porcentaje:number }
export interface Corte14 {
  vinculo:'Propio'|'Tercero';
  fuente:'Referencia'|'Ingresar';
  tipos:TipoCorte14[];
}
export function referenciaCorte14():Corte14 {
  return {vinculo:'Tercero',fuente:'Referencia',tipos:[
    {nombre:'Quemada ordinaria',tarifa:30392,porcentaje:70},
    {nombre:'Verde ordinaria · sin quemar',tarifa:33157.672,porcentaje:14},
    {nombre:'Quemada festiva',tarifa:41971.352,porcentaje:8},
    {nombre:'Verde festiva · sin quemar',tarifa:45223.296,porcentaje:8}
  ]};
}
export function calcularCorte14(config:Corte14|undefined,toneladas:number,dias:number) {
  if(!Number.isFinite(toneladas)||toneladas<0||!Number.isInteger(dias)||dias<1)throw Error('Revisá el volumen y los días con caña.');
  // Los planes anteriores se diseñaron con el cargo de planta C5.
  if(config===undefined||config?.vinculo==='Propio')return null;
  if(config?.vinculo!=='Tercero'||!['Referencia','Ingresar'].includes(config.fuente))
    throw Error('Elegí el vínculo y la fuente del corte manual.');
  const base=referenciaCorte14().tipos, referencia=config.fuente==='Referencia';
  if(!Array.isArray(config.tipos)||!config.tipos.length||(referencia&&config.tipos.length!==base.length))
    throw Error('Revisá las modalidades del corte manual.');
  const vistos=new Set<string>();
  let total=0;
  const tipos=config.tipos.map((t,i)=>{
    const nombre=typeof t?.nombre==='string'?t.nombre.trim().replace(/\s+/g,' '):'';
    const key=nombre.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    if(!key||nombre.length>100||vistos.has(key))throw Error('Cada tipo de corte necesita un nombre único de hasta 100 caracteres.');
    vistos.add(key);
    const {tarifa,porcentaje}=t;
    if(referencia&&(tarifa!==base[i].tarifa||nombre!==base[i].nombre))
      throw Error('Restablecé las tarifas de referencia o elegí ingresar tarifas.');
    if(!Number.isFinite(tarifa)||tarifa<=0||tarifa>1e9)
      throw Error('Ingresá una tarifa positiva en COP/t para '+nombre+'.');
    if(!Number.isFinite(porcentaje)||porcentaje<0||porcentaje>100)
      throw Error('Ingresá la participación de '+nombre+' entre 0 y 100 %.');
    total+=porcentaje;
    const participacion=porcentaje/100;
    return {nombre,tarifa,porcentaje,aporte:tarifa*participacion,
      toneladasDia:toneladas/dias*participacion,toneladas:toneladas*participacion,
      costoDia:toneladas/dias*participacion*tarifa,costo:toneladas*participacion*tarifa};
  });
  if(Math.abs(total-100)>1e-9)
    throw Error('La participación del corte manual debe sumar 100 %. Llevás '+Number(total.toFixed(8)).toLocaleString('es-CO',{maximumFractionDigits:8})+' %.');
  const tarifaPonderada=tipos.reduce((s,t)=>s+t.aporte,0);
  const costo=tarifaPonderada*toneladas;
  return {fuente:config.fuente,vinculo:config.vinculo,tipos,tarifaPonderada,toneladas,toneladasDia:toneladas/dias,costo,costoDia:costo/dias,dias};
}
