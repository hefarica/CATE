/** Fletes de venta, separados de la tarifa de máquina y del alquiler P10.
 * M Rangos!Q8:S36 y L35:M37, 13_FUENTE_TRANSPORTE!A6:B14, libro CATE V12.
 * La curva de costos internos de la columna C no es una segunda factura.
 */
const integral = [11528,11528,12415,14136,15866,16959,18059,19214,20377,21561,22753,23980,25213,26403,28079,29600,31158,32933,34128,36073,38129,40304,42600,45028,47595,50308,53176,56207,59410];
const fuente = [10819.54206227946,11925.49993381928,12559.81552691265,14056.02305516732,14142.87006181921,14930.06529050723,15816.42921267189,15890.07734870852,15956.1230965091];
const modal = [[26422,16700],[27614,17892],[28841,19119]];
export function bandas14(tabla:string,modo:string) {
  if(tabla==='CATE')return fuente.map((tarifa,j)=>({
    desde:j?10+j*5+.01:.01,hasta:15+j*5,tarifa,fuente:'13_FUENTE_TRANSPORTE · B'+(6+j)
  }));
  if(!['Integral','Modal'].includes(tabla))throw Error('Revisá la tabla de transporte.');
  return integral.map((v,j)=>{
    const m=tabla==='Modal'&&j>=9&&j<=11;
    const man=modo==='Manual';
    return {desde:j?5+5*j+.01:1,hasta:10+5*j,tarifa:m?modal[j-9][man?0:1]:v,
      fuente:m?'M Rangos · '+(man?'L':'M')+(35+j-9):'M Rangos · S'+(8+j)};
  });
}
export function banda14(bandas:ReturnType<typeof bandas14>,km:number) {
  // Los extremos del anexo están expresados a centésimas. No redondear el ciclo.
  const k=Math.round(km*100+1e-9)/100;
  return bandas.find(b=>k>=b.desde&&k<=b.hasta)??null;
}
export function fletes14(e:any,rutas:{nombre:string,km:number,tDia:number,tServidas:number}[],fijo:number,porKm:number) {
  const tabla=e.fleteTabla??'Integral',criterio=e.fleteCalculo??'Lineal';
  if(!['Municipios','Promedio','Lineal'].includes(criterio))throw Error('Revisá el método de flete.');
  const bandas=bandas14(tabla,e.modo);
  const peso=rutas.reduce((s,r)=>s+r.tDia,0),servidas=rutas.reduce((s,r)=>s+r.tServidas,0);
  const filas=rutas.map(r=>{
    const proporcion=servidas>0?r.tServidas/servidas:r.tDia/peso;
    const banda=banda14(bandas,r.km);
    const toneladas=r.tServidas*e.dias;
    const tarifa=banda?.tarifa??null;
    return {nombre:r.nombre,km:r.km,proporcion,banda,tarifa,toneladas,toneladasDia:r.tServidas,
      importe:tarifa==null?null:toneladas*tarifa};
  });
  const km=filas.reduce((s,r)=>s+r.proporcion*r.km,0);
  const promedio=banda14(bandas,km);
  const faltan=filas.filter(r=>!r.banda);
  const ponderada=faltan.length?null:filas.reduce((s,r)=>s+r.proporcion*r.tarifa!,0);
  if(criterio!=='Lineal'&&(faltan.length||!promedio)){
    throw Error('Flete fuera de tabla en '+(faltan.map(r=>r.nombre+' ('+r.km.toFixed(2)+' km)').join(', ')||'la distancia media')+
      '. Revisá los kilómetros o elegí otra tabla o un flete pactado. No se extrapolan tramos.');
  }
  const lineal=fijo+km*porKm;
  const activa=criterio==='Promedio'?promedio!.tarifa:criterio==='Municipios'?ponderada!:lineal;
  const toneladas=servidas*e.dias;
  return {tabla,criterio,km,promedio,ponderada,lineal,activa,toneladas,total:activa*toneladas,
    diferencia:promedio&&ponderada!=null?(ponderada-promedio.tarifa)*toneladas:null,
    filas:filas.map(r=>{
      const aplicada=criterio==='Lineal'?fijo+r.km*porKm:criterio==='Promedio'?activa:r.tarifa!;
      return {...r,aplicada,total:aplicada*r.toneladas};
    })};
}
/** Distancias zonales documentadas en M Rangos!B35:C38, solo a Manuelita.
 * Una medición vial del usuario prevalece. Los proyectos lineales previos
 * conservan sus estimaciones anteriores al volver a abrirse.
 */
export function ruta14(e:any,id:string,estimada:number){
  const anexo:Record<string,number>={'cauca-puerto-tejada':50.2,'cauca-villa-rica':57.8,'cauca-guachene':63.5,'cauca-padilla':65.5};
  if(e.km?.[id]!=null)return {km:e.km[id],origen:'Ingresada'};
  if(e.ingenio==='MANUELITA'&&e.fleteCalculo&&e.fleteCalculo!=='Lineal'&&anexo[id])
    return {km:anexo[id],origen:'M Rangos · Manuelita'};
  return {km:estimada,origen:'Estimada'};
}
