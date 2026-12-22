import { compararApoyo14 } from './guardavias14';

// La vista también se utiliza en el comparativo autónomo sin datos del proyecto.
export const estiloVial14=`
.via-cate{background:#fffef9;border:1px solid #ccd8ca;border-radius:12px;padding:clamp(10px,2vw,22px);color:#193c2e;line-height:1.45;min-width:0;margin:14px 0;font-size:14px;font-variant-numeric:tabular-nums}
.via-cate .via-top{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px}
.via-cate h3{font-size:19px;line-height:1.25;margin:0;letter-spacing:-.4px;color:#193c2e}
.via-top span{background:#e8f0e4;border-radius:6px;color:#21593c;padding:5px 10px;font-weight:700;font-size:12px}
.via-cate p{margin:7px 0;font-size:13px;line-height:1.5;color:#45594d}
.via-cate .via-filas{margin:16px 0;display:grid;gap:6px}
.via-cate .via-fila{display:grid;grid-template-columns:minmax(145px,1.1fr) minmax(125px,1fr) 2.1fr minmax(118px,.95fr);align-items:center;gap:12px;padding:7px 10px;border-radius:6px;background:#f3f4ee}
.via-cate .via-fila small{font-size:12px;color:#405748}
.via-cate .via-fila strong{text-align:right;color:#1b4231;white-space:nowrap}
.via-cate .via-fila i{height:10px;border-radius:2px;background:#7a9683;display:block}
.via-cate .via-fila.externo i{background:#29744e}
.via-cate .via-fila.largo i{background:#c77b2c}
.via-cate .via-lectura{background:#edf4ea;padding:11px 13px;border-left:3px solid #328356;line-height:1.5}
.via-cate .via-nota{color:#7b4515;padding:6px 0}
.via-cate details{background:transparent;border:0;border-top:1px solid #d9e1d6;margin:10px 0 0;border-radius:0}
.via-cate details>summary{font-weight:700;cursor:pointer;font-size:14px;padding:12px 0 5px;background:transparent;color:#173e2c}
.via-cate details>div.via-tabla{border:1px solid #d9e1d6;padding:0;overflow:auto;max-width:100%;margin:9px 0;border-radius:6px}
.via-cate .via-tabla table{font-size:12px;width:100%;border-collapse:separate;border-spacing:0;min-width:620px}
.via-cate .via-tabla td,.via-cate .via-tabla th{padding:7px 9px;border:0;border-bottom:1px solid #e3e9df;text-align:right;white-space:nowrap;background:#fffef9}
.via-cate .via-tabla tr>*:first-child{position:sticky;left:0;text-align:left;z-index:1}
.via-cate .via-tabla th,.via-cate .via-tabla .via-suma td{background:#e7efe3;font-weight:700;color:#1f5638}
.via-cate .via-tabla .via-total td{background:#184931;font-weight:700;color:white}
@media(max-width:730px){.via-cate .via-fila{grid-template-columns:1fr auto;gap:3px}.via-cate .via-fila i{grid-column:1 / -1;grid-row:3;height:6px}.via-cate .via-fila strong{grid-column:2;grid-row:1 / 3}.via-cate .via-fila small{grid-column:1}.via-cate{font-size:13px}}
@media print{.via-cate details>div.via-tabla{overflow:visible}.via-cate .via-tabla table{min-width:0;font-size:9px}.via-cate .via-tabla td,.via-cate .via-tabla th{padding:4px}.via-cate tr,.via-cate .via-fila{break-inside:avoid}}
`;

