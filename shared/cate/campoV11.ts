/** Capacidad Frentes V11, ESCENARIO 128–176 y ESCENARIO F9 125–177.
 * Las referencias son editables. El tonelaje de la composición seleccionada
 * prevalece sobre el promedio del libro. No supone que un vagón sea un tractor. */
export function baseCampo11(mes:string){
 const m=Number(mes?.slice(5,7))||1;
 return {alce12:18.4,alce20:21.4,carga:7.5,llenado:18,descarga:5,km:.5,velocidad:4.1,
   enganche:[4,5,10,11].includes(m)?10:5,llenadoCad:20.5,
   frecuencia:[4,5,6,9,10,11].includes(m)?3:2.5};
}
export type BaseCampo11=ReturnType<typeof baseCampo11>;
export function validarCampo11(x:Partial<BaseCampo11>){
 for(const [k,v] of Object.entries(x)){
  const cero=['enganche','km','descarga'].includes(k);
  if(!Object.hasOwn(baseCampo11(''),k)||!Number.isFinite(v)||v<(cero?0:.001)||v>1000)
   throw Error('Revisá el parámetro de campo '+k+'.');
 }
}
export function tiemposCampo11(c:BaseCampo11,n12:number,n20:number,peso:number){
 const n=n12+n20;
 if(!(n>0&&peso>0))throw Error('Revisá la configuración de los vagones y su peso neto.');
 const alce=n12*c.alce12+n20*c.alce20,traslado=120*c.km/c.velocidad;
 const manual=(c.enganche+c.llenadoCad+traslado)*c.frecuencia;
 const mecanico=c.llenado+c.descarga+traslado;
 // J171 F9 mezcla horas de recorrido con minutos y duplica el conjunto.
 // Se expone para conciliación. La proyección tiene una ida, una vuelta,
 // un llenado y una descarga por autovolteo.
 const historico=2*(c.km/c.velocidad+c.llenado*peso/(n*c.carga)+c.descarga);
 return {n12,n20,peso,traslado,alce,manual,mecanico,historico,
  alceTH:peso*60/alce,manualTH:peso*60/manual,cosechaTH:c.carga*60/c.llenado,
  mecanicoTH:c.carga*60/mecanico,literalTH:peso/n*60/historico};
}

export function perfilCampo11(e:any,ciclos:any){
 const c:BaseCampo11={...baseCampo11(e.mesJornal),...e.campoV11};
 const manual=e.modo==='Manual', tren=ciclos?.propuesta;
 const nombres:string[]=tren?.denominacion?.split(' + ')??[];
 const hd=(s:string)=>s.replace(/[^0-9]/g,'');
 const conocidos=nombres.length>0&&nombres.every(s=>['12000','20000'].includes(hd(s)));
 const n12=conocidos?nombres.filter(s=>hd(s)==='12000').length:manual?2.91:0;
 const n20=conocidos?nombres.length-n12:manual?1.63:4;
 const peso=conocidos?tren.toneladas:manual?n12*11.441554993908069+n20*15.32816667580216:80;
 const valores=tiemposCampo11(c,n12,n20,peso);
 const motores:Record<string,any>={};
 const metodo=e.metodoCampo==='Ciclos';
 const ruta=conocidos?'Tren seleccionado':'Mezcla histórica de referencia';
 const perfil=(tipo:string,ritmo:number,carga:number,minutos:number,detalle:string)=>{
  const a=e.rendimientos[tipo]??{};
  const origen=a.minutos?'Ciclo medido':a.rendimiento!=null||e.equipos[tipo]?.rendTH!=null?'Rendimiento ingresado':metodo?'Ciclos V11':'Ficha del equipo';
  const aplica=origen==='Ciclos V11';
  motores[tipo]={...a,origen,...(aplica?{rendimiento:ritmo,carga,minutos,detalle}:{})};
  if(a.paradas!=null)motores[tipo].netas=(a.horas??e.horas)-a.paradas;
 };
 const fmt=(n:number)=>String(+n.toFixed(3)).replace('.',',');
 if(manual){
  perfil('Alzadora',valores.alceTH,peso,valores.alce,ruta+' · '+fmt(n12)+' HD 12.000 × '+fmt(c.alce12)+' min + '+fmt(n20)+' HD 20.000 × '+fmt(c.alce20)+' min');
  perfil('Tractor cadeneo',valores.manualTH,peso,valores.manual,ruta+' · ('+fmt(c.enganche)+' min de enganche + '+fmt(c.llenadoCad)+' de llenado + '+fmt(valores.traslado)+' de recorrido) × '+fmt(c.frecuencia)+' maniobras');
 }else{
  perfil('Cosechadora',valores.cosechaTH,c.carga,c.llenado,'Llenado del autovolteo · '+fmt(c.carga)+' t en '+fmt(c.llenado)+' min');
  perfil('Tractor cadeneo',valores.mecanicoTH,c.carga,valores.mecanico,
    fmt(c.llenado)+' min de llenado + '+fmt(c.descarga)+' de descarga + '+fmt(valores.traslado)+' de ida y vuelta · F9 original '+fmt(valores.literalTH)+' t/h, solo para contraste');
 }
 return motores;
}
