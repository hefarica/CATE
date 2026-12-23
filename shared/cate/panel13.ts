import { baseCampo11 } from './campoV11';
import { umbralCiclo14 } from './despacho14';
import { entradaTrenes14, propuestaTrenes14 } from './vistaPropuesta14';
import { abrirTrenes14 } from './vistaTrenes14';
import { formCiclo14, resumenFlota14, resultadoCiclo14 } from './vistaCiclo14';
import { periodoCivil14, calendario14 } from './calendario14';
import { resumenFranja14, especialistas14, puestos14, demandaPuesto14, tituloCargo14, especialidades14 } from './demanda14';
import { baseApoyo14, clavesApoyo14, elegirVinculo14, vinculoApoyo14, franjas14, guia14, optimizarBase14 } from './jornal14';
import { alias14, nombreProyecto14 } from './espacio14';
import { cargosComparables14 } from './guardavias14';
import { personal14, sabana14, configuracion14, recomendacionesApoyo14, jornalesPlan14 } from './sabana14';
import { montar14 } from './interfaz14';
import { calcular13, escenarios13, normalizar13, ficha13, clases13, ops13 } from './diseno13';
import { MUNICIPIOS, INGENIOS_UBICACIONES, distanciaKm } from './ubicacion';
import { CARGOS_BASE, PERIODO_BASE, INGENIOS_BASE } from './seed';
import { calcularCorte14, referenciaCorte14 } from './corte14';
import { bandas14, fletes14, ruta14 } from './fletes14';
import { estiloVial14, vistaVial14 } from './vistaVial14';
import { tablas13 } from './export13';
import { estructura14, estiloEstructura14 } from './estructura14';
import { organigrama14, estiloOrganigrama14 } from './organigrama14';
import { referenciaRuta14 } from './movilidad14';
import { relevos14 } from './relevos14';
export const estilo13=`
:host{display:block;color:#17392d;font:14px/1.5 "IBM Plex Sans",Segoe UI,system-ui,sans-serif;--ink:#123d2d;--edge:#d6ded2;--soft:#edf3ea;--paper:#fffef9;--gold:#e9a23e;--sub:#637269}
*{box-sizing:border-box}h1,h2,h3,p{margin:0}h1,h2,h3{font-family:"Bricolage Grotesque",Segoe UI,system-ui,sans-serif;letter-spacing:-.035em;line-height:1.14}h1{font-size:clamp(27px,3vw,39px);font-weight:735}h2{font-size:22px}h3{font-size:17px}.row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.split{justify-content:space-between}.top{margin-bottom:17px}.top p,.minor{font-size:13px;color:var(--sub);margin-top:6px}.ey{font:600 10px/1.6 ui-monospace,monospace;letter-spacing:1.7px;text-transform:uppercase;color:#94601f;display:block;margin-bottom:7px}.ico{display:inline-flex;align-items:center;justify-content:center;color:#fff;background:#386749;border-radius:50%;width:25px;height:25px;font-size:12px;margin-right:8px;font-weight:500;vertical-align:middle}
.confirmar14{color:#17392d;width:min(560px,93vw);padding:clamp(16px,3vw,26px);border:1px solid #b8c9be;border-radius:16px;background:var(--paper);box-shadow:0 20px 90px #092c1c45}.confirmar14::backdrop{background:#08281ebe}.confirmar14 p{margin:12px 0;font-size:13px;color:#45584c}.confirmar14 .viejo,.confirmar14 .nuevo{margin:8px 0;padding:11px 15px;border-radius:7px;background:#f5efe3;overflow-wrap:anywhere}.confirmar14 small{display:block;margin-bottom:3px}.confirmar14 .nuevo{background:#e5f1e4;border-left:3px solid #26734f}.confirmar14 .nuevo p{margin:4px 0 0}.confirmar14 button{font-size:14px;padding:11px;flex:auto}.confirmar14 button.main{width:100%}.confirmar14 .action{margin-top:20px}#rotulo{overflow-wrap:anywhere;font-weight:600;font-size:14px;color:#24533c;margin:5px 0 15px}
.mes14{padding-bottom:12px;border-bottom:1px solid #d4dfd2;margin-bottom:16px}.mes14 details{margin-top:10px}.mes14 strong{color:#155438;padding:6px 9px;border-radius:6px;background:#e4efdf}.compare14 .mes14 td:nth-child(5){font-weight:700;color:#163e29}.compare14 .mes14 td:nth-child(7){font-weight:400}.compare14{background:#fcfdf9;border:1px solid #cfddce;border-radius:10px;padding:15px;margin:13px 0 20px}.compare14 details>div{padding:0 5px 15px}.compare14 details>summary{padding:10px}.compare14 td:nth-child(7){font-weight:700}.compare14 th{min-width:70px}#selectorApoyo{scroll-margin-top:18px}.mes14>.scroller td:not(:first-child){white-space:normal;min-width:87px;font-variant-numeric:tabular-nums}.mes14>.scroller td:nth-child(n+3){white-space:nowrap}.mes14>.scroller td:nth-child(3){min-width:52px}.mes14>.scroller td,.mes14>.scroller th{padding:9px 7px}
.wrap{max-width:1530px;margin:0 auto 28px}.box{background:var(--paper);border:1px solid var(--edge);border-radius:12px;margin-bottom:14px;overflow:hidden}section,.pad{padding:18px 21px}section+section{border-top:1px solid var(--edge)}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(167px,100%),1fr));gap:13px;align-items:end}.maininputs{grid-template-columns:1.55fr .95fr 1.04fr 1fr;align-items:end}label,.field{font-size:12px;font-weight:650;display:grid;gap:5px;color:#345342}.help{font-size:12px;color:#5d6d63}.units{font-size:11px;font-weight:500;margin-left:6px;color:#708275}
button,select,input{font:inherit;color:inherit;min-width:0;outline-offset:3px}button,select{cursor:pointer}select,input{padding:10px;border:1px solid #cdd9ca;background:white;border-radius:7px;min-height:41px;width:100%;font-size:14px;font-weight:550}input[type=number]{font-variant-numeric:tabular-nums}input:focus,select:focus,button:focus-visible{outline:2px solid #c67a1c}button{background:transparent;border:1px solid #bfcebf;padding:9px 14px;line-height:1.32;font-size:13px;font-weight:600;border-radius:7px}button:hover{background:#e8f0e6}button.main,button.sel{background:#19583e;color:white;border-color:#19583e}button.main{padding:12px 20px;font-size:14px}button:disabled{opacity:.53;cursor:wait}.segments{display:flex;gap:3px;background:#edf1e8;border-radius:8px;padding:3px}.segments button{flex:1;border-color:transparent;font-size:13px;padding:8px}.segments button.sel{background:#fff;color:#184d31;box-shadow:0 1px 5px #28342420;border-color:#bdcdb7}.search{max-width:228px;min-height:34px;padding:7px 10px;font-size:12px}.chips{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 10px}.chips button{border-radius:22px;padding:6px 12px;font-weight:500;font-size:12px}.chips button.sel{background:#205e42}.mu{max-height:237px;overflow:auto;padding:2px}.mu p{margin-top:8px}.modes{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0 6px}.modes button{text-align:left;padding:12px}.modes button.sel{background:#eff6ec;color:#123e29;border-color:#2b724c;box-shadow:inset 3px 0 #25734c}.modes small{display:block;font-weight:400;font-size:12px;line-height:1.48;margin-top:5px;color:#536359}details{border-top:1px solid var(--edge)}details>summary{cursor:pointer;color:#274837;font-weight:650;padding:13px 20px;font-size:14px}details>summary:hover{background:var(--soft)}details[open]>summary{background:var(--soft)}details>div{padding:16px 21px}.space{margin-top:14px}.bar{padding:15px 20px;background:#f3f6ee;border-top:1px solid var(--edge)}.hint{color:#573c13;background:#fff3d7;border:1px solid #ecd5a1;border-radius:7px;padding:11px 14px;font-size:13px;line-height:1.55}.bad{color:#9c3325!important}.ok{color:#176643!important}.badbox{background:#fff1ea;color:#983923;padding:12px 16px;border-left:3px solid #c15131;border-radius:5px}.dark{background:#123d2d;color:white;padding:20px 22px}.dark .ey{color:#ffd599}.dark .minor{color:#d5e8d9}.metrics{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:22px}.metric{border-left:1px solid #ffffff40;padding:0 14px}.metric:first-child{border:0;padding-left:0}.metric span{display:block;font-size:12px;color:#d9e9db}.metric b{display:block;color:#fff;font-size:clamp(18px,2.1vw,28px);letter-spacing:-.045em;white-space:nowrap}.metric b.mark{color:#ffd08b}.metric small{color:#d9e9db;font-size:11px}.badge{display:inline-flex;align-items:center;background:#e8f3e7;color:#235237;padding:5px 10px;border-radius:24px;font-size:12px;font-weight:650}.dark .badge{color:#fcdb96;background:#ffffff16;border:1px solid #ffffff38}
.scroller{overflow:auto;overscroll-behavior-inline:contain;margin-top:12px;border:1px solid var(--edge);border-radius:8px;scrollbar-width:thin}table{border-collapse:separate;border-spacing:0;width:100%;font-size:12.5px;white-space:nowrap;font-variant-numeric:tabular-nums}th,td{padding:10px 11px;text-align:right;border-bottom:1px solid #e1e8df}th{font-size:11.5px;font-weight:650;white-space:normal;line-height:1.35;min-width:82px;background:#ebf2e9;color:#466453}tr:last-child td{border-bottom:0}tr:nth-child(2n) td{background:#fbfbf7}tr:hover td{background:#eff5ec}th:first-child,td:first-child{position:sticky;left:0;z-index:1;text-align:left;border-right:1px solid #dae4d7;font-weight:600}td:first-child{background:var(--paper)}tr.sum td,tr.hit td{background:#e3f0e4!important;color:#15442c;font-weight:700}.num{font-variant-numeric:tabular-nums}.rowtab{display:flex;gap:7px;padding:10px 18px;overflow:auto;border-bottom:1px solid var(--edge)}.rowtab button{flex-shrink:0;border:0}.rowtab button:not(.sel){color:var(--sub)}.plano{padding:20px 21px}.subt{margin:22px 0 8px}.rule{background:#f6f5ed;border-radius:7px;padding:10px 14px;margin-top:12px;border-left:3px solid #d4963f;font-size:13px}.bars{display:grid;gap:12px;margin:16px 0}.line{display:grid;grid-template-columns:92px minmax(100px,1fr) 100px;align-items:center;gap:10px;font-size:12px}.line b{text-align:right;font-variant-numeric:tabular-nums}.trk{background:#ecf0e6;border-radius:6px;height:14px;display:flex;overflow:hidden}.trk i{display:block;height:100%;background:#216344}.trk i:nth-child(2){background:#91b67a}.trk i:nth-child(3){background:#e8b569}.legend{display:flex;flex-wrap:wrap;gap:18px;color:var(--sub);font-size:12px}.legend i{display:inline-block;border-radius:2px;width:9px;height:9px;margin-right:4px}ul{padding-left:20px;margin:8px 0}li{margin:5px 0}#alerta:empty{display:none}#alerta{margin-bottom:12px}.action{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.action button{font-size:12px}.two{display:grid;grid-template-columns:1fr 1fr;gap:20px}.tag{padding:2px 5px;color:#5c624f;background:#f2f0e7;font-size:11px;border-radius:5px}.off{opacity:.58}.result{scroll-margin-top:20px}.hero{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px}.link{font-size:12px;padding:5px 9px}.condition{display:grid;grid-template-columns:1fr 1.5fr 1.2fr auto;gap:8px;align-items:end;margin:10px 0}
.staff-kpi{margin:16px 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(180px,100%),1fr));gap:8px}.staff-kpi div{display:grid;gap:4px;background:#edf4e9;border-radius:9px;padding:13px}.staff-kpi b{font-size:25px;font-variant-numeric:tabular-nums}.staff-kpi span,.staff-kpi small{color:#405c46;font-size:12px}.staff-kpi div:last-child{background:#17432f;color:white}.staff-kpi div:last-child :is(span,small){color:#eaf4df}.apoyo .grid{margin:12px 0}.apoyo .scroller{margin-bottom:12px}.quotes label{min-width:170px;text-align:left}.quotes input{text-align:right}.apoyo h3{margin-bottom:6px}.apoyo :is(input,select){background:#fffbef}.rule a{color:#245939}.servicio{border-top:1px solid var(--edge);padding-top:17px;margin-top:18px}.cm input{min-width:102px;text-align:right;padding:7px 9px}.cm input[type=text]{min-width:215px;text-align:left}
 .servicio .minor{margin:8px 0}.servicio details{margin-top:12px}.servicio .grid{margin-top:8px}
 @media(max-width:960px){.maininputs,.metrics{grid-template-columns:repeat(2,1fr)}.metric{padding:5px 0;border:0}.two{grid-template-columns:1fr}.modes{grid-template-columns:1fr}.condition{grid-template-columns:1fr 1fr}.hero{display:block}.hero>*+*{margin-top:12px}}
@media(max-width:560px){section,.pad,.plano,details>div,.bar,.dark{padding:14px}.maininputs{grid-template-columns:1fr}.grid{grid-template-columns:1fr 1fr}.metrics{gap:13px}.metric b{font-size:18px}.modes button{padding:9px}.top{display:block}.top .action{margin-top:12px}.search{max-width:none}.scroller{max-width:100%}th,td{padding:9px}.line{grid-template-columns:70px 1fr 78px}.ey{letter-spacing:1px}}
.bloqueJ{border-top:2px solid #80a38d;margin:16px 0;padding-top:12px}.mesJ{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;max-width:490px;margin:12px auto;text-align:center}.mesJ button{padding:6px}.mesJ .feriado{box-shadow:inset 0 -3px #d68821}.mesJ b{font-size:11px}.bloqueJ .badge{font-size:11px}.bloqueJ .scroller{margin-top:9px}.bloqueJ details{margin-top:6px}.bloqueJ summary{font-size:13px}
.apoyo-start{background:#f2f6ed;border:1px solid #cddfca;border-radius:10px;margin:16px 0 0;padding:14px 16px;scroll-margin-top:12px}
.apoyo-start h3{font-size:17px}.apoyo-control{display:grid;gap:14px;align-items:end;grid-template-columns:minmax(284px,1.3fr) minmax(220px,1fr) minmax(172px,.86fr);margin:9px 0}
.apoyo-control>div,.apoyo-control>label{min-width:0}.apoyo-control .segments{border:1px solid var(--edge);background:#fff}.apoyo-control .segments button{padding:7px 6px;font-size:13px;white-space:nowrap}.apoyo-control .segments button.sel{background:var(--ink);color:#fff;border-color:var(--ink)}
.apoyo-valor{display:grid;gap:4px;font-size:13px;color:var(--sub)}.apoyo-valor b{font-size:16px;color:#16412d;font-variant-numeric:tabular-nums}.apoyo-pago{font-size:13px;font-weight:700;background:#e0ebd8;border-radius:7px;padding:5px 10px}
.apoyo-pie{margin-top:8px;font-size:12px;color:var(--sub)}.apoyo-pie button{font-size:12px;padding:6px 10px}.apoyo-start .ey{display:block;margin-bottom:3px}
@media(max-width:1040px){.apoyo-control{grid-template-columns:1fr 1fr}.apoyo-control>div:first-child{grid-column:1/-1}}
@media(max-width:620px){.apoyo-control{grid-template-columns:1fr;gap:8px}.apoyo-start{padding:11px}.apoyo-control .segments button{padding:6px 3px;font-size:12px;white-space:normal}.apoyo-control select{width:100%}}
@media print{.form,.top button,.action,.rowtab,#alerta{display:none}.scroller{overflow:visible;border:none}th,td{font-size:8px;white-space:normal;padding:4px;min-width:0}.dark,.dark *{color:#17392d!important;background:white}.plano{padding:8px}section{break-inside:avoid}.box{border:none}}
`;


