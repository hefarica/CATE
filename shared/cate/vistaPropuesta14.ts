/** Controles de prefactibilidad en Nuevo proyecto y resumen del frente. */
export function entradaTrenes14(e:any,h:any){
 const {col,grid,inp,sel,ayuda,idsFrentes}=h;
 function ajustes(id:string){
  const prefijo=id?'frentes.'+id+'.trenes.':'trenes.';
  const hereda=id?e.trenes??{}:{};
  const valor=(k:string,d:any)=>hereda[k]??d;
  const campo=(k:string,t:string,d:any)=>inp(prefijo+k,t,valor(k,d));
  const avances=(k:string,t:string)=>sel(prefijo+k,t,[['',id?'Heredar':'Optimizar'],...Array.from({length:9},(_,i)=>[i,i===0?'Sin avance':String(i)])]);
  const lista=id?[['','Heredar del proyecto']]:[];
  return grid(sel(prefijo+'activo',id?'Trenes de '+id:'Armado del tren cañero',[...lista,[0,'Perfil de transporte sin avances'],[1,'Optimizar por frente']])+
   campo('patio','Descargue en ingenio · min',120)+campo('alce','Cargue en campo · min',120)+
   campo('acopleI','Cambio en ingenio · min',40)+campo('acopleA','Cambio en campo · min',40)+
   campo('bahiasI','Puestos de descargue',1)+campo('bahiasA','Puestos de cargue',1)+
   campo('vc','Velocidad cargado · km/h',e.ajustes?.velKmh??30)+campo('vv','Velocidad vacío · km/h',e.ajustes?.velKmh??30)+
   campo('rinde','Rendimiento vial · km/gal',4.126)+campo('topeVia','Máx. vagones por tren',5)+campo('tope','Tope neto · t (0 sin tope)',0)+
   avances('campo','Avances en alce por ruta')+avances('ingenio','Vacíos en ingenio por ruta'))+
   ayuda('Adicionales solo si los pagás por fuera del paquete. El apoyo fijo se cobra una vez por frente con avance. El intercambio se cobra por viaje en cada extremo con avance.')+
   grid(campo('peaje','Peajes por ciclo · COP',0)+campo('intercambio','Por cambio de tren · COP',0)+
   campo('mensualA','Apoyo de alce · COP/mes',0)+campo('mensualI','Apoyo de ingenio · COP/mes',0));
 }
 return '<section><div class="row split"><h3><span class="ico">4</span>Trenes cañeros</h3><span class="ey">'+
  (e.trenes?.activo?'Optimización activa':'Perfil configurado')+'</span></div>'+
  ayuda('El avance en campo queda llenándose mientras las mulas están fuera. En el ingenio, un conjunto vacío permite salir antes del descargue. Si no hay juego disponible, el motor suma la espera.')+
  ayuda('Al generar, CATE combina mulas, vagones y avances por frente. Compara la cuota diaria y el costo del período. Podés ajustar los tiempos antes de simular.')+
  col('Tiempos, vagones y avances',ajustes('')+
   ayuda('Con detalle por vía se usan su carga, vagones, velocidades y consumo. Los tiempos de servicio y cambios se definen aquí. En perfil simple se usa el catálogo y rendimiento vial. ACPM de referencia $11.763/gal. Ajustá el precio en Equipos y confirmá el permiso de cada corredor.')+
   idsFrentes().map((id:string)=>col('Ajustes de '+id,ajustes(id),'auto'+id)).join(''),'trenes14')+'</section>';
}

