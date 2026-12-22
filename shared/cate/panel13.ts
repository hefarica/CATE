import { franjas14, guia14 } from './jornal14';
import { personal14, sabana14, configuracion14 } from './sabana14';
import { montar14 } from './interfaz14';
import { calcular13, escenarios13, normalizar13, ficha13, clases13, ops13 } from './diseno13';
import { MUNICIPIOS, INGENIOS_UBICACIONES, distanciaKm } from './ubicacion';
import { CARGOS_BASE, PERIODO_BASE, INGENIOS_BASE } from './seed';
import { calcularCorte14, referenciaCorte14 } from './corte14';
import { bandas14, fletes14, ruta14 } from './fletes14';
import { tablas13 } from './export13';
export const estilo13=`
:host{display:block;color:#17392d;font:14px/1.5 "IBM Plex Sans",Segoe UI,system-ui,sans-serif;--ink:#123d2d;--edge:#d6ded2;--soft:#edf3ea;--paper:#fffef9;--gold:#e9a23e;--sub:#637269}
*{box-sizing:border-box}h1,h2,h3,p{margin:0}h1,h2,h3{font-family:"Bricolage Grotesque",Segoe UI,system-ui,sans-serif;letter-spacing:-.035em;line-height:1.14}h1{font-size:clamp(27px,3vw,39px);font-weight:735}h2{font-size:22px}h3{font-size:17px}.row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.split{justify-content:space-between}.top{margin-bottom:17px}.top p,.minor{font-size:13px;color:var(--sub);margin-top:6px}.ey{font:600 10px/1.6 ui-monospace,monospace;letter-spacing:1.7px;text-transform:uppercase;color:#94601f;display:block;margin-bottom:7px}.ico{display:inline-flex;align-items:center;justify-content:center;color:#fff;background:#386749;border-radius:50%;width:25px;height:25px;font-size:12px;margin-right:8px;font-weight:500;vertical-align:middle}
.wrap{max-width:1530px;margin:0 auto 28px}.box{background:var(--paper);border:1px solid var(--edge);border-radius:12px;margin-bottom:14px;overflow:hidden}section,.pad{padding:18px 21px}section+section{border-top:1px solid var(--edge)}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(167px,100%),1fr));gap:13px;align-items:end}.maininputs{grid-template-columns:1.55fr .95fr 1.04fr 1fr;align-items:end}label,.field{font-size:12px;font-weight:650;display:grid;gap:5px;color:#345342}.help{font-size:12px;color:#5d6d63}.units{font-size:11px;font-weight:500;margin-left:6px;color:#708275}
button,select,input{font:inherit;color:inherit;min-width:0;outline-offset:3px}button,select{cursor:pointer}select,input{padding:10px;border:1px solid #cdd9ca;background:white;border-radius:7px;min-height:41px;width:100%;font-size:14px;font-weight:550}input[type=number]{font-variant-numeric:tabular-nums}input:focus,select:focus,button:focus-visible{outline:2px solid #c67a1c}button{background:transparent;border:1px solid #bfcebf;padding:9px 14px;line-height:1.32;font-size:13px;font-weight:600;border-radius:7px}button:hover{background:#e8f0e6}button.main,button.sel{background:#19583e;color:white;border-color:#19583e}button.main{padding:12px 20px;font-size:14px}button:disabled{opacity:.53;cursor:wait}.segments{display:flex;gap:3px;background:#edf1e8;border-radius:8px;padding:3px}.segments button{flex:1;border-color:transparent;font-size:13px;padding:8px}.segments button.sel{background:#fff;color:#184d31;box-shadow:0 1px 5px #28342420;border-color:#bdcdb7}.search{max-width:228px;min-height:34px;padding:7px 10px;font-size:12px}.chips{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 10px}.chips button{border-radius:22px;padding:6px 12px;font-weight:500;font-size:12px}.chips button.sel{background:#205e42}.mu{max-height:237px;overflow:auto;padding:2px}.mu p{margin-top:8px}.modes{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0 6px}.modes button{text-align:left;padding:12px}.modes button.sel{background:#eff6ec;color:#123e29;border-color:#2b724c;box-shadow:inset 3px 0 #25734c}.modes small{display:block;font-weight:400;font-size:12px;line-height:1.48;margin-top:5px;color:#536359}details{border-top:1px solid var(--edge)}details>summary{cursor:pointer;color:#274837;font-weight:650;padding:13px 20px;font-size:14px}details>summary:hover{background:var(--soft)}details[open]>summary{background:var(--soft)}details>div{padding:16px 21px}.space{margin-top:14px}.bar{padding:15px 20px;background:#f3f6ee;border-top:1px solid var(--edge)}.hint{color:#573c13;background:#fff3d7;border:1px solid #ecd5a1;border-radius:7px;padding:11px 14px;font-size:13px;line-height:1.55}.bad{color:#9c3325!important}.ok{color:#176643!important}.badbox{background:#fff1ea;color:#983923;padding:12px 16px;border-left:3px solid #c15131;border-radius:5px}.dark{background:#123d2d;color:white;padding:20px 22px}.dark .ey{color:#ffd599}.dark .minor{color:#d5e8d9}.metrics{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:22px}.metric{border-left:1px solid #ffffff40;padding:0 14px}.metric:first-child{border:0;padding-left:0}.metric span{display:block;font-size:12px;color:#d9e9db}.metric b{display:block;color:#fff;font-size:clamp(18px,2.1vw,28px);letter-spacing:-.045em;white-space:nowrap}.metric b.mark{color:#ffd08b}.metric small{color:#d9e9db;font-size:11px}.badge{display:inline-flex;align-items:center;background:#e8f3e7;color:#235237;padding:5px 10px;border-radius:24px;font-size:12px;font-weight:650}.dark .badge{color:#fcdb96;background:#ffffff16;border:1px solid #ffffff38}
.scroller{overflow:auto;overscroll-behavior-inline:contain;margin-top:12px;border:1px solid var(--edge);border-radius:8px;scrollbar-width:thin}table{border-collapse:separate;border-spacing:0;width:100%;font-size:12.5px;white-space:nowrap;font-variant-numeric:tabular-nums}th,td{padding:10px 11px;text-align:right;border-bottom:1px solid #e1e8df}th{font-size:11.5px;font-weight:650;white-space:normal;line-height:1.35;min-width:82px;background:#ebf2e9;color:#466453}tr:last-child td{border-bottom:0}tr:nth-child(2n) td{background:#fbfbf7}tr:hover td{background:#eff5ec}th:first-child,td:first-child{position:sticky;left:0;z-index:1;text-align:left;border-right:1px solid #dae4d7;font-weight:600}td:first-child{background:var(--paper)}tr.sum td,tr.hit td{background:#e3f0e4!important;color:#15442c;font-weight:700}.num{font-variant-numeric:tabular-nums}.rowtab{display:flex;gap:7px;padding:10px 18px;overflow:auto;border-bottom:1px solid var(--edge)}.rowtab button{flex-shrink:0;border:0}.rowtab button:not(.sel){color:var(--sub)}.plano{padding:20px 21px}.subt{margin:22px 0 8px}.rule{background:#f6f5ed;border-radius:7px;padding:10px 14px;margin-top:12px;border-left:3px solid #d4963f;font-size:13px}.bars{display:grid;gap:12px;margin:16px 0}.line{display:grid;grid-template-columns:92px minmax(100px,1fr) 100px;align-items:center;gap:10px;font-size:12px}.line b{text-align:right;font-variant-numeric:tabular-nums}.trk{background:#ecf0e6;border-radius:6px;height:14px;display:flex;overflow:hidden}.trk i{display:block;height:100%;background:#216344}.trk i:nth-child(2){background:#91b67a}.trk i:nth-child(3){background:#e8b569}.legend{display:flex;flex-wrap:wrap;gap:18px;color:var(--sub);font-size:12px}.legend i{display:inline-block;border-radius:2px;width:9px;height:9px;margin-right:4px}ul{padding-left:20px;margin:8px 0}li{margin:5px 0}#alerta:empty{display:none}#alerta{margin-bottom:12px}.action{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.action button{font-size:12px}.two{display:grid;grid-template-columns:1fr 1fr;gap:20px}.tag{padding:2px 5px;color:#5c624f;background:#f2f0e7;font-size:11px;border-radius:5px}.off{opacity:.58}.result{scroll-margin-top:20px}.hero{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px}.link{font-size:12px;padding:5px 9px}.condition{display:grid;grid-template-columns:1fr 1.5fr 1.2fr auto;gap:8px;align-items:end;margin:10px 0}
.staff-kpi{margin:16px 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(180px,100%),1fr));gap:8px}.staff-kpi div{display:grid;gap:4px;background:#edf4e9;border-radius:9px;padding:13px}.staff-kpi b{font-size:25px;font-variant-numeric:tabular-nums}.staff-kpi span,.staff-kpi small{color:#405c46;font-size:12px}.staff-kpi div:last-child{background:#17432f;color:white}.staff-kpi div:last-child :is(span,small){color:#eaf4df}.apoyo .grid{margin:12px 0}.apoyo .scroller{margin-bottom:12px}.quotes label{min-width:170px;text-align:left}.quotes input{text-align:right}.apoyo h3{margin-bottom:6px}.apoyo :is(input,select){background:#fffbef}.rule a{color:#245939}.servicio{border-top:1px solid var(--edge);padding-top:17px;margin-top:18px}.cm input{min-width:102px;text-align:right;padding:7px 9px}.cm input[type=text]{min-width:215px;text-align:left}
 .servicio .minor{margin:8px 0}.servicio details{margin-top:12px}.servicio .grid{margin-top:8px}
 @media(max-width:960px){.maininputs,.metrics{grid-template-columns:repeat(2,1fr)}.metric{padding:5px 0;border:0}.two{grid-template-columns:1fr}.modes{grid-template-columns:1fr}.condition{grid-template-columns:1fr 1fr}.hero{display:block}.hero>*+*{margin-top:12px}}
@media(max-width:560px){section,.pad,.plano,details>div,.bar,.dark{padding:14px}.maininputs{grid-template-columns:1fr}.grid{grid-template-columns:1fr 1fr}.metrics{gap:13px}.metric b{font-size:18px}.modes button{padding:9px}.top{display:block}.top .action{margin-top:12px}.search{max-width:none}.scroller{max-width:100%}th,td{padding:9px}.line{grid-template-columns:70px 1fr 78px}.ey{letter-spacing:1px}}
@media print{.form,.top button,.action,.rowtab,#alerta{display:none}.scroller{overflow:visible;border:none}th,td{font-size:8px;white-space:normal;padding:4px;min-width:0}.dark,.dark *{color:#17392d!important;background:white}.plano{padding:8px}section{break-inside:avoid}.box{border:none}}
`;