export function montar13(host:HTMLElement, api:any={}){
 const root=host.shadowRoot||host.attachShadow({mode:'open'});
 const $=(key:string)=>root.getElementById(key) as HTMLElement;
 const esc=(s:any)=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
 const n=(x:any,k=0)=>Number.isFinite(x)?Number(x).toLocaleString('es-CO',{minimumFractionDigits:k,maximumFractionDigits:k}):'—';
 const cop=(x:any,k=0)=>Number.isFinite(x)?'$'+n(x,k):'—';
 const mm=(x:number)=>Number.isFinite(x)?cop(x/1e6,2):'—';
 const pct=(x:number|null)=>x!=null&&Number.isFinite(x)?n(x*100,2)+' %':'—';
 const ht=(x:string)=>x==='12x24'?'12/24':x.replace('x',' × ');
 const btn=(key:string,t:string,s=false,cl='')=>'<button type="button" data-do="'+esc(key)+'" class="'+(s?'sel ':'')+cl+'"'+(s?' aria-pressed="true"':'')+'>'+t+'</button>';
 const grid=(s:string)=>'<div class="grid">'+s+'</div>';
 const ayuda=(s:string)=>'<p class="minor">'+s+'</p>';
 const nota=(s:string)=>'<div class="rule">'+s+'</div>';
 const titulo=(s:string)=>'<h3 class="subt">'+s+'</h3>';
 const tabla=(labels:string,rows:any[][],es=(row:any[],i:number)=>false)=>'<div class="scroller"><table><thead><tr>'+labels.split('|').map(v=>'<th>'+esc(v)+'</th>').join('')+'</tr></thead><tbody>'+rows.map((r,i)=>'<tr'+(es(r,i)?' class="hit"':'')+'>'+r.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
 const col=(label:string,txt:string,id:string)=>'<details id="d'+id+'"><summary>'+esc(label)+'</summary><div>'+txt+'</div></details>';
 const ensayosTrenes:any={};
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
    return normalizar13({meta:inicio?.meta??.08,trenes:{activo:1},baseJornal:'Transporte',jornadaDetallada:1,tarifaOperador:'Jornal',tarifaTaller:'Demanda',fleteCalculo:'Municipios',corteManual:referenciaCorte14()});
  // Un borrador puede estar a medio editar, por ejemplo sin precio de venta.
  // La validación completa se repite al calcular, antes de mostrar o guardar resultados.
  try{return normalizar13(inicio);}
  catch{return {...normalizar13({meta:.08}),...structuredClone(inicio)};}
 }
 let e=abrirEntrada(), q:any, tab=0, ix=0, lab='', busy=false;
 const leer=(key:string)=>key.split('.').reduce((w:any,k)=>w?.[k],e);
 const diasCalendario=()=>e.mesJornal?calendario14(e)!.lim:e.pagados;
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
 const packages=[[0,'Comparar P1 a P10'],...[1,2,3,4,5,6,7,8,9,10].map((v,i)=>[v,'P'+v+' · '+['Propio','Operador externo','Taller externo','Administración externa','Alquiler integral','Alquiler de equipo','Alquiler y taller externo','Alquiler con taller y operador aparte','Canon mensual','Integral por t'][i]])];
 const pago=[['Auto','Comparar vínculos'],['Propio','Propio'],['Tercero','Contratista · Por jornal'],['Tercerizado','Contratista · Tercerizado']];
 const fields=(list:string[][],prefix='')=>list.map(([k,t])=>inp(prefix+k,t)).join('');
 const campoTurno=(pref='')=>sel(pref+'turno','Esquema de trabajo',pref?[['','Heredar'],...turnos]:turnos);
 const salar=()=>grid(CARGOS_BASE.filter(x=>!['C1','C3','C10','C16'].includes(x.id)).map(x=>inp('salarios.'+x.id,x.id+' · '+(x.id==='C16'?'Recogedores manuales':x.id==='C2'?'Alzador · operador de la alzadora':x.nombre),x.salarioBase)).join(''));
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
    $('cm-aviso').innerHTML=nota('Servicio directo · <b>'+cop(s.costoDia,2)+'</b> por día con caña · <b>'+cop(s.costo,2)+'</b> en el período · '+n(diasCalendario()-e.dias)+' días sin corte a $0.');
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
    nota('Costo directo por '+n(s.dias)+' días con caña de '+n(diasCalendario())+' · '+n(diasCalendario()-e.dias)+' días sin corte a $0. El costo completo de la labor incluye además sus apoyos y gastos generales.');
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
   const spec:any=ficha13(t);if(t==='Tractomula'&&e.trenes?.activo)spec.precioGal=11763;
   return col(t,grid(inp('fijas.'+t,'Unidades fijas','Automático')+sel('paquetes.'+t,'Contrato',[['','Heredar'],...packages.slice(1)])+
     (t==='Vagón cañero'?'':sel('equipos.'+t+'.operadorEnCanon','Operador en P9 · '+t,[[0,'Operador propio'],[1,'Incluido en el canon']]))+
     [['rendTH','Rendimiento t/h'],['costoPropioH','Posesión COP/h'],['valorEquipo','Inversión COP'],['diarioGalH','Diésel gal/h'],['precioGal','COP/gal'],['pmH','Preventivo COP/h'],['correctivoH','Correctivo COP/h'],['mttoTerceroH','Taller externo COP/h'],['horaExterna','Operador tercero COP/h'],['intervalo','Intervalo PM en h'],['horometro','Horómetro inicial']].map(([k,l])=>inp('equipos.'+t+'.'+k,l,spec[k])).join(''))+
     col('Demanda de taller y precio del operador · '+t,
      grid(sel('equipos.'+t+'.modeloMtto','Taller externo de '+t,[[0,'Heredar'],[1,'Horas por especialidad'],[2,'Contrato COP/h máquina']])+
       (ops13[t]?sel('equipos.'+t+'.calcularOperador','Operador tercero de '+t,[[0,'Heredar'],[1,'Estimar por jornada'],[2,'Contrato COP/h']]):''))+
      ayuda('Ingresá horas de cada especialidad por rutina preventiva y por 1.000 horas de uso para correctivos. Un cero indica que la labor no se requiere. Si el paquete la incluye, su costo es informativo. Los valores de partida usan la proporción del taller CATE de dos mecánicos, un soldador y un eléctrico. Sustituilos por la rutina del equipo.')+
      especialidades14.map((id,k)=>{const pref='equipos.'+t+'.',w=k===0?.5:.25;
       return titulo(tituloCargo14(id))+grid(inp(pref+'pm'+id,'Horas por rutina',w*(leer(pref+'intervalo')??spec.intervalo)*(e.ajustes.horasTecnicoPM??PERIODO_BASE.horasTecnicoPM)/1000)+inp(pref+'corr'+id,'Horas correctivas por 1.000 h',w*(e.ajustes.horasCorrectivo??PERIODO_BASE.horasCorrectivo))+inp(pref+'hora'+id,'Tarifa externa COP/h','Jornal estimado'));}).join(''),'tec'+i)+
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
    sel(k+'frente','Frente · '+id,opciones)+sel(k+'cargo','Servicio · '+id,[['C1','Guardavías'],['C3','Ayudantes'],['C16','Recogedores'],['C10','Despachadores']])+
    sel(k+'franja','Horario pagado · '+id,[['U12','Tarifa única de 12 h'],['U8','Tarifa única de 8 h'],...franjas14.map(f=>[f.id,f.nombre])])+
    inp(k+'soporte','Referencia · '+id,'Factura y línea',1,true)+inp(k+'cantidad','Jornales pagados · '+id)+inp(k+'importe','Total pagado COP · '+id))+
    '<div class="row split space"><b id="unitJ-'+i+'"></b>'+btn('quitarJ:'+i,'Quitar línea')+'</div></div>';
  }).join('');
  return col('Pagos de referencia · '+(e.soportesJornal||[]).length+(e.soportesJornal?.length===1?' registro':' registros'),
    ayuda('Usá pagos comparables por servicio completo. El precio es la suma pagada dividida por los jornales cubiertos. Primero se busca el frente específico y luego Todos. Dentro de cada grupo se prioriza la franja exacta sobre el precio único. Las ofertas nuevas tienen prioridad. Un registro de referencia no genera un gasto de ejecución.')+
    filas+btn('addJ','Agregar pago de referencia'), 'pagosJ');
 }
 const nombresApoyo:Record<string,string>={C1:'Guardavías',C3:'Ayudantes',C16:'Recogedores',C10:'Despachadores'};
 let editarVinculos=false;
 function opcionesBase(propio=false){
  const lista=[['Minimo','Salario mínimo'],['Manual','Base manual'],['Cargo','Básicos del proyecto']];
  if(!propio)lista.push(['Transporte','Transporte 2026 · $2.000.000']);
  return lista;
 }
 function inicioApoyo(){
  const modo=vinculoApoyo14(e),propio=modo==='Propio',fijo=modo==='Tercerizado',contrato=modo==='Tercero'||fijo;
  const individual=editarVinculos||modo==='PorCargo';
  const pagoTexto=propio?'Nómina mensual':fijo?'Tercerizado · nómina':contrato?'Por jornal':'Según cada cargo';
  const opciones=opcionesBase(propio).filter(([v])=>!fijo||v==='Minimo'||v==='Manual'||e.baseJornal===v);
  if(fijo)for(const op of opciones)if(['Cargo','Transporte'].includes(op[0]))op[1]='Mínimo · tercerizado';
  // Transporte es una referencia del servicio, nunca el sueldo del personal de planta.
  if(propio&&e.baseJornal==='Transporte')opciones[2][0]='Transporte';
  const tipos=Object.keys(clavesApoyo14).map(id=>sel(clavesApoyo14[id],nombresApoyo[id],pago)).join('');
  return '<div class="apoyo-start" id="apoyoInicio">'+
   '<div class="row split"><h3>Personal de apoyo</h3><span class="apoyo-pago" aria-live="polite">'+pagoTexto+'</span></div>'+
   '<div class="apoyo-control"><div><span class="ey">Vínculo</span><div class="segments" role="group" aria-label="Vínculo del personal de apoyo">'+
    btn('apoyos:Propio','Propio',propio&&!individual)+btn('apoyos:Tercero','Contratista',contrato&&!individual)+btn('apoyos:PorCargo','Por cargo',individual)+'</div></div>'+
    sel('baseJornal',contrato?'Base mensual para el jornal':'Base salarial mensual',opciones)+
    (e.baseJornal==='Manual'?inp('salarioJornal','Base manual mensual · COP','Ingresá el salario'):'<div class="apoyo-valor" id="referenciaBase"></div>')+'</div>'+
    (contrato&&!individual?'<div class="row space"><b>Facturación del contratista</b>'+btn('apoyos:Tercero','Por jornal · '+n(e.dias)+' días activos',!fijo)+btn('apoyos:Tercerizado','Tercerizado · '+n(e.pagados)+' días de nómina',fijo)+'</div>':'')+
    (individual?'<div class="apoyo-personal">'+grid(tipos)+'</div>':'')+
    '<div id="infoVinculo" aria-live="polite"></div>'+
    '<div class="row apoyo-pie">'+btn('configNomina','Turnos y detalle por cargo')+'<span>Guardavías, ayudantes, despachadores y recogedores. Los equipos y el corte por tonelada conservan su contrato.</span></div></div>';
 }
 function estadoApoyo(){
  const modo=vinculoApoyo14(e),propio=modo==='Propio',fijo=modo==='Tercerizado',tercero=modo==='Tercero'||fijo;
  const minimo=e.ajustes?.smmlv??PERIODO_BASE.smmlv, tipo=fijo&&e.baseJornal!=='Manual'?'Minimo':e.baseJornal;
  const botones=$('apoyoInicio')?.querySelectorAll('button[data-do="apoyos:Tercero"],button[data-do="apoyos:Tercerizado"]');
  if(botones?.length===3){
   botones[1].textContent='Por jornal · '+n(e.dias)+' días activos';
   botones[2].textContent='Tercerizado · '+n(e.pagados)+' días de nómina';
  }
  const ref=$('referenciaBase');
  if(ref)ref.innerHTML=tipo==='Minimo'?'<span>Mínimo del período</span><b>'+cop(minimo)+'/mes</b>':
   tipo==='Transporte'&&!propio?'<span>Referencia de transporte</span><b>$2.000.000/mes</b>':'<span>Básico por cargo</span><b>Según la maestra</b>';
  const texto=propio?'La planta se presupuesta por los '+n(e.pagados)+' días pagados.':fijo?'El contratista factura cada puesto y turno durante los '+n(e.pagados)+' días de nómina. El valor de los días sin actividad está incluido en la factura.':tercero?'Cada puesto se paga por turno cubierto, solo en los '+n(e.dias)+' días activos.':'Elegí el vínculo de cada cargo. Por jornal se cobran '+n(e.dias)+' días activos. Tercerizado se cobran '+n(e.pagados)+' días de nómina.';
  const info=tipo==='Manual'?e.salarioJornal>=minimo?'Base manual de '+cop(e.salarioJornal)+'/mes.':'':tipo==='Minimo'?'La base sigue el mínimo configurado en el período.':tipo==='Transporte'&&!propio?'Transporte aplica a guardavías y ayudantes. Los recogedores usan la referencia de ayudante y el despacho usa su propio cargo.':'Se usa el básico de cada cargo.';
  const ids=idsFrentes().filter(id=>{const v=e.frentes[id];return v&&(Object.values(clavesApoyo14).some(k=>v[k])||v.baseJornal||Object.keys(v.basePorApoyo||{}).length||Object.keys(v.salarios||{}).some(k=>clavesApoyo14[k]));});
  const especiales=Object.keys(e.basePorApoyo||{}).map(id=>nombresApoyo[id]);
  const dif=(ids.length?'Se mantienen las condiciones específicas de '+ids.join(', ')+'. ':'')+(especiales.length?'Base por cargo en '+especiales.join(', ')+'.':'');
  let alerta='';
  if(tipo==='Manual'&&(!(e.salarioJornal>=minimo)||e.salarioJornal>1e12))alerta='Ingresá la base mensual en pesos. El mínimo configurado es '+cop(minimo)+'.';
  for(const id of Object.keys(clavesApoyo14)){
   try{baseApoyo14(e,id);}catch(err:any){if(!alerta)alerta=err.message;}
  }
  const pago=fijo?'Contratista · Tercerizado':tercero?'Contratista · Por jornal':propio?'Propio · Nómina mensual':'Vínculo por cargo';
  const resumen=pago+' · '+(tipo==='Manual'?(alerta?'Completar base manual':cop(e.salarioJornal)+'/mes'):tipo==='Minimo'?'Mínimo de '+cop(minimo)+'/mes':tipo==='Transporte'&&!propio?'Transporte 2026':'Básicos del proyecto');
  $('infoVinculo').innerHTML=(alerta?'<div class="badbox">'+esc(alerta)+'</div>':'')+ayuda(texto+' '+info)+(dif?nota(esc(dif)):'');
  if($('resumenApoyo'))$('resumenApoyo').innerHTML='<b>'+esc(resumen)+'</b> '+btn('volverApoyo','Cambiar vínculo o base');
 }
 function configuracionFrente(pref:string){
  const codigo=pref.split('.')[1];
  return grid(sel(pref+'baseJornal',codigo+' · Base salarial de apoyo',[['','Usar la general'],...opcionesBase()])+
    ((leer(pref+'baseJornal')||e.baseJornal)==='Manual'?inp(pref+'salarioJornal',codigo+' · Base manual mensual COP',e.salarioJornal||'Ingresá el salario'):''));
 }
 function editorApoyo(id:'C1'|'C3'|'C16'|'C10',prefijo=''){
  const ay=id==='C3',des=id==='C10',cargo=nombresApoyo[id],key=id==='C1'?'jornal':ay?'ayu':des?'des':'rec';
  const fr=!!prefijo, label=fr?prefijo.split('.')[1]+' · ':'';
  const conf=fr?configuracion14(e,prefijo.split('.')[1]):e;
  const vinculo=conf[clavesApoyo14[id]],propio=vinculo==='Propio';
  const campo=(ruta:string,t:string,v:any='',factor=1,texto=false)=>inp(prefijo+ruta,label+t,fr?(leer(ruta)??v):v,factor,texto);
  const filas=franjas14.map(x=>'<tr><td>'+x.horas+' h · '+x.nombre+'</td><td>'+
   campo('preciosJornal.'+id+'.'+x.id,cargo+' · ordinario '+x.id,'Usar base')+'</td><td>'+
   campo('preciosJornal.'+id+'.'+x.id+'F',cargo+' · festivo '+x.id,'Usar base')+'</td></tr>').join('');
  const modoBase=conf.basePorApoyo?.[id]||conf.baseJornal;
  const manualCargo=conf.basePorApoyo?.[id]==='Manual';
  const base=sel(prefijo+'basePorApoyo.'+id,label+'Base de '+cargo.toLowerCase(),[['',fr?'Heredar':'Usar selección inicial'],...opcionesBase().filter(([v])=>v!=='Transporte'||(!des&&!propio)||conf.basePorApoyo?.[id]==='Transporte')]);
  const monto=manualCargo||['Transporte','Cargo'].includes(modoBase)?
   campo('salarios.'+id,(manualCargo?'Base manual · ':'Básico opcional · ')+cargo.toLowerCase()+' COP/mes',manualCargo?'Ingresá el salario':'Usar referencia'):'';
  const cantidad=id==='C1'?'':des?campo('despachadores','Despachadores por turno',1):ay?campo('ayudantes','Ayudantes por turno',3):sel(prefijo+'recogedores',label+'Por alzadora y turno',[...(fr?[['','Heredar']]:[]),[-1,'Optimizar'],[0,'Sin recogedores'],[1,'1 recogedor'],...[2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20].map(u=>[u,u+' recogedores'])]);
  const tarifa=grid(campo(key+'8','Jornal único '+cargo.toLowerCase()+' 8 h · COP',0)+campo(key+'12','Jornal único '+cargo.toLowerCase()+' 12 h · COP',0)+campo('proveedoresApoyo.'+id,'Proveedor de '+cargo.toLowerCase(),'Sin identificar',1,true)+campo('margenJornal.'+id,'Utilidad contratista %','General',100))+
   '<details class="quotes"><summary>Ingresar tarifas por horario · '+cargo.toLowerCase()+'</summary><div>'+
   ayuda('Un precio por franja tiene prioridad sobre el jornal único. Luego se consideran pagos anteriores y finalmente la estimación por salario. La tarifa cotizada ya incluye el servicio completo.')+
   '<div class="scroller"><table><thead><tr><th>Jornada</th><th>Ordinaria · COP</th><th>Festiva · COP</th></tr></thead><tbody>'+filas+'</tbody></table></div></div></details>';
  return '<div class="servicio apoyo destino-apoyo"'+(fr?'':' id="persona-'+id+'" tabindex="-1"')+'><div class="row split"><h3>'+cargo+'</h3><span class="badge">'+(propio?'Propio · Nómina mensual':vinculo==='Tercerizado'?'Contratista · Tercerizado · '+n(conf.pagados)+' días de nómina':vinculo==='Tercero'?'Contratista · Por jornal · '+n(conf.dias)+' días activos':'Comparar alternativas')+'</span></div>'+
   (vinculo==='Tercerizado'?ayuda('El precio guía incluye las cargas del mínimo del período o la base manual indicada. El precio pactado prevalece. Se paga cada turno durante los días de nómina.'):'')+
   ayuda(id==='C1'?'Cobertura de 24 horas en cada día activo.':des?'Un despacho por puesto y turno, asignado a transporte.':ay?'Se distribuyen una sola vez entre las labores activas.':'Recogen caña detrás de la alzadora. El operador se presupuesta aparte, incluso con cero recogedores.')+
   grid((fr&&id==='C1'?'':sel(prefijo+clavesApoyo14[id],label+'Vínculo de '+cargo.toLowerCase(),fr?[['','Heredar'],...pago]:pago))+cantidad+base+monto)+
   (propio?'<details class="quotes"><summary>Precios para comparar con contratista</summary><div>'+tarifa+'</div></details>':tarifa)+
   '<div id="guia-'+label.slice(0,-3)+id+'"></div></div>';
 }
 function calendarioUI(){
  const mes=e.mesJornal||'',rest=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
  return titulo('Calendario y utilidad del contratista')+
    grid('<label>Mes de proyección · vacío usa promedio<input data-key="mesJornal" type="month" min="2026-01" max="2099-12" value="'+esc(mes)+'"></label>'+
     sel('descansoJornal','Descanso semanal',rest.map((s,i)=>[i,s]))+
     (!mes?inp('ajustes.pctDominicalFestivo','Descanso y festivo promedio %',PERIODO_BASE.pctDominicalFestivo,100):'')+
     inp('utilidadJornal','Utilidad contratista sobre costo %',0,100)+
     sel('jornadaDetallada','Cálculo de horas en la planta',[[1,'Usar horas ordinarias configuradas'],[0,'Conservar esquema anterior']]))+
    '<div id="fechasJ"></div>'+
    ayuda('Al ingresar una utilidad del 10 %, un costo de $100.000 genera $10.000 para el contratista. Podés cambiar el porcentaje por cargo. La meta del frente se calcula aparte sobre ventas.')+
    grid(sel('tarifaOperador','Operador externo por hora',[['Jornal','Estimar desde los jornales'],['Contrato','Usar COP/h de la máquina']])+
     sel('tarifaTaller','Taller por fuera del paquete',[['Demanda','Calcular por especialidad y rutina'],['Contrato','Usar COP/h de la máquina']])+
     sel('turnoTaller','Referencia del taller externo',[['Dia','Día de 8 h · 06 a 14'],['Ciclo','Mezcla de turnos del frente']]))+
    col('Utilidad por cargo y básico compatible con una oferta',
     grid(puestos14.filter(id=>!['C1','C3','C10','C16'].includes(id)).map(id=>inp('margenJornal.'+id,tituloCargo14(id)+' · %','General',100)).join(''))+
     ayuda('Calculá el mayor básico de referencia que cabe en el precio medio por turno, con las cargas y la utilidad elegidas. La comparación usa todos los turnos de 24 h. No cambia el salario pactado.')+
     grid(sel('estCargo','Cargo para comparar',puestos14.map(id=>[id,tituloCargo14(id)]))+sel('estHoras','Duración del jornal',[[12,'12 horas'],[8,'8 horas']])+inp('estTope','Presupuesto COP por jornal medio','Precio máximo'))+
     btn('optBase','Calcular básico compatible')+'<div id="hallado"></div>','optBase');
 }
 function fechasJ(){
  const el=$('fechasJ');if(!el)return;
  if(!e.mesJornal){
   el.innerHTML=ayuda('Promedio de descanso y festivo <b>'+pct(e.ajustes?.pctDominicalFestivo??PERIODO_BASE.pctDominicalFestivo)+'</b>. Los jornales equivalentes pueden tener decimales. Elegí un mes para contar días y franjas reales.');
   return;
  }
  const cal=calendario14(e)!;
  el.innerHTML=nota('<b>'+cal.activos.length+' de '+cal.lim+' días activos</b> · '+cal.activos.filter(v=>v.f).length+' con descanso o festivo al iniciar. '+(cal.auto?'Se toman las primeras fechas del mes. ':'')+'Tocá una fecha para activar o quitar. El día de operación empieza a las 06:00. Los recargos cambian a medianoche.')+
   '<div class="mesJ">'+['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'].map(x=>'<b>'+x+'</b>').join('')+'<span></span>'.repeat((cal.diasMes[0].sem+6)%7)+
   cal.diasMes.slice(0,-1).map(v=>btn('diaJ:'+v.n,String(v.n)+(v.f?' •':''),v.activo,v.f?'feriado':'')).join('')+'</div>'+
   ayuda('• Descanso o festivo. '+cal.diasMes.filter(v=>v.feriado&&v.n<=cal.lim).map(v=>v.n+' · '+v.feriado).join('  /  '))+
   btn('resetFechas','Usar los primeros días')+' '+btn('promedioJ','Volver al promedio')+
   (cal.mes>'2026-12'?nota('Revisá el mínimo y el auxilio del año proyectado. Los valores base son de 2026.'):'');
 }
 function precioTramo(v:any){
  return tabla('Horas|Concepto|Cantidad|Base/h|Recargo|Festivo|COP/h|Devengo',v.tramos.map((z:any)=>[z.desde+' – '+z.hasta,z.tipo,n(z.cantidad),cop(z.base,2),pct(z.plus),pct(z.desc),cop(z.unit,2),cop(z.importe,2)]))+
   tabla('Bruto|Auxilio|Aportes|Prestaciones|Vacaciones|Dotación|Costo empresa|Utilidad|Jornal sugerido',[[cop(v.devengado,2),cop(v.auxilio,2),cop(v.aportes,2),cop(v.prestaciones,2),cop(v.vacaciones,2),cop(v.dotacion,2),cop(v.costo,2),cop(v.utilidad,2),cop(v.sugerido)]]);
 }
 function matrizTurnos(conf:any,id:string,seleccion?:number){
  const fichas=guia14(conf,id),ref=fichas[0].normal,per=periodoCivil14(conf,PERIODO_BASE);
  const dur=seleccion||(conf.turno==='Auto'?0:conf.turno==='3x8'?8:12);
  const dias=conf.dias??25,porNomina=conf[clavesApoyo14[id]]==='Tercerizado',facturados=porNomina?conf.pagados:dias;
  const costo=(f:any)=>[f.horas+' h · '+f.nombre,cop(f.normal.devengado,2),cop(f.normal.costo,2),cop(f.normal.utilidad,2),cop(f.normal.sugerido),cop(f.festivo.sugerido),cop(f.efectivo,2),cop(f.efectivo*facturados,2),f.origen];
  return ayuda('<b>Básico de servicio · '+esc(fichas[0].baseOrigen)+' · '+cop(ref.salario)+'/mes</b> ÷ 30 = '+cop(ref.dia,2)+'/día. Base ÷ '+per.horasOrdinariasMes+' h = <b>'+cop(ref.hora,2)+'/hora</b>. Utilidad sobre costo '+pct(fichas[0].margen)+'. '+(per.calCATE?'Mes '+esc(conf.mesJornal)+' · fechas activas.':'Descanso o festivo promedio '+pct(per.pctDominicalFestivo)+'.'))+
   [12,8].map(h=>{
    const sumas=resumenFranja14(fichas).filter(x=>x.h===h);
    const grupo=fichas.filter(x=>x.horas===h),promedio=grupo.reduce((s,r)=>s+r.efectivo,0);
    return '<div class="bloqueJ"><div class="row split"><h3>'+h+' horas · '+grupo.length+' turnos para cubrir 24 h</h3><span class="badge">'+(!dur?'Alternativa':dur===h?'Aplicado':'Comparativo')+'</span></div>'+
     (h===12?'<h3 class="subt">06:00 a 18:00 · día hábil · '+grupo[0].normal.od+' ordinarias + '+grupo[0].normal.ed+' extras</h3>'+precioTramo(grupo[0].normal)+
       ayuda('Devengo de un puesto en esta franja si todos los días fueran hábiles · '+n(dias)+' × '+cop(grupo[0].normal.devengado,2)+' = <b>'+cop(dias*grupo[0].normal.devengado,2)+'</b>. El presupuesto combina los tipos de día de abajo.'):'')+
     tabla('Franja|Bruto hábil|Costo empresa|Utilidad hábil|Sugerido hábil|Sugerido festivo|Precio medio|1 puesto × '+n(facturados)+(porNomina?' días de nómina':' días activos')+'|Origen',grupo.map(costo))+
     ayuda('1 puesto las 24 h = '+cop(promedio,2)+' × '+n(facturados)+(porNomina?' días de nómina':' días activos')+' = <b>'+cop(promedio*facturados,2)+'</b>. '+(porNomina?'La factura usa el promedio por franja. El detalle operativo de abajo cubre '+n(dias)+' días activos.':'Cada fila anterior cubre solo su franja.'))+
     tabla('Un puesto|Jornales|Horas|Bruto del período|Cargas y auxilio|Utilidad guía|Servicio estimado|Precio aplicado × días',sumas.map(z=>[z.franja,n(z.jornales,2),n(z.horas,1),cop(z.bruto,2),cop(z.cargas,2),cop(z.utilidad,2),cop(z.sugerido,2),cop(z.valor,2)]),r=>r[0]==='Cobertura 24 h')+
     tabla('Franja|Calendario|Jornales por puesto|Bruto/jornal|Devengo del período|Precio aplicado|Costo del período',grupo.flatMap(r=>r.escenarios.map(z=>[r.nombre,z.clase,n(z.veces,2),cop(z.v.devengado,2),cop(z.veces*z.v.devengado,2),cop(z.aplicado,2),cop(z.veces*z.aplicado,2)])))+
     grupo.map(f=>{
      const casos:[string,any][]=[['Hábil',f.normal],['Descanso o festivo completo',f.festivo]];
      if(f.soloInicio&&f.soloFinal)casos.push(['Festivo hasta las 00:00',f.soloInicio],['Festivo a partir de las 00:00',f.soloFinal]);
      return '<details class="quotes"><summary>'+h+' h · '+f.nombre+' · de la hora al jornal</summary><div>'+
        casos.map(([k,v])=>'<h3 class="subt">'+k+' · '+(v.od+v.on)+' h ordinarias + '+(v.ed+v.en)+' h extra</h3>'+precioTramo(v)).join('')+
        ayuda('El precio sugerido se redondea al peso superior después de sumar la utilidad. Una tarifa contratada prevalece sin sumar recargos otra vez.')+'</div></details>';
     }).join('')+'</div>';
   }).join('');
 }
 let frenteVial='F1';
 let cargoVial:keyof typeof cargosComparables14='C1';
 function actualizarVial(abrir=false){
  const destino=$('vialComparar');if(!destino)return;
  const prev=Array.from(destino.querySelectorAll<HTMLDetailsElement>('details[open]')).map(x=>x.dataset.via);
  const lista=idsFrentes();
  if(!lista.includes(frenteVial))frenteVial=lista[0];
  const opciones=$('vialOpciones'),multiple=lista.length>1;
  if(opciones&&opciones.dataset.total!==String(lista.length)){
   opciones.dataset.total=String(lista.length);
   opciones.innerHTML=multiple?'<label>Frente que querés comparar<select id="vialFrente">'+lista.map(id=>'<option'+(id===frenteVial?' selected':'')+'>'+id+'</option>').join('')+'</select></label>':'';
  }
  try{
   const conf=configuracion14(e,frenteVial);
   $('selectorApoyo').innerHTML=Object.entries(cargosComparables14).map(([id,nombre])=>btn('compararCargo:'+id,nombre,id===cargoVial)).join('');
   const sel=$('vialFrente') as HTMLSelectElement;if(sel)sel.value=frenteVial;
   let puestos=cargoVial==='C1'?conf.guardas||conf.minimo:cargoVial==='C3'?conf.ayudantes:conf.despachadores;
   let info='';
   if(cargoVial==='C16'){
    const porMaquina=conf.recogedores<0?conf.minimoRecogedores:conf.recogedores;
    const unidades=conf.modo==='Manual'&&porMaquina?
      calcular13({...e,paquete:e.paquete||5}).frentes.find((f:any)=>f.id===frenteVial)?.equipos.find((a:any)=>a.tipo==='Alzadora')?.unidades||0:0;
    puestos=porMaquina*unidades;
    info=conf.modo==='Manual'?(porMaquina?n(unidades)+' alzadoras × '+n(porMaquina)+' recogedores por turno.':'Se configuraron cero recogedores.')+' El alzador permanece como operador por separado.':'El frente mecanizado no requiere recogedores de alce manual.';
   }
   destino.innerHTML=(info?ayuda(info):'')+(puestos?vistaVial14(conf,abrir,cargoVial,puestos):nota('Sin puestos de '+cargosComparables14[cargoVial].toLowerCase()+' para comparar en '+frenteVial+'.'));
   for(const d of destino.querySelectorAll<HTMLDetailsElement>('details'))if(prev.includes(d.dataset.via))d.open=true;
  }catch(err:any){destino.innerHTML='<div class="badbox">'+esc(err.message)+'</div>';}
 }
 function verGuias(){
  (e.soportesJornal||[]).forEach((r:any,i:number)=>{const el=$('unitJ-'+i);if(el)el.textContent=r.cantidad>0&&r.importe>0?cop(r.importe/r.cantidad,2)+' por jornal':'Completá cantidad e importe.';});
  if($('hallado'))$('hallado').innerHTML='';
  estadoApoyo();fechasJ();actualizarVial();
  for(const fid of ['',...idsFrentes()]){
   const conf=fid?configuracion14(e,fid):e.numero===1?{...e,frenteJornal:'F1'}:e;
   for(const id of ['C1','C3','C16','C10']){
    const el=$('guia-'+fid+id);if(!el)continue;
    if(fid&&!(el.closest('details') as HTMLDetailsElement)?.open)continue;
    let salarioPropio:number;
    try{salarioPropio=baseApoyo14(conf,id,true).salario;}catch(err:any){el.innerHTML='<div class="badbox">'+esc(err.message)+'</div>';continue;}
    if(id==='C1'&&!conf.porFranjaApoyo&&!conf.jornadaDetallada&&!conf.mesJornal&&!conf.utilidadJornal&&conf.baseJornal==='Cargo'&&!conf.basePorApoyo?.C1&&!Object.values(conf.preciosJornal?.C1||{}).some(Boolean)&&conf.margenJornal?.C1==null&&!guia14(conf,id).some(r=>r.historial)){
     el.innerHTML=ayuda('Se conserva el cálculo vial anterior. Activá las horas ordinarias configuradas para aplicar esta comparación.')+matrizTurnos(conf,id);continue;
    }
    const abierto=Array.from(el.querySelectorAll('details')).map(x=>x.open);
    const soloPropio=conf[clavesApoyo14[id]]==='Propio';
    const tarifas=matrizTurnos(conf,id);
    const basico=Math.max(salarioPropio,conf.ajustes?.smmlv??PERIODO_BASE.smmlv);
    el.innerHTML=soloPropio?nota('Básico de planta <b>'+cop(basico)+'/mes</b> · '+n(conf.pagados)+' días pagados · '+cop(basico*conf.pagados/30,2)+' de básico por persona antes de cargas y recargos.')+
     '<details class="quotes"><summary>Comparar el costo por jornal</summary><div>'+tarifas+'</div></details>':
     ayuda('Básico de planta para comparar <b>'+cop(basico)+'/mes</b>.')+tarifas;
    el.querySelectorAll('details').forEach((x,i)=>{if(abierto[i])x.open=true;});
   }
  }
 }
 function operacionJ(f:any){
  const tec=especialistas14(f,q.per), op=f.equipos.filter((r:any)=>r.personaId);
  const o=op.map((r:any)=>{
   const p=f.personal.find((z:any)=>z.cargoId===r.personaId);
   const pack=r.paq,est=p?.integral;
   const origen=est?'Incluido · '+est.origen:p?.externo?r.origenHora:'Nómina';
   return [r.tipo,'P'+pack.numero,p?.nombre||'Sin puesto',origen,n(r.horasMes,2),cop(est?.salario??p?.salario),cop(r.horaGuia,2),cop(est?.parteUso),cop(est?0:p?.externo?pack.operador+pack.detalleAdministracion.operador:p?.costo||0),cop(pack.nominaRetenida)];
  });
  return titulo('Operadores y taller por máquina')+tabla('Equipo|Plan|Cargo|Quién cubre|h máquina|Básico mes|Guía COP/h|Parte uso incluida¹|Operador separado|Planta retenida',o)+
   ayuda('¹ Estimación del componente salarial con cargas según el uso de la máquina. Si viene en el paquete se informa sin sumarlo. La guía combina los turnos activos. El valor separado pertenece al presupuesto.')+
   tabla('Oficio|Plazas fijas|Horas de planta|Demanda interna h|Saldo h|Planta COP|Tercero h|Tercero COP|Incluido h|Incluido estimado COP',especialidades14.map(id=>{
    const z=tec.filter(r=>r.id===id),t=z[0],total=(key:string,cond=(v:any)=>true)=>z.filter(cond).reduce((a,r)=>a+r[key],0);
    return [tituloCargo14(id),t?.plaza||0,n(t?.capacidad||0),n(t?.demandaInterna||0,2),n(t?t.capacidad-t.demandaInterna:0,2),cop(t?.fijo||0),n(total('hh',v=>['Administrador','Taller externo'].includes(v.vinculo)),2),cop(total('adicional')),n(total('hh',v=>v.vinculo==='Incluido'),2),cop(total('incluido'))];
   }),r=>String(r[4]).startsWith('-'))+
   '<details class="quotes"><summary>Cómo se calcula la hora de taller con el salario de cada oficio</summary><div>'+
   ayuda('Se usa '+(q.entrada.turnoTaller==='Dia'?'el jornal de 06 a 14 dividido entre 8.':'la suma de las franjas del frente dividida entre 24.')+' Un precio técnico ingresado reemplaza esta guía. La factura usa las horas de la rutina y de los correctivos.')+
   tabla('Oficio|Básico mensual|Franja|Duración|Bruto promedio|Con cargas|Utilidad|Sugerido medio|COP/h sugerido',especialidades14.flatMap(id=>guia14(configuracion14(q.entrada,f.id),id).filter(r=>q.entrada.turnoTaller==='Dia'?r.id==='D8':r.horas===(f.turno==='3x8'?8:12)).map(r=>[tituloCargo14(id),cop(r.normal.salario),r.nombre,r.horas+' h',cop(r.brutoMedio,2),cop(r.empresaMedia,2),pct(r.margen),cop(r.estimado,2),cop(r.estimado/r.horas,2)])))+'</div></details>'+
   ayuda('La planta fija se paga una sola vez. Si las horas disponibles quedan cortas hay que reforzar ese oficio. El costo incluido sirve de referencia para negociar el paquete.')+
   '<details class="quotes"><summary>Rutinas y costo por oficio de cada equipo</summary><div>'+
   tabla('Equipo|Plan|Oficio|Taller|Rutinas|h por rutina|h correctivas/1.000 h|h PM|h corr.|COP/h técnica|Origen|Valor guía|Fijo asignado|Externo facturable',tec.map(t=>[t.tipo,t.paquete,t.nombre,t.vinculo,t.eventos,n(t.pm,2),n(t.corr,2),n(t.hPM,2),n(t.hCorr,2),cop(t.tarifa,2),t.fuente,cop(t.importe),cop(t.fijoEquipo),cop(t.adicional)]))+
   ayuda('Preventivo = rutinas vencidas × horas por oficio. Correctivo = horas máquina × horas por mil ÷ 1.000. Se distribuye la planta por sus horas internas y cada contrato por su participación en el costo estimado.')+'</div></details>';
 }
 function detalleJornal(f:any){
  const conf=configuracion14(q.entrada,f.id);
  const apo=f.personal.filter((p:any)=>p.porTurno?.length&&['C1','C3','C10','C16'].includes(p.cargoId));
  return titulo('Jornales del período · '+(conf.mesJornal||'promedio')+' · '+conf.dias+' días activos')+btn('configNomina','Configurar jornales')+
   (apo.length?tabla('Cargo|Decisión|Puestos|Turnos × horas|Jornales|Precio medio|Planta MM|Servicio MM|Ahorro al contratar MM|Elegido MM',apo.map((p:any)=>[p.nombre,p.tercerizado?'Tercerizado':p.externo?'Por jornal':'Propio',p.puestos,p.turnos+' × '+p.hTurno+' h',n(p.jornalesFacturados??p.jornales),cop(p.jornal,2),mm(p.costoPropio),mm(p.costoTercero),mm(p.ahorroTercero),mm(p.costo)])):'')+
   ayuda('Cada fila cuenta coberturas de un puesto. Las horas extraordinarias son una referencia de costo y pueden exigir relevos. El bruto corresponde al trabajo cubierto antes de auxilio, cargas y utilidad. Las horas de un operador externo se expresan en turnos equivalentes de uso.')+
   f.personal.map((p:any)=>{
    const g=demandaPuesto14(conf,f,p),r=g.filas;
    if(!r.length)return '';
    const total=(k:string)=>r.reduce((a,b)=>a+Number(b[k as keyof typeof b]),0);
    const bruto=r.reduce((a,b)=>a+b.bruto*b.veces,0);
    return '<details class="quotes"'+(p.cargoId==='C1'?' open':'')+'><summary>'+esc(p.nombre)+' · '+p.hTurno+' h · '+r[0].base+' · '+n(total('qty'),2)+' jornales activos</summary><div>'+
     ayuda('Básico '+cop(g.referencia)+'/mes · '+p.puestos+' puestos por turno · '+p.turnos+' turnos · '+n(g.horas,2)+' h. Bruto de un puesto con todas sus franjas durante '+conf.dias+' días <b>'+cop(bruto,2)+'</b>. '+(p.tercerizado?'Cargo tercerizado · '+n(p.jornalesFacturados)+' jornales facturados por <b>'+cop(p.costo,2)+'</b>. Incluye '+cop(p.costoSinActividad,2)+' por disponibilidad sin operación. El detalle horario refleja únicamente la operación.':p.externo?'Cobro separado de todo el cargo <b>'+cop(total('costoAdicional'),2)+'</b>.':'Planta de '+p.plantilla+' personas por '+p.pagados+' días <b>'+cop(p.costo,2)+'</b>. Los jornales son comparativos.'))+
     tabla('Franja|Tipo de fecha|Días|Bruto/jornal|Bruto 1 puesto × días|Costo empresa|Utilidad guía|Precio por turno¹|Jornales totales|Extra al paquete²|Origen',r.map(z=>[z.franja,z.clase,n(z.veces,2),cop(z.bruto,2),cop(z.veces*z.bruto,2),cop(z.empresa,2),cop(z.utilidad,2),cop(z.unit,2),n(z.qty,2),cop(z.costoAdicional,2),z.origen]))+
     ayuda('¹ Precio del servicio o equivalente de comparación cuando es propio o incluido. ² Pago separado en el presupuesto. Cada fecha identifica el comienzo del turno.')+
     r.map(z=>'<details><summary>'+z.franja+' · '+z.clase+' · '+n(z.veces,2)+' días</summary><div>'+ayuda(z.fechas.join(' · ')||'Proporción promedio')+precioTramo(z.v)+'</div></details>').join('')+'</div></details>';
   }).join('')+operacionJ(f);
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
  return [false,true].map(fijo=>{
   const d=fijo?f.tercerizados:f.porDemanda;
   if(!d?.jornales)return '';
   const filas=f.personal.filter((p:any)=>fijo?p.tercerizado:p.porDemanda).flatMap((p:any)=>p.porTurno.map((x:any)=>[
    p.nombre,x.turno,n(p.puestos),n(p.dias),n(d.dias),n(p.puestos*d.dias),cop(x.valor,2),cop(x.valor*p.puestos),cop(x.costo),x.origen,x.soporte||'—'
   ]));
   const explicacion=fijo?' días de nómina</b>. Se facturan '+n(d.jornales)+' jornales para '+n(d.jornalesActivos)+' turnos activos. Incluye '+cop(d.importeSinActividad)+' de disponibilidad sin operación.':
     ' días activos</b> · '+n(d.horas)+' horas cubiertas. El proveedor cobra $0 por los días sin programación.';
   return titulo((fijo?'Contratista tercerizado':'Servicios por demanda')+' · '+n(d.jornales)+' jornales por '+cop(d.importe))+
    ayuda('<b>'+n(d.puestosDia)+' jornales al día × '+n(d.dias)+explicacion)+
    tabla('Servicio|Franja|Puestos|Días activos|Días cobrados|Jornales|COP/jornal|COP/día|COP/periodo|Precio aplicado|Referencia',filas);
  }).join('');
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
 function rutaUI(p=''){
  const her=p?[['','Heredar']]:[],metodo=leer(p+'cobroRuta')??e.cobroRuta;
  const conPrecio=['Cambio','Trayecto','Extra'].includes(metodo);
  return grid(sel(p+'politicaRuta','Cambios de turno diarios',[...her,['DosCambios','Máximo 2 · 8 h solo para comparar'],['Comparar','Permitir 3 con transporte valorado']])+
   sel(p+'cobroRuta','Ruta adicional para la cuadrilla',[...her,['Apoyo','Sin ruta adicional · supervisión y apoyo'],['Pendiente','Por cotizar'],['Referencia','Promedio de flota · CATE 2026'],['Trayecto','Por trayecto de un vehículo'],['Cambio','Por ida y regreso de un vehículo'],['Extra','Solo trayectos del tercer cambio'],['Incluido','Incluido en otra tarifa']])+
   (metodo==='Apoyo'?'':inp(p+'vehiculosRuta','Vehículos por cambio de la cuadrilla',p?e.vehiculosRuta:1))+
   (conPrecio?inp(p+'precioRuta',metodo==='Cambio'?'COP por ida y regreso':'COP por trayecto adicional o sencillo',p?e.precioRuta:0):''))+
   ayuda('Los conductores cubren la operación de las tractomulas del frente. La movilidad con supervisión y apoyo no inmoviliza los cabezotes ni agrega recorridos facturables.')+
   (p?'':
    (metodo==='Referencia'?nota('Referencia de flota completa · '+cop(referenciaRuta14,2)+' por sentido. El modelo económico CATE 2026 presupuestó $540.721.241 al año en dos frentes manuales. Se divide por 301 días, dos frentes, dos cambios y dos trayectos. Es una sensibilidad, no una cotización por bus.'):
    metodo==='Pendiente'?nota('Mientras falte el precio, los márgenes y tarifas son parciales. No se recomienda el tercer cambio.'):metodo==='Extra'?nota('Usalo cuando los dos primeros cambios ya estén pagados en otra partida. Solo se suma el tercero.'):''));
 }
 function edicionBalance14(){
  return grid(inp('balance.inicial','Caña en patio al inicio · t','Medida a las 06:00')+
    inp('balance.minimo','Reserva de seguridad · t',0)+inp('balance.molienda','Molienda objetivo · t por jornada','Por programar')+
    inp('balance.traslado','Tiempo perdido por traslado · min','Sin dato · límite teórico'))+
    ayuda('Cada fila reemplaza una jornada activa de 06:00 a 06:00. Separá con punto y coma el día, la meta de molienda y la caña disponible de F1 a F'+esc(e.numero)+'. Las demás jornadas usan las cuotas del proyecto. Cero significa sin caña. Dejá la meta vacía entre dos separadores para usar la general.')+
    '<label>Programa diario opcional · día, molienda y toneladas por frente<textarea rows="4" style="width:100%;font:inherit;line-height:1.6;padding:10px;border:1px solid #bac8ba;border-radius:6px" data-key="balance.programa" maxlength="16000" placeholder="1;'+[e.t,...Array.from({length:Math.min(32,Math.max(1,e.numero||1))},()=>Math.round(e.t/e.numero))].map(esc).join(';')+'">'+esc(e.balance?.programa??'')+'</textarea></label>'+
    ayuda('El traslado incluye todas las maniobras y desplazamientos que restan tiempo al nuevo recorrido. La tarifa, la dotación y la flota contratada permanecen en el presupuesto original.');
 }
 function vistaBalance14(b:any){
  if(!b?.dias?.length)return '';
  const fmt=(v:any)=>v==null?'—':n(v,1);
  const total=(key:string)=>b.dias.reduce((s:number,r:any)=>s+r[key],0);
  const filas=b.dias.flatMap((r:any)=>r.movimientos.map((m:any)=>[r.dia,m.de,m.a,m.unidades,b.traslado??'Sin medir',m.viajes,fmt(m.toneladasRecuperadas)]));
  const faltan=b.base.reduce((s:number,d:any)=>s+d.faltante,0), siguen=b.propuesta.reduce((s:number,d:any)=>s+d.faltante,0);
  const alerta=b.base.find((a:any)=>a.faltante>1e-7||a.reserva>1e-7);
  return '<section class="relevos14"><div class="row split"><h3>Balance de caña y reasignación diaria · operación completa</h3>'+btn('configBalance','Programar molienda')+'</div>'+
   grid('<div><b>'+fmt(total('antes'))+' t</b><br>Recepción base</div><div><b>+'+fmt(total('recuperada'))+' t</b><br>Potencial de traslado</div><div><b>'+fmt(total('despues'))+' t</b><br>Con la propuesta</div><div><b>'+(b.completo?fmt(faltan)+' → '+fmt(siguen)+' t':'Sin programa')+'</b><br>Molienda sin cubrir</div>')+
   ayuda((b.completo?alerta?'Primera alerta en la jornada '+alerta.dia+'. ':'La base cubre la meta y la reserva al cierre de cada jornada. ':'Ingresá el inventario inicial y la molienda para calcular el saldo. ')+(b.traslado==null?'Traslado sin medir. La ganancia es un máximo teórico. ':'Se descuentan '+n(b.traslado,1)+' minutos por traslado. ')+'Antes de mover una mula con su equipo, confirmá el conductor, los permisos, el contrato y la disponibilidad del tren. Los avances se mantienen en campo y patio. Se conserva la mezcla municipal. Si fallan varias rutas del mismo frente, se requiere reprogramarlas en conjunto. En trenes con permiso verificado y un origen se prueba una mula adicional por jornada.')+
   (filas.length?col('Traslados sugeridos · '+filas.length+' movimientos por ruta y día',tabla('Día|Origen|Destino|Mulas|Min por unidad|Viajes extra|t recuperadas',filas),'movimientos14'):ayuda('Sin traslado compatible que mejore la entrega con la flota y las restricciones actuales.'))+
   col('Corte, transporte y molienda por día · 06:00 a 06:00',
    ayuda('El saldo del programa acumula el desvío contra la meta. El inventario físico nunca baja de cero. Las toneladas de molienda incumplidas quedan identificadas en su día. Sin entradas en días inactivos, proyectá los días calendario como jornadas con oferta cero para incluirlos.')+
    tabla('Día|Oferta t|Tras corte y alce|Ingreso base|Con traslado|Meta|Molienda base|Falta base|Falta propuesta|Patio base|Patio propuesta|Saldo programa base|Reserva faltante base',
     b.dias.map((d:any,i:number)=>{const a=b.base[i],p=b.propuesta[i];return [d.dia,...[d.campo,d.preparada,d.antes,d.despues,d.meta,a?.atendida,a?.faltante,p?.faltante,a?.fisico,p?.fisico,a?.saldo,a?.reserva].map(fmt)];}),(_,i)=>(b.base[i]?.faltante||b.base[i]?.reserva)>1e-7),'diario14')+
   col('Demanda de tractomulas por origen y jornada',tabla('Día|Frente y origen|Caña lista t|Mulas|Viajes por unidad|Cede|Recibe|Faltan t|Tras propuesta t',
    b.dias.flatMap((d:any)=>d.filas.map((r:any)=>[d.dia,r.id,fmt(r.meta),r.mulas,r.comun?'Compartida':r.ciclo>0?Math.floor(60*r.horas/r.ciclo+1e-9):0,r.cedidas,r.recibidas,fmt(r.falta),fmt(r.pendiente)]))),'ofertas14')+'</section>';
 }
 function administracionUI(){
  const lineas=(e.administracion||[]).map((a:any,i:number)=>{
   const k='administracion.'+i+'.';
   return '<div class="servicio"><div class="row split"><b>Cargo '+(i+1)+'</b>'+btn('quitarAdm:'+i,'Quitar cargo')+'</div>'+grid(
    inp(k+'nombre','Cargo','Nombre del cargo',1,true)+sel(k+'frente','Aplicar a',[['Todos','Cada frente'],...idsFrentes()])+inp(k+'cantidad','Plazas por frente',1)+
    sel(k+'vinculo','Vínculo',[['Propio','Propio'],['Jornal','Jornal · días activos'],['Tercerizado','Tercerizado · días pagados'],['Incluido','Incluido en generales']])+
    inp(k+'salario','Básico mensual COP',a.vinculo==='Propio'?'Mínimo del período':'Si lo informa el proveedor')+
    (['Jornal','Tercerizado'].includes(a.vinculo)?inp(k+'tarifa','Tarifa COP/día')+inp(k+'proveedor','Proveedor','Nombre',1,true):''))+'</div>';
  }).join('');
  return titulo('Planta administrativa adicional')+
   ayuda('El supervisor y los monitores se configuran en personal de apoyo. Agregá solo los cargos adicionales. Para un cargo compartido escogé su frente responsable. “Cada frente” crea plazas independientes. La planta propia se presupuesta en horario administrativo diurno, sin extras ni festivos. Los cargos incluidos en generales quedan visibles sin duplicar el costo.')+
   lineas+'<div class="row space">'+btn('nuevoAdm','+ Agregar cargo')+btn('baseAdm','Agregar jefatura y auxiliar de referencia')+'</div>'+
   ayuda('Básicos de referencia del modelo económico CATE 2026 · Jefe de operaciones $5.000.000 y auxiliar $2.000.000 al mes. Se agregan a F1 y quedan editables. Marcá “Incluido en generales” si ya están cubiertos.');
 }
 function capacidadesUI(p=''){
  const heredado=p?[['','Heredar']]:[];
  const genera=(tipo:string)=>{
   const k=p+'rendimientos.'+tipo+'.',g=e.rendimientos?.[tipo]??{},f=e.ajustes??{};
   return titulo(tipo)+grid(
    inp(k+'rendimiento','Sustituir rendimiento · t/h',g.rendimiento??e.equipos[tipo]?.rendTH??((leer(p+'metodoCampo')??e.metodoCampo)==='Ciclos'?'Según ciclo':ficha13(tipo).rendTH))+
    inp(k+'horas','Horas programadas/día',g.horas??leer(p+'horas')??e.horas)+
    inp(k+'uso','Uso %',g.uso??f.factorUso??PERIODO_BASE.factorUso,100)+
    inp(k+'disponible','Disponibilidad %',g.disponible??f.disponibilidadMecanica??PERIODO_BASE.disponibilidadMecanica,100)+
    inp(k+'eficiencia','Eficiencia %',g.eficiencia??f.eficienciaOperacional??PERIODO_BASE.eficienciaOperacional,100)+
    inp(k+'netas','Horas útiles medidas/día',g.netas??'Automático')+
    inp(k+'paradas','Paradas totales · h/día',g.paradas??'')+
    inp(k+'carga','Opcional · t/ciclo',g.carga??'')+inp(k+'minutos','Opcional · min/ciclo',g.minutos??''));
  };
  const ref:any={...baseCampo11(e.mesJornal),...e.campoV11};
  const par=(k:string,label:string)=>inp(p+'campoV11.'+k,label,ref[k]);
  return grid(sel(p+'metodoCampo','Alce, cadeneo y corte mecánico',[...heredado,['Ciclos','Por tiempos y movimientos · V11'],['Ficha','Por t/h de la ficha']])+
    sel(p+'repartoFlota','Programación del frente',[...heredado,['Periodo','Por sectores durante el período'],['Diario','Todos los orígenes cada día'],['Dedicada','Flotas separadas por contrato']])+
    inp(p+'relevo.netas','Transporte · horas útiles/día',e.relevo?.netas??'Automático'))+
   ayuda('La flota se comparte dentro de cada frente. Por sectores, los pesos reparten la caña del período en bloques de jornadas. Un día de transición admite dos o más orígenes. Con cuotas diarias se visitan todos. Solo separá las flotas si el contrato exige vehículos exclusivos.')+
   col('Tiempos de campo · alzadora, cosechadora y tractores',
    ayuda('Referencias históricas del V11, hojas ESCENARIO y ESCENARIO F9. El mes determina el enganche y la frecuencia manual. Sin mes se toma enero. Los valores ingresados tienen prioridad.')+
    titulo('Alce y cadeneo de caña larga')+grid(par('alce12','Min por HD 12.000')+par('alce20','Min por HD 20.000')+par('enganche','Enganche y desenganche · min')+par('llenadoCad','Llenado en cadeneo · min')+par('frecuencia','Maniobras por viaje'))+
    titulo('Cosechadora y autovolteo')+grid(par('carga','t por autovolteo')+par('llenado','Llenado · min')+par('descarga','Descarga · min'))+
    titulo('Recorrido del tractor · ambos cortes')+grid(par('km','Distancia de ida · km')+par('velocidad','Velocidad · km/h'))+
    ayuda('Se convierten ambos recorridos a minutos. El tractor acompaña el llenado y vuelve después de descargar. En F9 la fórmula original mezcla horas y minutos. Queda como comparación.'),'cicloCampo'+(p||'base'))+
   ayuda('Horas netas o programadas menos paradas reemplazan el descuento por uso y disponibilidad. La eficiencia se aplica al rendimiento nominal. Si ingresás toneladas y minutos por ciclo, esa medición define las t/h. Usá 100 % en los factores ya descontados en la medición.')+
   ['Alzadora','Tractor cadeneo','Cosechadora'].map(genera).join('')+
   ayuda('El alce aplica a caña manual y la cosechadora a mecanizada. El tractor se dimensiona en ambos casos. Dejá vacíos los datos que deban heredar la ficha del equipo.');
 }
 function mulerosUI(f:any){
  const b=f.flota,m=f.relevosMuleros,p=b.programa;
  if(!m?.rutas.length)return '';
  const v=f.equipos.find((x:any)=>x.tipo==='Vagón cañero');
  const c=f.equipos.filter((x:any)=>x.campo);
  const ajuste=f.alternativaFlota;
  const dias=m.dias;
  const programa=p?tabla('Día activo|Origen y toneladas|Mulas activas|Viajes completos|h de flota|h de la más ocupada|Holgura h|Diferir inicio min|Caña previa t',
   p.dias.map((d:any)=>{
    const origenes=new Map<string,number>();
    for(const v of d.viajes){
     const lugar=f.rutas[v.indice].nombre;
     origenes.set(lugar,(origenes.get(lugar)??0)+v.t);
    }
    return [n(d.dia),[...origenes].map(([l,t])=>esc(l)+' · '+n(t,1)+' t').join(' / ')||'Sin movimiento',d.mulas,d.viajes.length,n(d.horas,2),n(d.fin/60,2),n(m.utiles-d.fin/60,2),n(d.demora??0,1),n(d.anticipo??0,2)];
   })):'';
  const t=b.tractos,meta=f.t,r=m.rutas[0];
  const saldos=c.map((x:any)=>[esc(x.tipo),n(x.necesarias),n(x.unidades),n(x.campo.capacidad,1),n(x.campo.horasMeta,2),n(x.horasDia,2),n(x.campo.utiles,2),n(x.campo.sinUna,1),x.unidades>1?n(meta/((x.unidades-1)*x.campo.utiles*x.campo.eficiencia),2):'Indispensable',mm(x.paq.total)]);
  const u=m.rutas.length===1?umbralCiclo14(meta,r.peso,m.utiles,r.ciclo):null;
  const umbral=u&&u.recuperar>1e-6?nota('<b>Antes de agregar cabezotes</b> · con '+n(u.porTiempo)+' mulas harían falta '+n(u.vueltas)+' viajes por mula en el pico. El ciclo debe bajar a '+n(u.limite,2)+' min, recuperando '+n(u.recuperar,2)+' min por vuelta. Validá tiempos, bahías y carga antes de reducir la flota.'):'';
  const mejora=c.filter((x:any)=>x.campo.segundos>0&&x.unidades===x.necesarias).map((x:any)=>nota('<b>'+esc(x.tipo)+' · alternativa con '+n(x.unidades-1)+'</b> · a la capacidad actual faltarían '+n(x.campo.sinUna,2)+' t/d. Para cubrir la cuota, el ciclo tendría que bajar de '+n(x.campo.ajuste.minutos,3)+' a '+n(x.campo.cicloLimite,3)+' min. Son '+n(x.campo.segundos,1)+' s por ciclo. Conservá la flota hasta medirlo.')).join('');
  const margen=p?Math.min(...p.dias.map((d:any)=>p.utiles-d.fin/60)):0;
  const mostrar=ajuste?nota('<b>Cantidades fijadas · alternativa sin bloqueos</b><br>'+ajuste.unidades.map((x:any)=>n(x.n)+' '+esc(x.tipo)).join(' · ')+'<br>'+
    n(ajuste.t,1)+' t/día · '+mm(ajuste.costo)+' en el período'+(ajuste.ahorro!=null?' · diferencia favorable '+mm(ajuste.ahorro):' · los volúmenes difieren')+'. Se conserva tu configuración.'):'';
  return '<section class="relevos14"><div class="row split"><h3>Equipos para la cuota de '+esc(f.id)+'</h3>'+btn('configCapacidad','Ajustar horas y factores')+'</div>'+
   '<div class="row split"><b>'+n(meta,1)+' t/día · '+n(t)+(t===1?' tractomula':' tractomulas')+' · '+n(v?.unidades??0)+' vagones</b><b>'+n(p?p.viajes:Math.round(b.viajes*dias))+' viajes en '+n(dias)+' días</b></div>'+
   ayuda((p?(p.periodo?'Un frente por sectores · distribución estimada para el período.':'Cuotas de todos los orígenes cada día.'):f.rutas.length>1?'Flota exclusiva por origen según la configuración.':'Ruta única.')+' '+(p?'La flota cubre el día de mayor demanda. Los avances se cuentan una vez por frente. ':'')+
   (m.netasManuales?n(m.utiles,2)+' h netas de transporte ingresadas.':n(b.ventana??q.entrada.horas,2)+' h × '+pct(b.uso??q.per.factorUso)+' de uso × '+pct(b.disponible??q.per.disponibilidadMecanica)+' disponibles = '+n(m.utiles,2)+' h útiles de transporte por mula.'))+
   (c.length?tabla('Equipo|Mínimo|Plan|t/d por unidad|h de flota para la meta|h usadas por unidad|h útiles por unidad|Faltan t con una menos|t/h nominales con una menos|Costo directo MM',saldos)+
   col('Cálculo de capacidad por equipo',tabla('Equipo|h programadas|Uso|Disponibilidad|h útiles|Nominal t/h|Eficiencia|t/h de operación|Tope t/d|h de flota al mes|Operadores por turno',
    c.map((x:any)=>[x.tipo,n(x.campo.horas,2),x.campo.netas?'Medidas':pct(x.campo.uso),x.campo.netas?'Medidas':pct(x.campo.disponible),n(x.campo.utiles,2),n(x.campo.nominal,2),pct(x.campo.eficiencia),n(x.campo.tHora,2),n(x.capacidad,1),n(x.horasMes,1),x.operadoresPorTurno]))+
    tabla('Equipo|Fuente|t de referencia|Minutos|Cálculo antes de eficiencia',c.map((x:any)=>{
     const a=x.campo.ajuste;return [esc(x.tipo),esc(a.origen??'Ficha'),a.carga?n(a.carga,2):'—',a.minutos?n(a.minutos,2):'—',esc(a.detalle??'Referencia directa del equipo')];
    }))+
    ayuda('Mínimo = cuota ÷ (t/h de operación × horas útiles), redondeado hacia arriba. Los costos directos excluyen gastos generales y personal compartido. La indisponibilidad limita la capacidad y se excluye del horómetro.'),'factores'+f.id):'')+mejora+mostrar+umbral+
   (p?nota('<b>'+n(p.usadas)+(p.usadas===1?' mula':' mulas')+' en el día pico</b> · '+n(margen*60,1)+' min de holgura mínima por cabezote. '+(p.unidades>1?'Con '+n(p.unidades-1)+' se sostienen hasta '+n(p.conUnaMenos,1)+' t/día de la cuota actual. '+(p.conUnaMenos+1e-6<meta?'Faltarían '+n(meta-p.conUnaMenos,1)+' t/día.':'Revisá las unidades fijadas.'):p.unidades===1?'La unidad cubre la ruta sin equipo de reserva.':'No hay unidades habilitadas.')+
    ' Los kilómetros corresponden al transporte de caña. La programación supone cambios de sector sin demoras adicionales.')+
    (p.anticipo>1e-5?nota('<b>Coordiná la salida con el campo.</b> Para despachar seguido, la jornada más exigente requiere hasta '+n(p.anticipo,1)+' t preparadas al inicio o escalonar más los viajes. Confirmá la disponibilidad de caña antes de contratar.'):'')+
    col('Despachos del frente por jornada',programa+ayuda('Este contraste supone suministro continuo al ritmo de la máquina más lenta. Difiere la partida de las mulas hasta donde lo permite el cierre. La caña previa es inventario requerido para mantener el despacho seguido. No se suma a la meta.'),'despachos'+f.id):'')+
   col('Tiempos y carga por origen',tabla('Origen|km de ida|Vacío min|En campo min|Cargado min|Ingenio min|Ciclo base min|t por viaje|Viajes del período|t del período',
    m.rutas.map((x:any,j:number)=>[esc(x.nombre),n(x.kmCana,2),n(x.vacio,1),x.alce==null?'—':n(x.alce,1),n(x.cargado,1),x.patio==null?'—':n(x.patio,1),n(x.ciclo,1),n(x.peso,2),n(Math.round(x.viajes*dias)),n(x.servidas*dias,1)]))+
    ayuda('El ciclo base incluye ambos recorridos y el servicio de los dos extremos. El programa de flota compartida suma la espera por bahía y por disponibilidad de vagones. Cada carga parcial también ocupa un viaje.'),'tiempos'+f.id)+
   '</section>';
 }
 function transporteUI(f:any){
  const r=f.transportePersonal;
  const parcial=r.pendiente,limitado=!r.permitida;
  if(r.modo==='Apoyo')return mulerosUI(f)+ayuda('Cuadrilla sin ruta adicional. Si se contrata un vehículo aparte, indicá su cobro en Transporte y administración.');
  return mulerosUI(f)+'<section class="ruta14"><div class="row split"><h3>Ruta adicional de la cuadrilla · '+esc(f.id)+'</h3>'+btn('configRuta','Revisar transporte y administración')+'</div>'+
   '<div class="row"><b>'+r.cambios+' cambios/día × ida y regreso × '+r.dias+' días</b><span> · '+n(r.cambios*2*r.dias)+' trayectos de flota · '+n(r.vehiculos)+' vehículo(s) por cambio</span></div>'+
   ayuda((parcial?'Falta la cotización de la cuadrilla. Si el único traslado es el de los muleros, elegí «Sin ruta adicional» en Transporte y administración.':r.modo==='Incluido'?'Ruta cubierta en otra partida. No se vuelve a cobrar.':r.unidad+' · '+n(r.facturados)+' × '+cop(r.precio,2)+' = '+cop(r.costo)+' directos · '+cop(r.costo*(1+q.per.ggPct))+' con generales.')+
   (r.modo==='Referencia'?' Estimación anual prorrateada, no precio pactado.':'')+
   (limitado?' Turno de 8 h fuera de las alternativas disponibles.':e.politicaRuta==='DosCambios'?' El turno de 8 h se conserva como comparación.':''))+'</section>';
 }
 function compararRelevos(f:any){
  const sim=relevos14(q,f),r=f.transportePersonal;
  const directos=sim.cargos.map(c=>[c.nombre,n(c.puestos),...sim.casos.map((_,i)=>c.opciones[i]?mm(c.opciones[i].costo):'—')]);
  directos.push(['Costo de apoyos','',...sim.casos.map(x=>mm(x.directo))]);
  const etiqueta=(x:any)=>x.vinculo+' · '+x.horas+' h';
  return '<section class="relevos14"><div class="row split"><h3>Seis escenarios con cobertura de 24 horas</h3><span class="ey">MM COP del período</span></div>'+
   ayuda('Los jornales se facturan en '+e.dias+' días activos. El servicio tercerizado y la nómina propia cubren '+e.pagados+' días de pago. La planta incluye cargas y relevos. Cada columna muestra el costo directo de un cargo.')+
   tabla('Cargo|Puestos|Propio 8 h|Jornal 8 h|Tercerizado 8 h|Propio 12 h|Jornal 12 h|Tercerizado 12 h',directos,(_,j)=>j===4)+
   titulo('Resultado de todo el frente · venta constante')+ayuda('Ingreso de referencia '+mm(f.ingreso)+' MM COP. Se recalculan la supervisión, los equipos y el transporte del personal. Los costos de ruta ya están en el total. La cuadrilla requiere tres cambios en 8 h y dos en 12 h. Los muleros mantienen sus dos cambios con apoyo.')+
   tabla('Alternativa|Planta o jornales|Apoyos MM|Ruta MM|Costo frente MM|Utilidad MM|Margen|Piso COP/t|Revisión',sim.casos.map(x=>[etiqueta(x),x.personas?n(x.personas)+' personas':n(x.jornales)+' jornales',mm(x.directo),r.pendiente?'Por cotizar':mm(x.ruta.costo),mm(x.costo),mm(x.utilidad),pct(x.margen),cop(x.piso,2),x.condicion]))+
   (r.modo==='Apoyo'?nota('Los cambios de muleros se coordinan con supervisión y apoyo. Si el tercer cambio de la cuadrilla requiere una ruta extra, cotizala antes de elegir esa alternativa.'):nota('<b>Tercer cambio de la cuadrilla · '+n(sim.extra)+' trayectos adicionales de la flota en el período</b><br>'+
    (sim.umbral>0?'Si cada trayecto adicional supera '+cop(sim.umbral,2)+' antes de generales, 12 h cuesta menos en el frente completo. ':'El tercer cambio no genera ahorro en el frente, aun sin costo de ruta. ')+
    (r.pendiente?'Falta cotizar el recorrido para cerrar el margen.':(Math.abs(sim.diferencia)<.005?'Los dos turnos empatan.':(sim.diferencia>0?'12 h':'8 h')+' deja '+cop(Math.abs(sim.diferencia))+' más al período con este precio.'))))+
   ayuda('La comparación mide el costo de cubrir franjas. Los turnos de 12 h requieren revisar relevos y descansos de cada persona antes de contratar. Una alternativa excluida por transporte se muestra solo como referencia.')+
   tabla('Cargo|Alternativa para este turno|Directo MM|Δ utilidad con GG MM|Δ margen (pp)',sim.cargos.map(c=>[c.nombre,c.mejor?c.mejor.vinculo+' · '+c.mejor.horas+' h':c.puestos?'Solo comparación':'No aplica',c.mejor?mm(c.mejor.costo):'—',c.mejor?mm(c.ahorro):'—',c.mejor?n(c.pp,3):'—']))+'</section>';
 }

 function frentes(){
   return Array.from({length:Math.min(32,Math.max(1,e.numero||1))},(_,i)=>{
     const p='frentes.F'+(i+1)+'.';
     return col('Frente '+(i+1),grid(inp(p+'peso','Participación relativa',1)+sel(p+'modo','Modalidad',[['','Heredar'],'Manual','Mecanizado'])+campoTurno(p)+sel(p+'pago','Guardavías',[['','Heredar'],...pago])+inp(p+'minimo','Mínimo de puestos',e.minimo)+inp(p+'guardas','Puestos fijos','Automático')+inp(p+'horas','Horas de flota',e.horas)+sel(p+'paquete','Contrato',[['','Heredar'],...packages])+clases13.map(t=>inp(p+'fijas.'+t,t+' · unidades','Automático')+sel(p+'paquetes.'+t,t+' · contrato',[['','Heredar'],...packages.slice(1)])).join(''))+
      col('Capacidad de equipos · F'+(i+1),capacidadesUI(p),'capmaqF'+i)+
      col('Transporte de personal · F'+(i+1),rutaUI(p),'rutaF'+i)+
      col('Básicos de operadores incluidos · F'+(i+1),ayuda('Modificá solo los básicos mensuales asignados al frente. Vacío conserva el general. Usá 0 para volver al básico de referencia del cargo.')+clases13.map(t=>operadorBase(t,p)).join(''),'opInt'+i)+
      col('Jornales del personal de apoyo de F'+(i+1),configuracionFrente(p)+grid(sel(p+'ord12Apoyo','Ordinarias en 12 h',[['','Heredar'],[7,'7 h + 5 extras'],[8,'8 h + 4 extras']])+sel(p+'ord8Apoyo','Ordinarias en 8 h',[['','Heredar'],[7,'7 h + 1 extra'],[8,'8 h']]))+ayuda('Cada campo vacío conserva el valor general. En las tarifas por franja, 0 vuelve a usar el jornal único de este frente.')+editorApoyo('C1',p)+editorApoyo('C3',p)+editorApoyo('C16',p)+editorApoyo('C10',p),'ap'+i),'fr'+i);
   }).join('');
 }
 const uiCiclo={inp,sel,col,grid,titulo,ayuda,nota,tabla,btn,n,cop,idsFrentes,MUNICIPIOS,esc,leer};
 function form(){
  identificar();
  const keep=Array.from(root.querySelectorAll('details[open]')).map(x=>x.id);
  const departamentos=[...new Set(MUNICIPIOS.map(x=>x.departamento))];
  $('form').innerHTML='<section><h3><span class="ico">1</span>Operación de cosecha</h3><div id="rotulo">'+esc(e.nombre)+'</div><div class="grid maininputs space">'+
    '<div class="field">Modalidad<div class="segments">'+['Manual','Mecanizado'].map(x=>btn('modo:'+x,x,e.modo===x)).join('')+'</div></div>'+
    inp('t','Toneladas por día')+sel('ingenio','Ingenio de destino',INGENIOS_UBICACIONES.map(x=>[x.id,x.nombre]))+inp('meta','Margen mínimo · %',8,100)+'</div>'+inicioApoyo()+'</section>'+
    '<section><div class="row split"><h3><span class="ico">2</span>Municipios de operación</h3><input id="search" type="search" class="search" aria-label="Buscar municipio" placeholder="Buscar municipio…"></div><div class="mu">'+
    departamentos.map(d=>'<p class="ey">'+esc(d)+'</p><div class="chips">'+MUNICIPIOS.filter(m=>m.departamento===d).map(m=>btn('mun:'+m.id,(e.municipios.includes(m.id)?'✓ ':'')+esc(m.nombre),e.municipios.includes(m.id))).join('')+'</div>').join('')+'</div>'+
    ayuda(e.municipios.length+' en el plan · La distancia y el volumen se ajustan por municipio en los detalles.')+'</section>'+
    '<section><h3><span class="ico">3</span>Tarifas de servicio</h3><div class="modes">'+
    [['Rentable','Calcular con ingenio y distancia','Calcula el piso de venta por labor para lograr tu margen.'],['Referencia','Usar tarifa de referencia','Mide el resultado con las tarifas de la base y muestra la brecha.'],['Ingresar','Ingresar tarifas','Usa los precios acordados y calcula cuánto necesitás negociar.']].map(([v,t,d])=>btn('tar:'+v,t+'<small>'+d+'</small>',v===e.tarifas)).join('')+'</div>'+
    (e.tarifas==='Ingresar'?grid(fields([['corte','Corte COP/t'],['cadeneo','Cadeneo COP/t'],['alce','Alce manual COP/t'],...(e.fleteCalculo==='Lineal'?[['fleteFijo','Flete base COP/t'],['fleteKm','Flete COP/t·km']]:[])],'precios.')):e.modo==='Manual'?grid(inp('precios.alce','Referencia de alce COP/t · opcional',INGENIOS_BASE.find(x=>x.id===e.ingenio)?.alce??'Base')):'')+
    '<div id="cm-ui">'+opcionesCorte()+'</div>'+opcionesFlete()+
    '<div class="rule" id="cover"></div></section>'+
    entradaTrenes14(e,uiCiclo)+
    col('Transporte de caña · ciclos, vagones y combustible',formCiclo14(e,uiCiclo),'ciclos')+
    col('Detalles avanzados · Período, rutas y frentes',
    grid(inp('aliasProyecto','Alias opcional del proyecto','Ej. Zafra norte',1,true)+fields([['numero','Frentes'],['dias','Días con caña'],['pagados','Días pagados'],['diasSemana','Días activos · semana pico'],['horas','Horas disponibles de flota'],['tHa','Toneladas por ha'],['vagones','Vagones por tractomula'],['cortePersona','t/día por cortero']]))+
    titulo('Configuración por frente')+ayuda('Se reparten las toneladas entre los frentes según su peso. Las condiciones locales prevalecen sobre las generales.')+'<div id="frentes">'+frentes()+'</div>','r')+
    col('Transporte de personal y administración por frente',rutaUI()+administracionUI(),'movilidad')+
    col('Capacidad por equipo · horas, rendimientos y flota',capacidadesUI(),'capmaq')+
    col('Balance de caña y reasignación diaria',edicionBalance14(),'balance14')+
    col('Turnos, guardavías y personal de apoyo',
     '<div class="row split" id="resumenApoyo"></div>'+
     '<div class="row saltar-apoyo">'+Object.keys(clavesApoyo14).map(id=>btn('cargoApoyo:'+id,'Editar '+nombresApoyo[id].toLowerCase())).join('')+'</div>'+
     grid(campoTurno()+inp('minimo','Mínimo de puestos viales')+inp('guardas','Puestos fijados · 0 auto')+inp('semana','Horas por semana')+inp('reserva','Reserva de personal %',5,100))+
     '<h3 class="subt">Cuatro cargos de apoyo · propio o contratista · 8 y 12 horas</h3><div id="vialOpciones"></div><div id="selectorApoyo" class="row space"></div><div id="vialComparar"></div>'+
     nota('Los puestos viales se cubren de 06:00 a 06:00 cada día con caña. En 12/24 hay tres grupos y dos turnos activos. La jornada y los descansos se revisan antes de programar.')+
     grid(sel('minimoRecogedores','Mínimo de recogedores por alzadora',[[2,'2 recogedores'],[3,'3 recogedores'],[1,'1 recogedor'],[0,'Evaluar sin recogedores']])+inp('fijas.Cortador manual','Corteros por día','Automático')+fields([['supervisores','Supervisores'],['monitores','Monitores']]))+
     ayuda('Cada alzadora lleva un alzador por turno. Solo el corte manual activa recogedores. En comparación automática se elige un tercero si su oferta cubre todas las franjas y es más económica que la planta.')+
     titulo('Jornales por demanda y servicio tercerizado')+
     ayuda('Un jornal cubre un puesto en una franja. Por jornal, cada día sin programación cuesta $0. Tercerizado, cada día de nómina se factura incluso si el frente para. El precio del servicio se cuenta una sola vez.')+
     ayuda('La base inicial se aplica a los cargos sin ajuste individual. Una tarifa ya cotizada conserva su valor.')+
     calendarioUI()+historialJornales()+
     col('Horas ordinarias por turno y recargos',grid(sel('ord12Apoyo','Jornal de 12 h · horas ordinarias',[[7,'7 h + 5 extras · 42 h en seis días'],[8,'8 h pactadas + 4 extras']])+sel('ord8Apoyo','Jornal de 8 h · horas ordinarias',[[8,'8 h pactadas con relevos'],[7,'7 h + 1 extra · 42 h en seis días']]))+
     ayuda('Estas horas sirven para estimar precios. Al programar personas, verificá por separado los relevos y los topes generales de 2 horas extra diarias y 12 semanales. <a target="_blank" rel="noopener" href="https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=260676">Ley 2466, arts. 10 a 14</a> · <a target="_blank" rel="noopener" href="https://normograma.mintic.gov.co/mintic/compilacion/docs/codigo_sustantivo_trabajo.htm">CST, arts. 160, 161, 168 y 179</a>.'),'supJ')+
     editorApoyo('C1')+editorApoyo('C3')+editorApoyo('C16')+editorApoyo('C10'),'t')+
    col('Equipos, contratos P1–P10 y precios por proveedor',
      grid(sel('paquete','Paquete general',packages)+inp('cobertura','Cobertura del paquete · 1 a 5')+inp('retenido','Nómina que permanece %',0,100)+inp('tenencia','Posesión que permanece %',0,100))+
      ayuda('Podés fijar un paquete por equipo. La combinación automática minimiza el costo de todo el frente con las restricciones indicadas.')+flota(),'p')+
    col('Salarios, productividad y capital',
      grid(([['factorUso','Uso %'],['disponibilidadMecanica','Disponibilidad %'],['eficienciaOperacional','Eficiencia %'],['ggPct','Gastos generales %'],['velKmh','Velocidad km/h'],['tViaje','t por viaje'],['tCargaDescarga','Carga y espera h'],['horasMesCanon','Horas de posesión'],['camionetaTallerMes','Movilidad del taller'],['smmlv','Salario mínimo'],['auxilioTransporte','Auxilio mensual'],['horasOrdinariasMes','Horas ordinarias/mes']] as string[][]).map(([k,l])=>inp('ajustes.'+k,l,(PERIODO_BASE as any)[k],l.includes('%')?100:1)).join('')+inp('capital','Caja inicial COP')+inp('plazo','Días para cobrar'))+
      titulo('Salario base por cargo · COP al mes')+ayuda('Los básicos de guardavías, ayudantes, despachadores y recogedores se configuran en Turnos, guardavías y personal de apoyo.')+salar()+titulo('Aportes, recargos y prestaciones · %')+grid([['saludPct','Salud'],['pensionPct','Pensión'],['arlPct','ARL'],['cajaPct','Caja'],['icbfPct','ICBF'],['senaPct','SENA'],['cesantiasPct','Cesantías'],['interesesCesantiasPct','Intereses'],['primaPct','Prima'],['vacacionesPct','Vacaciones'],['recargoNocturno','Noche'],['horaExtraDiurna','Extra día'],['horaExtraNocturna','Extra noche'],['dominicalFestivo','Descanso obligatorio']].map(([k,l])=>inp('ajustes.'+k,l,(PERIODO_BASE as any)[k],100)).join('')),'s')+
    '<div class="bar row split"><div class="action">'+btn('previa','Simular sin guardar')+btn('calcular','Generar proyecto completo &nbsp; →',false,'main')+'</div><span class="help" id="dirty">Ambas vistas generan el plan completo. Para guardarlo, elegí Crear proyecto o Actualizar espacio.</span></div>';
  for(const id of keep){if($(id))($(id) as HTMLDetailsElement).open=true;} cobertura();vistaCorte();vistaFlete();verGuias();
 }
 function cobertura(){
  const a=e.guardas||e.minimo||5,d=e.pago==='Tercerizado'?e.pagados:e.dias??25,k=e.turno==='3x8'?3:2;
  const propio=e.pago==='Propio',unidad=propio?' turnos cubiertos':' jornales';
  $('cover').innerHTML='<b>Guardavías · 24 h obligatorias</b> &nbsp; '+n(a)+' puestos por frente · '+n(d)+(e.pago==='Tercerizado'?' días de nómina · ':' días activos · ')+(e.turno==='Auto'?n(a*2*d)+unidad+' de 12 h o '+n(a*3*d)+' de 8 h':n(k)+' turnos de '+(24/k)+' h · '+n(a*d*k)+unidad)+(propio?'. Nómina de '+n(e.pagados)+' días pagados.':'. Los relevos no se facturan dos veces.');
 }

 const M=(txt:string,value:string,foot:string,gold=false)=>'<div class="metric"><span>'+esc(txt)+'</span><b class="'+(gold?'mark':'')+'">'+esc(value)+'</b><small>'+esc(foot)+'</small></div>';
 const tabs=['Decisión por labor','Paquetes y alce','Equipos y rutas','Turnos y jornales','Costos y caja','300 · 400 · 600','Controles','Sábana de personal','Organigrama','Tarifas por componente','Seis escenarios','Ciclos y vagones'];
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
    '<div class="legend"><span><i style="background:#216344"></i>Equipo con operador</span><span><i style="background:#91b67a"></i>Personal de apoyo y corte manual</span><span><i style="background:#e8b569"></i>Taller, rutas y generales</span></div>'+
    '<div class="bars">'+rows.map((l:any)=>'<div class="line"><span>'+l.labor+'</span><div class="trk">'+[l.equipo,l.personal+(l.servicio||0)+l.administracionPlanta,l.taller+l.gg+l.rutaPersonal].map(v=>'<i style="width:'+100*v/Math.max(1,...rows.map((x:any)=>x.costo))+'%"></i>').join('')+'</div><b>'+mm(l.costo)+' MM</b></div>').join('')+'</div>'+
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
    tabla('Equipo|Mínimo|Unidades|t/h nominal|t/h programada|Tope t/día|Uso|h/ud. al día|h flota/d|h/sem|h período|h/año',f.equipos.map((x:any)=>[x.tipo,x.necesarias,x.unidades,n(x.nominal,2),n(x.efectivo,2),n(x.capacidad,1),pct(x.carga),n(x.horasDia,2),n(x.horasDiaFlota,1),n(x.horasSemana,1),n(x.horasMes,1),n(x.horasAnio,1)]))+
    titulo('Transporte por origen')+tabla('Origen|Distancia|Km de ida|Objetivo t/día|Plan t/día|Ciclo h|Viajes/ud.|Viajes/día|Tractomulas|Tope t/día|h/día',f.rutas.map((x:any)=>[x.nombre,x.origen,n(x.km,2),n(x.tDia,2),n(x.tServidas,2),n(x.ciclo,2),x.viajesPorTracto,n(x.viajes,2),f.flota.programa?'Compartida':x.tractos,n(x.capacidad),n(x.horasDiaFlota,1)]))+
    nota('Las cifras diarias por municipio son promedios del período. El detalle diario contiene viajes completos. La capacidad se limita por la labor más exigente.')+
    titulo('Costo de la flota · MM COP')+tabla('Clase|Paquete|Máquina|Operador|Combustible|Preventivo|Correctivo|Otros y retenidos|Total|COP/h|COP/t',f.equipos.map((x:any)=>{const a=x.paq;return [x.tipo,'P'+a.numero,mm(a.maquina),mm(a.operador),mm(a.combustible),mm(a.preventivo),mm(a.correctivo),mm(a.otros+a.nominaRetenida+a.tenenciaRetenida),mm(a.total),cop(a.copH),cop(a.copT)]}))+
    laboralIntegral(f)+ayuda('Los importes incluidos en la factura del proveedor no se vuelven a cargar. Otros incluye administración, seguros, llantas y costos propios conservados.')+
    titulo('Consumo y mantenimiento')+tabla('Clase|Gal/h|Galones|Diésel|Intervalo h|Rutinas|Horas técnico interno|Responsable',f.equipos.map((x:any)=>[x.tipo,n(x.horasMotor!=null?(x.horasMotor?x.paq.galones/x.horasMotor:0):x.eq.diarioGalH,2),n(x.paq.galones,1),x.paq.consumoIncluido?'Incluido':'A cargo',n(x.eq.intervalo),x.paq.eventos,n(x.paq.horasTecnico,1),x.paq.contrataTaller?'Tercero':'Taller propio']));
 }
 function turnosUI(f:any){
  const g=f.guardia;
  return '<div class="row split"><h2>Guardavías · cobertura continua</h2><span class="badge">24 de 24 horas</span></div>'+
    nota('<b>'+g.puestos+' puestos × '+g.turnos+' turnos de '+g.hTurno+' h × '+g.dias+' días = '+n(g.jornales)+' turnos activos</b> · '+n(g.horasCubiertas)+' h de cobertura. '+(g.externo?cop(g.jornal,2)+' por jornal en promedio × '+n(g.jornalesFacturados??g.jornales)+' facturados = <b>'+cop(g.costoTercero)+'</b>.':'Se pagan '+g.pagados+' días de nómina por '+cop(g.costoPropio)+'.')+' Cada puesto se cuenta por turno, sin multiplicar por los grupos de relevo.')+
    ayuda(g.tercerizado?'Tercerizado · '+n(g.diasFacturados)+' días de nómina. Incluye '+cop(g.costoSinActividad)+' de disponibilidad sin actividad.':g.porDemanda?n(g.activosDia)+' jornales por día. El personal lo asigna el proveedor.':'Rotación de referencia · '+esc(g.rotacion)+' · '+g.base+' personas base · '+g.activosDia+' activas por día · '+g.plantilla+' plazas estimadas con reserva y relevos.')+
    tabla('Horario|Puestos|Turno h|Horas nocturnas|Jornales equivalentes|Horas activas|Servicio externo COP',g.bloques.map((x:any,i:number)=>[x.inicio+' – '+x.fin,g.puestos,x.horas,x.nocturnas,g.puestos*(g.diasFacturados??g.dias),n(g.puestos*g.dias*g.hTurno),cop(g.porTurno?.[i]?.costo??g.puestos*g.dias*g.jornal)]))+
    ayuda('Costo guía '+cop(g.jornalMinimo)+' · punto de indiferencia entre planta y servicio '+cop(g.jornalTope)+' por turno. La programación de personas se revisa por separado.')+
    titulo('Comparación de los tres esquemas')+
    tabla('Turno|Guardavías|Vínculo|Costo frente MM|Tarifa meta/t|Margen ref.|Revisión',f.comparacionTurnos.map((x:any)=>[ht(x.turno),x.guardas,x.pago,mm(x.costo),cop(x.tarifa,2),pct(x.margen),!x.transportePersonal.permitida?'Solo comparación':x.apta?'Admisible':'Revisar']),r=>r[0]===ht(f.turno))+
    tabla('Turno|Puestos|Turnos/d|Jornales|Planta MM|Jornal COP|Tercero MM|Referencia',f.comparacionGuardas.filter((x:any)=>x.externo).map((x:any)=>[ht(x.esquema),x.puestos,x.turnos,x.jornalesFacturados??x.jornales,mm(x.costoPropio),cop(x.jornal),mm(x.costoTercero),x.admisible?'Cubre costo guía':'Revisar']),r=>r[0]===ht(f.turno)&&r[1]===g.puestos)+
    serviciosDia(f)+detalleJornal(f)+titulo('Personal por cargo y relevos')+btn('tab:7','Ver sábana de personal')+
    tabla('Cargo|Responsable|Puestos por turno|Grupos|Activos/d|Base|Reserva|Relevos|Total|h/sem base|h/sem plan|Costo MM',f.personal.filter((x:any)=>!x.porDemanda&&!x.tercerizado).map((x:any)=>[x.nombre,x.externo?'Tercero':'Propio',x.puestos,x.grupos,x.activosDia,x.base,x.reserva,x.relevos,x.plantilla,n(x.horasSemana,1),n(x.horasConRelevo,1),x.incluido?'En equipo':mm(x.costo)]))+
    ayuda('La base multiplica puestos por grupos. La rotación 12/24 emplea tres grupos y dos turnos diarios. La planta estimada agrega reservas y relevos según la semana pico. Los terceros se muestran como necesidad de cobertura.')+
    titulo('Costo de planta de referencia · MM COP')+tabla('Cargo|Básico|Auxilio|Noche|Descanso|Extras|Aportes|Prestaciones|Vacaciones|Dotación|Total',f.personal.map((x:any)=>[x.nombre,...['basico','auxilio','nocturno','festivo','extras','aportes','prestaciones','vacaciones','dotacion','total'].map(k=>mm(x.detalle[k]))]))+
    ayuda('Esta tabla muestra cuánto costaría cada cargo en planta, incluso al comparar con terceros. El presupuesto toma una sola vez el vínculo elegido.');
 }

 function roles(f:any){
  if(!f.alce.unidades)return '';
  const rec=f.personal.find((p:any)=>p.cargoId==='C16'),rotan=rec?.porDemanda||rec?.tercerizado;
  const x=f.alce,r=f.recomendacion.find((o:any)=>o.tipo==='Alzadora'&&o.elegida);
  return '<div class="roles"><div class="row split"><h3>Alzadores y recogedores</h3><span class="badge">'+x.unidades+' alzadora'+(x.unidades===1?'':'s')+' · '+f.guardia.turnos+' turnos/día</span></div>'+
   '<div class="two space"><div><b>'+x.operadoresTurno+' alzador'+(x.operadoresTurno===1?'':'es')+' por turno · obligatorio</b>'+ayuda('Maneja la alzadora. Un operador por máquina. '+esc(r.operador)+' · P'+r.numero+'.')+'</div><div><b>'+x.recogedoresTurno+' recogedores por turno · '+r.vinculoRec+'</b>'+ayuda('Recogen a mano la caña detrás de la máquina. Si este apoyo es cero, el operador permanece.')+btn('configNomina','Configurar personal de apoyo',false,'link')+'</div></div>'+
   tabla('Cargo|Por turno|Activos al día|Base por grupos|Con relevos',[
    ['Alzador · operador',x.operadoresTurno,x.operadoresActivos,x.operadoresBase,x.plantaOperadores],
    ['Recogedor manual',x.recogedoresTurno,x.recogedoresActivos,rec?.tercerizado?'Días de nómina':rotan?'Por demanda':x.recogedoresTurno*f.guardia.grupos,rotan?n(x.recogedoresActivos)+' jornales/día':x.plantaRecogedores]])+'</div>';
 }
 function costos(f:any){
   return '<h2>Presupuesto por labor</h2>'+ayuda('Importes en millones de pesos. El operador del equipo se incluye en su paquete. Las ventanas muestran costos medios distribuidos entre los días con caña.')+
   tabla('Labor|Personal y apoyo|Corte contratado|Administración|Ruta de personal|Equipo|Taller|Generales|Fijo|Variable|Total|Por día|Por semana|Quincena',f.labores.filter((a:any)=>a.activa).map((l:any)=>[l.labor,...[l.personal,l.servicio||0,l.administracionPlanta,l.rutaPersonal,l.equipo,l.taller,l.gg,l.fijo,l.variable,l.costo,l.costo/e.dias,l.costo/e.dias*Math.min(e.dias,7),l.costo/e.dias*Math.min(15,e.dias)].map(mm)]))+
   titulo('Volumen y contribución')+tabla('Fijo del período|Variable/t|Aporte/t ref.|Equilibrio t/día|Meta t/día|Capacidad t/día',[[mm(f.fijo)+' MM',cop(f.toneladas?f.variable/f.toneladas:null),cop(f.aporte),n(f.pe,2),n(f.peMeta,2),n(f.flota.capacidad,2)]])+
   nota('Equilibrio indicativo = costo fijo ÷ contribución por tonelada ÷ días activos. Solo vale con la estructura y mezcla actuales. Al cambiar de flota o de viajes, volvé a simular.'+(f.pe===null?' La tarifa de referencia no genera contribución suficiente.':f.pe>f.flota.capacidad?' El volumen de equilibrio supera la capacidad instalada.':''))+
   titulo('Capital de trabajo · proyecto')+tabla('Días hasta el cobro|Costo día pagado|Capital estimado|Caja inicial|Faltante',[[e.plazo,mm(q.costo/e.pagados)+' MM',mm(q.capital)+' MM',mm(e.capital)+' MM',mm(q.brechaCaja)+' MM']])+ayuda('Necesidad de caja aproximada con costo diario uniforme hasta el primer cobro. Confirmá los plazos de nómina y proveedores.');
 }
 function escala(){
   return '<h2>Volumen diario y precio mínimo</h2>'+ayuda('Se redimensiona toda la operación a cada volumen con tus condiciones vigentes. Se conservan las cantidades que hayas fijado.')+
    tabla('t/día|Realizables|Alzadoras|Tractores|Cosechadoras|Tractomulas|Vagones|Personal|Costo MM|Piso COP/t|Utilidad piso MM|Utilidad ref. MM|Margen ref.|Lectura',q.escenarios.map((s:any)=>[s.t,n(s.servidas,2),s.alzadoras,s.tractores,s.cosechadoras,s.camiones,s.vagones,s.plazasTotales,mm(s.costo),cop(s.tarifa,2),mm(s.utilidadMeta),mm(s.utilidad),pct(s.margen),s.estado]),r=>r[0]===e.t)+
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
 function presupuestoJornales(f:any,m:ReturnType<typeof recomendacionesApoyo14>){
  const datos=jornalesPlan14(q,f,m);
  const filas=datos.map(p=>{
   const corte=(k:string)=>{
    const x=p.franjas.find(z=>z.id.startsWith(k));
    return x?n(x.cantidad)+' × '+cop(x.medio,2):'—';
   };
   return [p.nombre,(p.tercerizado?'Tercerizado':p.tipo==='Contratista'?'Por jornal':p.tipo)+' · '+p.horas+' h · '+n(p.diasFacturados)+' días',n(p.jornales),cop(p.medio,2),cop(p.total),corte('D'),corte('T'),corte('N'),cop(p.porPuesto),p.plantilla?n(p.plantilla):p.tercerizado?'Tercerizado':'Por demanda',cop(p.salario),p.fuente];
  });
  const total=datos.reduce((a,p)=>a+p.total,0),jornales=datos.reduce((a,p)=>a+p.jornales,0);
  const marco=q.per.calCATE?(q.per.calCATE.mes+(q.per.calCATE.auto?' · primeras fechas del mes':' · días activos seleccionados')):('Promedio · '+pct(q.per.pctDominicalFestivo)+' de descanso y festivo');
  const head='Cargo|Vínculo y turno|Jornales|Ponderado COP|Costo mensual COP|Día o mañana|Tarde|Noche|Por puesto COP|Plantilla|Básico COP|Fuente';
  const apoyo=m.filas.map(r=>{
   const pos=datos.findIndex(p=>p.cargoId===r.id);
   return pos>=0?filas[pos].slice(0,8):[r.titulo,r.estado,'0','—',cop(0),'—','—','—'];
  }),otros=filas.filter((r,i)=>!datos[i].apoyo);
  const cubiertos=datos.reduce((a,p)=>a+(p.apoyo?p.jornales:0),0);
  const franjaTotal=(letra:string)=>{
   const xs=datos.filter(p=>p.apoyo).flatMap(p=>p.franjas.filter(z=>z.id.startsWith(letra)));
   const cantidad=xs.reduce((a,z)=>a+z.cantidad,0);
   return cantidad?n(cantidad)+' × '+cop(xs.reduce((a,z)=>a+z.total,0)/cantidad,2):'—';
  };
  const servicios=datos.filter(p=>p.apoyo&&!p.plantilla);
  const operativos=servicios.reduce((a,p)=>a+p.jornalesOperativos,0);
  const facturados=servicios.reduce((a,p)=>a+p.jornales,0);
  const cargoFijo=servicios.reduce((a,p)=>a+p.costoSinActividad,0);
  const costoNomina=servicios.reduce((a,p)=>a+p.turnos*p.puestos*p.pagados*p.medio,0);
  const costoDemanda=servicios.reduce((a,p)=>a+p.jornalesOperativos*p.medio,0);
  const subtotal=datos.reduce((a,p)=>a+(p.apoyo?p.total:0),0);
  return '<div class="mes14"><div class="row split"><div><span class="ey">'+esc(marco)+'</span><h3>Jornales del mes · '+esc(f.id)+'</h3></div><strong>'+mm(subtotal)+' MM COP en apoyos</strong></div>'+
   ayuda(n(e.dias)+' días activos · '+n(e.pagados)+' días de nómina. Se muestran los cuatro cargos y la cantidad de puestos que exige cada uno. Cada franja muestra cantidad × precio promedio. El ponderado es el costo directo dividido entre los jornales facturados o los turnos cubiertos por la planta.')+
   tabla(head.split('|').slice(0,8).join('|'),[...apoyo,['Total apoyos',n(m.filas.reduce((s,r)=>s+r.puestos,0))+' puestos por turno',n(cubiertos),cop(cubiertos?subtotal/cubiertos:null,2),cop(subtotal),franjaTotal('D'),franjaTotal('T'),franjaTotal('N')]],(_,i)=>i===apoyo.length)+
   ayuda('En 12 h se cubren 06–18 y 18–06. En 8 h, 06–14, 14–22 y 22–06. Planta incluye relevos y días pagados sin caña. El equivalente por turno distribuye la nómina y sus cargas. Por jornal se factura la cobertura activa. Tercerizado se factura por días de nómina al precio promedio de cada franja.')+
   (servicios.length?'<div class="rule"><b>Contratistas · '+n(operativos)+' turnos activos · '+n(facturados)+' jornales facturados</b> · '+cop(cargoFijo)+' por disponibilidad sin operación, ya incluidos en el total.</div>'+
    '<details><summary>Comparar la factura con el mismo precio por jornal</summary><div>'+
    ayuda('Se conserva el precio de cada franja y solo cambia la cantidad de días cobrados. Importes directos antes de gastos generales. La nómina propia se excluye de esta comparación.')+
    tabla('Cargo|Activo|Facturado|Por jornal COP|Tercerizado COP|Diferencia COP|Sin operación COP',servicios.map(p=>[
     p.nombre,n(p.jornalesOperativos),n(p.jornales),cop(p.jornalesOperativos*p.medio),cop(p.puestos*p.turnos*p.pagados*p.medio),
     cop((p.pagados-p.dias)*p.puestos*p.turnos*p.medio),cop(p.costoSinActividad)]).concat([['Total',n(operativos),n(facturados),cop(costoDemanda),cop(costoNomina),cop(costoNomina-costoDemanda),cop(cargoFijo)]]),(_,i)=>i===servicios.length)+
    '</div></details>':'')+
   '<details><summary>Otros cargos propios y detalle del calendario</summary><div>'+
   ayuda('Total de planta y jornales del frente · '+n(jornales)+' coberturas por '+cop(total)+' directos. Los servicios por tonelada, hora o incluidos en paquetes se consultan por separado en la sábana de personal.')+
   tabla('Cargo|Plazas propias|Básico COP|Devengado de planta COP|Costo por puesto COP|Origen',datos.map(p=>[p.nombre,p.plantilla?n(p.plantilla):p.tercerizado?'Tercerizado':'Por demanda',cop(p.salario),cop(p.devengado),cop(p.porPuesto),p.fuente]))+
   (otros.length?tabla(head,otros):'')+
   tabla('Cargo|Franja|Hábiles|Festivos completos|Mixtos|Horas festivas|Ajuste de nómina|Cantidad|Promedio COP|Costo COP',datos.flatMap(p=>p.franjas.map(z=>[p.nombre,z.nombre,n(z.habiles,2),n(z.festivos,2),n(z.mixtos,2),n(z.hFestivas,2),n(p.tercerizado?(p.pagados-p.dias)*p.puestos:0),n(z.cantidad),cop(z.medio,2),cop(z.total,2)])))+
   ayuda('Las franjas que cambian de condición a medianoche cuentan una sola vez. El mes sin calendario usa cantidades equivalentes según el porcentaje configurado. Los gastos generales se agregan en la decisión por cargo.')+
   '</div></details></div>';
 }
 function decisionApoyos(f:any){
  const m=recomendacionesApoyo14(q,f),s=m.conjunto;
  const signo=(x:number)=>Math.abs(x)<.005?'':x>0?'+':'';
  const plata=(x:number)=>signo(x)+mm(x);
  const puntos=(p:number|null)=>p===null?'—':signo(p)+n(p,2)+' pp';
  const lineas=m.filas.map(r=>r.mejor?
   [r.titulo,r.puestos,r.actual,mm(r.actualTotal),r.mejor.nombre,mm(r.mejor.total),plata(r.delta),puntos(r.pp),pct(r.margen),r.estado]
   :[r.titulo,r.puestos,r.actual||'—',r.puestos?mm(r.actualTotal):'—','—','—','—','—','—',r.estado]);
  const base=m.filas.reduce((s,r)=>s+r.actualTotal,0);
  lineas.push(['Total apoyos','','Presupuesto',mm(base),'Con sugerencias',mm(base-s.delta),plata(s.delta),puntos(s.pp),pct(s.margen),s.margen==null?'Sin ingreso':s.margen+1e-9>=m.meta?'Cubre meta':'Bajo meta']);
  return '<section class="compare14">'+presupuestoJornales(f,m)+'<div class="row split"><div><span class="ey">Personal de apoyo · '+esc(f.id)+'</span><h3>Qué conviene contratar por cargo</h3></div>'+
    '<b class="'+(s.delta>=0?'ok':'bad')+'">'+plata(s.delta)+' MM de utilidad · '+puntos(s.pp)+'</b></div>'+
    ayuda('A igual volumen y precio de venta ('+m.precio+'), el margen del frente pasa de '+pct(m.actual.margen)+' a '+pct(s.margen)+'. Utilidad de '+mm(m.actual.utilidad)+' a '+mm(s.utilidad)+' MM COP. Meta '+pct(m.meta)+'.')+
    tabla('Cargo|Puestos por turno|Actual|Actual MM|Sugerencia|Sugerido MM|Δ utilidad MM|Δ margen|Margen del frente|Acción',lineas,(_,i)=>i===lineas.length-1)+
    ayuda('La sugerencia conserva el turno de '+n(f.guardia.hTurno)+' horas y compara planta con la modalidad de contratista elegida en cada cargo. '+(f.guardia.hTurno===12?'Validá los relevos antes de programar. ':'')+'Cada fila cambia solo ese cargo. El total reúne los cambios con gastos generales incluidos una vez. El ahorro exige poder liberar el costo anterior. Las sugerencias dejan intacto el presupuesto.')+
    '<div class="row space">'+m.filas.filter(x=>x.puestos).map(x=>btn('detalleCargo:'+x.id,'Comparar '+x.titulo.toLowerCase(),false,'link')).join('')+'</div>'+
    '<details class="space"><summary>Planta y contrato seleccionado · detalle de los dos turnos</summary><div>'+
     tabla('Cargo|Menor costo entre jornadas|Costo MM|Δ utilidad MM|Δ margen|Verificación',m.filas.flatMap(r=>r.economica?[[r.titulo,r.economica.nombre,mm(r.economica.total),plata(r.economica.delta),puntos(r.economica.pp),[r.economica.g.hTurno!==f.guardia.hTurno?'Cambio de turno':'Turno actual',r.economica.motivo,r.economica.precio].filter(Boolean).join(' · ')]]:[]))+
     ayuda('Se conserva la cobertura de 24 h. El menor costo entre jornadas sirve para evaluar un cambio de turno del apoyo. Antes de aplicarlo al frente, simulá de nuevo el resto de la operación. Un valor estimado requiere confirmar la oferta.')+
     tabla('Cargo|Opción|Jornales|Horas|Costo con GG MM|Δ utilidad MM|Utilidad frente MM|Margen|Δ margen|Piso nuevo COP/t|Precio|Condición',m.filas.flatMap(r=>r.opciones.map(z=>[r.titulo,z.nombre,n(z.mes.jornales),n(z.g.horasCubiertas),mm(z.total),plata(z.delta),mm(z.utilidad),pct(z.margen),puntos(z.pp),cop(z.piso),z.precio,z.motivo||(z===r.mejor?'Sugerida':'Alternativa')])),r=>r[11]==='Sugerida')+
     ayuda('El piso nuevo es la tarifa total del frente para recuperar la meta si se vuelve a cotizar. Los recogedores apoyan a la alzadora y se calculan por máquina. El alzador que la opera sigue asignado.')+'</div></details></section>';
 }
 function render(){
  if(!q)return;
  const f=q.frentes[ix];
  const screens=[decision,contrato,equipos,turnosUI,costos,escala,checks,listaPersonal,(a:any)=>organigrama14(q,a,extra).html,(a:any)=>estructura14(q,a,extra).html,compararRelevos,(a:any)=>resultadoCiclo14(q,a,uiCiclo)];
  $('result').innerHTML='<div class="dark"><div class="row split"><div><span class="ey">'+esc(q.ingenio.nombre)+' · '+n(q.toneladas,1)+' t del período</span><h2>'+esc(nombreProyecto14(q.entrada))+'</h2></div><span class="badge">'+esc(q.estado)+'</span></div>'+
   '<div class="metrics">'+M('Volumen realizable',n(q.servidas,1)+' t/d',n(e.dias)+' días de operación')+M(q.frentes.some((i:any)=>i.transportePersonal.pendiente)?'Costo parcial sin ruta':'Costo del período',mm(q.costo)+' MM',cop(q.toneladas?q.costo/q.toneladas:null,2)+' por tonelada')+M('Piso de venta por t',cop(q.tarifa,2),pct(e.meta)+' de margen objetivo',true)+M('Utilidad · '+(e.tarifas==='Rentable'?'piso':'referencia'),mm(q.utilidadSeleccionada)+' MM',pct(q.margenSeleccionado)+' sobre ventas')+
   '</div><p class="minor">Con la referencia del ingenio · ingreso '+mm(q.ingreso)+' MM · utilidad '+mm(q.utilidad)+' MM · margen '+pct(q.margen)+' · '+n(q.evaluados)+' evaluaciones.</p></div>'+
   '<div class="bar row split"><div class="row">'+q.frentes.map((a:any,j:number)=>btn('front:'+j,a.id+' · '+n(a.t,1)+' t/d',ix===j)).join('')+'</div><div class="action">'+btn('trenes','Trenes cañeros y tarifa',false,'main')+btn('centro','Simulaciones y datos',false,'main')+btn('xlsx','Excel del plan')+btn('json','Guardar diseño')+(api.espacio?.().original?.anterior?.entrada?btn('anterior','Descargar diseño anterior'):'')+(api.guardar?btn('guardar',api.espacio?.()?.existe?'Actualizar espacio':'Crear proyecto',false,'main'):'')+'</div></div>'+
   '<div class="rowtab">'+tabs.map((t,i)=>btn('tab:'+i,t,tab===i)).join('')+'</div>'+
   '<div class="plano"><p class="ey">'+esc(f.id)+' · '+esc(f.modo)+' · '+ht(f.turno)+' · '+n(f.km,1)+' km · '+n(f.plazasTotales)+' plazas y coberturas'+(f.porDemanda?.puestosDia?' · '+n(f.porDemanda.puestosDia)+' por jornal al día':'')+(f.corteManual?' · '+n(f.flota.corteros)+' de corte por t':'')+'</p>'+
   (!q.aptoOperativo?'<div class="hint" style="margin-bottom:14px"><b>'+(q.presupuestoPosible?'Presupuesto calculado. Revisá la programación.':'Revisá las condiciones de la simulación.')+'</b> '+esc(f.alertas.filter((x:string)=>/jornada|guardavías|incumple|requiere |sin capacidad|recogedores/.test(x)).join(' ')||'Revisá los controles de capacidad y jornada antes de programar.')+'</div>':'')+
   ([0,2,11].includes(tab)?propuestaTrenes14(f,uiCiclo):'')+
   (tab===0||tab===2||tab===3||tab===4||tab>=8&&tab<=11?transporteUI(f):'')+
   (tab===0||tab===2?resumenFlota14(q,f,uiCiclo)+vistaBalance14(q.balance):'')+
   (tab===0?organigrama14(q,f,extra).html+estructura14(q,f,extra).html+compararRelevos(f)+presupuestoJornales(f,recomendacionesApoyo14(q,f)):'')+
   ((tab===3||tab===7)?decisionApoyos(f):'')+
   ((tab===0||tab===3||tab===1&&(!lab||lab==='Alce'))?roles(f):'')+screens[tab](f)+
   (tab===0||tab===3||tab===4||tab===1&&lab==='Corte'?resumenCorte(f):'')+
   (tab===0||tab===2||tab===4||tab===1&&lab==='Transporte'?titulo('Flete de referencia por municipio')+resumenFlete(f.flete,f.rutas):'')+
   '<div class="row split space"><span class="help">Valores simulados · '+n(e.pagados)+' días pagados · '+n(e.dias)+' días con caña</span>'+btn('tab:6','Ver controles y supuestos',false,'link')+'</div></div>';
 }
 function identificar(){
  e.aliasProyecto=alias14(e);
  e.nombre=nombreProyecto14(e);
  const rotulo=$('rotulo');if(rotulo)rotulo.textContent=e.nombre;
  api.vistaNombre?.(e.nombre);
 }
 async function generar(confirmarExistente:boolean){
  if(e.t==null)throw Error('Ingresá las toneladas del proyecto.');
  identificar();
  if(!confirmarExistente||!api.guardar){calcular(true);return;}
  const lugar=api.espacio?.();
  // Validar el candidato completo antes de presentar una decisión de reemplazo.
  const plan=calcular13(e);
  let decision='nuevo';
  if(lugar?.existe){
   const anterior=lugar.original?.z?.proyecto13;
   const foto=(p:any)=>p?.entrada?'<p>'+n(p.entrada.dias)+' días · '+n(p.toneladas,1)+' t realizables · '+mm(p.costo)+' MM COP de costo<br>'+
    'Turnos '+esc([...new Set((p.frentes||[]).map((f:any)=>ht(String(f.turno))))].join(' / '))+' · '+n(p.plazasTotales)+' plazas y coberturas</p>':'';
   const dlg=document.createElement('dialog');
   dlg.className='confirmar14';dlg.setAttribute('aria-labelledby','pregunta14');
   dlg.innerHTML='<span class="ey">Confirmá el destino del proyecto</span><h2 id="pregunta14">¿Sobrescribir el espacio actual?</h2>'+
    '<p>Este espacio de trabajo será sobrescrito con la configuración que estás preparando.</p>'+
    '<div class="viejo"><small>Espacio guardado</small><strong>'+esc(lugar.nombre)+'</strong>'+foto(anterior)+'</div>'+
    '<div class="nuevo"><small>Nueva configuración</small><strong>'+esc(plan.entrada.nombre)+'</strong>'+
    foto(plan)+'</div>'+
    '<p>Se regenerarán frentes, rutas, tarifas, equipos, personal y presupuesto. Se conservan el historial y los '+n(lugar.registros)+' registros de ejecución. Las aprobaciones anteriores quedan en el historial. Revisá las asignaciones antes de aprobar de nuevo.</p>'+
    '<div class="action"><button type="button" autofocus value="cancelar">Cancelar</button><button type="button" value="nuevo">Crear en otro espacio</button>'+
    '<button type="button" class="main" value="reemplazar">Sobrescribir y generar proyecto completo</button></div>';
   root.append(dlg);
   decision=await new Promise<string>(resolve=>{
    dlg.addEventListener('close',()=>{dlg.remove();resolve(dlg.returnValue);},{once:true});
    dlg.querySelectorAll('button').forEach(b=>b.onclick=()=>dlg.close(b.value));
    dlg.showModal();
   });
   if(decision!=='reemplazar'&&decision!=='nuevo'){
    api.vistaNombre?.(null);
    $('dirty').textContent='Cancelado. El espacio guardado se conserva y podés seguir editando el borrador.';
    return;
   }
  }
  plan.escenarios=escenarios13(plan.entrada);
  const resultado=await api.guardar({...plan,datos14:structuredClone({extra,guardados})},decision==='reemplazar',lugar);
  if(resultado===false)return;
  if(resultado?.operacion)api.operacion=resultado.operacion;
  calcular(true,plan);
  $('dirty').textContent=decision==='reemplazar'?'Espacio actualizado. Revisá el estado del guardado en el menú.':'Proyecto creado. Revisá el estado del guardado en el menú.';
 }
 function invalidate(){
   identificar();
   q=null;$('result').innerHTML='';$('result').hidden=true;$('alerta').innerHTML='';$('dirty').textContent='Hay cambios. Generá el plan para actualizar el resultado.';cobertura();
 }
 function calcular(scroll:boolean,listo?:any){
  identificar();
  const plan=listo||calcular13(e);
  if(!listo)plan.escenarios=escenarios13(plan.entrada);
  q=plan;e=plan.entrada;identificar();ix=tab=0;lab='';tipo='Todos';buscar='';pagina=0;$('alerta').innerHTML='';$('result').hidden=false;
  $('dirty').textContent='Simulación completa. El presupuesto guardado sigue igual hasta que confirmes el cambio.';render();
  if(scroll)$('result').scrollIntoView({block:'start',behavior:'instant' as ScrollBehavior});
 }
 function error(err:any){
  $('alerta').innerHTML='<div class="badbox">'+esc(err?.message||String(err))+'</div>';$('alerta').scrollIntoView({block:'center'});
 }
 function input(event:Event){
   const target=event.target as HTMLInputElement;
   if(target.id==='vialFrente'){frenteVial=target.value;actualizarVial();return;}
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
   if(key==='mesJornal'&&event.type!=='change')return;
   const isText=key==='balance.programa'||target.type==='text'||key.includes('basePorApoyo.')||['modo','turno','ingenio','pago','fleteCalculo','fleteTabla','vinculoRec','vinculoAyu','vinculoDes','tarifaOperador','tarifaTaller','turnoTaller','mesJornal','estCargo','baseJornal','frente','cargo','franja','cobroRuta','politicaRuta','vinculo','repartoFlota','metodoCampo'].includes(key.split('.').pop()!);
   const v=target.value===''?null:isText?target.value:Number(target.value)/Number(target.dataset.factor||1);
   if(key==='aliasProyecto')e.aliasProyecto=String(v??'');else poner(key,v);
   if(key.startsWith('trenes.')||key.includes('.trenes.')){
    if(key.endsWith('.activo'))form();
    invalidate();return;
   }
   if(key.startsWith('logistica.')||key.includes('.logistica.')){
    if(key.startsWith('frentes.')&&key.endsWith('.logistica.activo')){
      const perfil=key.slice(0,-7);
      poner(perfil,v==null?null:v===1?{...JSON.parse(JSON.stringify(e.logistica||{})),activo:1}:{activo:0});
    }
    if(target.tagName==='SELECT')form();
    invalidate();return;
   }
   if(key.endsWith('cobroRuta')||key.endsWith('.vinculo')){
    if(key.endsWith('cobroRuta'))poner(key.replace(/cobroRuta$/,'precioRuta'),null);
    form();invalidate();return;
   }
   if(Object.values(clavesApoyo14).includes(key.split('.').pop()!)||key.endsWith('baseJornal')||key.includes('basePorApoyo.')){
    const partes=key.split('.');
    if(partes.at(-1)==='pago'||key.endsWith('baseJornal'))(partes[0]==='frentes'?e.frentes[partes[1]]:e).porFranjaApoyo=1;
    form();invalidate();return;
   }
   if(key==='mesJornal'||key==='dias'){
    delete e.diasJornal;
    if(e.mesJornal){
     const [y,m]=e.mesJornal.split('-').map(Number);
     const limite=new Date(Date.UTC(y,m,0)).getUTCDate();
     if(e.dias>limite)e.dias=limite;
    }else if(e.dias===31)e.dias=30;
    if(key==='mesJornal'){if(e.mesJornal)e.jornadaDetallada=1;form();invalidate();return;}
   }
   if(['descansoJornal','utilidadJornal','ord12Apoyo','ord8Apoyo'].includes(key)){
    e.jornadaDetallada=1;
    const regla=root.querySelector<HTMLSelectElement>('[data-key="jornadaDetallada"]');if(regla)regla.value='1';
   }
   if(key==='dias'&&!e.dias){actualizarVial();invalidate();return;}
   verGuias();
   if(key==='numero'){
    for(const k of Object.keys(e.frentes))if(+k.slice(1)>Number(v||1))delete e.frentes[k];
    $('frentes').innerHTML=frentes();
    const via=$('dciclos'); if(via)via.querySelector('div')!.innerHTML=formCiclo14(e,uiCiclo);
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
   if(a==='trenes'||a==='optimizarTrenes'){
    const base=q??calcular13(e),fr=base.frentes[ix]??base.frentes[0];
    const aplicarTrenes=(datos:any,mulas?:number)=>{
     const nuevo=structuredClone(e),antes=nuevo.frentes[fr.id]??{};
     nuevo.frentes[fr.id]={...antes,trenes:datos};
     if(mulas!=null)nuevo.frentes[fr.id].fijas={...antes.fijas,Tractomula:mulas};
     if(datos.precio!=null)nuevo.frentes[fr.id].equipos={...antes.equipos,Tractomula:{...antes.equipos?.Tractomula,precioGal:datos.precio}};
     const plan=calcular13(nuevo);
     plan.escenarios=escenarios13(plan.entrada);
     e=plan.entrada;form();calcular(false,plan);ix=base.frentes.indexOf(fr);tab=11;render();
     $('result').scrollIntoView({block:'start'});
    };
    if(a==='optimizarTrenes')aplicarTrenes({activo:1});
    else abrirTrenes14(base,fr,{...api,aplicarTrenes},ensayosTrenes);
    return;
   }
   // El formulario se puede consultar aun cuando editar un dato haya invalidado q.
   if((a==='compararCargo'||a==='detalleCargo')&&Object.hasOwn(cargosComparables14,v)){
    cargoVial=v as keyof typeof cargosComparables14;
    if(a==='detalleCargo'&&q)frenteVial=q.frentes[ix].id;
    ($('dt') as HTMLDetailsElement).open=true;
    actualizarVial(true);
    $('selectorApoyo').querySelector<HTMLButtonElement>('button.sel')?.focus({preventScroll:true});
    $('selectorApoyo').scrollIntoView({block:'start'});
    return;
   }
   if(a==='configBalance'){const sec=$('dbalance14') as HTMLDetailsElement;sec.open=true;sec.scrollIntoView({block:'start'});return;}
   if(a==='configRuta'||a==='nuevoAdm'||a==='quitarAdm'||a==='baseAdm'){
    if(a!=='configRuta'){
     const ar=e.administracion??=[];
     if(a==='nuevoAdm')ar.push({nombre:'',cantidad:1,vinculo:'Propio',frente:'F1'});
     if(a==='quitarAdm')ar.splice(+v,1);
     if(a==='baseAdm')for(const [nombre,salario] of [['Jefe de operaciones',5000000],['Auxiliar de operaciones',2000000]]){
      if(!ar.some((x:any)=>['F1','Todos'].includes(x.frente)&&x.nombre?.trim().toLowerCase()===String(nombre).toLowerCase()))
       ar.push({nombre,cantidad:1,vinculo:'Propio',frente:'F1',salario});
     }
     form();invalidate();
    }
    const sec=$('dmovilidad') as HTMLDetailsElement;sec.open=true;
    if(a==='nuevoAdm')sec.querySelector<HTMLInputElement>('[data-key="administracion.'+(e.administracion.length-1)+'.nombre"]')?.focus();
    else sec.scrollIntoView({block:'start'});
    return;
   }
   if(a==='configCapacidad'){const sec=$('dcapmaq') as HTMLDetailsElement;sec.open=true;sec.scrollIntoView({block:'start'});return;}
   if(a==='configCiclo'){
    const seccion=$('dciclos') as HTMLDetailsElement;seccion.open=true;
    seccion.querySelector('summary')?.focus({preventScroll:true});
    seccion.scrollIntoView({block:'start'});return;
   }
   if(a==='configNomina'){
    if(q)frenteVial=q.frentes[ix].id;
    const seccion=$('dt') as HTMLDetailsElement;
    seccion.open=true;
    actualizarVial(true);
    seccion.querySelector('summary')?.focus({preventScroll:true});
    seccion.scrollIntoView({block:'start',behavior:'instant' as ScrollBehavior});
    return;
   }
   if(a==='cargoApoyo'&&Object.hasOwn(clavesApoyo14,v)){
    cargoVial=v as keyof typeof cargosComparables14;actualizarVial();
    const area=$('persona-'+v);
    area.focus({preventScroll:true});
    area.scrollIntoView({block:'start',behavior:'instant' as ScrollBehavior});
    return;
   }
   if(a==='volverApoyo'){$('apoyoInicio').scrollIntoView({block:'center'});return;}
   if(a==='apoyos'){
    if(v==='PorCargo')editarVinculos=!editarVinculos;
    else {e=elegirVinculo14(e,v);editarVinculos=false;}
    form();invalidate();return;
   }
   if(a==='optBase'){
    try{
     const id=e.estCargo||'C1',r=optimizarBase14(e,id,e.estHoras||12,e.estTope);
     $('hallado').innerHTML=nota(r.maximo?'<b>'+esc(tituloCargo14(id))+' · '+cop(r.maximo)+'/mes</b>. Jornal sugerido medio '+cop(r.precio,2)+'. El resultado es un límite de negociación. Para aplicarlo, revisá y editá el básico del cargo.':'El tope está por debajo del costo guía calculado con el mínimo. Jornal de referencia '+cop(r.precio,2)+'.');
    }catch(err:any){$('hallado').innerHTML=nota(esc(err.message));}
    return;
   }
   if(['diaJ','resetFechas','promedioJ'].includes(a)){
    if(a==='diaJ'){
     const fechas=calendario14(e)!.activos.map(r=>r.n),d=Number(v);
     if(fechas.length===1&&fechas.includes(d))throw Error('Seleccioná al menos un día activo.');
     e.diasJornal=fechas.includes(d)?fechas.filter(n=>n!==d):[...fechas,d].sort((a,b)=>a-b);
     e.dias=e.diasJornal.length;
    }else{
     delete e.diasJornal;
     if(a==='promedioJ'){e.mesJornal='';e.dias=Math.min(30,e.dias);}
    }
    form();invalidate();return;
   }
   if(a==='addJ'||a==='quitarJ'){
    if(a==='addJ')(e.soportesJornal??=[]).push({frente:'Todos',cargo:'C3',franja:'U12',soporte:'',cantidad:1,importe:null});
    else e.soportesJornal.splice(Number(v),1);
    form();invalidate();($('dpagosJ') as HTMLDetailsElement).open=true;return;
   }
   if(a==='centro'){centro();return;}
   if(a==='abrir'){$('file').click();return;}
   if(a==='ejemplo'){e=normalizar13({trenes:{activo:1},modo:'Manual',baseJornal:'Transporte',corteManual:referenciaCorte14(),fleteCalculo:'Municipios',t:400,meta:.08,precios:{alce:10000},nombre:'Alce · Miranda a INCAUCA'});form();calcular(true);tab=1;lab='Alce';render();return;}
   if(a==='ej24'){e=normalizar13({trenes:{activo:1},baseJornal:'Transporte',jornadaDetallada:1,tarifaOperador:'Jornal',tarifaTaller:'Demanda',fleteCalculo:'Municipios',t:400,meta:.08,minimo:3,guardas:3,turno:'12x24',pago:'Tercero',jornal12:0,nombre:'Cobertura vial de 24 horas'});form();calcular(true);tab=3;render();return;}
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
   if(a==='calcular'||a==='guardar'||a==='previa'){
    busy=true;b.disabled=true;
    await generar(a==='guardar');return;
   }
   if(!q)return;
   if(a==='plazas'){centro('Personal y equipos');return;}
   if(a==='pag'){pagina+=+v;$('listaPlazas').innerHTML=grilla(q.frentes[ix]);return;}
   if(a==='filtro'){tipo=v;pagina=0;render();return;}
   if(a==='tab')tab=+v;
   if(a==='lab'){tab=1;lab=v;}
   if(a==='front'){ix=+v;lab='';pagina=0;tipo='Todos';buscar='';}
   if(['tab','lab','front'].includes(a)){
    render();if(a==='lab')$('result').scrollIntoView({block:'start'});return;
   }
   if(a==='anterior'){api.copiaAnterior?.();return;}
   if(a==='json'){
    const u=URL.createObjectURL(new Blob([JSON.stringify({entrada:e,extra,guardados},null,2)],{type:'application/json'}));
    const link=document.createElement('a');link.href=u;link.download='CATE-Diseno-V14.json';link.click();setTimeout(()=>URL.revokeObjectURL(u),1000);return;
   }
   busy=true;b.disabled=true;
   if(a==='personas')await api.excel(sabana14(q,extra));
   if(a==='xlsx')await api.excel(tablas13(q,extra));

  }catch(err){error(err);}finally{b.disabled=false;busy=false;}
 }
 async function load(event:Event){
  const file=event.target as HTMLInputElement;
  if(file.dataset.key==='mesJornal'){try{input(event);}catch(err){error(err);}return;}
  if(file.id!=='file'||!file.files?.length)return;
  try{
   if(file.files[0].size>3000000)throw Error('Elegí un diseño JSON de hasta 3 MB.');
   const obj=JSON.parse(await file.files[0].text());const candidate=normalizar13(obj.entrada||obj.z?.proyecto13?.entrada||obj);
   calcular13(candidate);editarVinculos=false;extra=obj.extra||{};guardados=obj.guardados||obj.operacion?.guardados||[];e=candidate;form();calcular(true);
  }catch(err){error(err);}finally{file.value='';}
 }
 root.innerHTML='<style>'+estilo13+estiloVial14+estiloOrganigrama14+estiloEstructura14+'.ruta14,.relevos14{margin-block:16px}.ruta14{border-left:4px solid #c58325;background:#fff9e9}#dt,.destino-apoyo{scroll-margin-top:20px}.destino-apoyo:focus-visible,#dt>summary:focus-visible{outline:2px solid #b86e12;outline-offset:3px}.saltar-apoyo{margin:12px 0;flex-wrap:wrap}.saltar-apoyo button{font-size:13px}'+'.pick{border:1px solid var(--edge);padding:15px;border-radius:9px}.roles{margin-bottom:18px;padding:14px;background:#f1f6ed;border:1px solid #ceddc8;border-radius:9px}.roles .scroller{background:white}.grid>*,.two>*{min-width:0}.rowtab{scrollbar-width:thin}.scroller{max-height:510px}th{position:sticky;top:0;z-index:2}th:first-child{z-index:3}#result[hidden],#original[hidden],#centro[hidden]{display:none!important}.hint{overflow-wrap:anywhere}#result{scroll-margin-top:14px}.maininputs>.field{display:block}.maininputs .segments{margin-top:5px}@media(max-width:560px){.grid.maininputs{grid-template-columns:1fr}}@media print{.scroller{max-height:none}}</style>'+
 '<div id="centro" hidden></div><div class="wrap" id="original"><div class="top row split"><div><span class="ey">CATE / 14 &nbsp; · &nbsp; Nuevo proyecto</span><h1>Planeá un frente de cosecha</h1><p>Definí el volumen y el margen. Compará la flota, el personal y la tarifa de cada labor.</p></div><div class="action">'+btn('trenes','Trenes cañeros y tarifa',false,'main')+btn('centro','Simulaciones y datos',false,'main')+btn('abrir','Abrir diseño')+'<input id="file" type="file" hidden style="display:none" accept=".json"></div></div>'+
 '<div class="box form" id="form"></div><div class="row split form" style="margin-bottom:14px"><span class="help">Cargar un ejemplo en el formulario</span><div class="action">'+btn('ejemplo','Alce · $10.000/t')+btn('ej24','Guardavías · 24 h')+'</div></div><div id="alerta" role="alert"></div><div class="box result" id="result" aria-live="polite"></div></div>';
 root.addEventListener('toggle',(event:Event)=>{const d=event.target as HTMLDetailsElement;if(d.open&&/^dap\d+$/.test(d.id))verGuias();},true);
 root.addEventListener('click',click);root.addEventListener('input',ev=>{try{input(ev);}catch(err){invalidate();$('alerta').innerHTML='<div class="badbox">'+esc((err as Error).message)+'</div>';}});root.addEventListener('change',load);
 try{form();calcular(false);if(api.verCentro)centro(api.verCentro===true?undefined:api.verCentro);}catch(err){error(err);}
 return ()=>{liberar?.();root.removeEventListener('click',click);root.removeEventListener('input',input);root.removeEventListener('change',load);root.replaceChildren();};
}
