import { tomarTren14 } from './proyectoTrenes14';
import { baseTren14,listaTren14,codigoTren14,cargaJuego14,diagnosticoTren14,casoTren14,normaTren14,firmaTren14,validarTren14,alternativasTren14 } from './trenes14';
import { bandas14,banda14 } from './fletes14';
const hojaTren=`
*{box-sizing:border-box} :host{color:#193c32;display:block;font:14px/1.48 system-ui,"Segoe UI",sans-serif;--gr:#10503c;--dark:#0e372e;--oro:#f2bd57;--sub:#5c7068;--ln:#dce3da;--p:#f5f6ef;font-variant-numeric:tabular-nums}button,input,select{font:inherit;color:inherit}button{cursor:pointer;background:white;border:1px solid #c6d4c8;border-radius:7px;padding:8px 12px;font-weight:650;font-size:13px}button:hover,button:focus{background:#e5f0e7}button.s{background:#126249;border-color:#126249;color:white}button.am{background:var(--oro);color:#18362b;border-color:var(--oro)}header{padding:16px 25px;color:white;background:var(--dark);display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}header button{color:#173c31}header b{font-size:23px;letter-spacing:-.6px}header small{font:11px ui-monospace,monospace;letter-spacing:1.6px;color:#bbd6c2}nav{display:flex;gap:7px;padding:11px 24px 0;background:white;overflow:auto;border-bottom:1px solid var(--ln)}nav button{border:none;white-space:nowrap;color:#496659;border-radius:0;padding:10px 13px;border-bottom:3px solid transparent}nav button[aria-current=true]{color:#06412d;border-bottom-color:#dd852e}
main{max-width:1740px;margin:auto;display:grid;grid-template-columns:285px minmax(0,1fr);gap:20px;padding:20px}aside,.card{border:1px solid var(--ln);background:white;border-radius:12px;min-width:0}aside{padding:16px;align-self:start}.card{padding:17px 19px;margin-bottom:14px}.hero{border-radius:13px;background:#103f32;color:white;padding:19px;display:grid;gap:15px;grid-template-columns:1fr 1fr 1fr 1fr;margin-bottom:14px}.hero b{font-size:clamp(21px,2.15vw,36px);letter-spacing:-.05em;display:block;line-height:1.32}.hero small{color:#cee0d6}.hero .a{color:#ffd17c}.hero label{color:#d5e8cf}.eye,label,th{letter-spacing:.02em;color:#486459;font-weight:650;font-size:12px}.eye{color:#28715c;font-family:ui-monospace,monospace;letter-spacing:.09em;font-size:11px;text-transform:uppercase}header .eye{color:#ffda8e}.row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.split{justify-content:space-between}.form{display:grid;grid-template-columns:repeat(auto-fit,minmax(128px,1fr));gap:10px}.two{display:grid;grid-template-columns:1fr 1fr;gap:10px}.two>*{min-width:0}label{display:block}input,select{font-size:14px;background:#fffaf0;border:1px solid #dacfaa;color:#123729;border-radius:6px;min-width:0;max-width:100%;width:100%;padding:8px 7px;margin-top:4px}input[type=checkbox]{width:auto}input:focus,select:focus{outline:2px solid #599579}select{appearance:auto}td input{width:80px;margin:0;font-size:13px;padding:6px}td input[type=text]{width:132px}h1,h2,h3,p{margin:0}h2{font-size:19px;letter-spacing:-.027em;margin:2px 0 8px}h3{font-size:15px;margin:8px 0}p,small{font-size:12.5px;color:var(--sub)}p{margin:7px 0 4px}.tip,.warn,.err{padding:12px 14px;background:#e6f2e9;border-radius:8px;font-size:13px;line-height:1.55;margin:10px 0}.warn{background:#fff1d9;color:#7e5016}.err{background:#fdeaeb;color:#982e22}.k{margin:16px 0 8px;padding-top:14px;border-top:1px solid var(--ln)}.scroll{overflow:auto;max-width:100%;max-height:480px}table{border-collapse:separate;border-spacing:0;width:100%;font-size:13px;white-space:nowrap}th,td{text-align:right;padding:9px 10px;border-bottom:1px solid #e4e8e1}td:first-child,th:first-child{text-align:left}th{font-size:11.5px;background:#edf3ec;position:sticky;top:0;z-index:2}tr.hi{background:#e9f4e8;font-weight:700}tbody tr:hover{background:#fbf7e8}.green{color:#0d704a}.red{color:#a33926}.pill{font-size:12px;color:#156346;background:#e7f4e8;border-radius:20px;padding:5px 9px;display:inline-block;font-weight:650}
.flow{display:flex;width:100%;gap:3px;margin:13px 0 6px}.flow span{height:11px}.stages{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;font-size:12px;margin-bottom:11px}.stages b{font-size:17px;display:block}.stages i{width:9px;height:9px;display:inline-block;border-radius:2px;margin-right:5px}.draw{overflow:auto;display:flex;align-items:center;padding:8px 0}.draw svg{width:min(100%,810px);min-width:485px;height:auto;margin:auto;display:block}.chart{display:flex;gap:4px;align-items:end;height:105px;position:relative;padding:0 1px;margin:8px 0}.chart button{background:#328569;flex:1;min-width:4px;padding:0;border-radius:3px 3px 0 0;border:0}.chart .low{background:#c98232}.chart .mark{outline:2px solid #112f22}.chart:after{position:absolute;border-top:1px dashed #172f2d;bottom:var(--line);content:'';width:100%;pointer-events:none}details{margin:10px 0}summary{cursor:pointer;font-size:13px;font-weight:bold;padding:5px 0}a{color:#146550}aside button{padding:6px 9px}#out{min-width:0}.num{font-weight:bold;color:var(--gr)}@media(max-width:1060px){main{grid-template-columns:240px minmax(0,1fr);padding:10px;gap:10px}.hero{grid-template-columns:1fr 1fr}aside{padding:11px}.card{padding:12px}.two{gap:6px}}@media(max-width:780px){main{display:flex;flex-direction:column}aside{width:100%}#out{width:100%}header{padding:12px 15px}nav{padding:5px 7px 0}.stages{grid-template-columns:1fr 1fr}header b{font-size:18px}header button{font-size:12px;padding:6px}.two{gap:10px}.hero{padding:12px}aside .two{grid-template-columns:repeat(auto-fit,minmax(130px,1fr))}}
`;
const esc=(x:any)=>String(x??'').replace(/[<>&"']/g,(k)=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'} as any)[k]);
const n=(x:number,d=0)=>Number.isFinite(x)?x.toLocaleString('es-CO',{minimumFractionDigits:d,maximumFractionDigits:d}):'—';
const cop=(x:number)=>Number.isFinite(x)?'$'+n(x):'—', mm=(x:number)=>'$'+n(x/1e6,2)+' MM';
function reloj(t:number){const m=Math.round(t);return Math.floor(m/60)+' h '+String(m%60).padStart(2,'0');}
function marca(t:number){const m=Math.floor(t+1e-7),dia=Math.floor((m+360)/1440)+1,r=((m+360)%1440+1440)%1440;return 'D'+dia+' · '+String(Math.floor(r/60)).padStart(2,'0')+':'+String(r%60).padStart(2,'0');}
const btn=(id:string,t:string,k='')=>'<button type="button" class="'+k+'" data-a="'+id+'">'+t+'</button>';
const tag=(x:string)=>'<span class="pill">'+x+'</span>';
const card=(t:string,x:string,p='')=>'<section class="card">'+(p?'<div class="eye">'+p+'</div>':'')+'<h2>'+t+'</h2>'+x+'</section>';
const notice=(x:string,k='tip')=>'<div class="'+k+'">'+x+'</div>';
const table=(headers:string[],rows:any[][],hi=-1)=>'<div class="scroll"><table><thead><tr>'+headers.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map((r,k)=>'<tr class="'+(k===hi?'hi':'')+'">'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const signed=(x:number)=>'<b class="'+(x>=0?'green':'red')+'">'+(x>0?'+':'')+mm(x)+'</b>';
function dibujo(c:any,v:number[]){
 const rueda=(a:number)=>'<circle cx="'+a+'" cy="56" r="6" fill="#19372e"/><circle cx="'+a+'" cy="56" r="2.7" fill="#edf0df"/>';
 const carro='<g><path d="M3 51V36L12 19H42V43H79V52Z" fill="#d68b2a"/><path d="M8 36L16 23H31V36Z" fill="#f3f6e9"/><path d="M43 48H86" stroke="#173a2c" stroke-width="4"/>'+rueda(18)+rueda(51)+rueda(67)+'<text x="37" y="81">C3</text></g>';
 return '<div class="draw"><svg role="img" aria-label="Tractomula y composición del tren" viewBox="0 0 '+(88+v.length*113)+' 87"><g font-family="system-ui" font-weight="650" fill="#214b39" font-size="12" text-anchor="middle">'+carro+v.map((k,j)=>{
  const w=c.catalogo[k],e=j?w.r:w.s;
  return '<g transform="translate('+(82+j*113)+' 0)"><path d="M0 48H114" stroke="#628374" stroke-width="3"/><path d="M2 23L11 12L28 19L43 9L68 14L81 7L104 22Z" fill="#9bbe65"/><path d="M1 21H106L100 50H7Z" fill="'+(j?'#267553':'#134a39')+'"/><text x="53" y="40" fill="white">'+esc(w.nombre.slice(0,13))+'</text>'+Array.from({length:e},(_,m)=>rueda(e===1?80:20+62*m/(e-1))).join('')+'<text x="55" y="81">'+(j?'R':'S')+e+' · '+n(cargaJuego14({...c,tope:0,reglas:[]},[k]),1)+' t</text></g>';
 }).join('')+'</g></svg></div>';
}
export function abrirTrenes14(q:any,f:any,api:any,mem:any){
 const contexto=JSON.stringify([f.trenes?.ajustes,f.trenes?.mulas,f.trenes?.campo,f.trenes?.ingenio,f.id,q.entrada.nombre,f.t,f.km,f.modo,f.rutas.map((r:any)=>[r.nombre,r.km]),q.entrada.dias,q.entrada.meta,f.labores.find((l:any)=>l.labor==='Transporte')]);
 const base=baseTren14(q,f);
 if(f.trenes){
  const r=f.rutas[0],z=r.vial.tren14;
  Object.assign(base,f.trenes.ajustes,{mulas:z.m,a:z.a,i:z.i,meta:Math.max(1,r.tDia),
   km:r.km,corredor:r.nombre,vc:r.km/r.vial.hC,vv:r.km/r.vial.hV,precio:f.equipos.find((x:any)=>x.tipo==='Tractomula').eq.precioGal});
 }
 const c:any=structuredClone(mem[contexto]?.datos??base);
 const dialog=document.createElement('dialog');
 dialog.style.cssText='padding:0;border:0;width:100vw;height:100dvh;max-width:100vw;max-height:100dvh;background:#f5f6ef;inset:0;margin:0;overflow:auto;color:#17372b;';
 const box=document.createElement('div');dialog.append(box);
 const root=box.attachShadow({mode:'open'});document.body.append(dialog);
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 let tab=0,dia=1,edit='comun',model:any,diag:any,comparar:any[],costosRuta:any[],optRutas:any[]=[],kmSample:any[],rutaSel=mem[contexto]?.ruta??(f.trenes?0:-1),alerta='',opciones:any[]=[];
 const tabs=['Balance del ciclo','Vagones y trenes','Permisos y mezcla','Comparar flota','Tarifa y rutas','Registro de viajes'];
 const $=(s:string)=>root.getElementById(s)!;
 const valor=(p:string)=>p.split('.').reduce((o,k)=>o[k],c);
 const inp=(p:string,label='',tipo='number',flat=false)=>{
  const v=valor(p);
  const txt='<input aria-label="'+esc(label||p)+'" type="'+tipo+'" data-path="'+p+'" '+(tipo==='checkbox'?(v?'checked':''):'value="'+esc(typeof v==='number'?Math.round(v*1e6)/1e6:v)+'"')+' '+(tipo==='number'?'step="any" min="0"':'')+'>';
  return flat?txt:'<label>'+label+txt+'</label>';
 };
 const sel=(p:string,t:string,vals:any[],v:any)=>'<label>'+t+'<select aria-label="'+esc(t)+'" data-sel="'+p+'">'+vals.map(([x,y])=>'<option value="'+esc(x)+'" '+(v==x?'selected':'')+'>'+esc(y)+'</option>').join('')+'</select></label>';
 const campos=(s:string,cl='two')=>'<div class="'+cl+'">'+s.split('|').map(x=>{const [k,t]=x.split('=');return inp(k,t);}).join('')+'</div>';
 const lista=(v:number[])=>v.map((k,j)=>(j?'R':'S')+' '+c.catalogo[k].nombre).join(' + ');
 const routes=f.rutas.map((v:any)=>({nombre:v.nombre,km:v.km,meta:v.tDia,referencia:f.flete?.filas?.find((y:any)=>y.nombre===v.nombre)?.tarifa}));
 const armar=()=>edit==='comun'?c.comun:c.propios[edit]??c.comun;
 const series=()=>listaTren14(c);
 const opcionesRuta=()=>[[-1,'Media del frente'],...routes.map((r:any,i:number)=>[i,r.nombre+' · '+n(r.km,1)+' km']),[-2,'Distancia manual']];
 function controles(){
  return '<div class="eye">01 / Demanda y ruta</div><h2>'+esc(f.id)+' · '+esc(q.ingenio.nombre)+'</h2>'+sel('ruta','Corredor',opcionesRuta(),rutaSel)+
   '<div style="height:10px"></div>'+campos('meta=Meta t/día|dias=Días activos|km=Km de ida|margen=Margen %')+
   '<div class="k eye">02 / Tiempos y movimiento</div>'+campos('vc=Cargado km/h|vv=Vacío km/h|alce=Alce · min|patio=Ingenio · min|acopleA=Cambio alce · min|acopleI=Cambio patio · min|bahiasA=Puestos de alce|bahiasI=Descargues en paralelo')+
   '<div class="k eye">03 / Conjuntos y mulas</div>'+campos('mulas=Tractomulas|a=Avance alce|i=Vacíos ingenio|semilla=Semilla de sorteo')+
   sel('picada','Tipo de caña',[[0,'Larga · manual'],[1,'Picada · mecánica']],+c.picada)+
   sel('carga','Peso por vagón', [['media','Promedio'],['azar','Aleatorio entre límites'],['min','Mínimo'],['max','Máximo']],c.carga)+
   sel('inicio','Inicio del período',[[1,'Operación continua'],[0,'Arranque en frío']],+c.inicio)+
   '<p>La jornada comienza a las 06:00. El tiempo de descarga permanece en el patio aunque el cabezote salga antes.</p><div class="row k">'+btn('reset','Restablecer')+btn('azar','Otra secuencia')+'</div>';
 }
 function hero(){
  const {plan,cap,coste}=model;
  const kpi=(l:string,x:string,z:string,a='')=>'<div><label>'+l+'</label><b class="'+a+'">'+x+'</b><small>'+z+'</small></div>';
  return '<div class="hero">'+kpi('Capacidad · t/día',n(cap.media,1),n(cap.n/c.dias,2)+' viajes/día a plena carga')+
   kpi('Plan · t/día',n(plan.media,1),plan.diasOK+' de '+c.dias+' días con cuota')+
   kpi('Tarifa objetivo · COP/t',cop(Math.ceil(coste.tarifa)),n(c.margen,1)+' % de margen sobre venta','a')+
   kpi('Costo del período',mm(coste.total),n(plan.t,1)+' t descargadas')+'</div>';
 }
 function titulo(z:any){return z.m+' mula'+(z.m===1?'':'s')+' · '+z.a+' en alce · '+z.i+' en ingenio';}
 function balance(){
  const {cap,plan,coste}=model;
  const {sin,con,mas,mejor,activa,candidata,motivo}=diag;
  const v=c.comun;
  const tramos=[['Alce',cap.estanciaA,'#38755a'],['Cargado',cap.ida,'#a5b95d'],['Ingenio',cap.estancia,'#df902e'],['Vacío',cap.vuelta,'#4d7e93']];
  const vviaje=cap.n?cap.t/cap.n:0;
  const mejorBloque=mejor?'<b>'+titulo(mejor)+'</b> · '+mejor.vagones+' vagones · '+mejor.conductores+' conductores · '+cop(Math.ceil(mejor.tarifa))+'/t. '+(mejor.diasPlan===c.dias?'Cumple todas las jornadas simuladas.':'Alcanza el promedio. Hay días por debajo de la cuota.'):'Ningún caso ensayado alcanza la cuota media.';
  const compar=[sin,con,mas,diag.planes.items.find((r:any)=>r.k==='3/1/1')].filter(Boolean);
  const juegos=series().filter((x:any)=>x.id.startsWith('A'));
  const stock=juegos.reduce((s:number,x:any)=>s+cargaJuego14(c,x.v),0);
  return card('Del alce al ingenio y regreso','<div class="row split">'+tag(c.mulas+(c.mulas===1?' cabezote · ':' cabezotes · ')+serieTexto())+btn('tab:1','Editar vagones')+'</div>'+dibujo(c,v)+
  '<div class="row split"><div><b>'+codigoTren14(c,v)+'</b> · '+n(cargaJuego14(c,v),2)+' t por tren estándar</div>'+tag(reloj(cap.ciclo)+' min por ciclo')+'</div>'+
  '<div class="flow">'+tramos.map((x:any)=>'<span style="background:'+x[2]+';flex:'+x[1]+'"></span>').join('')+'</div><div class="stages">'+tramos.map((x:any)=>'<div><i style="background:'+x[2]+'"></i>'+x[0]+'<b>'+reloj(x[1])+' min</b></div>').join('')+'</div>'+
  '<p>Los tiempos son medias a plena capacidad. El patio descarga en '+n(c.patio)+' min. Permanencia de la mula en el ingenio de '+n(cap.estancia,1)+' min, con '+n(cap.espera,1)+' min de cola. El tren completo promedia '+n(vviaje,2)+' t.</p>',
  '01 / Ciclo de la tractomula')+
  card('Plan de avance en campo','<div class="row split"><b>'+c.mulas+' en ruta + '+c.a+' en alce + '+c.i+' en ingenio · '+serieTexto()+'</b>'+btn('ambos','Probar 2 mulas y ambos avances','s')+'</div>'+
    (juegos.length?'<p>En el alce se pueden llenar hasta '+n(stock,1)+' t en '+juegos.length+(juegos.length===1?' conjunto':' conjuntos')+' mientras las mulas viajan. El cargue de un juego dura '+n(c.alce)+' min. El enganche tarda '+n(c.acopleA)+' min si el tren está listo.</p>':'<p>Sin avance en el frente, la mula acompaña al conjunto durante todo el cargue.</p>')+
    notice('En el plan diario, con todas las mulas fuera del alce, se cargan en promedio '+n(plan.avance.tSinMula/c.dias,1)+' t durante '+n(plan.avance.minSinMula/c.dias,1)+' min. Están incluidas en el cargue. Consultá el detalle en Registro de viajes.')+
    '<h3>Comparación con las mismas tractomulas</h3>'+
    table(['Avance','Frente','Ingenio','Vagones','Alce min','Ingenio min','Ciclo min','Sin mula min/día','Cargadas sin mula t/día','Días con cuota'],
     diag.iguales.map((u:any,j:number)=>[['Sin avances','Solo en el frente','Solo en el ingenio','Ambos extremos'][j],u.a,u.i,u.vagones,n(u.enAlce,1),n(u.estancia,1),n(u.ciclo,1),n(u.minSinMula,1),n(u.tSinMula,1),u.diasPlan+'/'+c.dias]),diag.iguales.findIndex((u:any)=>u.activa))+
    '<p>Las cuatro filas mantienen la cantidad de mulas. Alce e ingenio incluyen el tiempo de espera del cabezote a plena capacidad. Las dos columnas sin mula corresponden a la cuota programada.</p>')+
  card(activa?'Evaluación de un vacío en el ingenio':'Permanencia inferior a una hora',
  notice('<b>'+(activa?'Umbral activado. ':'Sin alerta por tiempo. ')+'</b>'+motivo+' Con un vacío, la capacidad cambia en '+n(con.cap-sin.cap,1)+' t/día y la permanencia en '+n(con.estancia-sin.estancia,1)+' min.',activa?'warn':'tip')+
  table(['Tractomulas y avances','Permanencia','Viajes/día¹','Capacidad t/d','Plan t/d','Días con cuota','COP/t²'],compar.map((x:any)=>[titulo(x),n(x.estancia,1)+' min',n(x.viajes,2),n(x.cap,1),n(x.media,1),x.diasPlan+'/'+c.dias,cop(Math.ceil(x.tarifa))]),compar.findIndex((x:any)=>x.activa))+
  '<p>¹ Media de viajes completos por día con caña disponible. ² Tarifa sobre lo efectivamente programado y descargado. Una fila con déficit no cotiza la meta completa.</p>'+
  notice('<b>Menor costo por tonelada con cobertura · sujeto a permiso</b><br>'+mejorBloque)+
  (diag.topeManiobra>0?notice('<b>Umbral de negociación</b> · Con un tren vacío en vez de sumar un cabezote con su tren, se ahorran '+mm(diag.ahorro)+' a igual tonelaje. Hasta '+cop(Math.floor(diag.topeManiobra))+' adicionales por intercambio de patio agotarían esa diferencia. Incluí maniobras y apoyo de patio en Tarifa y rutas.'):'')+
  '<div class="row">'+btn('tab:3','Comparar alternativas','s')+btn('tab:2','Verificar composición')+'</div>','02 / ¿Otro tren u otra mula?')+
  card('Despacho programado',table(['Indicador','Flota','Por tractomula'],[
   ['Descargas en '+c.dias+' días',n(plan.n),n(plan.n/c.mulas,1)],['Km de ida y vuelta',n(plan.km,1),n(plan.km/c.mulas,1)],
   ['Diésel estimado · gal',n(plan.gal,1),n(plan.gal/c.mulas,1)],['Carga media por viaje',n(plan.n?plan.t/plan.n:0,2)+' t','—'],
   ['Venta a referencia',mm(coste.ingreso),'—'],['Resultado a referencia',signed(coste.utilidad),'—']])+
   '<p>El plan se limita a la demanda de campo. La última carga puede salir parcial. La capacidad se mide en una corrida aparte sin límite de caña. Cada descarga se registra una vez.</p>','03 / '+c.dias+' jornadas')+metodo();
 }
 const serieTexto=()=>series().length+' trenes · '+series().reduce((s:any,z:any)=>s+z.v.length,0)+' vagones';

 function taller(){
  const v=armar();
  return card('Armá cada conjunto','<div class="row split">'+sel('edit','Conjunto que vas a editar',[['comun','Plantilla común'],...series().map((r:any)=>[r.id,r.id+' · '+(c.propios[r.id]?'personalizado':'común')])],edit)+tag(serieTexto())+'</div>'+dibujo(c,v)+
   '<div class="form">'+v.map((k:number,j:number)=>sel('v:'+j,j?'Colero '+j:'Semirremolque',c.catalogo.map((x:any,i:number)=>[i,x.nombre]),k)).join('')+'</div>'+
   '<div class="row k">'+btn('plus','+ Colero')+btn('minus','Quitar último')+(edit==='comun'?'':btn('inherit','Usar plantilla común'))+btn('mix4','4 × HD 20')+btn('mix5','2 HD 20 + 3 HD 12')+btn('m98','98 t · picada')+'</div>'+
   '<p>'+esc(codigoTren14(c,v))+' · '+n(cargaJuego14(c,v,()=>.5,'min'),2)+' a '+n(cargaJuego14(c,v,()=>.5,'max'),2)+' t netas por viaje. M indica el juego de salida de cada mula, A el de avance en el alce e I el vacío del ingenio. Se reasignan al circular.</p>','01 / Primera unidad S y unidades siguientes R')+
  comparador()+card('Maestra de vagones',table(['Modelo','Larga mín.','Larga máx.','Picada mín.','Picada máx.','Ficha t','Ejes S','Ejes R','Combinar'],
   c.catalogo.map((x:any,i:number)=>['nombre','larga.0','larga.1','picada.0','picada.1','limite','s','r','usar'].map((k,j)=>inp('catalogo.'+i+'.'+k,'',j===0?'text':j===8?'checkbox':'number',true))))+
   '<div class="row k">'+btn('new','+ Crear modelo','s')+btn('tab:2','Buscar mezclas')+'</div>'+
   '<p>Las cargas son toneladas netas por unidad. Un cero en la pareja de pesos indica falta de dato para esa caña. La columna Combinar habilita el modelo en el buscador. Ejes de referencia editables. Verificá cada ficha y el acople de la primera unidad.</p>'+
   '<p>HD 12 larga 10 t y HD 20 larga 15–16 t según el ejemplo de campo. HD 24 picada 22 t como hipótesis del usuario. HD 24 larga usa 63 m³ × 290 kg/m³ como aproximación. HD 26 solo tiene peso de referencia para picada. Los 98 t del Excel corresponden a 20 + 3 × 26 para mecanizada.</p>',
   '02 / Carga por tipo de corte')+
  card('Inventario y pesos',table(['ID inicial','Composición de salida','Ejes','Peso medio','Control'],
   series().map(t=>[btn('pick:'+t.id,t.id),esc(lista(t.v)),codigoTren14(c,t.v),n(cargaJuego14(c,t.v),2)+' t',normaTren14(c,t.v).ok?'Datos cotejados':'Por revisar']))+
  notice('El inventario total incluye una serie por mula y todas las series de avance. Los avances no crean puestos de conducción en carretera.','tip'));
 }
 function reglas(){
  const v=armar(), norm=normaTren14(c,v), k=norm.reg?c.reglas.indexOf(norm.reg):-1;
  const rset=diag.validadas;
  const camposReg=(s:string)=>campos(s.split('|').map(x=>'reglas.'+k+'.'+x).join('|'),'form');
  const perfil=sel('edit','Conjunto para revisar',[['comun','Plantilla común'],...series().map(x=>[x.id,x.id])],edit)+
   '<p>'+esc(lista(v))+'</p><h3>'+norm.codigo+' · '+norm.ejes+' ejes · '+n(cargaJuego14(c,v),2)+' t</h3>'+
   notice(norm.ok?'Pasa el filtro con los datos declarados. Requiere verificación documental en la vía.':esc(norm.razon),norm.ok?'tip':'warn');
  return card('Alcance del permiso',inp('corredor','Identificación del corredor y sentido','text')+campos('topeVia=Máx. vagones del escenario|tope=Tope neto adicional t · 0 sin dato')+
   '<p>Se evalúa la serie en el orden mostrado. La longitud incluye cabezote, acoples y todos los vagones. El peso bruto incluye la tara de todo el conjunto. Cambiar el corredor o los kilómetros exige comprobar de nuevo los datos.</p>'+perfil+
   (k<0?btn('rule','Cargar límites de este conjunto','s'):
   '<div class="two">'+inp('reglas.'+k+'.referencia','N.º de permiso y vigencia','text')+inp('reglas.'+k+'.codigo','Nomenclatura del permiso','text')+'</div>'+
   camposReg('largo=Largo real m|permitido=Límite en permiso m|semi=Largo del semi m|colero=Colero más largo m|ancho=Ancho m|anchoMax=Máx. autorizado m|alto=Altura m|altoMax=Máx. autorizado m|separacion=Separación mínima ejes m|bruto=PBTC máx. t|tara=Tara operativa t|porEje=Carga neta admisible por ejes t')+
   '<label>'+inp('reglas.'+k+'.verificado','','checkbox',true)+' Revisé vigencia, placas de las unidades, corredor, ficha técnica, pesos por eje y compatibilidad de enganches para esta serie.</label>')+
   '<p>Filtro para tractocamión C3. Máximos de estudio de 56,90 m, 2,60 m de ancho, 4,40 m de altura, 17 ejes y hasta cinco unidades haladas, sujetos al permiso específico. Separación entre ejes independientes ≥ 2,50 m. Se revisan S ≤ 13 m y R ≤ 10 m. El permiso puede fijar límites inferiores. Un registro aquí no otorga autorización.</p>',
   '01 / Control del conjunto y ruta')+
   card('Tren propuesto para el patio',rset.length?notice('Mayor peso con datos completos · '+esc(lista(diag.mix[0].v))+' · '+n(diag.mix[0].neta,2)+' t. El orden inferior prioriza el cumplimiento diario y el costo.'):
     notice('Sin una configuración cotejada para la ruta, la comparación de carga es técnica. Ninguna combinación se recomienda como autorizada.','warn')+
   (rset.length?table(['Avance I01','Código','t/viaje','Capacidad t/d','COP/t','Cuota','Probar'],rset.map((x:any,j:number)=>[esc(lista(x.v)),x.codigo,n(x.neta,2),n(x.cap,1),cop(Math.ceil(x.tarifa)),x.cumple?'Cumple':'Déficit',btn('avance:'+j,'Probar')]),0):'')+
   '<p>Las series con evidencia se ensayan como primer avance del ingenio. Los demás trenes conservan su composición. Una propuesta con déficit no se recomienda para cubrir la cuota.</p>',
   '02 / Mayor carga y menor tarifa')+
   card('Combinaciones por tonelaje',table(['S + coleros','Nomenclatura tentativa','t/viaje','Viajes mín.','Control','Ensayar'],diag.mix.slice(0,120).map((x:any,j:number)=>[esc(lista(x.v)),x.codigo,n(x.neta,2),x.viajes,esc(x.razon||'Cotejada'),btn('mix:'+j,'Ver')]))+
   '<p>Se muestran hasta 120 de '+n(diag.mix.length)+' composiciones. Un semirremolque por tren y coleros agrupados por modelo. El sistema también incluye órdenes particulares registrados. Las entradas de este cuadro se ensayan en el conjunto seleccionado.</p>','03 / Series técnicas');
 }
 function alternativas(){
  const {sin,con,mas,planes}=diag;
  const peor=con.costo-sin.costo, ah=diag.ahorro??0;
  return card('Un conjunto adicional frente a otra tractomula',notice('Con un vacío en el ingenio cambian la permanencia en '+n(con.estancia-sin.estancia,1)+' min y la capacidad en '+n(con.cap-sin.cap,2)+' t/día. El cambio de costo frente a operar sin el avance es '+mm(peor)+' por período. Esta diferencia incluye las toneladas adicionales.' )+
   (diag.ahorro!=null?notice('A igual demanda, '+(ah>=0?'el vacío ahorra ':'la mula adicional ahorra ')+mm(Math.abs(ah))+' en el período. '+(ah>0?'Ese ahorro equivale a '+cop(ah/((1+c.gg/100)*c.dias))+' por día o '+cop(Math.floor(diag.topeManiobra))+' adicionales por cambio en el patio antes de igualar el costo. Los dos topes son alternativos.':'') ):'')+
   '<p>Motor de eventos con cola, posiciones de servicio y un punto de intercambio por extremo. El cambio de 40 min es editable. El descargue continúa por separado y limita la capacidad. El umbral de evaluación en el ingenio es de 60 min.</p>','01 / Balance a igual demanda')+
   card('Flota y trenes de avance',table(['Mulas','Alce','Ingenio','Vag.','Ciclo min','Patio min','Viajes/d','Cap. t/d','Plan t/d','Días OK','COP/t','Costo MM',''],planes.items.map((x:any,j:number)=>[x.m,x.a,x.i,x.vagones,n(x.ciclo,1),n(x.estancia,1),n(x.viajes,2),n(x.cap,1),n(x.media,1),x.diasPlan+'/'+c.dias,cop(Math.ceil(x.tarifa)),n(x.costo/1e6,1),btn('case:'+j,x.activa?'Actual':'Probar')]),planes.items.indexOf(diag.mejor))+
   '<p>En verde, la menor tarifa de los casos ensayados que cumplen todos los días. Si no hay cobertura completa se muestra el menor costo que cumple la media. Se comparan 1 a 6 mulas, la flota elegida y sus vecinas, con y sin avances. La comparación mantiene las series personalizadas que sigan activas y usa la plantilla común para cada conjunto nuevo.</p>','02 / '+planes.items.length+' escenarios')+
   card('Permanencia y congestión',table(['Servicio min','Sin avance t/d','Con vacío t/d','Δ t/d','Permanencia con vacío','Diagnóstico'],opciones.map((x:any)=>[x.t,n(x.sin.cap,1),n(x.con.cap,1),n(x.con.cap-x.sin.cap,1),n(x.con.estancia,1)+' min',x.con.cap>x.sin.cap&&x.con.diasPlan>x.sin.diasPlan?'Mejora cobertura':x.con.cap>x.sin.cap?'Más capacidad':'Sin mejora'])),'03 / Manteniendo el resto de la operación');
 }
 const tablaRutas=()=>table(['Trayecto de ida','Km','Ciclo min','Viajes/día','Capacidad t/d','Plan t/d','Días OK','ACPM/t','Tarifa objetivo/t','Ref./t'],costosRuta.map(r=>[esc(r.nombre),n(r.km,2),n(r.cap.ciclo,1),n(r.cap.n/c.dias,2),n(r.cap.media,1),n(r.plan.media,1),r.plan.diasOK+'/'+c.dias,cop(r.plan.gal*c.precio/r.plan.t),cop(Math.ceil(r.coste.tarifa)),r.referencia?cop(r.referencia):'—']));
 function costos(){
  const {coste,plan}=model;
  return card('Costo integral y tarifa mínima',table(['Componente','Periodo COP','COP/t','% costo'],[...coste.filas,['Costo total',coste.total],['Venta a la meta',coste.total/(1-c.margen/100)]].map(([s,v])=>[s,cop(v),cop(v/plan.t),n(100*v/coste.total,1)+' %']),coste.filas.length)+
    notice('La venta de referencia es '+cop(c.referencia)+'/t. Para conservar '+n(c.margen,1)+' % después de apoyos y generales, el máximo para un tercero que facture el tren completo es '+cop(Math.floor(coste.techo))+'/t. La tarifa propia objetivo es '+cop(Math.ceil(coste.tarifa))+'/t.')+
    '<p>El costo del tren completo incluye conductor, cabezote, vagones, taller, diésel y maniobras configuradas. Se reemplaza el paquete de transporte del frente en esta simulación. No se suma la factura P10. Precio de venta = costo ÷ toneladas descargadas ÷ (1 − margen). Antes de impuestos.</p>','01 / Presupuesto de transporte')+
   card('Precios y costos editables',campos('precio=ACPM COP/gal|rinde=Km/gal del ciclo completo|referencia=Venta de referencia COP/t|baseChofer=Conductor COP/mes|gg=Generales %|apoyos=Apoyos COP/mes|movilidad=Ruta personal COP/mes|peaje=Otros COP/viaje|intercambio=COP por cambio|mensualA=Apoyo alce COP/mes|mensualI=Apoyo patio COP/mes','form')+
   '<details><summary>Capital, llantas, taller, seguros y cobertura</summary>'+campos('precioTracto=Valor cabezote|precioSemi=Valor semi|precioCol=Valor colero|leasing=Canon % mensual|seguroT=Seguro tractor % mes|seguroV=Seguro vagón % mes|permisos=Permisos COP/tracto mes|mantT=Mtto. tracto|mantS=Mtto. semi|mantC=Mtto. colero|taller=Taller compartido|llantaT=Llantas tracto|llantaS=Llantas semi|llantaC=Llantas colero|diasSemana=Días semana pico|semana=Horas semanales|reserva=Reserva %','form')+'</details>'+
   '<p>El costo mensual del apoyo de patio se activa con el primer avance. Agregá el equipo de maniobra y el personal que requiera el intercambio. El precio por cambio se aplica por extremo activo.</p>','02 / Supuestos')+
   recomendadas()+card('Tarifa por distancia con esta misma flota',tablaRutas()+'<p>Cada fila concentra la demanda en un solo trayecto. Las filas no se suman. Revisá las horas de descarga, el rendimiento del combustible y la vía de cada destino antes de ofertar. Los trayectos de prueba usan la tabla Integral de CATE para comparar.</p>','03 / Un origen por corrida')+
   card('Sensibilidad del ACPM',table(['Referencia','km/gal','Galones','COP/t de ACPM','Venta COP/t'],kmSample.map(x=>[x.nombre,n(x.ef,3),n(x.gal,1),cop(x.gal*c.precio/plan.t),cop(Math.ceil(x.tarifa))])),'04 / Consumo global por ciclo')+metodo();
 }
 function registro(){
  const {plan,cap}=model;
  const altos=Math.max(...plan.agenda.map((x:any)=>x.t),c.meta)*1.08;
  const listaD=plan.viajes.filter((x:any)=>x.dia===dia);
  return card('Ingresos entre las 06:00 y las 06:00','<div class="chart" style="--line:'+100*c.meta/altos+'%">'+plan.agenda.map((x:any,j:number)=>'<button class="'+(x.t+.0001<c.meta?'low ':'')+(j+1===dia?'mark':'')+'" title="Día '+(j+1)+' · '+n(x.t,2)+' t" aria-label="Día '+(j+1)+'" data-a="dia:'+(j+1)+'" style="height:'+Math.max(.7,100*x.t/altos)+'%"></button>').join('')+'</div><div class="row split">'+sel('dia','Jornada',plan.agenda.map((x:any)=>[x.dia,'Día '+x.dia+' · '+n(x.t,2)+' t']),dia)+tag(listaD.length+' descargas')+'</div><p>La línea punteada marca la meta diaria. D0 indica el día civil anterior. El día de operación D1 termina antes de las 06:00 del día civil D2.</p>','01 / Descargas efectivas')+
   card('Cargue del frente sin tractomulas',table(['Día','Cargando min','Sin mula min','Cargadas t','De ellas sin mula t'],plan.avance.diario.map((u:any)=>[u.dia,n(u.minCargando,1),n(u.minSinMula,1),n(u.cargadas,2),n(u.tSinMula,2)]),dia-1)+
   '<p>El cargue y la descarga pueden corresponder a días distintos. Los minutos simultáneos de varias bahías se cuentan una sola vez.</p>')+
   card('Trazabilidad de cada viaje',table(['Mula','Tren cargado','Sale alce','Llega patio','Fin descarga','Toma vacío','Sale patio','Regreso','Peso t'],listaD.map((x:any)=>[x.mula,x.id,marca(x.sale),marca(x.llega),marca(x.fin),x.engancha,marca(x.retira),marca(x.regreso),n(x.t,2)]))+
   '<p>Cada conjunto conserva su ID aunque cambie de cabezote. El viaje cuenta al terminar de descargar. Si hay intercambio, el cabezote puede salir antes. En el Excel se incluyen todas las jornadas.</p>','02 / Día '+dia)+
   card('Cobertura del período',table(['Día','Capacidad t','Ingresos t','Descargas','Regresos','Brecha t'],plan.agenda.map((x:any,j:number)=>[x.dia,n(cap.agenda[j].t,2),n(x.t,2),x.viajes,x.regresos,n(x.t-c.meta,2)]),dia-1),'03 / Capacidad y plan');
 }

 function metodo(){
  return '<details class="card"><summary>Cómo se calcula · límites y fuentes</summary>'+
  '<h3>Flujo físico</h3><p>Una posición de servicio atiende un tren a la vez. El reloj del intercambio arranca cuando la mula y el tren sustituto están disponibles. La descarga del conjunto soltado ocupa la bahía en paralelo. El modelo supone una zona independiente de enganche por extremo. Cuando hay varios juegos listos se sortea uno con una semilla reproducible. El rango aleatorio es uniforme, no una distribución medida.</p>'+
  '<p>La capacidad se calcula con suministro ilimitado. El plan restringe la caña liberada en el alce a la meta diaria y registra el ingreso al terminar el descargue. Cada viaje descargado financia ida y vuelta. En operación continua se estabilizan los flujos durante siete días previos. Arranque en frío parte sin cargas listas. No se cuentan fracciones de viaje. Los cambios de inventario en los límites de la jornada explican las diferencias entre despacho y recepción. Las dos corridas tienen fases distintas.</p>'+
  '<p>La distancia media es una ruta representativa. Para ofertas, escogé el origen real. No se simulan cierres de vía, tiempos de falla ni capacidad de patio externa a esta flota. Cargá las duraciones y rendimientos de la operación. La velocidad es de planeación, sujeta a la vía. El estudio de una ruta no habilita otra.</p>'+
  '<h3>Fuentes económicas</h3><p>CATE V6/V9 · PASO14_ALQUILER_JUSTO, T9 y U9, y ficha M1 de V14 contienen 7 gal/h y $16.000/gal como valores fijos. En esta ventana se usa km totales ÷ km/gal global, incluidas las demoras observadas en el rendimiento. No se cobra un segundo ralentí. La calibración se hace con kilómetros entre llenos y galones de tanqueos comparables. El Excel de transporte 2026 usa 5 gal/h en operación y $11.500/gal.</p>'+
  '<p>Modelo Económico Cálculo Tarifas Transporte 2026, Escenario base, Amort y banda 50,1–55 km. Capital con canon equivalente de $25.628 por millón por mes. Llantas y mantenimiento prorrateados por km según 11.059,2 km mensuales por cabeza, 7 cabezotes y 11 juegos de referencia. Se distribuye personal técnico H74:H82 y vehículos de apoyo por 77.414,4 km de flota. Los valores unitarios del semi y colero son aproximaciones comunes a todos los HD. No hay doble administración ni doble combustible. El presupuesto conserva los costos mensuales aun si se reducen los días activos.</p>'+
  '<p>Se presupuestan dos presencias de 12 h por tractor y día, con tres grupos, reserva y cobertura para la semana pico. El presupuesto del servicio usa dos turnos y el costo empresa del conductor integral del frente si está disponible y, en su defecto, $6.660.000 del Excel. La simulación no asigna jornadas a personas ni aprueba un turno. Los gastos de intercambio, personal auxiliar de enganche y peajes empiezan en cero hasta ingresar la cotización.</p>'+
  '<h3>Contraste externo</h3><p><a target="_blank" rel="noopener" href="https://assiste.com.br/publicacoes/uso-anual-e-consumo-de-combustivel-por-operacao-agricola">ASSISTE · tabla de rendimiento</a> · 1,09 km/L × 3,785411784 L/gal para el escenario medio de 420–459 CV. <a target="_blank" rel="noopener" href="https://biblio.ingenieria.usac.edu.gt/tesis/T9562.pdf#page=190">USAC · tabla XX</a>. <a target="_blank" rel="noopener" href="https://gestornormativo.creg.gov.co/gestor/entorno/docs/originales/Circular_CREG_381_2026/Circular_CREG_381_2026.pdf#page=3">CREG · ACPM de Cali desde el 1 de diciembre de 2026</a>. Cifras indicativas. Reemplazar con mediciones y facturas propias.</p>'+
  '<p><a target="_blank" rel="noopener" href="https://www.cenicana.org/pdf_privado/documentos_no_seriados/guia_cosecha/guia_para_evaluar_sistemas_cosecha.pdf#page=31">Cenicaña · Milenio y Supermilenio</a>. <a target="_blank" rel="noopener" href="https://red.uao.edu.co/bitstream/10614/11350/1/T08916.pdf#page=17">UAO · equipos de Incauca</a>. <a target="_blank" rel="noopener" href="https://www.alcaldiabogota.gov.co/sisjur/normas/Norma1.jsp?dt=S&i=153908">Resolución conjunta 20213040062005 de 2021 y anexo 1</a>. <a target="_blank" rel="noopener" href="https://www.invias.gov.co/index.php/normativa/resoluciones-circulares-otros/resoluciones-permisos-de-carga/18347-resolucion-4399-del-20-de-septiembre-de-2024/file#page=4">Invías 4399 de 2024 · ejemplo de permiso específico</a>.</p></details>';
 }
 const minutos=[30,60,70,80,90,120,150,180];
 function rutasEconomicas(){
  if(!optRutas.length)optRutas=routes.map((r:any)=>{
   const g=alternativasTren14({...c,km:r.km,corredor:Math.abs(r.km-c.km)<1e-9?c.corredor:r.nombre,referencia:r.referencia??0});
   return {...r,x:g.mejor??g.media};
  }).sort((a:any,b:any)=>a.km-b.km);
  return optRutas;
 }
 function comparador(){
  return card('Cuánto aporta cada composición',table(['Tren cañero','Ejes','Carga media','Vagones totales','Viajes del plan','t/día del plan','Días OK','Piso COP/t'],comparar.map((r:any)=>[esc(r.nombre),r.codigo,n(r.media,2)+' t',r.vagones,r.plan.n,n(r.plan.media,1),r.plan.diasOK+'/'+c.dias,cop(Math.ceil(r.coste.tarifa))]))+
  '<p>Comparación física si todos los juegos se arman igual. La fila de 98 t solo se calcula para picada. Los casos sin permiso se muestran para estimar costos. Los límites de tara y carga por ejes se aplican cuando están registrados. Sin ficha de costos por HD, el presupuesto usa el mismo valor por semirremolque y por colero para cada tamaño.</p>','Comparativo · toda la flota');
 }
 function recomendadas(){
  const ro=rutasEconomicas();
  return card('Configuración de menor tarifa por origen',table(['Municipio','Km ida','Mulas','Alce','Ingenio','Vagones','Viajes/día¹','Días OK','Piso COP/t','Referencia'],ro.map(({nombre,km,x,referencia}:any)=>[esc(nombre),n(km,2),x?.m??'—',x?.a??'—',x?.i??'—',x?.vagones??'—',x?n(x.viajes,2):'—',x?x.diasPlan+'/'+c.dias:'Déficit',x?cop(Math.ceil(x.tarifa)):'—',cop(referencia)]))+
   '<p>¹ Capacidad sin limitar el alce a la cuota. Se simula la demanda completa en cada municipio, manteniendo el diseño del tren. Para proyectar el presupuesto de una ruta hay que cotejar el corredor. Si el plazo solo se cumple en promedio, revisá las jornadas con déficit.</p>','Optimización por corredor');
 }

 function calcular(){
  validarTren14(c);
  dia=Math.max(1,Math.min(dia,c.dias));
  model=casoTren14(c);diag=diagnosticoTren14(c);
  optRutas=[];
  const comunes=[c.comun,[1,1,1,1],[1,1,0,0,0],[0,0,0,0,0],[1,1,1,1,1],...(c.picada?[[1,3,3,3]]:[])];
  comparar=comunes.filter((v,j)=>v.length<=(c.topeVia||5)&&comunes.findIndex(a=>a.join()===v.join())===j&&v.every((k:number)=>c.catalogo[k]?.[c.picada?'picada':'larga']?.[0]>0)).map(v=>{
   const escenario={...c,comun:v,propios:{}};
   const {plan,coste}=casoTren14(escenario);
   return {nombre:lista(v),codigo:codigoTren14(c,v),media:cargaJuego14(c,v,()=>.5,'media'),vagones:v.length*series().length,plan,coste};
  });
  costosRuta=[...routes,...[15,30,45,50,52.5,55,60,65,70,75,80,90].map(km=>({nombre:'Distancia de prueba',km,referencia:banda14(bandas14('Integral','Manual'),km)?.tarifa}))].sort((a:any,b:any)=>a.km-b.km).map((x:any)=>({...x,...casoTren14({...c,km:x.km,referencia:x.referencia??0,corredor:Math.abs(x.km-c.km)<1e-9?c.corredor:x.nombre})}));
  kmSample=[['Guatemala · 2007/08',2.79],['Guatemala · 2008/09',3.66],['Brasil · 460 a 520 CV',.98*3.785411784],['Brasil · 420 a 459 CV',1.09*3.785411784],['Brasil · 380 a 419 CV',1.11*3.785411784],['Brasil · 238 a 379 CV',1.25*3.785411784]].map(([nombre,ef])=>{const gal=model.plan.km/Number(ef);return {nombre,ef,gal,tarifa:(model.coste.total+(gal-model.plan.gal)*c.precio*(1+c.gg/100))/model.plan.t/(1-c.margen/100)};});
  opciones=minutos.map(t=>{
   const opcion=(i:number)=>{const g=casoTren14({...c,patio:t,i});return {cap:g.cap.media,diasPlan:g.plan.diasOK,estancia:g.cap.estancia};};
   return {t,sin:opcion(0),con:opcion(1)};
  });
  mem[contexto]={datos:structuredClone(c),ruta:rutaSel};
 }
 function excel(){
  const {cap,plan,coste}=model;
  const lineas=(g:any)=>[['Día de operación','Mula','Entrega en campo','Sale cargado','Engancha vacío','Vagones','Toneladas','Inicio carga','Sale alce','Llegada al ingenio','Inicio descarga','Fin descarga','Sale patio','Vuelve al alce','Ciclo min','Permanencia min','Cola patio min','Km','Galones','ACPM COP'],...g.viajes.map((z:any)=>[z.dia,z.mula,z.entrega,z.id,z.engancha,z.vagones,z.t,...[z.carga,z.sale,z.llega,z.descarga,z.fin,z.retira,z.regreso].map(marca),z.ciclo,z.permanencia,z.espera,2*c.km,2*c.km/c.rinde,2*c.km/c.rinde*c.precio])];
  return {
   'Mismas tractomulas':[['Mulas','Avance frente','Avance ingenio','Vagones','Alce min','Ingenio min','Ciclo min','Sin mula min por día','Cargadas sin mula t por día','Días con cuota'],...diag.iguales.map((u:any)=>[u.m,u.a,u.i,u.vagones,u.enAlce,u.estancia,u.ciclo,u.minSinMula,u.tSinMula,u.diasPlan])],
   'Avance en campo':[['Día 06 a 06','Cargue min','De ellos sin mula min','Cargadas t','De ellas sin mula t'],...plan.avance.diario.map((x:any)=>[x.dia,x.minCargando,x.minSinMula,x.cargadas,x.tSinMula])],
   'Decisión de trenes':[['Indicador','Valor','Unidad o lectura'],['Frente',f.id,q.ingenio.nombre],['Escenario',c.corredor||'Recorrido representativo','Simulación'],['Meta',c.meta,'t/día'],['Km ida',c.km,'km'],['Caña',c.picada?'Picada':'Larga',''],['Mulas',c.mulas,'cabezotes'],['Trenes',series().length,serieTexto()],['Conductores',coste.operadores,'plantilla estimada'],['Capacidad',cap.media,'t/día'],['Despacho programado',plan.media,'t/día descargadas'],['Volumen',plan.t,'t por período'],['Días con cuota',plan.diasOK,'de '+c.dias],['Ciclo',cap.ciclo,'min'],['Tarifa mínima',Math.ceil(coste.tarifa),'COP/t'],['Tarifa de referencia',c.referencia,'COP/t'],['Costo',coste.total,'COP'],['Utilidad a la referencia',coste.utilidad,'COP'],['Evaluación',diag.motivo,'Umbral 60 min'],['Mejor flota ensayada',diag.mejor?titulo(diag.mejor):'Déficit','Escenario económico'],['Ahorro vs. cabezote más conjunto',diag.ahorro??'Distinto volumen','COP en el período'],['Techo adicional por intercambio',diag.topeManiobra==null?'Distinto volumen':Math.floor(diag.topeManiobra),'COP antes de generales'],['Viajes de la programación',plan.n,'descargas'],['Inventario alce',c.a,'conjuntos de avance'],['Inventario ingenio',c.i,'conjuntos de avance'],['Control vial',diag.permisos?'Datos declarados contrastados':'No acreditado','No equivale a autorización de tránsito']],
   'Alternativas de flota':[['Mulas','Trenes alce','Vacíos ingenio','Vagones','Conductores','Capacidad t/d','Plan t/d','Días con cuota','Viajes capacidad por día','Viajes plan periodo','Ciclo min','Permanencia min','Espera min','Tarifa COP/t','Costo COP','Utilidad COP'],...diag.planes.items.map((r:any)=>[r.m,r.a,r.i,r.vagones,r.conductores,r.cap,r.media,r.diasPlan,r.viajes,r.viajesPlan,r.ciclo,r.estancia,r.espera,r.tarifa,r.costo,r.utilidad])],
   'Cambio en ingenio':[['Descargue min','Sin cambio t/d','Con cambio t/d','Diferencia t/d','Permanencia min','Días sin avance que cumplen','Días con avance que cumplen'],...opciones.map(x=>[x.t,x.sin.cap,x.con.cap,x.con.cap-x.sin.cap,x.con.estancia,x.sin.diasPlan,x.con.diasPlan])],
   'Presupuesto de trenes':[['Componente','Periodo COP','COP/t','% costo'],...[...coste.filas,['Costo total',coste.total],['Venta mínima',coste.total/(1-c.margen/100)]].map(([t,x])=>[t,x,x/plan.t,100*x/coste.total])],
   'Trenes por origen':[['Municipio','Km de ida','Tractomulas','Avance alce','Vacíos en ingenio','Vagones','Capacidad t/d','Plan t/d','Días OK','Venta objetivo COP/t','Venta de referencia COP/t','Alcance'],...rutasEconomicas().map(({nombre,km,x,referencia}:any)=>[nombre,km,x?.m,x?.a,x?.i,x?.vagones,x?.cap,x?.media,x?.diasPlan,x?Math.ceil(x.tarifa):'Déficit',referencia,'Una ruta por escenario'])],
   'Alternativas de vagones':[['Tren cañero','Nomenclatura tentativa','Carga media t','Vagones','Viajes','Plan t/día','Días OK','Precio objetivo COP/t','Condición'],...comparar.map(r=>[r.nombre,r.codigo,r.media,r.vagones,r.plan.n,r.plan.media,r.plan.diasOK,Math.ceil(r.coste.tarifa),'Validar permiso por ruta'])],
   'Rutas de transporte':[['Origen independiente','Km','Ciclo min','Viajes/día','Capacidad t/d','Programado t/d','Días con cuota','Galones','Tarifa objetivo COP/t','Referencia COP/t'],...costosRuta.map(r=>[r.nombre,r.km,r.cap.ciclo,r.cap.n/c.dias,r.cap.media,r.plan.media,r.plan.diasOK,r.plan.gal,r.coste.tarifa,r.referencia])],
   'Jornadas de transporte':[['Jornada 06 a 06','Capacidad en t','Descarga t','Viajes','Retornos','Exceso o déficit t'],...plan.agenda.map((r:any,i:number)=>[r.dia,cap.agenda[i].t,r.t,r.viajes,r.regresos,r.t-c.meta])],
   'Viajes del plan':lineas(plan),'Viajes a plena capacidad':lineas(cap),
   'Conjuntos':[['ID inicial','Orden de acople','Relación de ejes','Peso medio t','Control vial'],...series().map(x=>[x.id,lista(x.v),codigoTren14(c,x.v),cargaJuego14(c,x.v),normaTren14(c,x.v).razon||'Datos cotejados'])],
   'Composiciones':[['Series ensayadas','Configuración','Peso mín t','Peso medio t','Peso máx t','N.º viajes teóricos','Control'],...diag.mix.map((x:any)=>[lista(x.v),x.codigo,x.minima,x.neta,x.maxima,x.viajes,x.razon||'Datos cotejados'])],
   'Catálogo':[['Vagón','Larga mín t','Larga máx t','Picada mín t','Picada máx t','Límite t','Ejes S','Ejes R'],...c.catalogo.map((x:any)=>[x.nombre,...x.larga,...x.picada,x.limite,x.s,x.r])],
   'ACPM por escenario':[['Referencia','Km por galón','Galones en plan','ACPM COP','Tarifa integral COP/t'],...kmSample.map(x=>[x.nombre,x.ef,x.gal,x.gal*c.precio,x.tarifa])],
   'Datos de entrada':[['Parámetro','Valor'],...Object.entries(c).filter(x=>typeof x[1]!=='object').map(([a,b])=>[a,typeof b==='boolean'?b?'Sí':'No':b])],
   'Método':[['Criterio','Alcance'],['Ventana','Días de 06:00 a 06:00. D1 es la fecha civil de apertura.'],['Tiempo de avance','El cabezote espera por inventario libre y por acople. La bahía sigue ocupada.'],['Carga','El cierre de cada viaje se registra al terminar de descargar. Se incluye el retorno vacío.'],['Referencia','CATE V14 del frente y Modelo Económico Cálculo Tarifas Transporte 2026.'],['ACPM','CREG 381 de 2026, Cali. Consumo comparable ASSISTE y USAC, tabla XX.'],['Norma','Resolución 20213040062005, artículo 4 y anexo 1. Cotejar con permiso específico vigente.'],['Costeo','El escenario calcula el costo de prestar el servicio. No se agrega el pago P10.'],['Resultados','Corte estático. Los datos y el cálculo se editan en el simulador.']]
  };
 }
 function render(mover=false){
  const prev=dialog.scrollTop;
  const secciones=[balance,taller,reglas,alternativas,costos,registro];
  root.innerHTML='<style>'+hojaTren+'</style><header><div><div class="eye">CATE &nbsp; / &nbsp; '+esc(f.id)+' &nbsp; / &nbsp; '+esc(q.ingenio.nombre)+'</div><b>Trenes cañeros &nbsp;·&nbsp; tiempos y costos</b></div><div class="row">'+btn('open','Abrir diseño')+btn('save','Guardar diseño')+btn('excel','Excel del escenario','am')+btn('exit','Volver a CATE')+'<input id="archivo" hidden type="file" accept=".json"></div></header><nav>'+tabs.map((t,j)=>'<button aria-current="'+(tab===j)+'" data-a="tab:'+j+'">0'+(j+1)+' &nbsp;'+t+'</button>').join('')+'</nav><main><aside>'+controles()+'</aside><div id="out">'+(alerta?notice(esc(alerta),'err'):'')+
  (api.aplicarTrenes?'<div class="tip"><div class="row">'+btn('optimizar','Optimizar en '+esc(f.id),'s')+btn('fijar','Usar este armado y sus avances')+'</div><p>Trasladá al borrador el catálogo, tiempos, rendimiento, velocidades, ACPM, peajes, maniobras y permisos. Optimizar vuelve a elegir los conjuntos y avances. Fijar usa el juego común y los avances de esta prueba por ruta. En una sola ruta fija también sus mulas y con varias conserva el reparto del frente. El frente conserva sus toneladas, distancias, turno y precios de sus paquetes. El perfil detallado conserva su carga y velocidades. Si usás peso aleatorio, se presupuesta el mínimo.</p></div>':'')+hero()+
  (!diag.permisos?'<div class="warn" style="margin-top:0"><b>Simulación técnica.</b> Falta contrastar los conjuntos con el permiso del corredor. '+btn('tab:2','Control vial')+'</div>':'')+
  secciones[tab]()+'<p>Escenario independiente de la cotización base de CATE. Guardar diseño descarga este escenario de trenes en tu equipo. No modifica el presupuesto aprobado.</p></div></main>';
  dialog.scrollTop=mover?0:prev;
 }
 function poner(v:number[]){if(edit==='comun')c.comun=[...v];else c.propios[edit]=[...v];}
 function actuar(run:()=>void,subir=false,sim=true){
  const antes=structuredClone(c),cual=edit,lugar=rutaSel;
  try{alerta='';run();if(!series().some(x=>x.id===edit))edit='comun';
   if(sim)calcular();render(subir);
  }catch(err){Object.assign(c,antes);edit=cual;rutaSel=lugar;alerta=(err as Error).message;calcular();render(true);}
 }
 function importar(obj:any){
  if(obj?.version!=='CATE-Trenes-1')throw Error('Usá un diseño de trenes descargado en CATE.');
  const dato=obj.param;
  for(const k of Object.keys(base))if(typeof dato[k]!==typeof (base as any)[k])throw Error('Falta '+k);
  if(dato.catalogo?.length<4||!Array.isArray(dato.reglas)||dato.reglas.length>120||Object.keys(dato.propios).length>60)throw Error('Revisá la cantidad de conjuntos.');
  for(const key of Object.keys(dato.propios))if(!/^[MAI]\d\d$/.test(key))throw Error('Identificador de tren no válido.');
  validarTren14(dato);
  for(const key of Object.keys(base))c[key]=dato[key];
  edit='comun';tab=0;rutaSel=-2;
 }
 root.addEventListener('change',async ev=>{
  const el=ev.target as HTMLInputElement; const path=el.dataset.path,sel=el.dataset.sel;
  if(el.id==='archivo'&&el.files?.[0]){
   const file=el.files[0]; if(file.size>500000){alerta='El diseño supera 500 kB.';render(true);return;}
   const raw=await file.text();actuar(()=>importar(JSON.parse(raw)),true);return;
  }
  if(!path&&!sel)return;
  const abiertos=Array.from(root.querySelectorAll('details')).map(z=>z.open);
  actuar(()=>{
   if(path){
    const parts=path.split('.'),k=parts.pop()!,item=parts.reduce((x,y)=>x[y],c);
    if(el.type==='number'&&el.value==='')throw Error('Ingresá un valor para el campo.');
    item[k]=el.type==='checkbox'?el.checked:el.type==='number'?el.valueAsNumber:el.value;
    if(path==='km'){rutaSel=-2;c.corredor='';const tarifa=banda14(bandas14('Integral','Manual'),c.km);if(tarifa)c.referencia=tarifa.tarifa;}
    if(path.includes('catalogo.')){
     if(Array.isArray(item)&&+k===0&&item[1]<item[0])item[1]=item[0];
     c.reglas.forEach((r:any)=>r.verificado=false);
    }
    if(path.startsWith('reglas.')&&k!=='verificado')item.verificado=false;
   }else if(sel==='ruta'){
     rutaSel=Number(el.value);
     if(rutaSel===-1){c.km=base.km;c.referencia=base.referencia;c.corredor='';}
     else if(rutaSel!==-2){const r=routes[rutaSel];c.meta=Math.max(1,r.meta);c.km=r.km;c.referencia=r.referencia??base.referencia;c.corredor=r.nombre;}
   }else if(sel==='edit')edit=el.value;
   else if(sel==='dia')dia=Number(el.value);
   else if(sel?.startsWith('v:')){const v=[...armar()];v[+sel.slice(2)]=Number(el.value);poner(v);}
   else if(sel)c[sel]=sel==='carga'?el.value:el.value==='1';
  },false,sel!=='dia'&&sel!=='edit');
  root.querySelectorAll('details').forEach((d,j)=>d.open=abiertos[j]||false);
 });
 root.addEventListener('click',async ev=>{
  const el=(ev.target as HTMLElement).closest('button[data-a]') as HTMLButtonElement;
  if(!el)return;
  const [a,id]=el.dataset.a!.split(':');const j=Number(id);
  if(a==='exit'){dialog.close();return;}
  if(a==='optimizar'||a==='fijar'){
   try{
    validarTren14(c);
    if(c.picada!==(f.modo==='Mecanizado'))throw Error('La caña del ensayo debe coincidir con la modalidad del frente.');
    if(a==='fijar'&&Object.keys(c.propios).length)throw Error('El presupuesto requiere un armado común. Usá Optimizar para comparar los modelos habilitados.');
    if(a==='fijar'&&(q.entrada.frentes?.[f.id]?.logistica??q.entrada.logistica)?.activo)throw Error('El perfil detallado ya fija el armado. Cambiá a perfil promedio para fijarlo desde el catálogo.');
    const datos=tomarTren14(c,a==='fijar');datos.precio=c.precio;
    if(c.carga==='azar')datos.carga='min';
    if(a==='optimizar'){datos.campo=null;datos.ingenio=null;}
    api.aplicarTrenes(datos,a==='fijar'&&f.rutas.length===1?c.mulas:undefined);dialog.close();
   }catch(e){alerta=(e as Error).message;render(true);}
   return;
  }
  if(a==='open'){($('archivo') as HTMLInputElement).click();return;}
  if(a==='excel'){try{await api.excel(excel());}catch(e){alerta=(e as Error).message;render(true);}return;}
  if(a==='save'){const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify({version:'CATE-Trenes-1',param:c},null,2)],{type:'application/json'}));link.download='CATE-Trenes-Caneros.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000);return;}
  actuar(()=>{
   if(a==='tab')tab=j;
   if(a==='pick')edit=id;
   if(a==='dia')dia=j;
   if(a==='ambos'){c.mulas=2;c.a=1;c.i=1;edit='comun';tab=0;}
   if(a==='plus')poner([...armar(),armar().at(-1)]);
   if(a==='minus'&&armar().length>1)poner(armar().slice(0,-1));
   if(a==='inherit')delete c.propios[edit];
   if(a==='mix4')poner([1,1,1,1]);
   if(a==='mix5')poner([1,1,0,0,0]);
   if(a==='m98'){c.picada=true;poner([1,3,3,3]);}
   if(a==='mix'){poner(diag.mix[j].v);tab=1;}
   if(a==='avance'){c.i=Math.max(c.i,1);c.propios.I01=diag.validadas[j].v;edit='I01';tab=0;}
   if(a==='rule'&&!c.corredor.trim())throw Error('Identificá el corredor primero para asociar la documentación.');
   if(a==='rule')c.reglas.push({firma:firmaTren14(armar()),km:c.km,ruta:c.corredor,codigo:codigoTren14(c,armar()),largo:0,permitido:0,semi:0,colero:0,ancho:0,anchoMax:0,alto:0,altoMax:0,separacion:0,bruto:0,tara:0,porEje:0,referencia:'',verificado:false});
   if(a==='new')c.catalogo.push({nombre:'Modelo '+(c.catalogo.length+1),larga:[0,0],picada:[0,0],s:2,r:3,limite:0,usar:false});
   if(a==='azar'){c.semilla=c.semilla%2147483646+1;c.carga='azar';}
   if(a==='case'){const row=diag.planes.items[j];c.a=row.a;c.i=row.i;c.mulas=row.m;tab=0;}
   if(a==='reset'){Object.assign(c,structuredClone(base));edit='comun';tab=0;rutaSel=-1;dia=1;}
  },['case','tab','pick','reset','avance','mix','ambos'].includes(a),!['tab','dia','pick'].includes(a));
 });
 try{calcular();render();dialog.showModal();}catch(err){dialog.remove();throw err;}
}