export function montar13(host:HTMLElement, api:any={}){
 const root=host.shadowRoot||host.attachShadow({mode:'open'});
 const $=(key:string)=>root.getElementById(key) as HTMLElement;
 const esc=(s:any)=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
 const n=(x:any,k=0)=>Number.isFinite(x)?Number(x).toLocaleString('es-CO',{minimumFractionDigits:k,maximumFractionDigits:k}):'—';
 const cop=(x:any,k=0)=>Number.isFinite(x)?'$'+n(x,k):'—';
 const mm=(x:number)=>Number.isFinite(x)?cop(x/1e6,2):'—';
 const pct=(x:number)=>Number.isFinite(x)?n(x*100,2)+' %':'—';
 const ht=(x:string)=>x==='12x24'?'12/24':x.replace('x',' × ');
 const btn=(key:string,t:string,s=false,cl='')=>'<button type="button" data-do="'+esc(key)+'" class="'+(s?'sel ':'')+cl+'"'+(s?' aria-pressed="true"':'')+'>'+t+'</button>';
 const grid=(s:string)=>'<div class="grid">'+s+'</div>';
 const ayuda=(s:string)=>'<p class="minor">'+s+'</p>';
 const nota=(s:string)=>'<div class="rule">'+s+'</div>';
 const titulo=(s:string)=>'<h3 class="subt">'+s+'</h3>';
 const tabla=(labels:string,rows:any[][],es=(row:any[],i:number)=>false)=>'<div class="scroller"><table><thead><tr>'+labels.split('|').map(v=>'<th>'+esc(v)+'</th>').join('')+'</tr></thead><tbody>'+rows.map((r,i)=>'<tr'+(es(r,i)?' class="hit"':'')+'>'+r.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
 const col=(label:string,txt:string,id:string)=>'<details id="d'+id+'"><summary>'+esc(label)+'</summary><div>'+txt+'</div></details>';
 let extra=structuredClone(api.extra||{}),guardados=structuredClone(api.operacion?.guardados||[]);
 let liberar:(()=>void)|undefined;
 function cerrarCentro(){liberar?.();liberar=undefined;$('centro').hidden=true;$('original').hidden=false;}
 function centro(grupo?:string){
  if(!q)calcular(false);
  liberar?.();$('centro').hidden=false;$('original').hidden=true;
  try{
   liberar=montar14($('centro'),q,{...api,grupo,extra,operacion:{...(api.operacion||{}),guardados},
    cerrar:()=>{cerrarCentro();$('result').scrollIntoView({block:'start'});},
    cambios:(x:any,v:any)=>{extra=structuredClone(x);guardados=structuredClone(v||[]);api.cambios?.(extra,guardados);},
    elegir:(nueva:any,x:any)=>{const next=normalizar13(nueva);calcular13(next);e=next;extra=structuredClone(x||{});cerrarCentro();form();calcular(true);}
   });
   $('centro').scrollIntoView({block:'start'});
  }catch(err){cerrarCentro();throw err;}
 }
 // Las entradas históricas sin criterio conservan su flete lineal y el cargo C5.
 function abrirEntrada(){
  const inicio=api.entrada;
  if(!inicio||Object.keys(inicio).every(k=>k==='meta'))
    return normalizar13({meta:inicio?.meta??.08,baseJornal:'Transporte',fleteCalculo:'Municipios',corteManual:referenciaCorte14()});
  // Un borrador puede estar a medio editar, por ejemplo sin precio de venta.
  // La validación completa se repite al calcular, antes de mostrar o guardar resultados.
  try{return normalizar13(inicio);}
  catch{return {...normalizar13({meta:.08}),...structuredClone(inicio)};}
 }
 let e=abrirEntrada(), q:any, tab=0, ix=0, lab='', busy=false;
 const leer=(key:string)=>key.split('.').reduce((w:any,k)=>w?.[k],e);
 const poner=(key:string,v:any)=>{
   const parts=key.split('.'),k=parts.pop()!;
   const w=parts.reduce((w:any,k)=>w[k]??(w[k]={}),e);
   if(v==null||v==='')delete w[k];else w[k]=v;
 };
 const inp=(key:string,label:string,def:any='',factor=1,texto=false)=>{
   const value=leer(key),form=(v:any)=>v==null||v===''?'':typeof v==='number'?Number((v*factor).toFixed(7)):v;
   return '<label>'+esc(label)+'<input data-key="'+esc(key)+'" type="'+(texto?'text" maxlength="120':'number" step="any')+'" data-factor="'+factor+'" value="'+esc(form(value))+'" placeholder="'+esc(form(def))+'"></label>';
 };
 const sel=(key:string,label:string,op:any[])=>'<label>'+esc(label)+'<select data-key="'+esc(key)+'">'+op.map(a=>Array.isArray(a)?a:[a,a]).map(([v,t])=>'<option value="'+esc(v)+'"'+(String(leer(key)??'')===String(v)?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label>';
 const turnos=[['Auto','Sugerir turno'],['3x8','3 × 8 horas'],['12x24','Rotación 12/24'],['2x12','2 × 12 horas']];
 const packages=[[0,'Comparar P1 a P10'],...[1,2,3,4,5,6,7,8,9,10].map((v,i)=>[v,'P'+v+' · '+['Propio','Operador externo','Taller externo','Administración externa','Alquiler integral','Alquiler de equipo','Alquiler y taller','Alquiler y operador','Canon mensual','Integral por t'][i]])];
 const pago=[['Auto','Comparar vínculos'],['Propio','Planta propia'],['Tercero','Jornal externo']];
 const fields=(list:string[][],prefix='')=>list.map(([k,t])=>inp(prefix+k,t)).join('');
 const campoTurno=(pref='')=>sel(pref+'turno','Esquema de trabajo',pref?[['','Heredar'],...turnos]:turnos);
 const salar=()=>grid(CARGOS_BASE.filter(x=>!['C3','C16'].includes(x.id)).map(x=>inp('salarios.'+x.id,x.id+' · '+(x.id==='C16'?'Recogedores manuales':x.id==='C2'?'Alzador · operador de la alzadora':x.nombre),x.salarioBase)).join(''));
 // La edición porcentual actualiza solo la vista previa para conservar el foco.
 const idsFrentes=()=>Array.from({length:Math.max(1,Math.min(e.numero||1,32))},(_,i)=>'F'+(i+1));
 const manuales=()=>idsFrentes().filter(id=>(e.frentes[id]?.modo||e.modo)==='Manual');
 let ambito='';
 const prefijoCorte=()=>ambito?'frentes.'+ambito+'.corteManual':'corteManual';
 const servicio=()=>leer(prefijoCorte())??e.corteManual;
 function editarCorte(){
   const p=prefijoCorte();
   if(!leer(p))poner(p,structuredClone(e.corteManual||{vinculo:'Propio'}));
   if(!leer(p).tipos)poner(p,{...referenciaCorte14(),vinculo:leer(p).vinculo});
   return leer(p);
 }
 function campoCorte(t:any,i:number,k:string,label:string) {
   const tipo=k==='nombre'?'text" maxlength="100':'number" step="any" min="0'+(k==='porcentaje'?'" max="100':'');
   return '<input type="'+tipo+'" data-cm="'+k+'" data-fila="'+i+'" aria-label="'+label+' · fila '+(i+1)+'" value="'+esc(t[k])+'">';
 }
 function opcionesCorte(){
   const ids=manuales();
   if(!ids.length)return '';
   if(!ids.includes(ambito))ambito='';
   const local=ids.filter(id=>!!e.frentes[id]?.corteManual);
   const mostrar=ids.length>1||local.length;
   if(!mostrar)ambito='';
   const c=servicio(),tercero=c?.vinculo==='Tercero',manual=c?.fuente==='Ingresar';
   return '<div class="servicio"><div class="row split"><h3>Corte manual · costo de los corteros</h3>'+
     (mostrar?'<label>Aplicar a<select id="cm-frente"><option value="">Todos los manuales sin ajuste</option>'+ids.map(id=>'<option value="'+id+'"'+(id===ambito?' selected':'')+'>'+id+(local.includes(id)?' · personalizado':' · general')+'</option>').join('')+'</select></label>':'')+'</div>'+
     (mostrar?'<div id="cm-local"></div>':'')+
     '<div class="row space">'+btn('vinculo:Propio','Planta propia',!tercero)+btn('vinculo:Tercero','Tercerizado por tonelada',tercero)+'</div>'+
     (!tercero?ayuda('El cargo C5 se presupuesta en nómina durante el período pagado. Configurá su salario en los detalles avanzados.') :
      ayuda('El contratista cobra solo las toneladas de corte manual. El alzador y los recogedores se presupuestan por separado.')+
      '<div class="row space">'+btn('origenCM:Referencia','Tarifas de referencia',!manual)+btn('origenCM:Ingresar','Ingresar tarifas',manual)+'</div>'+
      ayuda(manual?'Definí nombre, COP/t y participación de cada tipo. Usá 0 % para excluir una modalidad.':'Maestro CATE · 10_PARAMETROS, filas 6 a 9. Los porcentajes se aplican a las toneladas, no al número de días.')+
      '<div class="scroller"><table class="cm"><thead><tr><th>Tipo de corte</th><th>Tarifa COP/t</th><th>Participación %</th><th>Aporte COP/t</th><th>t/día</th><th>t período</th>'+(manual?'<th>Editar</th>':'')+'</tr></thead><tbody>'+
      c.tipos.map((r:any,i:number)=>'<tr><td>'+(manual?campoCorte(r,i,'nombre','Tipo de corte'):esc(r.nombre))+'</td><td>'+(manual?campoCorte(r,i,'tarifa','Tarifa COP por tonelada'):cop(r.tarifa,3))+'</td><td>'+campoCorte(r,i,'porcentaje','Participación %')+'</td><td id="cm-a'+i+'"></td><td id="cm-d'+i+'"></td><td id="cm-m'+i+'"></td>'+(manual?'<td>'+btn('borrarCM:'+i,'Quitar',false,'link')+'</td>':'')+'</tr>').join('')+
      '</tbody></table></div><div class="row split space"><div role="status" id="cm-total"></div><div class="row">'+(manual?btn('agregarCM','+ Agregar tipo de corte'):'')+btn('baseCM','Restaurar mezcla del Excel',false,'link')+'</div></div><div id="cm-aviso"></div>'+
      ayuda('La vista previa usa el volumen solicitado. El plan final limita el pago a lo que puede cortar y transportar el frente.'))+'</div>';
 }
 function vistaCorte(){
   const c=servicio(),ids=manuales();
   if($('cm-local')){
     const lista=ids.filter(id=>e.frentes[id]?.corteManual);
     $('cm-local').innerHTML=ambito?(lista.includes(ambito)?btn('heredarCM','Volver al ajuste general',false,'link'):ayuda('Al editar, se crea una condición propia para '+ambito+'.')):ayuda(lista.length?'Con ajuste propio · '+lista.join(', '):'Esta mezcla se aplica a los frentes manuales.');
   }
   if(!$('cm-total')||!c)return;
   const peso=(id:string)=>e.frentes[id]?.peso??1;
   const suma=(ids:string[])=>ids.reduce((s,id)=>s+peso(id),0);
   const destinatarios=ambito?[ambito]:ids.filter(id=>!e.frentes[id]?.corteManual);
   const t=e.t*suma(destinatarios)/suma(idsFrentes());
   let total=0;
   c.tipos.forEach((r:any,i:number)=>{
     total+=r.porcentaje||0;
     $('cm-a'+i).textContent=r.tarifa&&r.porcentaje!=null?cop(r.tarifa*r.porcentaje/100,5):'—';
     $('cm-d'+i).textContent=r.porcentaje!=null?n(t*r.porcentaje/100,2):'—';
     $('cm-m'+i).textContent=r.porcentaje!=null?n(t*e.dias*r.porcentaje/100,2):'—';
   });
   const partes=Number(total.toFixed(8)).toLocaleString('es-CO',{maximumFractionDigits:8})+' %';
   try{
    const s=calcularCorte14(c,t*e.dias,e.dias)!;
    $('cm-total').innerHTML='<b class="ok">'+partes+' · '+cop(s.tarifaPonderada,5)+'/t</b> &nbsp; '+n(t,2)+' t/día × '+n(e.dias)+' días = '+n(s.toneladas,2)+' t';
    $('cm-aviso').innerHTML=nota('Servicio directo · <b>'+cop(s.costoDia,2)+'</b> por día con caña · <b>'+cop(s.costo,2)+'</b> en el período · '+n(e.pagados-e.dias)+' días sin corte a $0.');
   }catch(err:any){
    $('cm-total').innerHTML='<b class="bad">'+partes+' de 100 %</b>';
    $('cm-aviso').innerHTML='<p class="bad">'+esc(err.message)+'</p>';
   }
 }
 function accionCorte(a:string,v:string){
   if(a==='heredarCM')poner(prefijoCorte(),null);
   else if(a==='baseCM')poner(prefijoCorte(),referenciaCorte14());
   else {
    const c=editarCorte();
    if(a==='vinculo')c.vinculo=v;
    if(a==='origenCM'&&v!==c.fuente){
      if(v==='Referencia'){
        c.personalizadas=c.tipos;
        c.tipos=c.referencia||referenciaCorte14().tipos;
      }else{
        c.referencia=c.tipos;
        c.tipos=c.personalizadas||structuredClone(c.tipos);
      }
      c.fuente=v;
    }
    if(a==='agregarCM')c.tipos.push({nombre:'',tarifa:null,porcentaje:0});
    if(a==='borrarCM'){
      if(c.tipos.length===1)throw Error('Conservá al menos un tipo de corte.');
      c.tipos.splice(+v,1);
    }
   }
   $('cm-ui').innerHTML=opcionesCorte();vistaCorte();invalidate();
   if(a==='agregarCM')$('cm-ui').querySelectorAll<HTMLInputElement>('[data-cm="nombre"]')[servicio().tipos.length-1]?.focus();
 }
 const tramo=(b:any)=>b?n(b.desde,2)+' – '+n(b.hasta,2):'Fuera de tabla';
 const criterio=(v:string)=>v==='Municipios'?'Por municipio':v==='Promedio'?'Por distancia media':'Fijo + km';
 const fuenteFlete=(v:string)=>v==='Integral'?'Integral · M Rangos':v==='Modal'?'Por modalidad · M Rangos':'Curva CATE · hoja 13';
 function opcionesFlete(){
   return '<div class="servicio"><h3>Transporte · tarifa del servicio</h3>'+
    grid(sel('fleteCalculo','Cómo se cobra',[['Municipios','Por municipio · ponderar COP/t'],['Promedio','Un tramo por km promedio'],['Lineal','Flete fijo + COP/t por km']])+
       sel('fleteTabla','Tabla de referencia',[['Integral','Integral · 1 a 150 km'],['Modal','Manual o mecánico · anexo'],['CATE','Curva CATE · hasta 55 km']]))+
    ayuda('El flete se cobra por tonelada transportada. Las horas de tractomula y los contratos de equipos son costos operativos independientes.')+
    '<div id="rutas">'+rutas()+'</div><div id="flete-vivo" aria-live="polite"></div>'+
    col('Ver rangos y valores de referencia',ayuda('M Rangos · Q8 a S36. El anexo por modalidad distingue de 50,01 a 65 km y usa el integral en los demás tramos. La curva de la hoja 13 usa la tarifa de la columna B hasta cada límite superior.')+
    tabla('Rango km|Integral COP/t|Manual COP/t|Mecánico COP/t|Fuente de la fila',bandas14('Integral',e.modo).map((b,i)=>[tramo(b),cop(b.tarifa),cop(bandas14('Modal','Manual')[i].tarifa),cop(bandas14('Modal','Mecanizado')[i].tarifa),b.fuente]))+
    tabla('Rango km|Curva CATE COP/t|Fuente de la fila',bandas14('CATE',e.modo).map(b=>[tramo(b),cop(b.tarifa,4),b.fuente])),'bandas')+'</div>';
 }
 function vistaFlete(){
   const ing=INGENIOS_UBICACIONES.find(x=>x.id===e.ingenio)!;
   const total=e.municipios.reduce((s:number,id:string)=>s+(e.pesos[id]??1),0);
   if(!total){$('flete-vivo').innerHTML=ayuda('Seleccioná el origen de la caña.');return;}
   const base=INGENIOS_BASE.find(i=>i.id===e.ingenio);
   const valor=(k:'fleteFijo'|'fleteKm')=>e.tarifas==='Ingresar'?e.precios[k]??0:base?.[k]??(INGENIOS_BASE[0][k]+INGENIOS_BASE[2][k])/2;
   try{
    const filas=e.municipios.map((id:string)=>{
      const m=MUNICIPIOS.find(a=>a.id===id)!;
      const tDia=e.t*(e.pesos[id]??1)/total;
      return {nombre:m.nombre,...ruta14(e,id,distanciaKm(m,ing)),tDia,tServidas:tDia};
    });
    const f=fletes14(e,filas,valor('fleteFijo'),valor('fleteKm'));
    $('flete-vivo').innerHTML=resumenFlete(f,filas,true);
   }catch(err:any){$('flete-vivo').innerHTML='<p class="bad">'+esc(err.message)+'</p>';}
 }
 function resumenFlete(f:any,rutas:any[],previa=false){
   const cols=f.filas.map((r:any,i:number)=>[r.nombre,pct(r.proporcion),n(r.km,2),rutas[i].origen,tramo(r.banda),cop(r.tarifa,2),n(r.toneladasDia,2),n(r.toneladas,2),cop(r.aplicada,2),cop(r.total,2)]);
   return '<div class="row split space"><b>'+esc(fuenteFlete(f.tabla))+' · '+criterio(f.criterio)+'</b><b>'+cop(f.activa,2)+'/t · '+cop(f.total,2)+'</b></div>'+
     ayuda(previa?'Proyección sobre el volumen solicitado y la modalidad general. El plan detalla cada frente con su capacidad real.':'El importe aplicado corresponde a la referencia de venta antes de compararla con el piso de margen.')+
     tabla('Municipio|Reparto|Km ida|Distancia|Rango km|Tabla COP/t|t/día|t período|Aplicada COP/t|Flete período COP',cols)+
     nota('<b>'+n(f.km,2)+' km ponderados</b> · Rango '+tramo(f.promedio)+' km · '+cop(f.promedio?.tarifa,2)+'/t por distancia media · '+cop(f.ponderada,2)+'/t por municipio. Diferencia del período (municipios menos media) <b>'+cop(f.diferencia,2)+'</b>.')+
     ayuda('Se usan los pesos de reparto para promediar la distancia y, por separado, el valor de los tramos. Los ciclos y viajes se calculan por municipio.');
 }
 function resumenCorte(f:any){
   const s=f.corteManual;
   if(f.modo!=='Manual')return '';
   if(!s)return titulo('Corte manual · planta propia')+ayuda('Se incluye la nómina C5 de corteros. No se agrega un servicio por tonelada.');
   return titulo('Corte manual · pago al contratista')+
    ayuda((s.fuente==='Referencia'?'10_PARAMETROS · tarifa del Excel':'Tarifas ingresadas')+' · '+n(f.flota.corteros)+' corteros diarios de referencia del proveedor. Sin nómina propia de corteros.')+
    tabla('Tipo|Peso %|COP/t|Aporte COP/t|t/día|COP/día|t período|COP período',s.tipos.map((t:any)=>[t.nombre,n(t.porcentaje,3),cop(t.tarifa,3),cop(t.aporte,5),n(t.toneladasDia,2),cop(t.costoDia,2),n(t.toneladas,2),cop(t.costo,2)]).concat([['Total ponderado','100','—',cop(s.tarifaPonderada,5),n(s.toneladasDia,2),cop(s.costoDia,2),n(s.toneladas,2),cop(s.costo,2)]]),r=>r[0]==='Total ponderado')+
    nota('Costo directo por '+n(s.dias)+' días con caña de '+n(e.pagados)+' · '+n(e.pagados-e.dias)+' días sin corte a $0. El costo completo de la labor incluye además sus apoyos y gastos generales.');
 }
 function rutas(){
   const i=INGENIOS_UBICACIONES.find(x=>x.id===e.ingenio)!;
   return e.municipios.map((key:string)=>{
     const m=MUNICIPIOS.find(x=>x.id===key)!;
     return '<div class="grid space"><b>'+esc(m.nombre)+'</b>'+inp('km.'+key,'Km de ida',n(ruta14({...e,km:{}},key,distanciaKm(m,i)).km,2))+inp('pesos.'+key,'Peso de reparto',1)+'</div>';
   }).join('')+ayuda('Los pesos se normalizan al total. Usá 2 y 1 para repartir dos tercios y un tercio. Los km de ida ingresados tienen prioridad. Las estimaciones usan la distancia entre cabecera y planta × 1,30. Manuelita tiene cuatro distancias de anexo en los modos por tramos.');
 }
 function operadorBase(t:string,prefijo=''){
  const id=ops13[t];if(!id)return '';
  const cargo=CARGOS_BASE.find(c=>c.id===id)!;
  const base=leer(prefijo+'salarios.'+id)||leer('salarios.'+id)||cargo.salarioBase;
  return grid([5,9,10].map(i=>{
    const k='equipos.'+t+'.salarioP'+i;
    return inp(prefijo+k,'Básico operador '+t+' · P'+i+' COP/mes',prefijo?(leer(k)||base):base);
  }).join(''));
 }
 function flota(){
  return clases13.map((t,i)=>{
   const spec:any=ficha13(t);
   return col(t,grid(inp('fijas.'+t,'Unidades fijas','Automático')+sel('paquetes.'+t,'Contrato',[['','Heredar'],...packages.slice(1)])+
     (t==='Vagón cañero'?'':sel('equipos.'+t+'.operadorEnCanon','Operador en P9 · '+t,[[0,'Operador propio'],[1,'Incluido en el canon']]))+
     [['rendTH','Rendimiento t/h'],['costoPropioH','Posesión COP/h'],['valorEquipo','Inversión COP'],['diarioGalH','Diésel gal/h'],['precioGal','COP/gal'],['pmH','Preventivo COP/h'],['correctivoH','Correctivo COP/h'],['mttoTerceroH','Taller externo COP/h'],['horaExterna','Operador tercero COP/h'],['intervalo','Intervalo PM en h'],['horometro','Horómetro inicial']].map(([k,l])=>inp('equipos.'+t+'.'+k,l,spec[k])).join(''))+
     titulo('Ofertas del proveedor')+ayuda('Cada precio aplica al alcance indicado. Los importes en gris vienen de la base. Verificá sobre todo si P5 incluye personal, taller y diésel.')+
     grid(['P5 · Todo costo/h','P6 · Solo máquina/h','P7 · Máquina/h sin taller','P8 · Máquina y taller/h','P9 · Canon/mes','P10 · Todo costo/t'].map((label,j)=>inp('ofertas.'+t+'.'+(5+j),label,j===5?spec.precioOfertaT:j===4?spec.canonMes:spec.alquilerH)).join(''))+
     (ops13[t]?titulo('Salario dentro del paquete')+ayuda('Ingresá el básico mensual que declara el proveedor por operador, sin recargos ni auxilio. Si se deja en blanco se estima con el cargo. P9 aplica cuando el canon incluye operador. El salario explica el precio del paquete y no genera otro cobro.')+operadorBase(t):''), 'eq'+i);
  }).join('');
 }
 function historialJornales(){
  const filas=(e.soportesJornal||[]).map((r:any,i:number)=>{
   const k='soportesJornal.'+i+'.',id=i+1;
   const opciones=['Todos',...idsFrentes()];
   if(r.frente&&!opciones.includes(r.frente))opciones.push(r.frente);
   return '<div class="servicio">'+grid(
    sel(k+'frente','Frente · '+id,opciones)+sel(k+'cargo','Servicio · '+id,[['C1','Guardavías'],['C3','Ayudantes'],['C16','Recogedores']])+
    sel(k+'franja','Horario pagado · '+id,[['U12','Tarifa única de 12 h'],['U8','Tarifa única de 8 h'],...franjas14.map(f=>[f.id,f.nombre])])+
    inp(k+'soporte','Referencia · '+id,'Factura y línea',1,true)+inp(k+'cantidad','Jornales pagados · '+id)+inp(k+'importe','Total pagado COP · '+id))+
    '<div class="row split space"><b id="unitJ-'+i+'"></b>'+btn('quitarJ:'+i,'Quitar línea')+'</div></div>';
  }).join('');
  return col('Pagos de referencia · '+(e.soportesJornal||[]).length+(e.soportesJornal?.length===1?' registro':' registros'),
    ayuda('Usá pagos comparables por servicio completo. El precio es la suma pagada dividida por los jornales cubiertos. Primero se busca el frente específico y luego Todos. Dentro de cada grupo se prioriza la franja exacta sobre el precio único. Las ofertas nuevas tienen prioridad. Un registro de referencia no genera un gasto de ejecución.')+
    filas+btn('addJ','Agregar pago de referencia'), 'pagosJ');
 }
 function editorApoyo(id:'C1'|'C3'|'C16',prefijo=''){
  const ay=id==='C3',cargo=id==='C1'?'Guardavías':ay?'Ayudantes':'Recogedores',key=ay?'ayu':'rec';
  const def=CARGOS_BASE.find(c=>c.id===id)!;
  const fr=!!prefijo, opciones=fr?[['','Heredar'],...pago]:pago;
  const label=fr?prefijo.split('.')[1]+' · ':'';
  const campo=(ruta:string,t:string,v:any='',factor=1,texto=false)=>inp(prefijo+ruta,label+t,fr?(leer(ruta)??v):v,factor,texto);
  const filas=franjas14.map(x=>'<tr><td>'+x.horas+' h · '+x.nombre+'</td><td>'+
   campo('preciosJornal.'+id+'.'+x.id,cargo+' · ordinario '+x.id,'Usar base')+'</td><td>'+
   campo('preciosJornal.'+id+'.'+x.id+'F',cargo+' · festivo '+x.id,'Usar base')+'</td></tr>').join('');
  return (id==='C1'?'<div class="servicio apoyo"><h3>Guardavías por franja</h3>'+(fr?grid(campo('jornal8','Jornal único guardavías 8 h · COP')+campo('jornal12','Jornal único guardavías 12 h · COP')+campo('salarios.C1','Salario mensual guardavías · COP',def.salarioBase)):'')+grid(campo('margenJornal.C1','Adicional del proveedor %',0,100)+campo('proveedoresApoyo.C1','Proveedor de guardavías','Sin identificar',1,true)):'<div class="servicio apoyo"><h3>'+cargo+' · '+(ay?'apoyo del frente':'alce manual')+'</h3>'+
   ayuda(ay?'Se distribuyen una sola vez entre las labores activas.':'Recogen caña detrás de la alzadora. El operador se presupuesta aparte, incluso con cero recogedores.')+
   grid(sel(prefijo+(ay?'vinculoAyu':'vinculoRec'),label+'Vínculo de '+cargo.toLowerCase(),opciones)+
    (ay?campo('ayudantes','Ayudantes por turno',3):sel(prefijo+'recogedores',label+'Por alzadora y turno',[...(fr?[['','Heredar']]:[]),[-1,'Optimizar'],[0,'Sin recogedores'],[1,'1 recogedor'],[2,'2 recogedores'],[3,'3 recogedores'],...[4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20].map(u=>[u,u+' recogedores'])]))+
    campo('salarios.'+id,'Salario mensual '+cargo.toLowerCase()+' · COP',def.salarioBase)+
    campo('margenJornal.'+id,'Adicional del proveedor %',0,100))+
   grid(campo(key+'8','Jornal único '+cargo.toLowerCase()+' 8 h · COP',0)+campo(key+'12','Jornal único '+cargo.toLowerCase()+' 12 h · COP',0)+campo('proveedoresApoyo.'+id,'Proveedor de '+cargo.toLowerCase(),'Sin identificar',1,true)))+
   '<div id="guia-'+label.slice(0,-3)+id+'"></div>'+
   '<details class="quotes"><summary>Ingresar tarifas por horario · '+cargo.toLowerCase()+'</summary><div>'+
   ayuda('Ingresá el precio completo del puesto por turno, en COP. Primero se usa la oferta por horario, después el jornal único, luego los pagos previos y por último el cálculo por básico. El precio festivo es el valor completo de esa franja.')+
   '<div class="scroller"><table><thead><tr><th>Jornada</th><th>Ordinaria · COP</th><th>Festiva · COP</th></tr></thead><tbody>'+filas+'</tbody></table></div></div></details></div>';
 }
 function verGuias(){
  (e.soportesJornal||[]).forEach((r:any,i:number)=>{const el=$('unitJ-'+i);if(el)el.textContent=r.cantidad>0&&r.importe>0?cop(r.importe/r.cantidad,2)+' por jornal':'Completá cantidad e importe.';});
  for(const fid of ['',...idsFrentes()]){
   const conf=fid?configuracion14(e,fid):e;
   for(const id of ['C1','C3','C16']){
    const el=$('guia-'+fid+id);if(!el)continue;
    const fichas=guia14(conf,id);
    if(id==='C1'&&conf.baseJornal!=='Transporte'&&!Object.values(conf.preciosJornal?.C1||{}).some(Boolean)&&conf.margenJornal?.C1==null&&!fichas.some(r=>r.historial)){
     el.innerHTML=ayuda('Se conserva el cálculo vial del proyecto. Elegí Transporte 2026 o registrá precios por horario para desglosarlo.');continue;
    }
    const fmt=(r:any)=>[r.nombre,cop(r.normal.devengado,2),cop(r.normal.costo,2),cop(r.normal.sugerido),cop(r.festivo.sugerido),cop(r.efectivo,2),cop(r.efectivo*conf.dias),r.origen];
    const ref=fichas[0].normal, per={...PERIODO_BASE,...conf.ajustes};
    const horas=(f:any)=>[f.nombre,f.normal.od,f.normal.on,f.normal.ed,f.normal.en,cop(f.normal.devengado,2),cop(f.soloFinal?.devengado,2),cop(f.festivo.devengado,2)];
    const valorHora=(f:any,t:string)=>[t,...f.tarifaHora.map((v:number)=>cop(v,2))];
    const abierto=el.querySelector('details')?.open;
    const horarios=fichas.filter(r=>conf.turno==='Auto'||r.horas===(conf.turno==='3x8'?8:12));
    el.innerHTML=tabla('Jornada|COP / jornal|1 puesto × '+n(conf.dias)+' días|Origen',horarios.map(r=>[r.nombre,cop(r.efectivo,2),cop(r.efectivo*conf.dias),r.origen]))+
     '<details class="quotes"'+(abierto?' open':'')+'><summary>Cómo se estima el precio · '+esc(fichas[0].baseOrigen)+'</summary><div>'+
     ayuda('Básico <b>'+cop(ref.salario)+'</b> ÷ 30 = <b>'+cop(ref.dia,2)+'/día</b>. Básico ÷ '+n(per.horasOrdinariasMes)+' h = <b>'+cop(ref.hora,2)+'/h</b>. Con 42 h en seis días son 7 h ordinarias diarias.')+
     tabla('Valor por hora|Ord. día|Ord. noche|Extra día|Extra noche',[valorHora(ref,'Día hábil'),valorHora(fichas[0].festivo,'Festivo o descanso')])+
     ayuda('Salario bruto por jornada. Las horas extras ya incluyen el valor de la hora. El recargo festivo se limita a las horas del día civil correspondiente.')+
     tabla('Jornada|Ord. día h|Ord. noche h|HE día h|HE noche h|Hábil|Festivo desde 00 h|Todo festivo',fichas.map(horas))+
     ayuda('El costo empresa agrega aportes, prestaciones, vacaciones, dotación y auxilio aplicables. El sugerido incluye '+pct(fichas[0].margen)+' adicional. El promedio pondera '+pct(per.pctDominicalFestivo)+' de descanso o festivo. La última cifra es el costo de un puesto en esa franja durante '+n(conf.dias)+' días activos. Para cubrir 24 h sumá las franjas de un mismo esquema.')+
     tabla('Franja|Bruto hábil|Empresa hábil|Sugerido hábil|Sugerido festivo|Jornal medio|1 puesto × '+n(conf.dias)+' días|Origen',fichas.map(fmt),(_,i)=>conf.turno!=='Auto'&&fichas[i].horas===(conf.turno==='3x8'?8:12))+'</div></details>';
   }
  }
 }
 function detalleJornal(f:any){
  const per=q.per, conf=configuracion14(e,f.id);
  const apo=f.personal.filter((p:any)=>p.cargoId==='C3'||p.cargoId==='C16'||p.cargoId==='C1'&&p.vialPorFranja);
  if(!apo.length)return '';
  const desglose=(a:any,b:any,v:any)=>[a,b,n(v.od),n(v.on),n(v.ed),n(v.en),n(v.hFestivo),cop(v.basico),cop(v.noche),cop(v.extraDia),cop(v.extraNoche),cop(v.festivo),cop(v.devengado),cop(v.costo),cop(v.sugerido)];
  return titulo('Comparación de planta y servicio por jornada')+btn('configNomina','Configurar jornales')+
   tabla('Cargo|Decisión|Jornales|COP/jornal medio|Planta MM|Tercero MM|Ahorro al tercerizar MM|Elegido MM',apo.map((p:any)=>[p.nombre,p.externo?'Tercero':'Propio',n(p.jornales),cop(p.jornal,2),mm(p.costoPropio),mm(p.costoTercero),mm(p.ahorroTercero),mm(p.costo)]))+
   apo.map((p:any)=>{
    const g=guia14(conf,p.cargoId);
    return '<div class="servicio"><h3>'+esc(p.nombre)+'</h3>'+
    ayuda('Básico '+cop(g[0].normal.salario)+'/mes ÷ 30 = '+cop(g[0].normal.dia,2)+'/día. Básico ÷ '+n(per.horasOrdinariasMes)+' h = <b>'+cop(g[0].normal.hora,2)+'/h</b> · '+p.puestos+' puestos × '+p.turnos+' turnos × '+p.dias+' días. '+esc(p.proveedor||''))+
    tabla('Franja|Jornales|Ordinario COP|Festivo COP|Ponderado COP|Servicio COP|Origen',p.porTurno.map((v:any)=>[v.turno,p.puestos*p.dias,cop(v.ord),cop(v.fest),cop(v.valor,2),cop(v.costo),v.origen]))+
    ayuda('El precio único cubre el turno completo. Si la franja tiene dos precios, el peso de descanso y festivo es '+pct(per.pctDominicalFestivo)+'. La opción de planta incluye '+p.pagados+' días pagados. El servicio cubre '+p.dias+' días.')+
    '<details><summary>Desglose por hora · 8 h y 12 h</summary><div>'+
    tabla('Horario|Calendario|Ord. día h|Ord. noche h|HE día h|HE noche h|Festivas h|Base COP|Noche COP|HE día COP|HE noche COP|Festivo COP|Devengado COP|Con cargas COP|Sugerido COP',
      g.flatMap(r=>[desglose(r.nombre,'Ordinario',r.normal),desglose(r.nombre,'Festivo completo',r.festivo),...(r.soloInicio&&r.soloFinal?[desglose(r.nombre,'Festivo hasta 00 h',r.soloInicio),desglose(r.nombre,'Festivo desde 00 h',r.soloFinal)]:[])]))+
    ayuda('Con cargas incluye el auxilio si aplica, dotación, prestaciones, vacaciones y aportes configurados. La tarifa sugerida suma '+pct(g[0].margen)+' de margen. Los importes de horas extra incluyen la hora y su recargo.')+'</div></details></div>';
   }).join('')+nota('Desde las 19 h hasta las 6 h rige el tramo nocturno. La hora extra nocturna lleva su recargo propio. El descanso se calcula por hora civil. La referencia salarial sirve para comparar alternativas. Si el proveedor cobra un precio único, ese valor cubre la franja.');
 }
 let tipo='Todos',buscar='',pagina=0;
 function grilla(f:any){
  const clean=(x:string)=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const lista=personal14(f,extra).lineas.filter(r=>(tipo==='Todos'||r.tipo===tipo)&&clean([r.plaza,r.cargo,r.cuenta,r.nombre,r.proveedor,r.equipo,r.paquete,r.labor].join(' ')).includes(clean(buscar)));
  const limite=30,fin=Math.max(0,Math.ceil(lista.length/limite)-1);
  pagina=Math.max(0,Math.min(fin,pagina));
  const visibles=lista.slice(pagina*limite,(pagina+1)*limite);
  return '<div class="row split space"><span class="help">'+n(lista.length)+' plazas · costo del filtro <b>'+cop(lista.reduce((s,r)=>s+r.total,0))+'</b></span><div class="row">'+
   (pagina?btn('pag:-1','← Anterior'):'')+'<span class="help">Página '+(pagina+1)+' de '+(fin+1)+'</span>'+(pagina<fin?btn('pag:1','Siguiente →'):'')+'</div></div>'+
   (lista.length?tabla('Plaza|Cargo|Vínculo|Quién paga|Paquete|Tarifa COP|Unidad|Costo periodo COP|Retenido incluido COP|Básico mensual|Fuente del básico|Bruto incluido COP|Con cargas incluido COP|h cubiertas prom.|HE prom.|Cobertura|Grupo|Puesto|Labor|Equipo|Proveedor|Nombre',visibles.map(r=>[r.plaza,r.cargo,r.tipo,r.cuenta,r.paquete||'—',cop(r.tarifa,2),r.unidad,cop(r.total,2),cop(r.retenido),cop(r.salario),r.fuenteBasico,cop(r.brutoIncluido,2),cop(r.costoIncluido,2),n(r.horas,1),r.he==null?'—':n(r.he,1),r.cobertura==='Por demanda'?r.bloque:r.cobertura,r.grupo||'—',r.puesto||'—',r.labor,r.ref||r.equipo||'—',r.proveedor||'—',r.cobertura==='Por demanda'?'Personal variable':r.nombre||'Sin asignar'])):ayuda('No hay plazas para esta consulta.'));
 }
 function laboralIntegral(f:any){
  const filas=f.personal.filter((x:any)=>x.integral);
  if(!filas.length)return '';
  return titulo('Salarios dentro de las tarifas integrales')+
   ayuda('CATE distingue el básico informado del estimado por cargo y calcula el costo con la dotación completa. El comparativo por horas supone que el tercero comparte su personal y le asigna al frente solo la fracción utilizada. El saldo debe cubrir los demás rubros del proveedor. La nómina retenida se presupuesta aparte.')+
   tabla('Equipo|Paquete|Básico COP/mes|Fuente|Plazas|Bruto/plaza|Con cargas/plaza|Nómina incluida|Paquete periodo|Saldo otros rubros|% laboral|Parte laboral por unidad|Unidad',
    filas.map((p:any)=>{const s=p.integral;return [s.equipo,s.paquete,cop(s.salario),s.origen,n(p.plantilla),cop(s.bruto/p.plantilla),cop(s.costoPersona),cop(s.nomina),cop(s.pago),cop(s.resto),pct(s.porcentaje),cop(s.costoUnidad,2),'COP/'+s.unidad]}))+
   (filas.some((p:any)=>p.integral.resto<-.005)?nota('La tarifa con saldo negativo no alcanza a cubrir la nómina con dedicación completa. Confirmá cómo se reparten las horas con el tercero.'):'')+
   '<details><summary>Si el proveedor comparte operadores entre frentes</summary>'+ayuda('La comparación prorratea el costo laboral por horas de máquina sobre las horas de cobertura del frente. No se reduce el salario de los operadores.')+
   tabla('Equipo|Horas de máquina|Horas cubiertas|Fracción de uso|Nómina imputable|Saldo para otros rubros',
   filas.map((p:any)=>{const s=p.integral;return [s.equipo,n(s.hMaquina,1),n(s.hCobertura,1),pct(s.fraccion),cop(s.parteUso),cop(s.saldoUso)]}))+'</details>';
 }
 function serviciosDia(f:any){
  const d=f.porDemanda;
  if(!d?.jornales)return '';
  const filas=f.personal.filter((p:any)=>p.porDemanda).flatMap((p:any)=>p.porTurno.map((x:any)=>[
   p.nombre,x.turno,n(p.puestos),n(p.dias),n(p.puestos*p.dias),cop(x.valor,2),cop(x.valor*p.puestos),cop(x.costo),x.origen,x.soporte||'—'
  ]));
  return titulo('Servicios por demanda · '+n(d.jornales)+' jornales por '+cop(d.importe))+
   ayuda('<b>'+n(d.puestosDia)+' jornales al día × '+n(d.dias)+' días activos</b> · '+n(d.horas)+' horas cubiertas. En los '+n(d.inactivos)+' días sin actividad este servicio cuesta $0. La cantidad de personas distintas puede variar.')+
   tabla('Servicio|Franja|Puestos|Días|Jornales|COP/jornal|COP/día activo|COP/periodo|Precio aplicado|Referencia',filas);
 }
 function listaPersonal(f:any){
  const a=personal14(f,extra);
  return '<div class="row split"><div><span class="ey">Dotación presupuestada · '+esc(f.id)+'</span><h2>Sábana de personal</h2></div><div class="row">'+btn('configNomina','Configurar jornales')+btn('plazas','Asignar nombres')+btn('personas','Excel de personal · todos los frentes',false,'main')+'</div></div>'+
   '<div class="staff-kpi">'+[['Planta propia',a.propios,cop(a.nomina)],['Servicio separado',a.terceros,cop(a.servicios)],['Incluidos en paquetes',a.incluidos,'Sin segundo cobro'],['Total de plazas',a.lineas.length,cop(a.total)+' en personal']].map(([k,v,w])=>'<div><span>'+esc(k)+'</span><b>'+v+'</b><small>'+esc(w)+'</small></div>').join('')+'</div>'+
   ayuda('La planta incluye reservas y relevos. Un servicio por demanda se registra por puesto y horario, sin asignarlo a una persona fija. '+(f.corteManual?'Incluye '+f.flota.corteros+' puestos diarios de corte por tonelada. ':'')+'En un paquete integral, la tarifa corresponde al equipo completo. El costo individual adicional es cero, salvo nómina retenida.')+
   serviciosDia(f)+laboralIntegral(f)+
   '<div class="row split space"><div class="row">'+['Todos','Propio','Tercero','Incluido'].map(k=>btn('filtro:'+k,k,k===tipo)).join('')+'<input id="buscarPlaza" aria-label="Buscar plaza" class="search" type="search" placeholder="Cargo, nombre o equipo" value="'+esc(buscar)+'"></div>'+
   '<div id="listaPlazas">'+grilla(f)+'</div>'+
   titulo('Cierre del frente')+tabla('Planta propia COP|Contratos de personal COP|Nómina retenida COP|Demás costos directos COP|GG COP|Frente COP|Diferencia COP',[[a.nomina,a.servicios,a.retenido,a.fueraPersonal,a.gg,f.costo,a.diferencia].map(x=>cop(x,2))])+
   ayuda('Los demás costos directos incluyen movilidad y equipos con sus servicios integrales. El Excel separa básico, auxilio, extras, recargos, aportes, prestaciones, dotación y costo por ventana.');
 }
 function frentes(){
   return Array.from({length:Math.min(32,Math.max(1,e.numero||1))},(_,i)=>{
     const p='frentes.F'+(i+1)+'.';
     return col('Frente '+(i+1),grid(inp(p+'peso','Participación relativa',1)+sel(p+'modo','Modalidad',[['','Heredar'],'Manual','Mecanizado'])+campoTurno(p)+sel(p+'pago','Guardavías',[['','Heredar'],...pago])+inp(p+'minimo','Mínimo de puestos',e.minimo)+inp(p+'guardas','Puestos fijos','Automático')+inp(p+'horas','Horas de flota',e.horas)+sel(p+'paquete','Contrato',[['','Heredar'],...packages])+clases13.map(t=>inp(p+'fijas.'+t,t+' · unidades','Automático')+sel(p+'paquetes.'+t,t+' · contrato',[['','Heredar'],...packages.slice(1)])).join(''))+
      col('Básicos de operadores incluidos · F'+(i+1),ayuda('Modificá solo los básicos mensuales asignados al frente. Vacío conserva el general. Usá 0 para volver al básico de referencia del cargo.')+clases13.map(t=>operadorBase(t,p)).join(''),'opInt'+i)+
      col('Jornales de guardavías, ayudantes y recogedores de F'+(i+1),grid(sel(p+'ord12Apoyo','Ordinarias en 12 h',[['','Heredar'],[7,'7 h + 5 extras'],[8,'8 h + 4 extras']])+sel(p+'ord8Apoyo','Ordinarias en 8 h',[['','Heredar'],[7,'7 h + 1 extra'],[8,'8 h']]))+ayuda('Cada campo vacío conserva el valor general. En las tarifas por franja, 0 vuelve a usar el jornal único de este frente.')+editorApoyo('C1',p)+editorApoyo('C3',p)+editorApoyo('C16',p),'ap'+i),'fr'+i);
   }).join('');
 }
 function form(){
  const keep=Array.from(root.querySelectorAll('details[open]')).map(x=>x.id);
  const departamentos=[...new Set(MUNICIPIOS.map(x=>x.departamento))];
  $('form').innerHTML='<section><h3><span class="ico">1</span>Operación de cosecha</h3><div class="grid maininputs space">'+
    '<div class="field">Modalidad<div class="segments">'+['Manual','Mecanizado'].map(x=>btn('modo:'+x,x,e.modo===x)).join('')+'</div></div>'+
    inp('t','Toneladas por día')+sel('ingenio','Ingenio de destino',INGENIOS_UBICACIONES.map(x=>[x.id,x.nombre]))+inp('meta','Margen mínimo · %',8,100)+'</div></section>'+
    '<section><div class="row split"><h3><span class="ico">2</span>Municipios de operación</h3><input id="search" type="search" class="search" aria-label="Buscar municipio" placeholder="Buscar municipio…"></div><div class="mu">'+
    departamentos.map(d=>'<p class="ey">'+esc(d)+'</p><div class="chips">'+MUNICIPIOS.filter(m=>m.departamento===d).map(m=>btn('mun:'+m.id,(e.municipios.includes(m.id)?'✓ ':'')+esc(m.nombre),e.municipios.includes(m.id))).join('')+'</div>').join('')+'</div>'+
    ayuda(e.municipios.length+' en el plan · La distancia y el volumen se ajustan por municipio en los detalles.')+'</section>'+
    '<section><h3><span class="ico">3</span>Tarifas de servicio</h3><div class="modes">'+
    [['Rentable','Calcular con ingenio y distancia','Calcula el piso de venta por labor para lograr tu margen.'],['Referencia','Usar tarifa de referencia','Mide el resultado con las tarifas de la base y muestra la brecha.'],['Ingresar','Ingresar tarifas','Usa los precios acordados y calcula cuánto necesitás negociar.']].map(([v,t,d])=>btn('tar:'+v,t+'<small>'+d+'</small>',v===e.tarifas)).join('')+'</div>'+
    (e.tarifas==='Ingresar'?grid(fields([['corte','Corte COP/t'],['cadeneo','Cadeneo COP/t'],['alce','Alce manual COP/t'],...(e.fleteCalculo==='Lineal'?[['fleteFijo','Flete base COP/t'],['fleteKm','Flete COP/t·km']]:[])],'precios.')):e.modo==='Manual'?grid(inp('precios.alce','Referencia de alce COP/t · opcional',INGENIOS_BASE.find(x=>x.id===e.ingenio)?.alce??'Base')):'')+
    '<div id="cm-ui">'+opcionesCorte()+'</div>'+opcionesFlete()+
    '<div class="rule" id="cover"></div></section>'+
    col('Detalles avanzados · Período, rutas y frentes',
    grid(inp('nombre','Nombre del proyecto','Proyecto de cosecha',1,true)+fields([['numero','Frentes'],['dias','Días con caña'],['pagados','Días pagados'],['diasSemana','Días activos · semana pico'],['horas','Horas disponibles de flota'],['tHa','Toneladas por ha'],['vagones','Vagones por tractomula'],['cortePersona','t/día por cortero']]))+
    titulo('Configuración por frente')+ayuda('Se reparten las toneladas entre los frentes según su peso. Las condiciones locales prevalecen sobre las generales.')+'<div id="frentes">'+frentes()+'</div>','r')+
    col('Turnos, guardavías y personal de apoyo',
     grid(campoTurno()+sel('pago','Guardavías',pago)+inp('minimo','Mínimo de puestos viales')+inp('guardas','Puestos fijados · 0 auto')+inp('jornal8','Guardavías · precio único 8 h')+inp('jornal12','Guardavías · precio único 12 h')+inp('semana','Horas por semana')+inp('reserva','Reserva de personal %',5,100))+
     nota('Los puestos viales se cubren de 06:00 a 06:00 cada día con caña. En 12/24 hay tres grupos y dos turnos activos. La jornada y los descansos se revisan antes de programar.')+
     grid(sel('minimoRecogedores','Mínimo de recogedores por alzadora',[[2,'2 recogedores'],[3,'3 recogedores'],[1,'1 recogedor'],[0,'Evaluar sin recogedores']])+inp('fijas.Cortador manual','Corteros por día','Automático')+fields([['despachadores','Despachadores'],['supervisores','Supervisores'],['monitores','Monitores']]))+
     ayuda('Cada alzadora lleva un alzador por turno. Solo el corte manual activa recogedores. En comparación automática se elige un tercero si su oferta cubre todas las franjas y es más económica que la planta.')+
     titulo('Jornales por demanda')+
     ayuda('Un jornal cubre un puesto en una franja de un día activo. La persona puede cambiar. El servicio integral se cobra una vez, sin sumar nómina ni recargos adicionales. Los días sin operación cuestan cero para este servicio.')+
     grid(sel('baseJornal','Referencia si falta precio',[['Transporte','Transporte 2026 · $2.000.000'],['Cargo','Básicos del proyecto']]))+
     ayuda('El modelo de transporte de julio de 2026 usa $2.000.000 para guardavías y ayudantes. Para recogedores se usa el ayudante como referencia. Si indicás un básico, ese valor tiene prioridad. La estimación sirve para cotizar.')+
     historialJornales()+
     col('Supuestos para estimar el jornal y el operador incluido',grid(sel('ord12Apoyo','Apoyos y operadores incluidos · ordinarias en 12 h',[[7,'7 h + 5 extras · 42 h en seis días'],[8,'8 h pactadas + 4 extras']])+sel('ord8Apoyo','Apoyos y operadores incluidos · ordinarias en 8 h',[[8,'8 h pactadas con relevos'],[7,'7 h + 1 extra · 42 h en seis días']]))+
     ayuda('Estas horas sirven para estimar precios. Al programar personas, verificá por separado los relevos y los topes generales de 2 horas extra diarias y 12 semanales. <a target="_blank" rel="noopener" href="https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=260676">Ley 2466, arts. 10 a 14</a> · <a target="_blank" rel="noopener" href="https://normograma.mintic.gov.co/mintic/compilacion/docs/circular_mintra_0101_2025.htm">Circular 101</a>.'),'supJ')+
     editorApoyo('C1')+editorApoyo('C3')+editorApoyo('C16'),'t')+
    col('Equipos, contratos P1–P10 y precios por proveedor',
      grid(sel('paquete','Paquete general',packages)+inp('cobertura','Cobertura del paquete · 1 a 5')+inp('retenido','Nómina que permanece %',0,100)+inp('tenencia','Posesión que permanece %',0,100))+
      ayuda('Podés fijar un paquete por equipo. La combinación automática minimiza el costo de todo el frente con las restricciones indicadas.')+flota(),'p')+
    col('Salarios, productividad y capital',
      grid(([['factorUso','Uso %'],['disponibilidadMecanica','Disponibilidad %'],['eficienciaOperacional','Eficiencia %'],['ggPct','Gastos generales %'],['velKmh','Velocidad km/h'],['tViaje','t por viaje'],['tCargaDescarga','Carga y espera h'],['horasMesCanon','Horas de posesión'],['camionetaTallerMes','Movilidad del taller'],['smmlv','Salario mínimo'],['auxilioTransporte','Auxilio mensual'],['horasOrdinariasMes','Horas ordinarias/mes']] as string[][]).map(([k,l])=>inp('ajustes.'+k,l,(PERIODO_BASE as any)[k],l.includes('%')?100:1)).join('')+inp('capital','Caja inicial COP')+inp('plazo','Días para cobrar'))+
      titulo('Salario base por cargo · COP al mes')+ayuda('Los salarios de ayudantes y recogedores se configuran en Turnos, guardavías y personal de apoyo.')+salar()+titulo('Aportes, recargos y prestaciones · %')+grid([['saludPct','Salud'],['pensionPct','Pensión'],['arlPct','ARL'],['cajaPct','Caja'],['icbfPct','ICBF'],['senaPct','SENA'],['cesantiasPct','Cesantías'],['interesesCesantiasPct','Intereses'],['primaPct','Prima'],['vacacionesPct','Vacaciones'],['pctDominicalFestivo','Peso de festivos'],['recargoNocturno','Noche'],['horaExtraDiurna','Extra día'],['horaExtraNocturna','Extra noche'],['dominicalFestivo','Descanso obligatorio']].map(([k,l])=>inp('ajustes.'+k,l,(PERIODO_BASE as any)[k],100)).join('')),'s')+
    '<div class="bar row split">'+btn('calcular','Generar proyecto completo &nbsp; →',false,'main')+'<span class="help" id="dirty">El proyecto se guarda solo cuando lo confirmás.</span></div>';
  for(const id of keep){if($(id))($(id) as HTMLDetailsElement).open=true;} cobertura();vistaCorte();vistaFlete();verGuias();
 }
 function cobertura(){
  const a=e.guardas||e.minimo||5,d=e.dias??25,k=e.turno==='3x8'?3:2;
  $('cover').innerHTML='<b>Guardavías · 24 h obligatorias</b> &nbsp; '+n(a)+' puestos por frente · '+n(d)+' días activos · '+(e.turno==='Auto'?n(a*2*d)+' jornales de 12 h o '+n(a*3*d)+' de 8 h':n(k)+' turnos de '+(24/k)+' h · '+n(a*d*k)+' jornales')+'. Los relevos no se facturan dos veces.';
 }

 const M=(txt:string,value:string,foot:string,gold=false)=>'<div class="metric"><span>'+esc(txt)+'</span><b class="'+(gold?'mark':'')+'">'+esc(value)+'</b><small>'+esc(foot)+'</small></div>';
 const tabs=['Decisión por labor','Paquetes y alce','Equipos y rutas','Turnos y jornales','Costos y caja','300 · 400 · 600','Controles','Sábana de personal'];
 function decision(f:any){
  const rows=f.labores.filter((l:any)=>l.activa);
  const mejor=f.seleccion.filter((r:any)=>r.elegida);
  const total=[['Total frente',mm(f.costo),cop(f.toneladas?f.costo/f.toneladas:null,2),cop(f.referencia,2),cop(f.toneladas?f.tarifa:null,2),cop(f.toneladas?f.tarifaComercial:null,2),mm(f.utilidad),mm(f.utilidadMeta)]];
  const buscar=(l:any)=>mejor.find((r:any)=>r.labor===l.labor);
  const hacer=(l:any)=>{
    const a=buscar(l);
    const opciones=f.seleccion.filter((r:any)=>r.labor===l.labor&&r.permitida);
    const segunda=opciones.filter((r:any)=>!r.elegida).sort((x:any,y:any)=>x.costoFrente-y.costoFrente)[0];
    const ahorro=segunda?(segunda.costoFrente-f.costo):null;
    const motivos=ahorro!=null&&ahorro>0?'La siguiente combinación de esta labor cuesta '+mm(ahorro)+' MM más al frente.':opciones.length===1?'Es la única estructura admitida en esta comparación.':ahorro!=null&&Math.abs(ahorro)<.01?'Otra opción tiene un costo equivalente.':'Revisá las restricciones de esta configuración.';
    return '<article class="pick"><div class="row split"><span class="ey">'+esc(l.labor)+'</span><span class="badge">'+(f.toneladas?cop(l.propuesta,2)+'/t':'Sin base')+'</span></div><h3>'+esc(a.paquetes)+'</h3>'+ayuda(esc(a.detalle)+(l.labor==='Alce'?' · '+a.recogedores+' recogedores por alzadora y turno.':''))+
     '<p style="margin-top:9px">'+(f.toneladas?(l.brecha>0?'<b class="bad">Faltan '+cop(l.brecha,2)+'/t</b> para alcanzar la meta.':'<b class="ok">La referencia cubre el piso.</b> Holgura de '+cop(-l.brecha,2)+'/t.'):'Sin producción realizable.')+'</p>'+ayuda(motivos)+
     '<div class="row space split"><span class="help">'+(a.mejorLabor?'Menor costo de la labor':a.mejorFrente?'Mejor para el frente':'Escenario condicionado')+'</span>'+btn('lab:'+l.labor,'Comparar opciones →',false,'link')+'</div></article>';
  };
  return '<h2>Qué contratar y cuánto cobrar</h2>'+ayuda('Precios en COP/t. Costo y utilidad del período en millones de COP. La última columna usa el precio mínimo para la meta.')+
    tabla('Labor|Costo MM|Costo/t|Ingenio/t|Piso meta/t|Ofertar/t|Utilidad ref. MM|Utilidad piso MM',rows.map((l:any)=>[l.labor,mm(l.costo),cop(f.toneladas?l.costoT:null,2),cop(l.referencia,2),cop(f.toneladas?l.propuesta:null,2),cop(f.toneladas?l.tarifaComercial:null,2),mm(l.utilidad),mm(l.utilidadMeta)]).concat(total),(r)=>r[0]==='Total frente')+
    nota('Piso por tonelada = costo de la labor ÷ toneladas realizables ÷ (1 − '+pct(e.meta)+'). La oferta conserva la tarifa de referencia cuando ya es superior. '+(f.modo==='Mecanizado'?'El corte mecanizado integra la carga. No se factura alce separado.':''))+
    '<div class="two space">'+rows.map(hacer).join('')+'</div>'+
    titulo('Dónde se concentra el costo')+
    '<div class="legend"><span><i style="background:#216344"></i>Equipo con operador</span><span><i style="background:#91b67a"></i>Personal de apoyo y corte manual</span><span><i style="background:#e8b569"></i>Taller y gastos generales</span></div>'+
    '<div class="bars">'+rows.map((l:any)=>'<div class="line"><span>'+l.labor+'</span><div class="trk">'+[l.equipo,l.personal+(l.servicio||0),l.taller+l.gg].map(v=>'<i style="width:'+100*v/Math.max(1,...rows.map((x:any)=>x.costo))+'%"></i>').join('')+'</div><b>'+mm(l.costo)+' MM</b></div>').join('')+'</div>'+
    ayuda('La combinación se elige para todo el frente. Las tarifas de alquiler incluidas en la base requieren cotización del proveedor.');
 }
 function contrato(f:any){
  const opciones=f.labores.filter((x:any)=>x.activa).map((x:any)=>x.labor);
  if(!opciones.includes(lab))lab=f.modo==='Manual'?'Alce':'Corte';
  const alt=f.seleccion.filter((r:any)=>r.labor===lab);
  const gan=alt.find((r:any)=>r.elegida),m=alt.find((r:any)=>r.mejorLabor);
  const clases=f.recomendacion.filter((r:any)=>r.labor===lab);
  const detalle=clases.filter((r:any)=>r.elegida);
  const candidatos=alt.filter((r:any)=>r.paquetes===gan.paquetes);
  return '<div class="row split"><h2>Comparación de paquetes completos</h2><span class="badge">'+alt.length+' estructuras</span></div><div class="row space">'+opciones.map((l:string)=>btn('lab:'+l,l,l===lab)).join('')+'</div>'+
   titulo('Selección del frente · '+esc(gan.paquetes))+ayuda(esc(gan.detalle))+
   (m?nota('Dentro de las condiciones indicadas, el mínimo de '+esc(lab.toLowerCase())+' es <b>'+esc(m.paquetes)+(m.recogedores!=null?' con '+m.recogedores+' recogedores por turno y alzadora':'')+'</b>. Cuesta '+cop(m.costoT,2)+'/t. El precio para '+pct(e.meta)+' de margen es <b>'+cop(m.tarifa,2)+'/t</b> frente a '+cop(m.referencia,2)+'/t de referencia.'+(m.elegida?'':' El costo compartido de taller hace que la mejor combinación global sea diferente.')):nota('No hay una alternativa admitida bajo las condiciones actuales. Revisá las ofertas y los mínimos.'))+
   (detalle.length?tabla('Equipo|Paquete|Máquina|Operador|Mantenimiento|Diésel|Precio de máquina|Fuente',detalle.map((r:any)=>[r.tipo,'P'+r.numero,r.maquina,r.operador,r.taller,r.diesel,cop(r.precio)+'/'+r.unidad,r.oferta?'Ingresado':'Simulación'])):'')+
   (lab==='Alce'?titulo('Recogedores por alzadora y turno')+ayuda('Se mantienen el paquete, las horas y el rendimiento de alce. El costo suma los operadores y el apoyo, el taller asignado y los gastos generales.')+
   tabla('Recogedores por alzadora|Recogedores por turno|Alzadores por turno|Costo alce MM|Costo/t|Piso meta/t|Ingenio/t|Brecha/t|Resultado ref. MM|Condición',[...candidatos].sort((x,y)=>x.recogedores-y.recogedores).map((r:any)=>[r.recogedores,r.recogedores*detalle[0].unidades,f.alce.operadoresTurno,mm(r.costoLabor),cop(r.costoT,2),cop(r.tarifa,2),cop(r.referencia,2),cop(r.brecha,2),mm(r.referencia*f.toneladas-r.costoLabor),r.elegida?'En el plan':r.permitida?'Alternativa':'Fuera de condición']),r=>r[9]==='En el plan')+
    nota('Simular cero recogedores supone igual recuperación y productividad. Validá la pérdida de caña y la seguridad. Podés cambiar el mínimo, el rendimiento y el equipo en los detalles avanzados.'):'')+
   titulo('Costo de las combinaciones · MM COP')+ayuda('Se sustituye la labor completa y se vuelve a dimensionar el taller. La diferencia mide el efecto en todo el frente. Los cambios de distintas filas no se suman.')+
   tabla('Paquete|Recog./turno|Labor MM|Frente MM|Δ frente MM|Costo/t|Piso meta/t|Brecha/t|Condición',alt.map((r:any)=>[r.paquetes,r.recogedores??'—',mm(r.costoLabor),mm(r.costoFrente),mm(r.costoFrente-f.costo),cop(r.costoT,2),cop(r.tarifa,2),cop(r.brecha,2),r.elegida?'En el plan':r.mejorLabor?'Mejor labor':r.permitida?'Admitida':'Fuera de condición']),r=>r[8]==='En el plan')+
   (clases.length?titulo('Alcance del proveedor por equipo')+tabla('Equipo|Paquete|Máquina|Operador|Taller|Diésel|Base de pago|Costo clase MM',clases.filter((r:any)=>r.recogedores==null||r.recogedores===f.dotacion).map((r:any)=>[r.tipo,'P'+r.numero+' · '+r.nombre,r.maquina,r.operador,r.taller,r.diesel,cop(r.precio)+'/'+r.unidad,mm(r.costoClase)]),(r,i)=>clases.filter((a:any)=>a.recogedores==null||a.recogedores===f.dotacion)[i].elegida)+ayuda('En los paquetes propios el valor horario de posesión se lleva a una cuota por unidad. En P8 se suma el operador externo por hora. P5 y P10 incluyen el servicio completo.'):'');
 }
 function equipos(f:any){
   return '<h2>Capacidad y demanda de equipo</h2>'+ayuda('Límite del frente · '+esc(f.flota.cuello)+' · '+n(f.flota.capacidad,2)+' t/día · '+n(f.ha,2)+' ha en el período.')+
    tabla('Equipo|Mínimo|Unidades|t/h nominal|t/h efectivas|Tope t/día|Uso|h/ud. al día|h flota/d|h/sem|h período|h/año',f.equipos.map((x:any)=>[x.tipo,x.necesarias,x.unidades,n(x.nominal,2),n(x.efectivo,2),n(x.capacidad,1),pct(x.carga),n(x.horasDia,2),n(x.horasDiaFlota,1),n(x.horasSemana,1),n(x.horasMes,1),n(x.horasAnio,1)]))+
    titulo('Transporte por origen')+tabla('Origen|Distancia|Km de ida|Objetivo t/día|Plan t/día|Ciclo h|Viajes/ud.|Viajes/día|Tractomulas|Tope t/día|h/día',f.rutas.map((x:any)=>[x.nombre,x.origen,n(x.km,2),n(x.tDia,2),n(x.tServidas,2),n(x.ciclo,2),x.viajesPorTracto,x.viajes,x.tractos,n(x.capacidad),n(x.horasDiaFlota,1)]))+
    nota('Cada ciclo incluye ida, regreso, cargue y espera. Se presupuestan viajes enteros por origen. La capacidad se limita por la labor más exigente.')+
    titulo('Costo de la flota · MM COP')+tabla('Clase|Paquete|Máquina|Operador|Combustible|Preventivo|Correctivo|Otros y retenidos|Total|COP/h|COP/t',f.equipos.map((x:any)=>{const a=x.paq;return [x.tipo,'P'+a.numero,mm(a.maquina),mm(a.operador),mm(a.combustible),mm(a.preventivo),mm(a.correctivo),mm(a.otros+a.nominaRetenida+a.tenenciaRetenida),mm(a.total),cop(a.copH),cop(a.copT)]}))+
    laboralIntegral(f)+ayuda('Los importes incluidos en la factura del proveedor no se vuelven a cargar. Otros incluye administración, seguros, llantas y costos propios conservados.')+
    titulo('Consumo y mantenimiento')+tabla('Clase|Gal/h|Galones|Diésel|Intervalo h|Rutinas|Horas técnico interno|Responsable',f.equipos.map((x:any)=>[x.tipo,n(x.eq.diarioGalH,2),n(x.paq.galones,1),x.paq.consumoIncluido?'Incluido':'A cargo',n(x.eq.intervalo),x.paq.eventos,n(x.paq.horasTecnico,1),x.paq.contrataTaller?'Tercero':'Taller propio']));
 }
 function turnosUI(f:any){
  const g=f.guardia;
  return '<div class="row split"><h2>Guardavías · cobertura continua</h2><span class="badge">24 de 24 horas</span></div>'+
    nota('<b>'+g.puestos+' puestos × '+g.turnos+' turnos de '+g.hTurno+' h × '+g.dias+' días = '+n(g.jornales)+' jornales</b> · '+n(g.horasCubiertas)+' h de cobertura. '+(g.externo?cop(g.jornal,2)+' por jornal en promedio × '+n(g.jornales)+' = <b>'+cop(g.costoTercero)+'</b>.':'Se pagan '+g.pagados+' días de nómina por '+cop(g.costoPropio)+'.')+' Se facturan los puestos cubiertos, sin multiplicar por los grupos de relevo.')+
    ayuda(g.porDemanda?n(g.activosDia)+' jornales por día. El personal lo asigna el proveedor.':'Rotación de referencia · '+esc(g.rotacion)+' · '+g.base+' personas base · '+g.activosDia+' activas por día · '+g.plantilla+' plazas estimadas con reserva y relevos.')+
    tabla('Horario|Puestos|Turno h|Horas nocturnas|Jornales|Horas período|Servicio externo COP',g.bloques.map((x:any,i:number)=>[x.inicio+' – '+x.fin,g.puestos,x.horas,x.nocturnas,g.puestos*g.dias,n(g.puestos*g.dias*g.hTurno),cop(g.porTurno?.[i]?.costo??g.puestos*g.dias*g.jornal)]))+
    ayuda('Costo guía '+cop(g.jornalMinimo)+' · punto de indiferencia entre planta y servicio '+cop(g.jornalTope)+' por turno. La programación de personas se revisa por separado.')+
    titulo('Comparación de los tres esquemas')+
    tabla('Turno|Guardavías|Vínculo|Costo frente MM|Tarifa meta/t|Margen ref.|Revisión',f.comparacionTurnos.map((x:any)=>[ht(x.turno),x.guardas,x.pago,mm(x.costo),cop(x.tarifa,2),pct(x.margen),x.apta?'Admisible':'Revisar']),r=>r[0]===ht(f.turno))+
    tabla('Turno|Puestos|Turnos/d|Jornales|Planta MM|Jornal COP|Tercero MM|Referencia',f.comparacionGuardas.filter((x:any)=>x.externo).map((x:any)=>[ht(x.esquema),x.puestos,x.turnos,x.jornales,mm(x.costoPropio),cop(x.jornal),mm(x.costoTercero),x.admisible?'Cubre costo guía':'Revisar']),r=>r[0]===ht(f.turno)&&r[1]===g.puestos)+
    serviciosDia(f)+detalleJornal(f)+titulo('Personal por cargo y relevos')+btn('tab:7','Ver sábana de personal')+
    tabla('Cargo|Responsable|Puestos por turno|Grupos|Activos/d|Base|Reserva|Relevos|Total|h/sem base|h/sem plan|Costo MM',f.personal.filter((x:any)=>!x.porDemanda).map((x:any)=>[x.nombre,x.externo?'Tercero':'Propio',x.puestos,x.grupos,x.activosDia,x.base,x.reserva,x.relevos,x.plantilla,n(x.horasSemana,1),n(x.horasConRelevo,1),x.incluido?'En equipo':mm(x.costo)]))+
    ayuda('La base multiplica puestos por grupos. La rotación 12/24 emplea tres grupos y dos turnos diarios. La planta estimada agrega reservas y relevos según la semana pico. Los terceros se muestran como necesidad de cobertura.')+
    titulo('Costo de planta de referencia · MM COP')+tabla('Cargo|Básico|Auxilio|Noche|Descanso|Extras|Aportes|Prestaciones|Vacaciones|Dotación|Total',f.personal.map((x:any)=>[x.nombre,...['basico','auxilio','nocturno','festivo','extras','aportes','prestaciones','vacaciones','dotacion','total'].map(k=>mm(x.detalle[k]))]))+
    ayuda('Esta tabla muestra cuánto costaría cada cargo en planta, incluso al comparar con terceros. El presupuesto toma una sola vez el vínculo elegido.');
 }

 function roles(f:any){
  if(!f.alce.unidades)return '';
  const rotan=f.personal.some((p:any)=>p.cargoId==='C16'&&p.porDemanda);
  const x=f.alce,r=f.recomendacion.find((o:any)=>o.tipo==='Alzadora'&&o.elegida);
  return '<div class="roles"><div class="row split"><h3>Alzadores y recogedores</h3><span class="badge">'+x.unidades+' alzadora'+(x.unidades===1?'':'s')+' · '+f.guardia.turnos+' turnos/día</span></div>'+
   '<div class="two space"><div><b>'+x.operadoresTurno+' alzador'+(x.operadoresTurno===1?'':'es')+' por turno · obligatorio</b>'+ayuda('Maneja la alzadora. Un operador por máquina. '+esc(r.operador)+' · P'+r.numero+'.')+'</div><div><b>'+x.recogedoresTurno+' recogedores por turno · '+r.vinculoRec+'</b>'+ayuda('Recogen a mano la caña detrás de la máquina. Si este apoyo es cero, el operador permanece.')+btn('configNomina','Configurar personal de apoyo',false,'link')+'</div></div>'+
   tabla('Cargo|Por turno|Activos al día|Base por grupos|Con relevos',[
    ['Alzador · operador',x.operadoresTurno,x.operadoresActivos,x.operadoresBase,x.plantaOperadores],
    ['Recogedor manual',x.recogedoresTurno,x.recogedoresActivos,rotan?'Por demanda':x.recogedoresTurno*f.guardia.grupos,rotan?n(x.recogedoresActivos)+' jornales/día':x.plantaRecogedores]])+'</div>';
 }
 function costos(f:any){
   return '<h2>Presupuesto por labor</h2>'+ayuda('Importes en millones de pesos. El operador del equipo se incluye en su paquete. Las ventanas muestran costos medios distribuidos entre los días con caña.')+
   tabla('Labor|Personal y apoyo|Corte contratado|Equipo|Taller|Generales|Fijo|Variable|Total|Por día|Por semana|Quincena',f.labores.filter((a:any)=>a.activa).map((l:any)=>[l.labor,...[l.personal,l.servicio||0,l.equipo,l.taller,l.gg,l.fijo,l.variable,l.costo,l.costo/e.dias,l.costo/e.dias*Math.min(e.dias,7),l.costo/e.dias*Math.min(15,e.dias)].map(mm)]))+
   titulo('Volumen y contribución')+tabla('Fijo del período|Variable/t|Aporte/t ref.|Equilibrio t/día|Meta t/día|Capacidad t/día',[[mm(f.fijo)+' MM',cop(f.toneladas?f.variable/f.toneladas:null),cop(f.aporte),n(f.pe,2),n(f.peMeta,2),n(f.flota.capacidad,2)]])+
   nota('Equilibrio indicativo = costo fijo ÷ contribución por tonelada ÷ días activos. Solo vale con la estructura y mezcla actuales. Al cambiar de flota o de viajes, volvé a simular.'+(f.pe===null?' La tarifa de referencia no genera contribución suficiente.':f.pe>f.flota.capacidad?' El volumen de equilibrio supera la capacidad instalada.':''))+
   titulo('Capital de trabajo · proyecto')+tabla('Días hasta el cobro|Costo día pagado|Capital estimado|Caja inicial|Faltante',[[e.plazo,mm(q.costo/e.pagados)+' MM',mm(q.capital)+' MM',mm(e.capital)+' MM',mm(q.brechaCaja)+' MM']])+ayuda('Necesidad de caja aproximada con costo diario uniforme hasta el primer cobro. Confirmá los plazos de nómina y proveedores.');
 }
 function escala(){
   return '<h2>Volumen diario y precio mínimo</h2>'+ayuda('Se redimensiona toda la operación a cada volumen con tus condiciones vigentes. Se conservan las cantidades que hayas fijado.')+
    tabla('t/día|Realizables|Cosechadoras|Camiones|Personal|Costo MM|Piso COP/t|Utilidad piso MM|Utilidad ref. MM|Margen ref.|Lectura',q.escenarios.map((s:any)=>[s.t,n(s.servidas,2),s.cosechadoras,s.camiones,s.plazasTotales,mm(s.costo),cop(s.tarifa,2),mm(s.utilidadMeta),mm(s.utilidad),pct(s.margen),s.estado]),r=>r[0]===e.t)+
    '<div class="bars">'+q.escenarios.map((s:any)=>'<div class="line"><span>'+n(s.t)+' t/día</span><div class="trk"><i style="width:'+100*(s.tarifa||0)/Math.max(1,...q.escenarios.map((x:any)=>x.tarifa||0))+'%"></i></div><b>'+cop(s.tarifa,2)+'/t</b></div>').join('')+'</div>'+
    nota('Más toneladas pueden diluir la nómina fija. Si se necesita otro equipo o un nuevo turno, compará el costo de ese aumento contra la venta adicional.');
 }
 function checks(f:any){
   const check=(a:number,b:number,t=.01)=>Math.abs(a-b)<=t?'Cuadra':'Revisar';
   const lista=[['Costo del frente',f.costo,f.labores.reduce((s:number,l:any)=>s+l.costo,0)],['Fijo más variable',f.costo,f.fijo+f.variable],['Horas cubiertas de guardavías',f.guardia.puestos*24*e.dias,f.guardia.horasCubiertas],['Alzador por puesto',f.alce.unidades,f.alce.operadoresTurno],['Recogedores por turno',f.alce.unidades*f.dotacion,f.alce.recogedoresTurno],['Toneladas entregables',f.toneladas,f.rutas.reduce((s:number,r:any)=>s+r.tServidas*e.dias,0)]];
   if(f.corteManual){
    const c=f.corteManual;
    lista.push(['Toneladas por tipo de corte',f.toneladas,c.tipos.reduce((s:number,r:any)=>s+r.toneladas,0)],
      ['Pago por corte manual',f.labores[0].servicio,c.tipos.reduce((s:number,r:any)=>s+r.costo,0)],
      ['Corteros en nómina propia',0,f.personal.filter((p:any)=>p.cargoId==='C5').length]);
   }
   lista.push(['Flete por municipios',f.labores[3].ingreso,f.flete.filas.reduce((s:number,r:any)=>s+r.total,0)]);
   return '<h2>Validación de la simulación</h2>'+tabla('Control|Modelo|Reconstruido|Estado',lista.map(([k,a,b])=>[k,n(a,2),n(b,2),check(a,b)]))+
    titulo('Condiciones antes de contratar')+'<ul>'+q.alertas.map((x:string)=>'<li>'+esc(x)+'</li>').join('')+'</ul>'+ayuda('Se priorizan capacidad, cobertura y jornada. Entre candidatos admisibles se minimiza el costo del frente y se calcula el piso de venta. La aprobación comercial exige confirmar el alcance de las tarifas, incluso el de los servicios a todo costo.');
 }
 function render(){
  if(!q)return;
  const f=q.frentes[ix];
  const screens=[decision,contrato,equipos,turnosUI,costos,escala,checks,listaPersonal];
  $('result').innerHTML='<div class="dark"><div class="row split"><div><span class="ey">'+esc(q.ingenio.nombre)+' · '+n(q.toneladas,1)+' t del período</span><h2>'+esc(e.nombre)+'</h2></div><span class="badge">'+esc(q.estado)+'</span></div>'+
   '<div class="metrics">'+M('Volumen realizable',n(q.servidas,1)+' t/d',n(e.dias)+' días de operación')+M('Costo del período',mm(q.costo)+' MM',cop(q.toneladas?q.costo/q.toneladas:null,2)+' por tonelada')+M('Piso de venta por t',cop(q.tarifa,2),pct(e.meta)+' de margen objetivo',true)+M('Utilidad · '+(e.tarifas==='Rentable'?'piso':'referencia'),mm(q.utilidadSeleccionada)+' MM',pct(q.margenSeleccionado)+' sobre ventas')+
   '</div><p class="minor">Con la referencia del ingenio · ingreso '+mm(q.ingreso)+' MM · utilidad '+mm(q.utilidad)+' MM · margen '+pct(q.margen)+' · '+n(q.evaluados)+' evaluaciones.</p></div>'+
   '<div class="bar row split"><div class="row">'+q.frentes.map((a:any,j:number)=>btn('front:'+j,a.id+' · '+n(a.t,1)+' t/d',ix===j)).join('')+'</div><div class="action">'+btn('centro','Simulaciones y datos',false,'main')+btn('xlsx','Excel del plan')+btn('json','Guardar diseño')+(api.guardar?btn('guardar','Crear proyecto',false,'main'):'')+'</div></div>'+
   '<div class="rowtab">'+tabs.map((t,i)=>btn('tab:'+i,t,tab===i)).join('')+'</div>'+
   '<div class="plano"><p class="ey">'+esc(f.id)+' · '+esc(f.modo)+' · '+ht(f.turno)+' · '+n(f.km,1)+' km · '+n(f.plazasTotales)+' plazas y coberturas'+(f.porDemanda?.puestosDia?' · '+n(f.porDemanda.puestosDia)+' por jornal al día':'')+(f.corteManual?' · '+n(f.flota.corteros)+' de corte por t':'')+'</p>'+
   (!q.aptoOperativo?'<div class="hint" style="margin-bottom:14px"><b>'+(q.presupuestoPosible?'Presupuesto calculado. Revisá la programación.':'Revisá las condiciones de la simulación.')+'</b> '+esc(f.alertas.filter((x:string)=>/jornada|guardavías|incumple|requiere |sin capacidad|recogedores/.test(x)).join(' ')||'Revisá los controles de capacidad y jornada antes de programar.')+'</div>':'')+
   ((tab===0||tab===3||tab===1&&(!lab||lab==='Alce'))?roles(f):'')+screens[tab](f)+
   (tab===0||tab===3||tab===4||tab===1&&lab==='Corte'?resumenCorte(f):'')+
   (tab===0||tab===2||tab===4||tab===1&&lab==='Transporte'?titulo('Flete de referencia por municipio')+resumenFlete(f.flete,f.rutas):'')+
   '<div class="row split space"><span class="help">Valores simulados · '+n(e.pagados)+' días pagados · '+n(e.dias)+' días con caña</span>'+btn('tab:6','Ver controles y supuestos',false,'link')+'</div></div>';
 }
 function invalidate(){
   q=null;$('result').innerHTML='';$('result').hidden=true;$('alerta').innerHTML='';$('dirty').textContent='Hay cambios. Generá el plan para actualizar el resultado.';cobertura();
 }
 function calcular(scroll:boolean){
  const plan=calcular13(e);
  plan.escenarios=escenarios13(plan.entrada);
  q=plan;e=plan.entrada;ix=tab=0;lab='';tipo='Todos';buscar='';pagina=0;$('alerta').innerHTML='';$('result').hidden=false;
  $('dirty').textContent='Plan calculado · revisá las condiciones antes de contratar.';render();
  if(scroll)$('result').scrollIntoView({block:'start',behavior:'instant' as ScrollBehavior});
 }
 function error(err:any){
  $('alerta').innerHTML='<div class="badbox">'+esc(err?.message||String(err))+'</div>';$('alerta').scrollIntoView({block:'center'});
 }
 function input(event:Event){
   const target=event.target as HTMLInputElement;
   if(target.id==='buscarPlaza'){buscar=target.value;pagina=0;$('listaPlazas').innerHTML=grilla(q.frentes[ix]);return;}
   if(target.id==='search'){
    const norm=(s:string)=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    root.querySelectorAll<HTMLButtonElement>('.chips button').forEach(b=>b.hidden=!norm(b.innerText||b.textContent||'').includes(norm(target.value)));return;
   }
   if(target.id==='cm-frente'){
     ambito=target.value;$('cm-ui').innerHTML=opcionesCorte();vistaCorte();return;
   }
   const cm=target.dataset.cm;
   if(cm){
     const r=editarCorte().tipos[Number(target.dataset.fila)];
     r[cm]=cm==='nombre'?target.value:target.value===''?null:Number(target.value);
     vistaCorte();invalidate();return;
   }
   const key=target.dataset.key;if(!key)return;
   const isText=target.type==='text'||['modo','turno','ingenio','pago','fleteCalculo','fleteTabla','vinculoRec','vinculoAyu','baseJornal','frente','cargo','franja'].includes(key.split('.').pop()!);
   const v=target.value===''?null:isText?target.value:Number(target.value)/Number(target.dataset.factor||1);
   poner(key,v);
   verGuias();
   if(key==='numero'){
    for(const k of Object.keys(e.frentes))if(+k.slice(1)>Number(v||1))delete e.frentes[k];
    $('frentes').innerHTML=frentes();
    if(e.soportesJornal?.length){
     const cont=$('dpagosJ') as HTMLDetailsElement,abierto=cont.open;
     cont.outerHTML=historialJornales();($('dpagosJ') as HTMLDetailsElement).open=abierto;
    }
    verGuias();
   }
   if(key==='fleteCalculo'||key==='fleteTabla'){form();invalidate();return;}
   if(key==='ingenio')$('rutas').innerHTML=rutas();
   if(key==='numero'||key.endsWith('.modo'))$('cm-ui').innerHTML=opcionesCorte();
   vistaCorte();vistaFlete();invalidate();
 }
 async function click(event:Event){
  const b=(event.target as HTMLElement).closest<HTMLButtonElement>('button[data-do]');if(!b||busy)return;
  const [a,v]=(b.dataset.do||'').split(':');
  try{
   if(a==='addJ'||a==='quitarJ'){
    if(a==='addJ')(e.soportesJornal??=[]).push({frente:'Todos',cargo:'C3',franja:'U12',soporte:'',cantidad:1,importe:null});
    else e.soportesJornal.splice(Number(v),1);
    form();invalidate();($('dpagosJ') as HTMLDetailsElement).open=true;return;
   }
   if(a==='centro'){centro();return;}
   if(a==='abrir'){$('file').click();return;}
   if(a==='ejemplo'){e=normalizar13({modo:'Manual',baseJornal:'Transporte',corteManual:referenciaCorte14(),fleteCalculo:'Municipios',t:400,meta:.08,precios:{alce:10000},nombre:'Alce · Miranda a INCAUCA'});form();calcular(true);tab=1;lab='Alce';render();return;}
   if(a==='ej24'){e=normalizar13({baseJornal:'Transporte',fleteCalculo:'Municipios',t:400,meta:.08,minimo:3,guardas:3,turno:'12x24',pago:'Tercero',jornal12:0,nombre:'Cobertura vial de 24 horas'});form();calcular(true);tab=3;render();return;}
   if(['vinculo','origenCM','agregarCM','borrarCM','baseCM','heredarCM'].includes(a)){accionCorte(a,v);return;}
   if(a==='modo'||a==='mun'||a==='tar'){
    if(a==='modo')e.modo=v;
    if(a==='mun'){
     e.municipios=e.municipios.includes(v)?e.municipios.filter((k:string)=>k!==v):[...e.municipios,v];
     for(const f of Object.values(e.frentes) as any[])if(f.municipios){f.municipios=f.municipios.filter((m:string)=>e.municipios.includes(m));if(!f.municipios.length)delete f.municipios;}
    }
    if(a==='tar'&&e.tarifas!==v){
      if(v==='Ingresar')e.fleteCalculo='Lineal';
      e.tarifas=v;
    }
    form();invalidate();return;
   }
   if(a==='calcular'){if(e.t==null)throw Error('Ingresá las toneladas del proyecto.');calcular(true);return;}
   if(!q)return;
   if(a==='configNomina'){($('dt') as HTMLDetailsElement).open=true;$('dt').scrollIntoView({block:'start'});return;}
   if(a==='plazas'){centro('Personal y equipos');return;}
   if(a==='pag'){pagina+=+v;$('listaPlazas').innerHTML=grilla(q.frentes[ix]);return;}
   if(a==='filtro'){tipo=v;pagina=0;render();return;}
   if(a==='tab')tab=+v;
   if(a==='lab'){tab=1;lab=v;}
   if(a==='front'){ix=+v;lab='';pagina=0;tipo='Todos';buscar='';}
   if(['tab','lab','front'].includes(a)){
    render();if(a==='lab')$('result').scrollIntoView({block:'start'});return;
   }
   if(a==='json'){
    const u=URL.createObjectURL(new Blob([JSON.stringify({entrada:e,extra,guardados},null,2)],{type:'application/json'}));
    const link=document.createElement('a');link.href=u;link.download='CATE-Diseno-V14.json';link.click();setTimeout(()=>URL.revokeObjectURL(u),1000);return;
   }
   busy=true;b.disabled=true;
   if(a==='personas')await api.excel(sabana14(q,extra));
   if(a==='xlsx')await api.excel(tablas13(q,extra));
   if(a==='guardar')await api.guardar({...q,datos14:{extra,guardados}});
  }catch(err){error(err);}finally{b.disabled=false;busy=false;}
 }
 async function load(event:Event){
  const file=event.target as HTMLInputElement;if(file.id!=='file'||!file.files?.length)return;
  try{
   if(file.files[0].size>3000000)throw Error('Elegí un diseño JSON de hasta 3 MB.');
   const obj=JSON.parse(await file.files[0].text());const candidate=normalizar13(obj.entrada||obj.z?.proyecto13?.entrada||obj);
   calcular13(candidate);extra=obj.extra||{};guardados=obj.guardados||obj.operacion?.guardados||[];e=candidate;form();calcular(true);
  }catch(err){error(err);}finally{file.value='';}
 }
 root.innerHTML='<style>'+estilo13+'.pick{border:1px solid var(--edge);padding:15px;border-radius:9px}.roles{margin-bottom:18px;padding:14px;background:#f1f6ed;border:1px solid #ceddc8;border-radius:9px}.roles .scroller{background:white}.grid>*,.two>*{min-width:0}.rowtab{scrollbar-width:thin}.scroller{max-height:510px}th{position:sticky;top:0;z-index:2}th:first-child{z-index:3}#result[hidden],#original[hidden],#centro[hidden]{display:none!important}.hint{overflow-wrap:anywhere}#result{scroll-margin-top:14px}.maininputs>.field{display:block}.maininputs .segments{margin-top:5px}@media(max-width:560px){.grid.maininputs{grid-template-columns:1fr}}@media print{.scroller{max-height:none}}</style>'+
 '<div id="centro" hidden></div><div class="wrap" id="original"><div class="top row split"><div><span class="ey">CATE / 14 &nbsp; · &nbsp; Nuevo proyecto</span><h1>Planeá un frente de cosecha</h1><p>Definí el volumen y el margen. Compará la flota, el personal y la tarifa de cada labor.</p></div><div class="action">'+btn('centro','Simulaciones y datos',false,'main')+btn('abrir','Abrir diseño')+'<input id="file" type="file" hidden style="display:none" accept=".json"></div></div>'+
 '<div class="box form" id="form"></div><div class="row split form" style="margin-bottom:14px"><span class="help">Cargar un ejemplo en el formulario</span><div class="action">'+btn('ejemplo','Alce · $10.000/t')+btn('ej24','Guardavías · 24 h')+'</div></div><div id="alerta" role="alert"></div><div class="box result" id="result" aria-live="polite"></div></div>';
 root.addEventListener('click',click);root.addEventListener('input',input);root.addEventListener('change',load);
 try{form();calcular(false);if(api.verCentro)centro(api.verCentro===true?undefined:api.verCentro);}catch(err){error(err);}
 return ()=>{liberar?.();root.removeEventListener('click',click);root.removeEventListener('input',input);root.removeEventListener('change',load);root.replaceChildren();};
}
