/**
 * node scripts/portable.mjs ./CATE-CRM-V12.html ./CATE-CRM-V14.html
 * Solo requiere Node 24. Extrae los tipos de los módulos locales sin importar
 * dependencias externas. El generador falla si la plantilla pierde sus anclajes.
 */
import { readFileSync, writeFileSync, realpathSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { stripTypeScriptTypes } from 'node:module';
import { Script } from 'node:vm';

const [origen, destino] = process.argv.slice(2);
if (!origen || !destino || resolve(origen)===resolve(destino) ||
  (existsSync(destino) && realpathSync(destino)===realpathSync(origen))) {
  throw Error('Indicá la plantilla V12 y un archivo de salida diferente.');
}
let html=readFileSync(origen,'utf8').replaceAll('\r\n','\n');
function editar(ancla, nuevo) {
  if (html.split(ancla).length!==2) throw Error('Anclaje ausente o no único en V12: '+ancla.slice(0,84));
  html=html.replace(ancla,()=>nuevo);
}
function modulo(nombre) {
  const ref=nombre.startsWith("fuente");
  const archivo=ref?'./fuente/'+nombre.slice(6)+'.ts':nombre==='excel14'?'../client/src/lib/cate/excel.ts':'../shared/cate/'+nombre+'.ts';
  const ruta=new URL(archivo,import.meta.url);
  let js=stripTypeScriptTypes(readFileSync(ruta,'utf8'),{mode:'transform'});
  if(ref)js=js.replaceAll('"./paquetes"','"./fuentepaquetes"');
  js=js.replaceAll('../../scripts/fuente/','./fuente').replaceAll('@shared/cate/','./');
  if(nombre==='excel14')js=js.replace(/^import \* as XLSX from ["']xlsx["'];?/m,()=>`const XLSX={
   SSF:{parse_date_code(n){const d=new Date(Date.UTC(1899,11,30)+n*864e5);return{y:d.getUTCFullYear(),m:d.getUTCMonth()+1,d:d.getUTCDate()}}},
   utils:{book_new(){return {Sheets:{}}},sheet_to_json(a){return a},aoa_to_sheet(a){a["!ref"]="A1";return a},encode_range(){return "A1"},book_append_sheet(w,s,n){w.Sheets[n]=s}}
  };`);
  const simbolos=[];
  js=js.replace(/^import\s*\{([^}]+)\}\s*from\s*['"]\.\/(\w+)['"];?/gm,(_,vars,ruta)=>
      'const {'+vars.replace(/\s+as\s+/g,':')+'}=modulos.'+ruta+';');
  js=js.replace(/^export ((?:async )?(?:function|const|let|var|class))\s+([\w$]+)/gm,
    (_,tipo,variable)=>{simbolos.push(variable);return tipo+' '+variable});
  if (/^\s*(?:import|export)\s+/m.test(js)) throw Error('Módulo no compatible: '+nombre);
  if (nombre==='panel13' && !simbolos.includes('montar13')) throw Error('Falta montar13() en panel13.ts.');
  return 'modulos.'+nombre+'=(()=>{\n'+js+'\nreturn {'+simbolos.join(',')+'};\n})();';
}
// Congelar las claves de la sábana. Los valores de las celdas siguen siendo
// numéricos a precisión completa. El formato muestra pesos con dos decimales.
editar('const widths=[];let data=',`const staff=['Balance diario','Traslados diarios','Flota por jornada','Cobertura de transporte','Flota del frente','Campo y despacho','Demanda de campo','Despacho de flota','Contraste de transporte','Flota cañera','Comparar trenes','Decisión de trenes','Trenes por origen','Alternativas de vagones','Alternativas de flota','Cambio en ingenio','Presupuesto de trenes','Rutas de transporte','Jornadas de transporte','Viajes del plan','Viajes a plena capacidad','Conjuntos','Composiciones','Catálogo','ACPM por escenario','Ciclo por ruta','Control de integrales','Servicios por viaje','Vías y sentidos','Capacidad del tren','Operadores de flota','Consumo y mantenimiento','Programación de rutinas','Plantilla por puesto','Tarifas por rubro','Cierre por tarifa','Rutas de personal','Modalidades y turnos','Planta administrativa','Facturación de apoyos','Sábana de personal','Resumen de personal','Vínculos de apoyo','Jornales por franja','Detalle de planta','Operadores integrales','Detalle dentro del paquete','Del salario al jornal','Criterios de nómina','Guardavías 8 y 12 h','Rubros guardavías','Jornales del mes','Costo por franja','Decisión de apoyos','Opciones de apoyo','Rubros de apoyo','Jornales por demanda','Control de jornales','Precios documentados','Un puesto por turno','Calendario de turnos','Jornadas 12 h','Jornadas 8 h','Horas valorizadas','Demanda mensual','Equipos y operadores','Taller por oficio','Personal de taller','Personal del escenario'].includes(name);
   const widths=[];let data=`);
editar('(j===0?1:0)',"(j===0?1:staff&&t==='n'&&(/COP|^Tarifa$|^% |medias?|Margen|promedio|^HE medias/i.test(rows[0][k])||!Number.isInteger(v))?2:0)");
editar('<cellXfs count="2">','<cellXfs count="3">');
editar('</cellXfs>', '<xf numFmtId="4" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs>');
editar('<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>',`<pane '+(staff?'xSplit="2" ySplit="1" topLeftCell="C2" activePane="bottomRight"':'ySplit="1" topLeftCell="A2" activePane="bottomLeft"')+' state="frozen"/>`);
editar('</sheetData></worksheet>',`</sheetData>'+(staff&&rows.length>1?'<autoFilter ref="A1:'+letras(rows[0].length)+rows.length+'"/>':'')+'</worksheet>`);
const modulos=['seed','ubicacion','espacio14','corte14','fletes14','ciclo14','trenes14','campoV11','despacho14','proyectoTrenes14','flota13','paquete13','calendario14','jornadas13','jornal14','guardavias14','vistaVial14','demanda14','seleccion13','movilidad14','balance14','diseno13','vistaCiclo14','sabana14','organigrama14','estructura14','relevos14','export13','puente13','paquetes','engine','plan','proyecto','fuentepaquetes','fuenteengine','fuenteseed','archivo14','control14','integral14','ampliado14','casos14','datos14','interfaz14','excel14','vistaTrenes14','vistaPropuesta14','panel13'];
const lote=modulos.map(modulo).join('\n').replace(/<\/script/gi,'<\\/script');

editar('<title>CATE 12 · Control de cosecha</title>','<title>CATE 14 · Planeación y control de cosecha</title>');
editar('CATE <small>12</small>','CATE <small>14</small>');
editar('<nav id="nav">','<div id="proyectos13"><button id="datos14" class="nav"><b>▦</b>Simulaciones y datos</button><button type="button" class="nav" id="nuevo13"><b>✦</b>Nuevo proyecto</button><button type="button" class="nav" id="reanudar13" hidden><b>↺</b>Reabrir diseño</button></div><nav id="nav">');
editar('<header class="row between">','<header id="zona12" class="row between">');
editar('<div id="panel"></div>','<div id="panel13"></div><div id="panel"></div>');
editar('</style></head>',`
#proyectos13{margin-top:17px}#proyectos13 .nav{border:1px solid #689069}
#proyectos13 .nav.on{border-color:#f4c879;background:#2b543c}
aside nav{margin-top:11px;padding-top:11px}#panel13{min-width:0}
#panel13[hidden]{display:none!important}
@media(max-width:960px){#proyectos13{display:flex;gap:6px;margin-top:10px}#proyectos13 button{width:auto;flex-grow:1}}
</style></head>`);
editar("const KEY='cate-piloto-v12.3'","const KEY='cate-piloto-v14.0'");
editar('CATE · Maestra 12','CATE · Maestra 14');
editar('CATE-Vacia-V12.xlsx','CATE-Vacia-V14.xlsx');
editar('CATE-Maestra-V12.xlsx','CATE-Maestra-V14.xlsx');
// Dos turnos al día para 12/24, con tres grupos. Cada persona descansa según
// un calendario que se valida por separado antes de aceptar cualquier planta.
editar('ts=f.turnos, shift=div(24,ts)','ts=f.turnos, grupos=ts===2&&f.rotacion13==="12/24"?3:ts, shift=div(24,ts)');
editar('function crearTransporte(parametros){return null}', 'function crearTransporte(parametros){return cate13.transporteDiario13(parametros)}');
editar('route,daily,cycle,km,viajesDia,viajesPeriodo,horasRuta,rutasDiarias:', 'route,daily:vial14?div(viajesDia,disponibles):daily,cycle:vial14?div(sum(motor.rutas,r=>r.ciclo*r.viajes),viajesDia):cycle,km,viajesDia,viajesPeriodo,horasRuta,rutasDiarias:');
// El cuadro editable reutiliza el mismo ciclo segmentado del generador.
editar('frente.rutas.map(({nombre,km,tDia})=>({nombre,km,tDia})),vagones:', 'frente.rutas.map(({nombre,km,tDia,vial,comun14})=>({nombre,km,tDia,vial,comun14})),ciclos:frente.ciclos,vagones:');
editar('Math.floor(vagones/(perfil?.vagones||1))','Math.max(0,Math.floor(vagones/(perfil?.vagones||1))-(mismaRuta?(perfil?.ciclos?.propuesta?.campo||0)+(perfil?.ciclos?.propuesta?.ingenio||0):0))');
editar('crearTransporte({recorridos,horasUtiles:', 'crearTransporte({recorridos,dias:days,horasUtiles:');
editar("int(r.tractos),int(r.viajes,f.ciclo==='Continuo'?2:0)", "r.comun14?'Compartida':int(r.tractos),int(r.viajes,r.comun14||f.ciclo==='Continuo'?2:0)");
editar('const route=!valido?0:motor?', `const vial14=mismaRuta&&perfil?.ciclos&&motor;
 if(perfil?.ciclos&&!vial14)add('La ruta cambió. Revisá los tramos en el diseño antes de aprobar.');
 const route=!valido?0:motor?`);
editar('cap[2],cap[3],cap[4]);','cap[2],vial14?route:cap[3],vial14?route:cap[4]);');
editar('const perfil=perfilTransporte(z,f);\n const mismaRuta=','const mismaRuta=');
editar('const cap=gr.map(arr=>sum(arr,e=>e.unidades*e.tph*h*eff));',`const perfil=perfilTransporte(z,f), campos=perfil?.campos??[];
 const campo=e=>campos.find(x=>x.tipo===e.clase||x.tipo==='Tractor cadeneo'&&e.clase==='Tractor')?.campo.ajuste;
 const ritmo=e=>campo(e)?e.tph*(campo(e).eficiencia??p.eficiencia):e.tph*eff;
 const ventana=e=>{const c=campo(e);return c?Math.min(h,c.netas??(c.horas??h)*(c.uso??p.uso)*(c.disponible??p.disponibilidad)):h};
 const cap=gr.map(arr=>sum(arr,e=>e.unidades*ritmo(e)*ventana(e)));`);
editar('rateH=e.tph*eff;', 'rateH=ritmo(e);');
editar('const hours=Math.max(div(ton,rateH),j===3?horasRuta:0);',`const hours=vial14&&j===3?horasRuta:vial14&&j===4?(despacho?.horasVagon!=null?despacho.horasVagon*days:horasRuta*perfil.vagones):Math.max(div(ton,rateH),j===3?horasRuta:0);
 const usoRuta=j===3?despacho?.usoRuta:null, horasUso=usoRuta?.hMotor??hours;
 const galones=usoRuta?.galones??(e.galHora*hours);`);
editar('e.galHora*e.precioGal*hours,maint=', 'galones*e.precioGal,maint=');
editar('e.preventivo+e.correctivo)*hours;', 'e.preventivo+e.correctivo)*horasUso;');
editar('const other=bundled?0:e.otros*hours,fix=machineFixed+retained+staff+reserve,variable=vendor+fuel+maint+other+hired;',
  'const patio=j===4?despacho?.recargosTren:null,other=(bundled?0:e.otros*hours)+(patio?.variable||0),fix=machineFixed+retained+staff+reserve+(patio?.fijo||0),variable=vendor+fuel+maint+other+hired;');
editar('relief:need-base,hours,machineFixed', 'relief:need-base,hours,horasUso,galones,machineFixed');
// Al optimizar con una copia, conservar las rutas y los cargos del frente copiado.
editar('const mix=simulate(alternate,f);','const mix=simulate(alternate,alternate.Frentes.find(r=>r.id===f.id)??f);');
editar('movilidad:frente.movilidad||0,cargos,taller};',`movilidad:frente.movilidad||0,cargos,taller,
   traslado:frente.transportePersonal,administracion:frente.administracion,campos:frente.equipos.filter(x=>x.campo).map(({tipo,campo})=>({tipo,campo})),
   tramos:frente.flete&&frente.flete.criterio!=='Lineal'?{tabla:frente.flete.tabla,criterio:frente.flete.criterio,tarifa:frente.flete.activa,modo:frente.modo}:null};`);
editar("const i=fees||def('Ingenios'),rates=",`const i=fees||def('Ingenios');
 const plantaCorte=perfil?.cargos?.some(c=>c.id==='C5'&&fr('Apoyos').some(a=>a.cargo===c.nombre&&a.puestos>0));
 const servicioCorte=plantaCorte?0:f.destajo*x*t;
 if(plantaCorte&&x&&f.destajo>0)add('Hay corteros en planta. Se excluyó el destajo. Reabrí el diseño para cambiar el vínculo.');
 let flete=i.flete+km*i.fleteKm;
 const tramos=perfil?.tramos;
 if(tramos&&Math.abs(tramos.tarifa-flete)<1e-6&&(!mismaRuta||tramos.tabla==='Modal'&&tramos.modo!==(x===1?'Manual':'Mecanizado'))){
   add('Ruta o modalidad modificada. Reabrí el diseño para validar los rangos antes de aprobar.');
   const modo=x===1?'Manual':'Mecanizado';
   try{
    const filas=recorridos.map(r=>({...r,tServidas:r.tDia}));
    flete=cate13.fletes14({fleteCalculo:tramos.criterio,fleteTabla:tramos.tabla,dias:days,modo},filas,0,0).activa;
   }catch{flete=0;add('No se pudo verificar el tramo del flete.');}
 }
 const rates=`);
editar('const movilidad=perfil?.movilidad||0;', `const movilidad=perfil?.movilidad||0;
 const relevo=perfil?.traslado, admin=perfil?.administracion||[];
 if(relevo){
  const u=relevo.modo;
  const viajes=u==='Referencia'?days*2*ts:u==='Trayecto'?days*2*ts*relevo.vehiculos:
   u==='Extra'?days*2*Math.max(ts-2,0)*relevo.vehiculos:u==='Cambio'?days*ts*relevo.vehiculos:0;
  const costoAdm=sum(admin,a=>a.costo*div(a.vinculo==='Jornal'?days:p.pagados,a.dias));
  const activas=x>0?[0,1,2,3]:[0,2,3];
  for(const k of activas)table[k].fixed+=(viajes*relevo.precio+costoAdm)/activas.length;
  if(relevo.pendiente)add('Falta cotizar el transporte de personal.');
  if(ts===3&&(relevo.politica==='DosCambios'||relevo.pendiente))add('Tres cambios solo para comparación.');
 }`);
editar('i.flete+km*i.fleteKm,0];','flete,0];');
editar('variable:j===0?f.destajo*x*t:0','variable:j===0?servicioCorte:0');
editar('return {f,t,limit,q,days,route,','return {f,t,limit,q,days,servicioCorte,flete,route,');
editar('const base=j===4?0:u*ts,legal=', 'const base=j===4?0:u*grupos,legal=');
editar('const base=fix?spots:spots*ts;', 'const base=fix?spots:spots*(guard?ts:grupos);');
editar('const leave=[2,4,5,8,10].includes(n)', 'const leave=(n===9&&e.operadorEnCanon===1)||[2,4,5,8,10].includes(n)');
editar('if(cover[n]<p.cobertura)', 'if((n===9&&e.operadorEnCanon===1?3:cover[n])<p.cobertura)');
editar('cov:cover[n]','cov:n===9&&e.operadorEnCanon===1?3:cover[n]');
editar("externo:a.externo}));","externo:a.externo,facturaNomina:!!a.tercerizado}));");
editar("const cargo=perfil?.cargos?.find(c=>c.nombre===a.cargo);", "");
editar("const monthly=guard?0:count*",`const cargo=perfil?.cargos?.find(c=>c.nombre===a.cargo);
 const porJornal=cargo?.externo&&['C3','C16','C10'].includes(cargo.id)&&a.jornal>0;
 const monthly=guard?0:porJornal?count*diasServicio*a.jornal:count*`);
editar("guard||cargo?.id==='C16'&&cargo.externo","!facturaNomina&&(guard||['C3','C16','C10'].includes(cargo?.id)&&cargo.externo)");
editar('const shifts=guard?base*a.diasJornal:0;', `const facturaNomina=perfil?.cargos?.find(c=>c.nombre===a.cargo)?.facturaNomina??a.facturaNomina;
 const diasServicio=facturaNomina?p.pagados:days;
 const shifts=guard?base*diasServicio:0;`);
editar('!a.puestos||!a.diasJornal||a.diasJornal>days||a.jornal<','!a.puestos||!Number.isInteger(a.puestos)||!days||a.jornal<');
editar('Guardavías usa jornales por demanda.', 'Guardavías por jornal se factura por días activos. Tercerizado se factura por días de nómina. La cobertura diaria es de 24 h. El cálculo usa dos turnos de 12 horas o tres turnos de 8 horas por puesto. La rotación 12/24 emplea tres grupos para dos turnos diarios.');
editar("const value=data()[k][i][j],ty=kind(k,j),atts=",`
 if(k==='Apoyos'&&j==='diasJornal')return data()[k][i].facturaNomina?int(data().Periodo[0].pagados)+' · nómina':data()[k][i].base==='Guardavías'||data()[k][i].jornal>0?int(data().Periodo[0].dias)+' · activos':'—';
 const value=data()[k][i][j],ty=kind(k,j),atts=`);
editar("diasJornal:'Días de cruce'","diasJornal:'Días facturados · auto'");
editar('function plantilla(data){',`function plantilla(data){
 data=clone(data);ajustarJornales13(data);`);
editar("if(z.origen)out.origen=String(z.origen);",`if(z.origen)out.origen=String(z.origen);
 if(z.proyecto13?.entrada){out.proyecto13=cate13.calcular13(z.proyecto13.entrada);out.proyecto13.datos14=z.proyecto13.datos14||{}}
 for(const [i,f] of out.Frentes.entries()){
  if(z.Frentes[i].rotacion13==="12/24"&&f.turnos===2)f.rotacion13="12/24";
 }
 ajustarJornales13(out);`);
editar('function persist(){try{localStorage.setItem(', 'function persist(){ajustarJornales13(data());try{localStorage.setItem(');
editar("const old=item[col];item[col]=v;",`const old=item[col];item[col]=v;
 if(k==='Frentes'&&col==='turnos'&&old!==v)item.rotacion13=v===3?'3x8':'2x12';`);
editar('s+=note(a.warn.length?',`if(a.servicioCorte>0)s+=note('<b>Corte tercerizado</b> · '+money(f.destajo)+'/t ponderada · '+money(a.servicioCorte)+' antes de gastos generales. El servicio está incluido una sola vez en el variable de Corte.');
 if(perfilTransporte(data(),f)?.tramos)s+=note('<b>Flete de referencia</b> · '+money(a.flete)+'/t · '+money(a.flete*a.t)+' por el período. Reabrí el diseño para ver los tramos municipales.');
 s+=note(a.warn.length?`);
editar('spaces.map(s=>s.name),index','spaces.map(cate13.espacios.tituloEspacio14),index');
editar("esc(space().name)+' &nbsp; / &nbsp; '","esc(cate13.espacios.tituloEspacio14(space()))+' &nbsp; / &nbsp; '");
editar('function draw(keep=false){',`function draw(keep=false){
 $('panel13').hidden=true;
 $('zona12').hidden=$('panel').hidden=false;
 $('nuevo13').className=$('reanudar13').className='nav';
 $('reanudar13').hidden=!data().proyecto13?.entrada;
 $('ws').title=cate13.espacios.tituloEspacio14(space());`);
editar("const html=[summary,master",`const previo13=data().proyecto13;
 const ficha13=previo13&&page===0?'<h2>Diseño guardado · V13</h2>'+kpi([['Toneladas',int(previo13.toneladas,1)+' t',int(previo13.servidas,1)+' t/d'],['Costo estimado · MM',mm(previo13.costo),'Propuesta inicial'],['Tarifa objetivo',money(previo13.tarifa)+'/t','Margen '+pct(previo13.entrada.meta)],['Resultado objetivo · MM',mm(previo13.utilidadMeta),'Sujeto a negociación']])+note('Esta propuesta se conserva al editar la maestra. La simulación calcula viajes diarios por origen y toma la tarifa de referencia del diseño. Para editar el corte o los tramos de flete, reabrí el diseño. '+button('reabrir13','Reabrir diseño')):'';
 const html=ficha13+[summary,master`);
editar("if(op==='go'){page=+k;",`if(op==='reabrir13')return abrir13(true);
 if(op==='go'){page=+k;`);
editar('\ndraw();\n\n</script>',`
const cate13=(()=>{
 const modulos=Object.create(null);
 ${lote}
 return Object.freeze({xlsx:modulos.excel14,espacios:modulos.espacio14,fletes14:modulos.fletes14.fletes14,transporteDiario13:modulos.flota13.transporteDiario13,base:modulos.seed.modeloBase,montar13:modulos.panel13.montar13,aLocal13:modulos.puente13.aLocal13,calcular13:modulos.diseno13.calcular13,tablas13:modulos.export13.tablas13});
})();
function ajustarJornales13(z) {
 for(const a of z.Apoyos){
   const puesto=z.proyecto13?.frentes?.find(f=>f.id===a.frente)?.personal?.find(p=>p.nombre===a.cargo);
   if(puesto?.tercerizado)a.facturaNomina=true;
   else if(puesto)delete a.facturaNomina;
   a.diasJornal=a.facturaNomina?z.Periodo[0].pagados:(a.base==='Guardavías'||a.jornal>0?z.Periodo[0].dias:0);
 }
 return z;
}
function abrir13(reabrir=false,verCentro=false) {
 const zona=$('panel13'),target=document.createElement('div');
 zona.replaceChildren(target);zona.hidden=false;
 $('panel').hidden=$('zona12').hidden=true;
 $('nuevo13').className=reabrir?'nav':'nav on';
 $('reanudar13').className=reabrir?'nav on':'nav';
 document.querySelectorAll('#nav .on').forEach(b=>b.classList.remove('on'));
 let original=space();
 const entrada=reabrir?clone(data().proyecto13.entrada):undefined;
 cate13.montar13(target,{
  entrada,verCentro,
  espacio(){return {...cate13.espacios.infoEspacio14(original),original};},
  vistaNombre(nombre){
   if(original!==space())return;
   const select=$('ws'),opt=select.options[index],actual=cate13.espacios.tituloEspacio14(original);
   if(opt){opt.textContent=nombre&&actual!==nombre?'Borrador · '+nombre:actual;select.title=opt.textContent;}
  },
  copiaAnterior(){const a=original.anterior;if(a)download(new Blob([JSON.stringify({entrada:a.entrada,...a.datos14,maestra:a.maestra})],{type:'application/json'}),'CATE-Diseno-anterior.json');},
  extra:reabrir?data().proyecto13.datos14?.extra:{},
  operacion:reabrir?{nombre:space().name,z:data(),hist:space().hist,approved:space().approved,guardados:data().proyecto13.datos14?.guardados||[]}:undefined,
  cambios(extra,guardados){
   if(reabrir&&original===space()&&data().proyecto13){data().proyecto13.datos14=clone({extra,guardados});persist();}
  },
  async plantilla(m){
   const tablas=cate13.xlsx.crearPlantillaExcel(m).Sheets;
   download(await crearLibro(tablas),'CATE-Maestra-CRM-V14.xlsx');
  },
  async importar(file){
   const hojas=await leerLibro(await file.arrayBuffer());
   const base=cate13.base();
   if(!hojas.Frentes||!hojas.Cargos||!hojas.Ingenios||!hojas.Equipos||!hojas.Mix||!hojas.Distancias||!hojas.Periodo)throw Error('Usá la plantilla CRM con sus siete hojas maestras.');
   const x=cate13.xlsx.parseImportacionExcel({Sheets:hojas},{...base,frentes:[],cargos:[],ingenios:[],equipos:[],distancias:[],mix:[]});
   if(x.errores.length)throw Error(x.errores.slice(0,4).map(r=>r.hoja+' '+r.fila+' · '+r.mensaje).join(' / '));
   if(!x.modelo.frentes.length)throw Error('Faltan los frentes en la maestra.');
   return {nombre:file.name,modelo:x.modelo,tablas:x.tablas,avisos:x.advertencias,hojasOriginales:hojas};
  },
  async excel(tables){
   const book=await crearLibro(tables);
   download(book,tables['Flota cañera','Comparar trenes','Decisión de trenes']?'CATE-Tarifa-Trenes-Caneros.xlsx':tables['Sábana de personal']&&tables['Resumen de personal']&&!tables.Decisión?'CATE-Personal-V14.xlsx':'CATE-Proyecto-V14.xlsx');
  },
  guardar(plan,reemplazar,lugar){
   if(original!==space()||lugar?.original!==space())throw Error('Cambió el espacio activo. Volvé a abrir el diseño.');
   if(!reemplazar&&spaces.length>=200)throw Error('Se alcanzó el máximo de espacios. Podés actualizar el actual.');
   const next=ajustarJornales13(cate13.aLocal13(plan,fresh()));
   next.proyecto13.datos14=plan.datos14;
   const destino=state(plan.entrada.nombre,next);
   if(reemplazar){
    spaces[index]=cate13.espacios.reemplazo14(original,destino);
    switchTo(index);
   }else start(destino);
   original=space();reabrir=true;
   persist();draw();
   zona.hidden=false;$('zona12').hidden=$('panel').hidden=true;$('reanudar13').className='nav on';
   document.querySelectorAll('#nav .on').forEach(b=>b.classList.remove('on'));
   if(!memory)say('Diseño actualizado. Revisá la programación antes de aprobar el presupuesto.');
   return {operacion:{nombre:original.name,z:data(),hist:original.hist,approved:original.approved,guardados:plan.datos14.guardados}};
  }
 });
 window.scrollTo(0,0);
}
$('datos14').onclick=()=>abrir13(!!data().proyecto13?.entrada,true);
$('nuevo13').onclick=()=>abrir13(false);
$('reanudar13').onclick=()=>abrir13(true);
draw();
abrir13(!!data().proyecto13?.entrada);

</script>`);
editar("JSON.parse(localStorage.getItem(KEY))","JSON.parse(localStorage.getItem(KEY)||localStorage.getItem('cate-piloto-v13.0'))");

editar("if(k==='Entrada'){o.hora='06:00';o.tarifa=f?simulate(data(),f).rate:0}", "if(k==='Entrada'){o.hora='06:00';const presupuesto=data().proyecto13?.frentes?.find(r=>r.id===f?.id);o.tarifa=presupuesto?.referencia??(f?simulate(data(),f).rate:0)}");
editar("if(op==='reabrir13')return abrir13(true);","if(op==='reabrir13')return abrir13(true);if(op==='control14')return abrir13(true,'Ejecución');");
editar("const html=ficha13+[summary,master", "const caja14=previo13?note('Diseño original · '+esc(previo13.entrada.nombre)+' '+button('control14','Presupuesto y ejecución del diseño')+' El simulador clásico conserva su propia configuración.') : '';const html=caja14+ficha13+[summary,master");
editar('function readBackup(obj){',`function readBackup(obj){
 if(obj.formato==='CATE-14'){
  const plan=obj.entrada?cate13.calcular13(obj.entrada):null;
  const z=obj.operacion?.z||(plan?cate13.aLocal13(plan,fresh()):null);
  if(!z)throw Error("Para abrir la maestra del CRM usá Simulaciones y datos.");
  if(plan){z.proyecto13=plan;z.proyecto13.datos14={extra:obj.extra||{},guardados:obj.operacion?.guardados||[]};}
  obj={name:obj.operacion?.nombre||plan?.entrada?.nombre,z,hist:obj.operacion?.hist||[],approved:obj.operacion?.approved||{}};
 }`);
const script=html.split('<script>')[1].split('</script>')[0];
new Script(script,{filename:'CATE-CRM-V14.html'});
writeFileSync(destino,html);
console.log('CATE V14 generado en '+destino+' ('+Buffer.byteLength(html)+' bytes)');