export function vistaVial14(e:any,abrir=false,id:'C1'|'C3'|'C16'|'C10'='C1',puestos=e.guardas||e.minimo){
 const v=compararApoyo14(e,id,puestos),z=v.alternativas;
 const [pl8,ct8,pl12,ct12]=z;
 const num=(a:number,f=0)=>a.toLocaleString('es-CO',{minimumFractionDigits:f,maximumFractionDigits:f});
 const cop=(a:number,f=0)=>'$'+num(a,f),pct=(a:number)=>num(a*100,2)+' %';
 const html=(t:string)=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 const maxi=Math.max(...z.map(x=>x.costo),1);
 const lectura=(pl:typeof pl8,ct:typeof ct8)=>{
  const h=ct.g.hTurno,ahorro=pl.costo-ct.costo;
  const precio=!ct.g.jornalApto?'Revisá el precio ofrecido antes de contratar.':
   Math.abs(ahorro)<.005?'Ambas alternativas cuestan lo mismo.':
    '<b>'+(ahorro>0?'Contratista':'Propio')+'</b> cuesta <b>'+cop(Math.abs(ahorro))+' menos</b> en el período.';
  return '<p><b>'+h+' h</b> · '+precio+' Equilibrio por jornal <b>'+cop(pl.costo/ct.mes.jornales,2)+'</b>.'+(h===12?' Validá los relevos.':'')+'</p>';
 };
 const largo=['12x24','2x12'].includes(e.turno),precio=largo?lectura(pl12,ct12)+lectura(pl8,ct8):lectura(pl8,ct8)+lectura(pl12,ct12);
 const nomina=z.map(a=>a.g.tercerizado?'Tercerizado':a.g.externo?'Contratista':'Propio');
 const cols=['Concepto',...z.map((r,i)=>nomina[i]+' '+r.g.hTurno+' h')];
 const tabla=(enc:string[],filas:string[][])=>'<div class="via-tabla"><table><thead><tr>'+enc.map(t=>'<th>'+html(t)+'</th>').join('')+'</tr></thead><tbody>'+filas.map(r=>'<tr class="'+(r[0]==='Costo directo'?'via-total':r[0].startsWith('Total ')?'via-suma':'')+'">'+r.map(t=>'<td>'+html(t)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
 const linea=(t:string,f:(r:typeof pl8)=>number,k=0)=>[t,...z.map(r=>cop(f(r),k))];
 const conceptos=Object.keys(pl8.desglose).map(k=>linea(k,r=>r.desglose[k],2));
 const b8=ct8.g.hTurno-(e.ord8Apoyo??8),b12=ct12.g.hTurno-(e.ord12Apoyo??7);
 const detalle=tabla(cols,[
  ['Planta con relevos',...z.map(r=>r.g.tercerizado?'Días de nómina':r.g.externo?'Por demanda':num(r.g.plantilla)+' personas')],
  ['Turnos cubiertos',...z.map(r=>num(r.g.jornales))],
  ['Días facturados',...z.map(r=>r.g.externo?num(r.mes.diasFacturados):'—')],
  ['Jornales facturados',...z.map(r=>r.g.externo?num(r.mes.jornales):'—')],
  ['De ellos, sin actividad',...z.map(r=>r.g.externo?num(r.mes.jornalesSinActividad):'—')],
  ['Horas extra simuladas',...z.map(r=>num(r.g.externo?r.g.jornales*(r.g.hTurno===12?b12:b8):r.g.extraHorasPlan))],
  ...conceptos,linea('Costo directo',r=>r.costo,2),linea('Gastos generales · '+pct(v.per.ggPct),r=>r.gg,2),
  linea('Total con generales',r=>r.total,2),linea('Directo por día activo',r=>r.porDia,2),
  linea('Directo por puesto · período',r=>r.porPuesto,2),linea('Directo por hora cubierta',r=>r.hora,2),
  linea('Directo por jornal equivalente',r=>r.jornal,2)]);
 const tipoElegido=({C1:e.pago,C3:e.vinculoAyu,C10:e.vinculoDes,C16:e.vinculoRec})[id];
 const marca=tipoElegido==='Propio'?0:tipoElegido==='Tercero'||tipoElegido==='Tercerizado'?1:-1;
 const elegido=marca===-1||!e.turno||e.turno==='Auto'?null:z[(largo?2:0)+marca].mes;
 const mensual=tabla(['Vínculo','Jornales','Ponderado COP','Total directo COP','Día o mañana','Tarde','Noche'],z.map((x,i)=>{
   const tarifa=(k:string)=>{
    const a=x.mes.franjas.find(f=>f.id.startsWith(k));return a?num(a.cantidad)+' × '+cop(a.medio,2):'—';
   };
   return [nomina[i]+' · '+x.g.hTurno+' h',num(x.mes.jornales),cop(x.mes.medio,2),cop(x.mes.total),tarifa('D'),tarifa('T'),tarifa('N')];
 }));
 const calendario=tabla(['Opción','Franja','Hábiles','Festivos','Mixtos','Promedio COP','Total COP'],
   z.flatMap((x,i)=>x.mes.franjas.map(a=>[nomina[i]+' '+x.g.hTurno+' h',a.nombre,num(a.habiles,2),num(a.festivos,2),num(a.mixtos,2),cop(a.medio,2),cop(a.total,2)])));
 const franjas=tabla(['Franja','Turnos','Hábil','Festivo completo','Promedio','Período','Fuente'],
  v.franjas.map(f=>[f.turno,num(f.cantidad),cop(f.ord),cop(f.fest),cop(f.valor,2),cop(f.costo,2),f.origen]));
 const equipos=(q:typeof pl8)=>num(q.g.base)+' de base + '+num(q.g.reserva)+' de reserva + '+num(q.g.relevos)+' de relevo';

 return '<div class="via-cate"><div class="via-top"><h3>'+v.cargo+' · propio o contratista</h3><span>'+num(v.puestos)+' puestos × 24 h × '+num(v.dias)+' días = '+num(v.horas)+' h</span></div>'+
  '<p>Básico mensual de planta <b>'+cop(v.basePlanta)+'</b> · Base del servicio <b>'+cop(v.baseServicio)+'</b> · Utilidad sobre costo '+(v.detallado?pct(v.utilidad):'del esquema anterior')+'.</p>'+
  '<h4>Jornales del mes · '+(v.per.calCATE?html(v.per.calCATE.mes):'promedio de descanso y festivos '+pct(v.per.pctDominicalFestivo))+'</h4>'+
  '<p>Cantidad × valor promedio de cada franja. En planta se distribuyen el básico, las cargas y los relevos de '+num(v.pagados)+' días pagados y se asignan las extras y los recargos según el horario. '+(ct8.g.tercerizado?'Tercerizado · se facturan '+num(v.pagados)+' días de nómina al promedio por franja.':'Por jornal · se facturan los '+num(v.dias)+' días activos. Los demás cuestan $0.')+'</p>'+
  (elegido?'<p class="via-lectura"><b>'+elegido.tipo+' · '+elegido.horas+' h · '+num(elegido.jornales)+' jornales</b> · '+cop(elegido.medio,2)+' en promedio · <b>'+cop(elegido.total)+' al mes</b></p>':'')+
  mensual+'<details data-via="mes"><summary>Jornales hábiles, festivos y mixtos por modalidad</summary>'+
  '<p>12 h · 06–18 y 18–06. 8 h · 06–14, 14–22 y 22–06. Un turno que cambia de condición a medianoche se cuenta una vez. El ponderado equivale a la suma de los costos de las franjas dividida por los turnos cubiertos.</p>'+calendario+'</details>'+
  '<div class="via-filas">'+z.map((r,i)=>'<div class="via-fila '+(r.g.hTurno===12?'largo':r.g.externo?'externo':'')+'"><b>'+nomina[i]+' · '+r.g.hTurno+' h</b><small>'+(r.g.externo?num(r.mes.jornales)+' jornales':num(r.g.plantilla)+' personas')+'</small><i style="width:'+(100*r.costo/maxi).toFixed(3)+'%"></i><strong>'+cop(r.costo)+'</strong></div>').join('')+'</div>'+
  '<div class="via-lectura">'+precio+'</div>'+
  '<p>Costos directos en COP. '+(ct8.g.jornalCotizado&&ct12.g.jornalCotizado?'Precios de servicio registrados.':'Los precios faltantes se estiman desde el básico. Validá la oferta del proveedor.')+' El umbral supone que se puede evitar el costo completo de planta.</p>'+
  '<p class="via-nota">La tarifa de 12 h contempla '+b12+' horas extra por franja. Exigí un esquema de relevos para la cobertura. '+(b8?'En 8 h se considera una hora extra por turno.':'El turno de 8 h se calcula sin extras.')+'</p>'+
  '<details data-via="componentes"'+(abrir?' open':'')+'><summary>Desglose de costos y relevos</summary>'+
  '<p>Planta de '+v.pagados+' días pagados · Semana pico de '+v.pico+' días. En 8 h se presupuestan '+equipos(pl8)+'. En 12 h, '+equipos(pl12)+'.</p>'+
  '<p>El servicio externo se descompone para explicar su precio. Si se cotizó, el ajuste reemplaza la estimación y solo se suma el precio final.</p>'+detalle+
  '<p>La hora extra incluye la hora base. El recargo de descanso se detalla aparte. El servicio se redondea al peso superior por franja antes de ponderar. Los gastos generales se muestran una sola vez.</p></details>'+
  '<details data-via="precios"><summary>Contratista · tarifa y cantidad por franja</summary>'+
  '<p>'+(v.per.calCATE?'Calendario de '+html(e.mesJornal)+' con los días elegidos.':'Promedio de descanso obligatorio o festivo de '+pct(v.per.pctDominicalFestivo)+'.')+' En cada franja se cubren '+v.puestos+' puestos durante '+v.dias+' días.</p>'+franjas+'</details></div>';
}
