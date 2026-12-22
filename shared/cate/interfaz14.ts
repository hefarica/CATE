import { CATALOGO_CONDICIONES } from './proyecto';
import { vistas14, unificar14 } from './datos14';
import { calcular13 } from './diseno13';
import { sabana14 } from './sabana14';
import { variantes14, entrada14, supuestos14, detalle14 } from './integral14';
import { aCRM13 } from './puente13';
import { referencia14 } from './archivo14';
import { evaluarModelo } from './engine';
const escape14=(v:any)=>String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const css14=String.raw`
:host{display:block;font:14px/1.45 "IBM Plex Sans",Segoe UI,system-ui,sans-serif;color:#19382c;--verde:#164831;--line:#d2dcd0;--ambar:#f2be67}
*{box-sizing:border-box}button,select,input{font:inherit;color:inherit;max-width:100%;outline-offset:3px}button,input,select{border:1px solid #becdbf;background:white;border-radius:6px;padding:9px 12px}button{font-weight:600;cursor:pointer}button:hover,button.sel{background:#e0eedb;border-color:#4e825e}button:disabled{opacity:.43;pointer-events:none}button.go{background:#195739;color:#fff;border-color:#195739}button.go:hover{background:#247c50}
.zone{max-width:1600px;margin:0 auto;padding:0 0 35px;min-width:0}.cap{background:#123d2d;color:#fffef8;border-radius:12px;padding:22px 23px;box-shadow:0 3px 10px #073a2010}.cap p,.cap h2,h3{margin:0}.cap h2{font-size:clamp(22px,3vw,32px);letter-spacing:-.04em;font-weight:680}.cap .sub{font-size:13px;color:#d2e0d6;margin-top:7px}.cap button{color:#173d2b;background:#fffbef}.cap button.primary{background:#f4c376;border-color:#f4c376}.ey{font:600 11px/1.4 monospace;letter-spacing:.12em;text-transform:uppercase;color:var(--ambar)}.line{display:flex;align-items:center;flex-wrap:wrap;gap:8px}.apart{justify-content:space-between}.metric{display:grid;gap:12px;grid-template-columns:repeat(4,1fr);margin-top:21px;border-top:1px solid #ffffff35;padding-top:15px}.metric b{font:600 clamp(17px,1.6vw,25px)/1.5 ui-monospace,Consolas,monospace;display:block}.metric small{display:block;color:#c3d8c9}.panel{border:1px solid var(--line);background:#fffef9;border-radius:10px;margin-top:12px;padding:15px;min-width:0}.tabs{display:flex;flex-wrap:wrap;gap:6px;margin:16px 0 0}.tabs button{border-radius:18px;font-size:13px}.tabs .sel{background:var(--verde);color:white;border-color:var(--verde)}.note{background:#f0f5ec;padding:11px 14px;border-left:3px solid #5e8b64;margin:13px 0;font-size:13px}.neg{color:#ad3024!important}.gold{background:#fef3d6;border-color:#ca8323}.tool label{font-size:12px;font-weight:600;color:#476053;display:grid;gap:4px}.tool{align-items:end}.tool label input,.tool select{font-weight:500;font-size:14px;min-width:0}.small{font-size:12px;color:#4c6258}.table{overflow:auto;max-height:60vh;border:1px solid var(--line);margin:11px 0;border-radius:6px;background:white}.table table{border-collapse:separate;border-spacing:0;min-width:100%;font-size:13px}.table th,.table td{padding:9px 12px;white-space:nowrap;border-bottom:1px solid #e7eee5;text-align:left}.table td{max-width:395px;overflow-wrap:anywhere;white-space:normal;min-width:max-content}.table tr:nth-child(even){background:#f6f8f2}.table tr:hover td{background:#f5ebd0}.table td.num{text-align:right;white-space:nowrap;font:13px ui-monospace,Consolas,monospace}.table th{background:#e3ecdf;position:sticky;top:0;z-index:2;font-weight:600}.table th button,.table td button.link{background:none;border:0;padding:0;white-space:nowrap}.table td button.link{font-family:monospace;color:#0c5a37;text-decoration:underline}.table tr:nth-child(odd){background:white}.table td:first-child,.table th:first-child{position:sticky;left:0;background:#f2f6ee;box-shadow:1px 0 var(--line);z-index:1;max-width:180px}.table th:first-child{z-index:3;background:#e3ecdf}.table input{min-width:118px;width:145px;padding:6px 8px;border-color:#ddbb7f;background:#fff8de}.table td.actions{white-space:nowrap}.actions button{font-size:12px;padding:5px 8px}details{margin-top:13px}summary{font-weight:650;cursor:pointer}.nr{font:12px monospace}.off{display:none!important}#msg:empty{display:none}#msg{font-weight:600;overflow-wrap:anywhere;margin:10px 0;padding:8px 12px;background:#fff3d7;color:#6a4410}.scroll{overflow:auto}input[type=file]{display:none}.selrow td{background:#e4f2df!important}.metric b.bad{color:#ffad95}.k{border-color:transparent;background:#f1f4ed}.tbadge{font-size:12px;color:#204630;font-weight:650;background:#e3eedf;padding:6px 11px;border-radius:5px}.rail{height:6px;border-radius:4px;background:#eff3ea;margin-top:8px}.rail span{height:100%;display:block;border-radius:4px;background:#578c63}.rail span.red{background:#bd5039}
@media(max-width:760px){.metric{grid-template-columns:repeat(2,1fr)}.panel,.cap{padding:13px}.tabs button,button{font-size:12px}.tool label{max-width:100%;flex:1 0 42%}.tool select{max-width:100%;width:100%}.table td:first-child{max-width:132px}.table{max-height:56vh}.line>button{max-width:100%}}
`;
const vName:Record<string,string>={valor:'Inversión COP',galH:'Consumo gal/h',precioGal:'Diésel COP/gal',preventivoH:'Preventivo COP/h',correctivoH:'Correctivo COP/h',vidaH:'Vida útil h',operadorH:'Operador COP/h'};
const titles:Record<string,string>={inicial:'Inicial %',tasa:'Tasa nominal anual %',meses:'Plazo en meses',vida:'Vida útil h',residual:'Residual %',recargo:'Recargo alquiler %',seguridad:'Reserva ACPM %'};
const esc=escape14;
const button=(op:string,s:string,c='')=>'<button type="button" data-action="'+esc(op)+'" class="'+c+'">'+esc(s)+'</button>';
const num=(n:number,d=2)=>n.toLocaleString('es-CO',{maximumFractionDigits:d,minimumFractionDigits:0});
const mm=(n:number)=>Number.isFinite(n)?'$'+num(n/1e6,2)+' MM':'—';
const opt=(id:string,a:any[],val:any)=>'<select id="'+id+'">'+a.map(x=>'<option '+(x===val?'selected ':'')+'value="'+esc(x)+'">'+esc(x)+'</option>').join('')+'</select>';
const metric=(name:string,v:string,sub:string,bad=false)=>'<div><small>'+esc(name)+'</small><b class="'+(bad?'bad':'')+'">'+esc(v)+'</b><small>'+esc(sub)+'</small></div>';
const instrucciones:Record<string,string>={
 'Simulaciones':'Cada fila combina tonelaje, turno y paquete. Mix elige por clase y conserva las demás condiciones del diseño. Abrí el detalle para revisar personal, flota, labores y rutas. Una alternativa con alertas sigue siendo una simulación.',
 'Personal y equipos':'Las celdas amarillas permiten identificar recursos y agregar soportes. Cada alzadora lleva un operador por turno. Los recogedores son un cargo separado. Los importes incluidos en equipo o taller ya están en el costo de la labor.',
 'Plan completo':'Resultados de la configuración elegida. La tarifa al margen objetivo es una propuesta comercial. Verificá cotizaciones, tiempos y jornales antes de contratar.',
 'Maestra del plan':'Datos que recibe el CRM al crear el proyecto. Los contratos, cargos y frentes se derivan de tu diseño.',
 'Casos del ZIP':'Miranda y Caloto a INCAUCA, 25 días con caña y 30 de periodo. Se conserva la comparación original, incluyendo jornadas que cubrían solo un turno. La columna Motor distingue la revisión de las 24 horas. Las opciones históricas sirven para auditoría.',
 'ZIP y auditoría':'Mismas entradas para los dos motores. Las diferencias son valores del CRM revisado menos el ZIP original. La nómina conservada y la liberada se comparan por separado. Estos escenarios de referencia quedan fuera de la ejecución.',
 'Catálogo del ZIP':'Maestra original, parámetros, destinos y paquetes. Los códigos representan cargos y clases de equipos. Las tarifas de ejemplo requieren cotización.',
 'Ejecución':'El día operativo empieza a las 06:00. El informe compara el rango con el presupuesto completo del diseño guardado. Los registros de origen se conservan íntegros. La caja considera los movimientos anteriores al rango.',
 'Ejecución CRM':'Toma las fechas contables registradas en el CRM. Sin tarifa capturada, valora las entradas con la tarifa del frente. El rango se aplica al seguimiento y la caja. Balance CRM y registros muestran el periodo completo.',
 'Maestra activa':'Datos del espacio activo o del archivo importado y sus paquetes recalculados. Los resultados del proyecto, la maestra y la referencia son vistas independientes.',
 'Condiciones CRM':'Comparativo histórico del ZIP. Este ejercicio no incluye la mezcla de corte contratado ni las bandas de flete. Para cotizar usá el plan vigente. Recalcula con sus propias reglas usando modalidad, destino, toneladas, municipios, plazo, días, turnos y margen del proyecto. Comprobá las condiciones aplicadas y rechazadas. Los cambios de esta sección se mantienen separados del presupuesto principal.',
 'Historial':'Cada versión conserva su propia configuración. Abrí un diseño guardado para volver a calcular su matriz de alternativas.'
};
const explicacion:Record<string,string>={
 'Corte por día':'Participación prevista por tipo sobre las toneladas del día contable, de 06:00 a 06:00. Se estima el servicio antes de gastos generales. El costo causado proviene únicamente de los comprobantes.',
 'Mezcla de corte':'Cada participación corresponde a las toneladas de corte manual realizables del frente. El costo del proveedor excluye los gastos generales.',
 'Flete por municipio':'El rango se consulta con la distancia de ida. La tarifa aplicada depende de la modalidad elegida. La cantidad de viajes y las horas de equipo siempre se calculan por ruta.',
 'Personal simulado':'Los puestos C5T corresponden a la cuadrilla diaria externa por tonelada. El desglose salarial muestra el equivalente de planta propia. El importe del cargo refleja la modalidad elegida. Cuando el proveedor incluye el operador, su remuneración queda dentro del paquete.',
 'Equipos simulados':'Las toneladas indican el flujo atendido por cada clase. La misma caña pasa por varias labores. Sumá costos por clase y tomá las toneladas del frente una sola vez.',
 'Datos de campo':'Sensibilidad individual del alquiler equivalente. Ingresá los valores medidos y el documento de respaldo. Aplicar mediciones lleva inversión, gal/h, COP/gal y mantenimientos al diseño. Vida útil y operador se revisan por separado.',
 'Pedidos y mantenimiento':'Un stock o tránsito vacío se simula en cero. El pedido descuenta ambos y excluye el ACPM que aporta el tercero. Los PM usan el horómetro y el intervalo de cada equipo.',
 'Alquiler y compra':'Simulación financiera por unidad. La cuota y el alquiler de referencia son alternativas de negociación. Se mantienen separados del presupuesto de operación.',
 'Personal del escenario':'Dotación de la alternativa seleccionada. Los valores se reparten entre las plazas del cargo. El salario de terceros es de referencia. Los operadores integrales se cuentan sin sumar nuevamente la tarifa de la máquina.',
 'Operadores integrales':'El básico mensual viene de la oferta o del cargo. Se proyecta la nómina del tercero sin sumarla al importe contratado. El saldo aún debe cubrir los otros rubros.',
 'Detalle dentro del paquete':'Importes laborales estimados dentro del paquete por plaza. Los operadores ya se pagaron en el equipo.',
 'Del salario al jornal':'El día salarial surge del básico dividido entre 30. Las columnas separan el bruto por hora, el costo con cargas y el servicio. Solo las franjas activas entran en el presupuesto.',
 'Sábana de personal':'Una plaza por fila. Identificá a las personas en Plazas. El total suma nómina, servicios y nómina retenida. Los operadores integrales permanecen en el costo del equipo. Las horas se distribuyen entre las plazas del cargo.',
 'Resumen de personal':'El personal cubierto por paquete se cuenta una sola vez. Los corteros externos son puestos diarios equivalentes. La diferencia contra el costo total de cada frente debe ser cero.',
 'Vínculos de apoyo':'Compara costos por cargo en el mismo turno. Una cotización incompleta se incluye solo como estimación.',
 'Jornales por franja':'Guía para cotizar por horario. Un precio único se aplica completo sin adicionar horas extras ni recargos.',
 'Facturación de apoyos':'Turnos activos y jornales a pagar. Por jornal se factura el servicio programado. Tercerizado usa los días pagados del período, con la disponibilidad incluida una sola vez.',
 'Jornales por demanda':'Cada puesto por franja y día activo requiere un jornal. La persona puede variar. El costo incorpora el precio aplicado una vez.',
 'Calendario de turnos':'El día de operación inicia a las 06 h. El recargo después de las 00 h corresponde a la fecha siguiente.',
 'Jornadas 12 h':'Dos turnos. Cada fila valora una franja de un solo puesto y separa los cambios de día civil.',
 'Jornadas 8 h':'Tres turnos. Comparación de un puesto por franja. Evitá sumar los dos modelos.',
 'Horas valorizadas':'Cada hora suma el recargo aplicable y el de descanso si corresponde. La extra nocturna ya incluye su propio incremento.',
 'Demanda mensual':'Puestos por días de cada tipo. Planta e incluidos tienen precio informativo. El operador externo se prorratea por horas de uso.',
 'Equipos y operadores':'La estimación del operador incluido pertenece al precio del paquete. El costo total incluye el cobro separado solo si aplica.',
 'Taller por oficio':'Preventivo por rutina y correctivo por mil horas. El taller incluido tiene costo incremental cero. El fijo se reparte por oficio.',
 'Personal de taller':'Costo fijo y capacidad por oficio. Las horas externas e incluidas se informan separadas de la demanda de la planta.',
 'Control de jornales':'Conciliación de coberturas con la sábana. El costo de servicio en días inactivos y la diferencia deben ser cero.',
 'Precios documentados':'Importes de pagos comparables. En Turnos podés agregar la cantidad y el total pagado por servicio. Las ofertas vigentes tienen prioridad.',
 'Plazas':'Asigná nombres a las plazas estables. Los servicios por demanda se identifican por puesto y horario. El proveedor puede rotar el personal.',
 'Cotizaciones':'Actualizá el proveedor y el precio de P5 a P10. Podés ingresar el básico mensual por operador si el paquete lo incluye. Usá 0 para volver al cargo. El valor se aplica por frente, tipo de equipo y paquete. Las alternativas propias se editan en los parámetros del proyecto.',
 'Pruebas de cierre':'Se verifica el cierre al centavo de equipos, personal, costos, ingresos, fijos y variables. También se revisan los turnos de alzadores y guardavías. Cuadrar cifras no acredita la viabilidad operativa.',
 'Conciliación CRM':'Δ utilidad = Δ ingreso − Δ personal neto de liberaciones − Δ equipos − Δ materiales − Δ GG. La última columna debe dar cero.',
 'Presupuesto por labor':'El equilibrio de cada labor mantiene la estructura y la tarifa de referencia. Por encima de la capacidad instalada se debe redimensionar el frente.'
};
function descargar14(x:any){
 const u=URL.createObjectURL(new Blob([JSON.stringify(x)],{type:'application/json'})),link=document.createElement('a');
 link.href=u;link.download='CATE-Respaldo-V14.json';link.click();setTimeout(()=>URL.revokeObjectURL(u),15000);
}
export function montar14(host:HTMLElement,plan:any,api:any={}){
 const root=host.shadowRoot||host.attachShadow({mode:'open'});
 let q=plan,op=structuredClone(api.operacion||{}),extra=structuredClone(api.extra||{}),desde='',hasta='';
 let grupos=vistas14(q,op,extra),grupo=api.grupo&&grupos[api.grupo]?api.grupo:Object.keys(grupos)[0],hoja=Object.keys(grupos[grupo])[0],scenario='',front='',filtro='',pagina=0,sort=-1,sign=1;
 const $=(id:string)=>root.getElementById(id) as any;
 const msg=(val:string)=>{$('msg').textContent=val;};
 const verNomina='Personal del escenario';
 let escenarioNomina='',nomina:(string|number)[][]=[];
 const datos=()=>{
  if(grupo!=='Simulaciones'||hoja!==verNomina)return grupos[grupo][hoja];
  if(scenario!==escenarioNomina){
   const alt=calcular13(seleccionado());
   nomina=sabana14(alt,{proveedores:extra.proveedores},scenario)['Sábana de personal'];
   escenarioNomina=scenario;
  }
  return nomina;
 };
 const elegir=(g:string,h?:string)=>{
  grupo=g;hoja=h&&(grupos[g][h]||g==='Simulaciones'&&scenario&&h===verNomina)?h:Object.keys(grupos[g])[0];pagina=0;sort=-1;sign=1;filtro='';front='';if(g!=='Simulaciones')scenario='';layout();
 };
 function actualizar(){escenarioNomina='';grupos=vistas14(q,op,extra,desde,hasta);if(!grupos[grupo])grupo=Object.keys(grupos)[0];if(!grupos[grupo][hoja])hoja=Object.keys(grupos[grupo])[0];}
 let aislado=false; const save=()=>{if(!aislado)api.cambios?.(extra,op.guardados);};
 function kpis(){
  if(grupo.startsWith('Ejecución')){
   const t=grupos[grupo]['Flujo de caja'];
   return [2,4,6,11].map((i,j)=>metric(String(t[i][0]),mm(Number(t[i][1])),['A tarifa de entrada','Devengado menos facturado','Según costos registrados','Saldo disponible'][j],Number(t[i][1])<0)).join('');
  }
  if(grupo==='Casos del ZIP')return metric('Escenarios de origen','12','9 mecanizados y 3 manuales')+metric('Escenarios revisados','12','Mismas condiciones iniciales')+metric('Tarifas de alce','18','Variantes originales y revisadas')+metric('Ruta','INCAUCA','Miranda y Caloto');
  if(grupo.includes('ZIP')||grupo==='Maestra activa'){
   const isbase=grupo.includes('ZIP');
   const m=isbase?referencia14().modelo:op.modelo;
   const a=evaluarModelo(m);
   return metric('Frentes activos',String(a.frentes.length),'De '+m.frentes.length+' configurados')+metric('Cargos',String(m.cargos.length),'Perfiles presupuestados')+metric('Filas de equipo',String(m.equipos.length),'Con régimen de contratación')+metric('Toneladas',num(a.total.toneladas),'Periodo de la maestra');
  }
  if(grupo==='Condiciones CRM'){
   const r=grupos[grupo]['Resumen alterno'];
   if(!r)return metric('Estado','Revisar','Condiciones del motor alterno');
   const get=(k:string)=>r[1][r[0].indexOf(k)];
   return metric('Volumen CRM',num(Number(get('toneladas')))+' t','Simulador alterno')+metric('Costo CRM',mm(Number(get('costo'))),'Periodo')+metric('Resultado CRM',mm(Number(get('margen'))),'Tarifa del simulador',Number(get('margen'))<0)+metric('Turno CRM',String(get('turno')),'Esquema alterno');
  }
  if(!q)return '';
  const v=scenario&&grupos.Simulaciones.Simulaciones.find((r:any[])=>r[0]===scenario);
  const costo=v?v[7]:q.costo,util=v?v[9]:q.utilidad,piso=v?v[11]:q.tarifa;
  return metric('Toneladas del periodo',num(v?v[5]:q.toneladas),num(v?v[6]:q.plazasTotales,0)+' plazas')+metric('Costo proyectado',mm(costo),'Incluye gastos generales')+metric('Utilidad de referencia',mm(util),'A tarifa del ingenio',util<0)+metric('Tarifa objetivo por t',typeof piso==='number'?'$'+num(piso):'Sin capacidad',num(q.entrada.meta*100)+' % de margen');
 }
 function layout(){
  const gs=Object.keys(grupos),hs=Object.keys(grupos[grupo]);
  const main=grupo==='Simulaciones',ctl=grupo.startsWith('Ejecución'),refs=grupo.includes('ZIP');
  const ids=[...new Set(datos().slice(1).map((r:any)=>r[datos()[0].indexOf('Frente')]).filter(Boolean))];
  const config={...supuestos14(),...extra.supuestos};
  const deps=Object.keys(titles).map(k=>'<label>'+esc(titles[k])+'<input type="number" min="0" id="cfg-'+k+'" step="any" style="width:116px" value="'+esc(config[k])+'"></label>').join('');
  const edit=grupo==='Personal y equipos';
  const multi=main||edit;
  if(main&&scenario)hs.push(verNomina);
  const etiquetas:Record<string,string>={'Simulaciones':'Resumen','Frentes simulados':'Frentes','Labores simuladas':'Labores',
    'Corte contratado simulado':'Corte por t','Personal simulado':'Personal','Equipos simulados':'Equipos',
    'Rutas simuladas':'Rutas','Pruebas de cierre':'Cierres',[verNomina]:'Sábana por persona'};
  root.innerHTML='<style>'+css14+'</style><section class="zone"><div class="cap"><div class="line apart"><div><div class="ey">CATE · 14 &nbsp; / &nbsp; Centro de datos</div><h2>'+esc(refs?'Referencia del CRM':grupo==='Maestra activa'?'Maestra del espacio':q?.entrada?.nombre||op.nombre||'Control de la operación')+'</h2></div><div class="line">'+(api.cerrar?button('close','Volver al proyecto'):'')+button('exportar','Excel completo','primary')+'</div></div><div class="sub">'+esc(refs?'Archivo de comparación · escenarios de ejemplo':scenario||op.nombre||'Presupuesto, alternativas y ejecución')+'</div><div class="metric">'+kpis()+'</div></div>'+
   '<div class="tabs">'+gs.map((s,i)=>button('g'+i,s,s===grupo?'sel':'')).join('')+'</div>'+
   '<div class="panel"><div class="line tool apart"><div class="line tool"><label>Consulta'+opt('hoja',hs,hoja)+'</label>'+
   (main?'<label>Escenario'+opt('caso',['Todos',...grupos.Simulaciones.Simulaciones.slice(1).map((r:any[])=>r[0])],scenario||'Todos')+'</label>':'')+
   (ids.length?'<label>Frente'+opt('front',['Todos',...ids],front||'Todos')+'</label>':'')+
   '<label>Buscar<input type="search" id="filtro" placeholder="Cargo, equipo, paquete…" value="'+esc(filtro)+'"></label></div><div class="line">'+button('filas','Excel filtrado','k')+button('reset','Limpiar')+'</div></div>'+
   (main?'<div class="line" style="margin-top:10px">'+hs.map((n,i)=>button(n===verNomina?'verNomina':'h'+i,etiquetas[n]||n,hoja===n?'sel':'')).join('')+'</div>':'')+
   (ctl?'<div class="line tool" style="margin-top:10px"><label>Desde<input type="date" id="desde" value="'+esc(desde)+'"></label><label>Hasta<input type="date" id="hasta" value="'+esc(hasta)+'"></label>'+button('range','Ver intervalo')+button('all','Periodo completo')+'</div>':'')+
   '<div class="note">'+esc(explicacion[hoja]||instrucciones[grupo])+'</div>'+
   (main&&scenario?'<div class="line"><span class="tbadge">'+esc(scenario)+'</span>'+button('nomina','Sábana de este escenario · Excel','k')+button('save','Guardar alternativa')+(api.elegir?button('apply','Llevar al formulario','go'):'')+button('unpin','Ver todas')+'</div>':'')+
   (grupo==='Condiciones CRM'?'<details open><summary>Simular una condición</summary><div class="line tool" style="margin-top:10px"><label>Variable'+opt('vari',[...CATALOGO_CONDICIONES],'precioGal')+'</label><label>Valor<input id="val" placeholder="Ej. 11500" style="width:126px"></label><label>Alcance'+opt('scope',['proyecto','municipio','cargo','equipo','labor','turno'],'proyecto')+'</label><label>Objetivo<input id="obj" placeholder="C2, Alzadora…" style="width:128px"></label><label>Frente<input id="fid" placeholder="F1" style="width:80px"></label><label>Unidad o labor<input id="unit" placeholder="alce, corte…" style="width:125px"></label>'+button('condition','Simular','go')+button('backrule','Deshacer última')+'</div><p class="small">Las reglas se evalúan en orden. Condiciones ingresadas · '+esc((extra.condiciones||[]).map((x:any)=>x.condicion+' = '+x.valor).join(' · ')||'Ninguna')+'</p></details>':'')+
   (edit?'<details><summary>Financiación, vida útil y existencias</summary><div class="line tool" style="margin:12px 0">'+deps+button('params','Recalcular','go')+'</div><div class="small">Supuestos editables. La vida útil se mide en horas y el plazo en meses. No se añaden cuotas a la maquinaria ya valorizada.</div></details>':'')+
   (edit&&api.elegir&&['Datos de campo','Cotizaciones'].includes(hoja)?'<p>'+button('use',hoja==='Cotizaciones'?'Aplicar cotizaciones al diseño':'Aplicar mediciones al diseño','go')+'</p>':'')+
   '<div id="msg" role="status"></div><div id="rows"></div></div>'+
   '<div class="panel"><div class="line apart"><div><h3>Versiones y datos de entrada</h3><span class="small">El respaldo JSON conserva las entradas y permite recalcular el detalle. El Excel contiene los resultados.</span></div><div class="line">'+(q?button('design','Guardar versión'):'')+button('json','Descargar respaldo')+button('abrir','Abrir respaldo')+'<input type="file" id="load" accept=".json"></div></div><div id="versiones" class="line" style="margin-top:9px">'+(op.guardados||[]).map((s:any,i:number)=>button('v'+i,(i+1)+' · '+s.nombre)).join('')+'</div>'+
   (api.plantilla?'<div class="line" style="margin-top:14px">'+button('template','Plantilla CRM del ZIP')+(q?button('templateq','Plantilla de este plan'):'')+button('import','Abrir maestra CRM')+'<input type="file" id="maestra" accept=".xlsx"><span class="small">Las 12 hojas incluyen cargos, contratos y movimientos. La importación abre una vista separada.</span></div>':'')+
   (op.modelo?'<div class="line" style="margin-top:12px">'+button('original','Ver resultados del espacio','k')+'</div>':'')+
   '</div></section>';
  $('filtro').oninput=()=>{filtro=$('filtro').value;pagina=0;rows();};
  $('hoja').onchange=()=>elegir(grupo,$('hoja').value);
  if($('caso'))$('caso').onchange=()=>{scenario=$('caso').value==='Todos'?'':$('caso').value;pagina=0;if(!scenario&&hoja===verNomina)hoja='Simulaciones';layout();};
  if($('front'))$('front').onchange=()=>{front=$('front').value==='Todos'?'':$('front').value;pagina=0;rows();};
  rows();
 }
 function filtradas(){
  const [h,...a]=datos(),fr=h.indexOf('Frente'),es=h.indexOf('Escenario');
  const clear=(x:any)=>String(x).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const buscar=clear(filtro.trim());
  const r=a.filter((x:any[])=>(!scenario||es<0||x[es]===scenario)&&(!front||fr<0||x[fr]===front)&&(!buscar||clear(x.join(' ')).includes(buscar)));
  if(sort>=0)r.sort((x:any[],y:any[])=>sign*(typeof x[sort]==='number'&&typeof y[sort]==='number'?x[sort]-y[sort]:String(x[sort]).localeCompare(String(y[sort]),'es',{numeric:true})));
  return r;
 }
 function campo(r:any[],col:number){
  if(grupo!=='Personal y equipos')return;
  let id=r[1],sect='',key='',tipo='text';
  if(hoja==='Plazas'&&r[6]!=='Por demanda'&&[9,10].includes(col)){sect='plazas';key=col===9?'documento':'nombre';}
  if(hoja==='Unidades'&&[5,6].includes(col)){sect='unidades';key=col===5?'serie':'tercero';}
  if(hoja==='Datos de campo'&&[4,5].includes(col)){sect='campo';id=r.slice(0,3).join(' · ');key=col===4?'valor':'soporte';tipo=col===4?'number':'text';}
  if(hoja==='Pedidos y mantenimiento'&&[13,14].includes(col)){sect='equipos';id=r.slice(0,2).join(' · ');key=col===13?'stock':'transito';tipo='number';}
  if(hoja==='Cotizaciones'&&(col===2||col===4&&Number(String(r[3]).slice(1))>=5)){sect=col===2?'proveedores':'precios';id=[r[0],r[1],r[3]].join(' · ');tipo=col===4?'number':'text';}
  if(hoja==='Cotizaciones'&&col===15&&r[16]){sect='basicos';id=[r[0],r[1],r[3]].join(' · ');tipo='number';}
  if(sect)return {sect,id,key,tipo};
 }
 function rows(){
  const h=datos()[0],ys=filtradas(),limit=24,count=Math.max(1,Math.ceil(ys.length/limit));
  pagina=Math.min(count-1,Math.max(0,pagina));
  const start=pagina*limit,subset=ys.slice(start,start+limit);
  const money=(x:string)=>x.includes('COP')||x.includes('Costo');
  $('rows').innerHTML='<div class="line apart" style="margin-top:12px"><b>'+esc(hoja)+' · '+num(ys.length,0)+' filas</b><span class="small">Ordená con los encabezados. Los valores exportados conservan la precisión del cálculo.</span></div><div class="table"><table><thead><tr>'+h.map((v:any,i:number)=>'<th>'+button('s'+i,v+(sort===i?sign===1?' ↑':' ↓':''))+'</th>').join('')+'</tr></thead><tbody>'+
   subset.map((r:any[],index:number)=>'<tr>'+r.map((x:any,i:number)=>{
    const input=campo(r,i);
    if(input){
     const {sect,id,key,tipo}=input;
     const value=key?extra[sect]?.[id]?.[key]:extra[sect]?.[id];
     return '<td><input aria-label="'+esc(h[i]+' '+id)+'" data-index="'+(start+index)+'" data-col="'+i+'" type="'+tipo+'" '+(tipo==='number'?'min="0" step="any"':'maxlength="160"')+' value="'+esc(value??'')+'" placeholder="'+esc(x??'')+'"></td>';
    }
    if(hoja==='Simulaciones'&&i===0)return '<td>'+button('d'+x,x,'link')+'</td>';
    if(hoja==='Datos de campo'&&i===2)x=vName[x]||x;
    return '<td class="'+(typeof x==='number'?'num ':'')+((typeof x==='number'&&x<0)||x==='Revisar'?'neg':'')+'">'+(typeof x==='number'?num(x,money(String(h[i]))?2:4):esc(x))+'</td>';
   }).join('')+'</tr>').join('')+'</tbody></table>'+(ys.length?'':'<div class="note">Sin registros para esta consulta.</div>')+'</div><div class="line apart">'+button('prev','← Anterior')+'<span class="nr">Página '+(pagina+1)+' de '+count+'</span>'+button('next','Siguiente →')+'</div>';
  $('rows').querySelector('[data-action=prev]').disabled=pagina===0;
  $('rows').querySelector('[data-action=next]').disabled=pagina>=count-1;
 }
 function seleccionado(){
  const variante=variantes14(q.entrada).find(v=>v.id===scenario);
  return variante?entrada14(q.entrada,variante):structuredClone(q.entrada);
 }
 function guardar(e:any,name:string){
  op.guardados??=[];
  const nuevo={nombre:name,entrada:structuredClone(e),extra:structuredClone(extra)};
  if(!op.guardados.some((x:any)=>JSON.stringify(x)===JSON.stringify(nuevo)))op.guardados.push(nuevo);
  save();actualizar();layout();msg('Versión guardada en esta sesión. Descargá el respaldo para llevarla a otro equipo.');
 }
 async function accion(opc:string){
  if(/^g\d+$/.test(opc))return elegir(Object.keys(grupos)[+opc.slice(1)]);
  if(opc==='verNomina'&&grupo==='Simulaciones'&&scenario)return elegir(grupo,verNomina);
  if(/^h\d+$/.test(opc))return elegir(grupo,Object.keys(grupos[grupo])[+opc.slice(1)]);
  if(/^s\d+$/.test(opc)){const i=+opc.slice(1);sign=sort===i?-sign:1;sort=i;pagina=0;return rows();}
  if(/^v\d+$/.test(opc)){const x=op.guardados[+opc.slice(1)];if(api.elegir)return api.elegir(x.entrada,x.extra);q=calcular13(x.entrada);extra=structuredClone(x.extra||{});actualizar();scenario='';return elegir('Simulaciones');}
  if(opc.startsWith('dT')){scenario=opc.slice(1);return elegir('Simulaciones','Frentes simulados');}
  if(opc==='prev'||opc==='next'){pagina+=opc==='next'?1:-1;rows();return;}
  if(opc==='reset'||opc==='unpin'){scenario='';return elegir(grupo,hoja);}
  if(opc==='original')return elegir('Maestra activa','Paquetes comparados');
  if(opc==='close')return api.cerrar?.();
  if(opc==='nomina'){
   const alt=calcular13(seleccionado());
   // Las identidades nominales del plan no se asignan automáticamente a escenarios alternativos.
   await api.excel(sabana14(alt,{proveedores:extra.proveedores},scenario));
   msg('Sábana del escenario generada para todos los frentes, sin asignaciones nominales.');return;
  }
  if(opc==='apply')return api.elegir(seleccionado(),extra);
  if(opc==='design')return guardar(q.entrada,q.entrada.nombre+' · '+q.entrada.t+' t/d');
  if(opc==='save')return guardar(seleccionado(),scenario);
  if(opc==='condition'||opc==='backrule'){
   extra.condiciones??=[];
   if(opc==='condition'){
    const valor=$('val').value.trim();
    if(!valor)throw Error('Ingresá un valor para la condición.');
    extra.condiciones.push({condicion:$('vari').value,valor:Number.isFinite(Number(valor))?Number(valor):valor,aplicarA:$('scope').value,objetivo:$('obj').value.trim()||undefined,frenteId:$('fid').value.trim()||undefined,unidad:$('unit').value.trim()||undefined});
   }else extra.condiciones.pop();
   actualizar();save();const rej=grupos[grupo]['Reglas rechazadas'];
   elegir(grupo,rej&&rej.length>1?'Reglas rechazadas':'Reglas aplicadas');return;
  }
  if(opc==='params'){
   const x:any={};for(const k of Object.keys(titles)){
    const raw=$('cfg-'+k).value;const v=Number(raw);
    if(!raw||!Number.isFinite(v)||v<0||(['inicial','residual'].includes(k)&&v>100)||(['vida','meses'].includes(k)&&v<1)||(k==='meses'&&(v>360||!Number.isInteger(v))))throw Error('Revisá '+titles[k]);
    x[k]=v;
   }
   extra.supuestos=x;actualizar();save();layout();msg('Cálculos de referencia actualizados. El presupuesto de operación conserva sus costos.');return;
  }
  if(opc==='use'){
   const e=structuredClone(q.entrada),variables:Record<string,string>={valor:'valorEquipo',galH:'diarioGalH',precioGal:'precioGal',preventivoH:'pmH',correctivoH:'correctivoH'};
   let n=0;
   for(const f of q.frentes)for(const x of f.equipos){
    const line=f.id+' · '+x.tipo;
    if(hoja==='Cotizaciones'){
     for(let j=5;j<=10;j++){
      const basico=extra.basicos?.[line+' · P'+j];
      if(basico!=null&&[5,9,10].includes(j)&&x.tipo!=='Vagón cañero'){
       const z=e.frentes[f.id]??={};z.equipos??={};z.equipos[x.tipo]??={};z.equipos[x.tipo]['salarioP'+j]=basico;n++;
      }
      const v=extra.precios?.[line+' · P'+j];
      if(v==null)continue;
      if(v<=0)throw Error('El precio debe ser positivo.');
      const z=e.frentes[f.id]??={};z.ofertas??={};z.ofertas[x.tipo]??={};z.ofertas[x.tipo][j]=v;n++;
     }
    }else for(const [k,name] of Object.entries(variables)){
     const v=extra.campo?.[line+' · '+k]?.valor;
     if(v==null)continue;
     const z=e.frentes[f.id]??={};z.equipos??={};z.equipos[x.tipo]??={};z.equipos[x.tipo][name]=v;n++;
    }
   }
   if(!n)throw Error('Ingresá por lo menos un valor aplicable antes de recalcular.');
   calcular13(e);return api.elegir(e,extra);
  }
  if(opc==='range'||opc==='all'){
   const d=opc==='range'?$('desde').value:'',h=opc==='range'?$('hasta').value:'';
   if(d&&h&&d>h)throw Error('La fecha inicial es posterior a la final.');
   desde=d;hasta=h;actualizar();return layout();
  }
  if(opc==='abrir')return $('load').click();
  if(opc==='import')return $('maestra').click();
  if(opc==='template'||opc==='templateq')return api.plantilla(opc==='templateq'?aCRM13({...q,datos14:{extra,guardados:op.guardados}}):referencia14().modelo);
  if(opc==='json'){descargar14({formato:'CATE-14',entrada:q?.entrada,extra,operacion:op});msg('Respaldo generado. Conservá el archivo en un lugar privado.');return;}
  if(opc==='exportar'||opc==='filas'){
   msg('Preparando las hojas de cálculo…');await new Promise(r=>setTimeout(r,10));
   const table=opc==='filas'?{[hoja]:[datos()[0],...filtradas()]}:unificar14(grupos);
   await api.excel(table);msg('Excel generado con '+Object.keys(table).length+' hojas.');return;
  }
 }
 async function cambio(el:HTMLInputElement){
  if(el.dataset.col!==undefined){
   const pos=+el.dataset.col,r=filtradas()[Number(el.dataset.index)],c=campo(r,pos);
   if(!c)return;const {id,key,sect,tipo}=c;
   const v=el.value.trim(),x=v===''?undefined:tipo==='number'?Number(v):v;
   if(typeof x==='number'&&(!Number.isFinite(x)||x<0||(sect==='precios'&&!x)||(sect==='campo'&&id.endsWith('vidaH')&&!x)))throw Error('Valor de entrada inválido');
   extra[sect]??={};
   if(key){extra[sect][id]??={};extra[sect][id][key]=x;}else extra[sect][id]=x;
   save();
   const box=$('rows').querySelector('.table'),left=box.scrollLeft,top=box.scrollTop;
   if(sect==='precios'){msg('Precio en edición. Usá Aplicar cotizaciones al diseño para recalcular el costo.');grupos['Personal y equipos']=detalle14(q,extra);return;}
   escenarioNomina='';grupos['Personal y equipos']=detalle14(q,extra);
   rows();const next=$('rows').querySelector('.table');next.scrollLeft=left;next.scrollTop=top;
   msg('Dato asociado al proyecto. Guardá una versión o descargá el respaldo.');return;
  }
  if(!el.files?.length)return;const file=el.files[0];el.value='';
  if(file.size>55*1024*1024)throw Error('Tamaño máximo de 55 MB.');
  if(el.id==='load'){
   const x=JSON.parse(await file.text());
   const nuevo=x.entrada||x.z?.proyecto13?.entrada||(x.meta?x:null);
   const next=nuevo?calcular13(nuevo):null;
   const src=x.formato==='CATE-14'?x.operacion||{}:x.z?{z:x.z,hist:x.hist,approved:x.approved}:{};
   if(!next&&!src.modelo)throw Error('Seleccioná un diseño CATE o un respaldo del centro de datos.');
   const g=vistas14(next,src,x.extra||{});
   aislado=true;q=next;grupos=g;extra=x.extra||{};op=src;desde=hasta=scenario='';elegir(Object.keys(grupos)[0]);msg('Respaldo abierto en una vista independiente. Los datos del espacio anterior se conservan.');
  }
  if(el.id==='maestra'){
   const aux=await api.importar(file);
   const next=aux.modelo.proyecto13?.entrada?calcular13(aux.modelo.proyecto13.entrada):null;
   const soporte=aux.modelo.proyecto13?.datos14||{};
   aux.guardados=soporte.guardados||[];
   const g=vistas14(next,aux,soporte.extra||{});
   aislado=true;op=aux;grupos=g;q=next;extra=soporte.extra||{};desde=hasta=scenario='';elegir('Maestra activa','Paquetes comparados');
   msg('Excel leído y modelos recalculados. '+(aux.avisos||[]).join(' '));
  }
 }
 const click=(event:Event)=>{
  const t=(event.target as HTMLElement).closest('button[data-action]') as HTMLButtonElement;
  if(t){event.stopPropagation();t.disabled=true;accion(t.dataset.action!).catch(e=>msg(e.message)).finally(()=>t.disabled=false);}
 };
 const change=(event:Event)=>{cambio(event.target as HTMLInputElement).catch(e=>msg(e.message));};
 root.addEventListener('click',click);root.addEventListener('change',change);
 layout();
 return ()=>{root.removeEventListener('click',click);root.removeEventListener('change',change);root.replaceChildren();};
}