export function propuestaTrenes14(f:any,h:any){
 const {n,cop,nota,ayuda,titulo,tabla,btn,col,esc}=h,t=f.trenes;
 if(!t)return '<div class="row split">'+ayuda('El diseño usa su perfil de transporte sin avances.')+btn('optimizarTrenes','Optimizar trenes de '+f.id,false,'main')+'</div>';
 const b=t.alternativas[0],v=f.equipos.find((x:any)=>x.tipo==='Vagón cañero');
 const trenes=b.mulas+t.campo+t.ingenio;
 const kpi=(et:string,num:string,det:string)=>'<div style="min-width:105px"><span class="ey">'+et+'</span><div style="font-size:22px;line-height:1.5;font-weight:750">'+num+'</div><span class="help">'+det+'</span></div>';
 const dif=t.con&&t.sin&&t.con.completo&&t.sin.completo?t.sin.costo-t.con.costo:null;
 const alerta=f.rutas.some((r:any)=>r.vial.tren14.servicioIngenio>=60||r.vial.tren14.patio>=60);
 const recomendacion=!b.completo?'La flota no sostiene la meta. Revisá la capacidad de alce, descarga, equipos fijados y horas útiles.':
  dif==null?(t.ingenio?'El plan usa un conjunto vacío para recortar la espera en el ingenio.':'El despacho usa los conjuntos de las mulas y los avances en campo que figuran arriba.'):
  Math.abs(dif)<.01?'Con y sin vacío el costo es igual. Se priorizan menos cabezotes y después menos vagones.':
  (dif>0?'Con avance en ingenio ahorrás ':'Sin avance en ingenio ahorrás ')+cop(Math.abs(dif))+' por período al comparar los dos mejores planes que cubren la cuota.';
 const sinCampo=t.alternativas.find((x:any)=>!x.campo&&x.completo),conCampo=t.alternativas.find((x:any)=>x.campo&&x.completo);
 const soloCampo=sinCampo&&conCampo?sinCampo.costo-conCampo.costo:null;
 const campo=soloCampo===null?'':Math.abs(soloCampo)<.01?'Los mejores planes completos con y sin avance en el frente empatan.':
  (soloCampo>0?'Con avance en el frente ahorrás ':'Sin avance en el frente ahorrás ')+cop(Math.abs(soloCampo))+' por período entre los mejores planes que cubren la cuota.';
 const familias=(t.comparativa??[]).map((x:any)=>[x.campo?(x.ingenio?'Ambos extremos':'Solo frente'):(x.ingenio?'Solo ingenio':'Sin avances'),x.mulas,x.campo,x.ingenio,x.vagones,n(x.alceMin,1),n(x.patioMin,1),n(x.cicloMin,1),n(x.tDia,1),cop(x.costo),cop(x.piso,2),x.completo?'Cubre':'Déficit']);
 const inventario=trenes*t.unidades;
 const filas=(t.planAvance??[]).map((x:any)=>[esc(x.nombre),x.mulas,x.alce,x.ingenio,x.juegos,x.vagones,n(x.capacidad,1),n(x.autonomia,0),n(x.tiempo,1),n(x.toneladas,1)]);
 const fila=(z:any)=>[z.mulas,z.campo,z.ingenio,z.vagones,esc(z.denominacion),z.viajes,n(z.tDia,1),n(z.conductores),cop(z.transporte),cop(z.costo),cop(z.piso,2),z.completo?'Cubre':'Déficit'];
 return '<section style="background:#fcfdf8;border:1px solid #bdcdbf;border-top:3px solid #297453;padding:16px 19px;border-radius:9px;margin-bottom:16px">'+
  '<div class="row split">'+titulo('Trenes cañeros · '+esc(f.id)+' · '+(b.completo?'flota sugerida':'capacidad insuficiente'))+btn('trenes','Ajustar vagones y permisos')+'</div>'+
  '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(142px,1fr));gap:12px;margin:10px 0 14px">'+
  kpi('Tractomulas',n(b.mulas),n(b.mulas)+' puestos por turno')+kpi('Trenes',n(trenes),n(t.campo)+' en alce · '+n(t.ingenio)+' en ingenio')+
  kpi('Vagones',n(v.unidades),n(t.unidades)+' por juego'+(v.unidades>trenes*t.unidades?' · incluye reserva':''))+
  kpi('Viajes/día · media',n(b.viajes,2),n(b.tDia,1)+' t servidas/día')+
  kpi('Transporte',cop(b.piso,2)+'/t','Piso para la meta')+'</div>'+
  '<b>'+esc(t.codigo)+'</b> &nbsp; '+esc(t.denominacion)+' · hasta '+n(t.toneladas,2)+' t por tren'+(t.nRutas>1?' en la ruta más limitada':'')+
  '<h4 style="margin:15px 0 6px">Plan de avance en el frente y en el ingenio</h4>'+
  '<div style="padding:12px;background:#e6f2e8;border-radius:6px"><b>'+b.mulas+' en ruta + '+t.campo+' en el frente + '+t.ingenio+' en el ingenio = '+trenes+' conjuntos × '+t.unidades+' vagones = '+inventario+' vagones</b><br>'+
  trenes+' semirremolques · '+(inventario-trenes)+' coleros · '+b.mulas+(b.mulas===1?' puesto de conducción por turno':' puestos de conducción por turno')+(inventario>v.unidades?' · Faltan '+(inventario-v.unidades)+' vagones':inventario<v.unidades?' · '+(v.unidades-inventario)+' en reserva':'')+'</div>'+
  ayuda('El frente llena los juegos disponibles mientras las mulas viajan. La mula que vuelve deja el vacío y engancha un conjunto cargado. En el ingenio hace el cambio inverso. Si el juego todavía no está listo, espera.')+
  (f.flota.programa?ayuda('Los conjuntos acompañan al frente y rotan en el ingenio. Las cantidades de arriba cubren todos los municipios seleccionados.'):tabla('Municipio|En ruta|Frente|Ingenio|Conjuntos|Vagones|Reserva de cargue t|Autonomía min|Sin mula min/día|Cargadas sin mula t/día',filas)+
  ayuda('La autonomía parte de juegos de avance vacíos y bahías libres. Las dos últimas columnas miden el cargue simulado sin ninguna mula presente en el alce de esa ruta. Las toneladas ya hacen parte del plan. Un cero puede indicar que siempre hubo una mula mientras se cargaba.'))+
  (campo?nota(campo+' Las comparaciones de cada extremo pueden incluir el mismo ahorro.'): '')+
  nota((alerta?'<b>Revisión de patio · 60 min o más</b><br>':'')+recomendacion)+
  (f.flota.programa?tabla('Origen|Km ida|Vacío min|Cargado min|Ciclo base min|Espera media min|Días con caña|Viajes período|Toneladas',f.rutas.map((r:any)=>[esc(r.nombre),n(r.km,2),n(r.vial.tren14.vuelta,1),n(r.vial.tren14.ida,1),n(r.ciclo*60,1),n(r.colaMin,1),n(r.diasRuta),n(r.viajesPeriodo),n(r.tServidas*f.flota.programa.dias.length,1)])):tabla('Municipio|Km ida|Cargue y cambio|Cargado|Patio y cambio|Vacío|Ciclo|Mulas|Avance alce|Avance ingenio|Viajes/día|t/día',f.rutas.map((r:any)=>{
    const z=r.vial.tren14;
    return [esc(r.nombre),n(r.km,1),n(z.alce,0)+' min',n(z.ida,0)+' min',n(z.patio,0)+' min',n(z.vuelta,0)+' min',n(r.ciclo,2)+' h',r.tractos,z.a,z.i,r.viajes,n(r.tServidas,1)];})))+
  (v.paq.patioFijo||v.paq.patioVariable?ayuda('Apoyo fijo '+cop(v.paq.patioFijo)+' · peajes y cambios '+cop(v.paq.patioVariable)+' antes de gastos generales.'):'')+
  ayuda('Cada avance agrega un conjunto de vagones sin sumar conductor. Los tiempos incluyen las esperas simuladas. El costo incluye los paquetes y la dotación del frente.')+
  '<div style="margin:10px 0;color:'+(t.permitida?'#195437':'#905313')+'"><b>'+(t.permitida?'Documentación declarada para las rutas':'Prefactibilidad · falta validar permiso, pesos y dimensiones por corredor')+'</b></div>'+
  (familias.length>1?titulo('Mejor configuración por tipo de avance')+tabla('Ubicación|Mulas|Frente|Ingenio|Vagones|Alce min|Ingenio min|Ciclo min|t/día|Frente COP|Piso transporte COP/t|Cuota',familias,(_:any,j:number)=>t.comparativa[j].costo===b.costo&&t.comparativa[j].campo===b.campo&&t.comparativa[j].ingenio===b.ingenio)+ayuda('Los tiempos de la mula incluyen enganche y colas a plena capacidad. El servicio del vagón sigue hasta terminar el cargue o el descargue.'): '')+
  col('Comparar con y sin avances · '+n(t.explorados)+' configuraciones',ayuda('Finalistas ordenados por cumplimiento, volumen realizable y costo del frente. Se aplica una combinación común de vagones, con flota dedicada por municipio.')+
   tabla('Mulas|Alce|Ingenio|Vagones|Armado por tren|Viajes/día|t/día|Conductores|Transporte COP|Frente COP|Piso COP/t|Cuota',t.alternativas.map(fila),(_:any,j:number)=>j===0),'compararTrenes')+'</section>';
}
