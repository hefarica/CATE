import { configuracion14, personal14 } from './sabana14';
import { especialistas14 } from './demanda14';
import { baseApoyo14 } from './jornal14';

// Las plazas son equivalentes de cobertura del proyecto. Un servicio de taller
// puede distribuirse entre varias personas y no genera una plaza por equipo.
const areas=['Administración y supervisión','Corte y alce','Cadeneo y transporte','Apoyo de campo','Taller'];
const rama:Record<string,number>={C4:0,C11:0,C12:0,C2:1,C5:1,C5T:1,C6:1,C16:1,C7:2,C8:2,C9:2,C10:2,C1:3,C3:3,C13:4,C14:4,C15:4};
const escapar=(x:unknown)=>String(x??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const precio=new Intl.NumberFormat('es-CO',{minimumFractionDigits:0,maximumFractionDigits:2});
const millon=new Intl.NumberFormat('es-CO',{minimumFractionDigits:2,maximumFractionDigits:2});
const cop=(n:number|null)=>n==null?'—':'$'+precio.format(n);
const mm=(n:number)=>'$'+millon.format(n/1e6)+' MM';
const num=(n:number|null)=>n==null?'—':precio.format(n);
const suma=(a:any[],k:string)=>a.reduce((s,p)=>s+(p[k]??0),0);

export const estiloOrganigrama14=`
.organigrama14{margin:16px 0;padding:clamp(11px,2vw,20px);font-variant-numeric:tabular-nums;color:#173d2e;border:1px solid #c8d7c5;background:#fffef9;border-radius:10px}
.organigrama14 .org14-raiz{background:#164634;color:#fff;border-radius:8px;padding:13px 15px;margin-top:14px;display:flex;gap:8px;justify-content:space-between;flex-wrap:wrap}
.organigrama14 .org14-raiz b{color:#ffdf9e}
.organigrama14 .org14-area{position:relative;margin-left:10px;padding:15px 0 0 18px;border-left:2px solid #b8ccb8;min-width:0}
.organigrama14 .org14-area:before{content:'';position:absolute;left:0;top:32px;width:18px;height:2px;background:#b8ccb8}
.organigrama14 .org14-rama{display:flex;gap:6px 15px;justify-content:space-between;flex-wrap:wrap;padding:8px 12px;border-radius:6px;background:#ecf2e8;color:#1c4c32;font-size:13px}
.organigrama14 .org14-rama b{font-weight:700}
.organigrama14 details{margin:0;border:0;border-bottom:1px solid #d7e0d4}
.organigrama14 details>summary{padding:9px 7px 9px 12px;line-height:1.45;font-size:13px;font-weight:600}
.organigrama14 summary>.org14-res{display:inline-grid;width:calc(100% - 22px);vertical-align:top;grid-template-columns:minmax(150px,1.6fr) minmax(110px,1.1fr) minmax(90px,1fr) 120px;align-items:center;gap:4px 12px;overflow-wrap:anywhere}
.organigrama14 .org14-res small{display:block;font-size:11px;font-weight:450;color:#4e6456}
.organigrama14 .org14-res>span:last-child{text-align:right}
.organigrama14 .org14-ficha{padding:8px 5px;max-width:100%;min-width:0}
.organigrama14 .org14-ficha .scroller{max-height:400px;padding:0;margin:7px 0}
.organigrama14 .org14-ficha th{position:sticky;top:0;z-index:2}
.organigrama14 .org14-ficha th:first-child{z-index:3;min-width:105px}
.organigrama14 .org14-ficha td,.organigrama14 .org14-ficha th{font-size:12px;padding:7px 10px}
.organigrama14 .org14-ficha td:first-child{max-width:185px;white-space:normal;overflow-wrap:anywhere}
.organigrama14 .org14-ficha td:first-child small{display:block;font-size:11px;font-weight:400}
.organigrama14 p{margin:7px 0;font-size:12px;color:#475e50;line-height:1.5}
.organigrama14 .org14-cierre{margin-top:16px;border-top:1px solid #c5d4c1;padding-top:9px}
@media(max-width:960px){.organigrama14 summary>.org14-res{grid-template-columns:1fr 1fr}.organigrama14 .org14-res>span:nth-child(2){text-align:right}.organigrama14 .org14-area{margin-left:2px;padding-left:9px}.organigrama14 .org14-area:before{width:9px}}
@media print{.organigrama14 .org14-ficha .scroller{overflow:visible;max-height:none}.organigrama14 summary,.organigrama14 tr{break-inside:avoid}}
`;

function plazasFrente(f:any,base:any){
 const dotacion=new Map<string,any>(f.personal.map((p:any)=>[p.cargoId,p]));
 return base.lineas.map((r:any)=>{
  const p=dotacion.get(r.key),porT=r.key==='C5T';
  const vinculo=r.tipo==='Propio'?'Propio':r.tipo==='Incluido'?'Incluido':porT?'Contratado por t':
   p?.tercerizado?'Tercerizado':p?.porServicio||p?.porDemanda?'Por jornal':'Operador contratado';
  const fuente=r.tipo==='Propio'?r.fuenteBasico:porT?'Se paga por tonelada':r.fuenteBasico||'Referencia del cargo';
  return {...r,area:areas[rama[r.key]??3],vinculo,fuenteBasico:fuente,servicioTecnico:false,
   motriz:['C2','C6','C7','C9'].includes(r.key),activos:p?.activosDia,
   puestos:p?.puestos??f.flota.corteros,turnos:p?.turnos??1,
   dias:p?.porServicio?p.diasFacturados:r.tipo==='Propio'?f.guardia.pagados:f.guardia.dias,
   cobertura:porT?'Equivalente por producción':r.cobertura};
 });
}

const rubros=['basico','auxilio','nocturno','festivo','extras','aportes','prestaciones','vacaciones','dotacion'];
const encabezadoRubros='|Básico del período COP|Auxilio COP|Nocturno COP|Descanso y festivo COP|Extras COP|Aportes COP|Prestaciones COP|Vacaciones COP|Dotación COP';
function plazasAdministracion(f:any,extra:any){
 const filas:any[]=[];
 for(const [j,a] of (f.administracion||[]).entries()){
  if(!a.cantidad)continue;
  const propio=a.vinculo==='Propio',incluido=a.vinculo==='Incluido';
  const key=a.id||'ADM'+(j+1);
  for(let i=1;i<=a.cantidad;i++){
   const plaza=f.id+'-'+key+'-'+String(i).padStart(3,'0');
   const total=a.costo/a.cantidad;
   filas.push({frente:f.id,area:areas[0],plaza,key,cargo:a.nombre,puesto:i,puestos:a.cantidad,
    nombre:extra.plazas?.[plaza]?.nombre||'',tipo:propio?'Propio':incluido?'Incluido':'Tercero',
    cuenta:propio?'Nómina administrativa':incluido?'Incluido en gastos generales':a.vinculo==='Jornal'?'Jornal por turno':'Tercerizado · días de nómina',
    vinculo:a.vinculo==='Jornal'?'Por jornal':a.vinculo,proveedor:a.proveedor||'',labor:'Administración',
    cobertura:incluido?'Gastos generales':propio?'Planta':a.vinculo==='Jornal'?'Por demanda':'Días de nómina',
    salario:a.salario||null,fuenteBasico:a.fuente||(propio?'Básico del cargo':'Referencia del cargo'),turnos:1,
    jornales:propio||incluido?null:a.dias,horas:incluido?null:(a.horas||0)*f.guardia.dias,
    ...propio&&a.detalle?Object.fromEntries(rubros.map(k=>[k,(a.detalle[k]??0)/a.cantidad])):{},
    dias:a.dias,bloque:a.horas?a.horas+' h':'Administración',tarifa:propio?a.salario:incluido?null:a.tarifa,
    unidad:propio?'COP/mes':incluido?'En GG':'COP/jornal',cantidad:propio?a.dias/30:incluido?null:a.dias,
    servicioTecnico:false,total,propia:propio?total:0,contrato:propio?0:total,retenido:0});
  }
 }
 return filas;
}

function serviciosTaller(plan:any,f:any,extra:any){
 const e=configuracion14(plan.entrada,f.id);
 const demanda=especialistas14(f,plan.per).filter(z=>z.unidades>0&&(z.hh>0||z.adicional>0))
  .map(z=>!z.hh&&z.adicional>0?{...z,id:'OT',nombre:'Taller sin desglose'}:z);
 const filas=demanda.filter(z=>z.vinculo!=='Taller propio').map((z,i)=>{
  const base=z.id==='OT'?null:baseApoyo14(e,z.id),incluido=z.vinculo==='Incluido';
  // Si se cotizó una hora de máquina, la tarifa por hora técnica es un reparto
  // del gasto contractual. El valor guía del oficio se conserva como referencia.
  const precioEfectivo=z.hh?z.adicional/z.hh:null;
  return {frente:f.id,area:areas[4],key:z.id,plaza:f.id+'-OT-'+z.id+'-'+String(i+1).padStart(3,'0'),
   cargo:z.nombre,servicioTecnico:true,nombre:'',tipo:incluido?'Incluido':'Tercero',
   vinculo:incluido?'Incluido':'Taller contratado',cuenta:z.fuente,
   proveedor:extra.proveedores?.[f.id+' · '+z.tipo+' · '+z.paquete]||'',
   labor:'Mantenimiento',equipo:z.tipo,paquete:z.paquete,horas:z.hh,horasPM:z.hPM,horasCorrectivo:z.hCorr,
   cobertura:z.vinculo,salario:base?Math.max(base.salario,plan.per.smmlv):null,fuenteBasico:base?'Referencia de taller':'Sin desglose',
   tarifa:incluido?z.tarifa:precioEfectivo,unidad:incluido?'Guía COP/h':'Equivalente COP/h',cantidad:z.hh,
   costoIncluido:incluido?z.incluido:null,propia:0,retenido:0,contrato:z.adicional,total:z.adicional,
   bloque:base?'Por rutina y horas':'Por hora máquina'};
 });
 return {filas,demanda};
}

function tablaEquipo(titulo:string,cabecera:string,cuerpo:string){
 return '<div class="scroller" tabindex="0" role="region" aria-label="'+escapar(titulo)+'">'+
  '<table aria-label="'+escapar(titulo)+'"><thead><tr>'+cabecera.split('|').map(c=>'<th scope="col">'+c+'</th>').join('')+
  '</tr></thead><tbody>'+cuerpo+'</tbody></table></div>';
}
function filaHTML(r:any){
 const cargo=r.servicioTecnico?r.equipo:r.plaza;
 const persona=r.nombre||r.proveedor||(r.servicioTecnico?'Servicio por horas':r.tipo==='Propio'?'Sin nombre asignado':'Cobertura contratada');
 const plan=r.grupo?' · G'+r.grupo:'';
 const ref=[r.paquete,r.ref||r.equipo,r.serie].filter(Boolean).join(' · ');
 const desglose=r.tipo==='Propio'?rubros.map(k=>cop(r[k])):[cop(r.costoIncluido)];
 return '<tr class="'+(r.servicioTecnico?'org14-servicio':'org14-plaza')+'"><td>'+escapar(cargo)+'<small>'+escapar(persona)+'</small></td>'+
  [r.bloque,r.cobertura+plan,cop(r.total),cop(r.salario),r.fuenteBasico,
   cop(r.tarifa),r.unidad,num(r.cantidad),num(r.dias),num(r.horas),num(r.he),cop(r.retenido),ref,r.proveedor,...desglose]
  .map(v=>'<td>'+escapar(v||'—')+'</td>').join('')+'</tr>';
}
function fichaCargo(filas:any[]){
 const r=filas[0],t=filas.length;
 const h=r.servicioTecnico,nomina=r.tipo==='Propio',inc=r.tipo==='Incluido';
 const cantidad=h?num(suma(filas,'horas'))+' h técnicas':t+(t===1?' plaza':' plazas')+(r.motriz?' de cobertura':'');
 const base=h?'Por equipo':r.key==='C5T'?'Corte por volumen':r.puestos+' por turno · '+r.turnos+(r.turnos===1?' turno':' turnos')+(r.motriz?' · '+r.activos+' al día':'');
 const extra=nomina?encabezadoRubros:'|Referencia incluida COP';
 const valor=suma(filas,'total'),salario=r.salario==null?(r.key==='C5T'?'Pago por tonelada':'Sin básico informado'):cop(r.salario)+'/mes';
 const explicacion=r.key==='OT'?'Servicio cobrado por hora de máquina sin reparto de horas por oficio.':h?'El taller se presupuesta por horas de oficio. Cada fila corresponde a una máquina o clase de equipo.':
  r.key==='C5T'?'Los puestos expresan la capacidad de la cuadrilla. Su costo se reparte según la tarifa por tonelada.':
  nomina?'El costo por plaza distribuye la nómina, los recargos y las cargas del cargo entre la planta, incluidos sus relevos.':
  r.vinculo==='Por jornal'||r.vinculo==='Tercerizado'?num(r.dias)+' días facturados por puesto. La cobertura puede prestarla una persona distinta en cada fecha.':
  inc&&r.unidad==='En GG'?'El gasto ya forma parte de los gastos generales del frente.':
  inc?'El valor de referencia explica la mano de obra dentro del paquete. Solo se suma la nómina que se conserva.':
  'Las horas del operador externo se liquidan por uso de la máquina. La cobertura muestra el personal de referencia.';
 return '<details class="org14-cargo"><summary><span class="org14-res">'+
  '<span>'+escapar(r.cargo)+'<small>'+escapar(r.cuenta)+'</small></span><span>'+escapar(cantidad)+'<small>'+escapar(base)+'</small></span>'+
  '<span>'+escapar(salario)+'<small>'+(nomina?'Básico':r.key==='C5T'?cop(r.tarifa)+'/t':'Básico de referencia')+'</small></span>'+
  '<span>'+(inc&&!valor?'Incluido':mm(valor))+'<small>'+escapar(r.vinculo)+'</small></span></span></summary>'+
  '<div class="org14-ficha"><p>'+explicacion+'</p>'+tablaEquipo(r.cargo+' · '+r.vinculo,
  (h?'Equipo':'Plaza')+'|Esquema|Cobertura|Costo período COP|Básico mensual COP|Fuente básico|Tarifa COP|Unidad|Unidades de cobro|Días base|h de cobertura|h extra|Retenido incluido COP|Paquete y activo|Proveedor'+extra,
  filas.map(filaHTML).join(''))+'</div></details>';
}

function hojaOrg(filas:any[]){
 const h=('Frente|Área|Cargo|Clase de fila|ID|Nombre registrado|Vínculo|Cómo se paga|Labor|Esquema|Cobertura|Grupo|Puesto|Días de referencia|Jornales|Horas cubiertas|Horas extra|Salario o básico guía COP/mes|Fuente básico|Tarifa COP|Unidad|Unidades de cobro|Nómina propia COP|Servicio separado COP|Nómina retenida COP|Costo asignado COP|Incluido de referencia COP, informativo|Paquete|Equipo|Ref. activo|Proveedor|Horas preventivas|Horas correctivas'+encabezadoRubros).split('|');
 return [h,...filas.map(r=>[r.frente,r.area,r.cargo,r.servicioTecnico?'Horas de taller':'Plaza',r.plaza,r.nombre,r.vinculo,
  r.cuenta,r.labor,r.bloque,r.cobertura,r.grupo,r.puesto,r.dias,r.jornales,r.horas,r.he,r.salario,r.fuenteBasico,
  r.tarifa,r.unidad,r.cantidad,r.propia,r.contrato,r.retenido,r.total,r.costoIncluido,r.paquete,r.equipo,r.ref,r.proveedor,r.horasPM,r.horasCorrectivo,...rubros.map(k=>r.tipo==='Propio'?r[k]:null)].map(x=>x??''))];
}

export function organigrama14(plan:any,f:any,extra:any={}){
 const base=personal14(f,extra),admin=plazasAdministracion(f,extra),taller=serviciosTaller(plan,f,extra);
 const plazas=[...plazasFrente(f,base),...admin],filas=[...plazas,...taller.filas];
 const cant=(k:string)=>plazas.filter(r=>r.tipo===k).length;
 const propios=cant('Propio'),externos=cant('Tercero'),incluidos=cant('Incluido');
 // El cargo de taller contratado se reclasifica DESDE el costo del equipo.
 // Los importes de referencia de los servicios integrales se excluyen de la suma.
 const total=suma(filas,'total'),nomina=suma(filas,'propia'),servicios=suma(filas,'contrato'),retenido=suma(filas,'retenido');
 const transporte=f.transportePersonal?.costo??0;
 const movilidad=f.transportePersonal?.modo==='Apoyo'?'relevos con supervisión y apoyo, sin cobro adicional':f.transportePersonal?.pendiente?'transporte de personal por cotizar':f.transportePersonal?.modo==='Incluido'?'transporte de personal incluido':cop(transporte)+' de transporte de personal';
 const otros=base.fueraPersonal-suma(admin,'total')-suma(taller.filas,'total')-transporte;
 const diferencia=f.costo-(total+otros+transporte+base.gg);
 if(!Number.isFinite(diferencia)||Math.abs(diferencia)>.01||Math.abs(nomina+servicios+retenido-total)>.01)
  throw Error('Revisá el costo del organigrama de '+f.id+'.');
 const ramas=areas.map(area=>{
  const items=filas.filter(p=>p.area===area);
  const cargos=new Map<string,any[]>();
  for(const r of items){
   const k=[r.key,r.cuenta,r.vinculo,r.servicioTecnico].join('|');
   if(!cargos.has(k))cargos.set(k,[]);
   cargos.get(k)!.push(r);
  }
  return {area,items,cargos:[...cargos.values()],total:suma(items,'total')};
 });
 const mec=taller.demanda.length?'<details><summary>Horas de taller por máquina y oficio · '+num(suma(taller.demanda,'hh'))+' h</summary>'+
  '<div class="org14-ficha"><p>Las horas propias distribuyen la nómina de taller. Los contratos integrales cubren la referencia incluida. El cobro externo ya figura en el costo asignado.</p>'+
  tablaEquipo('Demanda técnica','Equipo|Oficio|Paquete|Vínculo|Rutinas|h preventivas|h correctivas|Total h|Propio asignado COP|Cobro externo COP|Incluido estimado COP',
  taller.demanda.map(z=>'<tr>'+[z.tipo,z.nombre,z.paquete,z.vinculo,z.eventos,num(z.hPM),num(z.hCorr),num(z.hh),cop(z.fijoEquipo),cop(z.adicional),cop(z.incluido)].map(v=>'<td>'+escapar(v)+'</td>').join('')+'</tr>').join(''))+'</div></details>':'';
 const partes=ramas.map((b,i)=>{
  if(!b.items.length&&i!==0&&!(i===4&&mec))return '';
  const notas=i===0&&!admin.length?'<p>Sin plantilla administrativa adicional desglosada. Los gastos generales ascienden a '+cop(base.gg)+'. Configurá los cargos en Transporte y administración.</p>':'';
  return '<div class="org14-area"><div class="org14-rama"><b>'+b.area+'</b><span>'+mm(b.total)+' asignados</span></div>'+
    notas+b.cargos.map(fichaCargo).join('')+(i===4?mec:'')+'</div>';
 }).join('');
 const html='<div class="organigrama14" role="region" aria-label="Organigrama y plantilla de '+escapar(f.id)+'">'+
  '<div class="row split"><h3>Organigrama y plantilla · '+escapar(f.id)+'</h3><span class="badge">'+mm(total)+' en personal y servicios</span></div>'+
  '<p>Abrí cada cargo para ver sus plazas, salarios, horas, tarifas y costos en COP. Los vínculos externos indican cobertura y pueden cambiar de persona.</p>'+
  '<div class="org14-raiz"><strong>'+escapar(f.id)+' · '+escapar(f.modo)+' · '+num(f.t)+' t/día</strong><span><b>'+propios+'</b> plazas propias · <b>'+externos+'</b> contratadas · <b>'+incluidos+'</b> incluidas</span></div>'+
  partes+'<div class="org14-cierre"><p><b>Conciliación del frente</b> · '+cop(total)+' de personal y servicios + '+cop(otros)+' de equipos y movilidad de taller + '+movilidad+' + '+cop(base.gg)+' de gastos generales = <b>'+cop(f.costo)+'</b>.</p>'+
  '<p>El valor asignado reúne nómina propia, servicios cobrados aparte y nómina retenida. Los básicos del proveedor sirven de referencia. El taller por demanda se expresa en horas, sin crear personas adicionales.</p></div></div>';
 return {html,filas,tabla:hojaOrg(filas),plazas,propios,externos,incluidos,total,nomina,servicios,retenido,otros,transporte,gg:base.gg,diferencia:Math.round(diferencia*100)/100||0,demanda:taller.demanda};
}
