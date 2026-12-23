import { especialistas14, especialidades14 } from './demanda14';

// Es una lectura del plan calculado. La tarifa de cada labor conserva el mismo
// volumen, el mismo reparto de taller y el mismo redondeo del motor.
type Valor = number | string;
type Partida = {
  grupo:string; rubro:string; forma:string; cop:number; guia?:number;
  cantidad?:number; unidad?:string; precio?:number; pm?:number; corr?:number;
};
const esc = (x:unknown)=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
const fmt = new Intl.NumberFormat('es-CO',{minimumFractionDigits:2,maximumFractionDigits:2});
const n = (v?:number)=>v==null?'—':fmt.format(v);
const mm = (v:number)=>n(v/1e6);
const suma = (xs:Partida[],grupo?:string)=>xs.reduce((a,r)=>a+(!grupo||grupo===r.grupo?r.cop:0),0);
const cuadro = (nombre:string,campos:string,datos:Valor[][])=>
  '<div class="scroller" tabindex="0" role="region" aria-label="'+esc(nombre)+'"><table><thead><tr>'+
  campos.split('|').map(h=>'<th scope="col">'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+
  datos.map(f=>'<tr>'+f.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const aviso = (s:string)=>'<p class="minor">'+esc(s)+'</p>';
const nombres = ['Apoyos y corte','Operadores','Técnicos','Máquina y paquete','Mantenimiento','Combustible','Otros de equipo','Ruta de personal','Administración','Gastos generales'];
const [apoyo,operador,tecnico,maquina,mtto,diesel,otros,ruta,admin,gg]=nombres;
const asignacion:Record<string,string>={C16:'Alce',C5:'Corte',C12:'Corte',C10:'Transporte'};
const modoCargo = (p:any)=>p.tercerizado?'Tercerizado por nómina':p.porDemanda?'Jornal por demanda':p.externo?'Contratista':'Propio';

export const estiloEstructura14=`
.estructura14{margin:18px 0 12px;min-width:0;max-width:100%;font-variant-numeric:tabular-nums}
.estructura14 p{margin:7px 0;line-height:1.5}
.estructura14 details{margin-top:8px;border:1px solid var(--edge);border-radius:9px;overflow:hidden;min-width:0}
.estructura14 details>summary{font-size:13px;padding:12px 14px;overflow-wrap:anywhere}
.estructura14 details>div{min-width:0;padding:4px 13px 12px}
.estructura14 .scroller{max-width:100%;margin:8px 0 10px;padding:0}
.estructura14 .scroller td,.estructura14 .scroller th{padding:8px 9px;font-size:12px;white-space:nowrap}
.estructura14 .scroller th{white-space:normal}
.estructura14 .scroller td:first-child{max-width:min(185px,35vw);white-space:normal;overflow-wrap:anywhere}
.estructura14> .scroller td:nth-child(5){font-weight:700;color:#17432f;background:#e9f2e4}
.estructura14>.scroller tr:last-child td{font-weight:700;color:#17432f;background:#e9f2e4}
.estructura14 details .scroller td:nth-child(2){font-weight:650}
.estructura14 h4{margin:16px 0 6px;font-size:14px;line-height:1.4}
@media(max-width:580px){.estructura14 details>div{padding:3px 7px 10px}.estructura14 .scroller td,.estructura14 .scroller th{font-size:11px;padding:7px}}
`;

export function estructura14(plan:any,f:any,extra:any={}){
  const {per,entrada}=plan;
  const t=f.toneladas, porT=(x:number)=>t>0?x/t:undefined;
  const meta=entrada.meta;
  const activas=f.labores.filter((l:any)=>l.activa);
  const oficios=especialistas14(f,per);
  const horasInternas=f.equipos.reduce((s:number,e:any)=>s+e.paq.horasTecnico,0);
  const filas:Valor[][]=[['Frente','Labor','Equipo','Paquete','Componente','Concepto','Vínculo o base','Cantidad','Unidad','Precio o guía COP/unidad','Costo periodo COP','Costo COP/t','Guía informativa COP (no sumar)','Horas PM','Horas correctivo','Proveedor del equipo']];
  const resumen:Valor[][]=[['Frente','Labor','Estado','Toneladas','Costo periodo COP','Costo COP/t','Tarifa de referencia COP/t','Tarifa mínima COP/t','Brecha COP/t','Resultado a referencia COP',...nombres.map(x=>x+' COP')]];
  const vista:Valor[][]=[], detalle:string[]=[], acumulado=nombres.map(()=>0);
  let diferencia=0, total=0;
  const conciliar=(a:number,b:number)=>{
    const dif=Math.abs(a-b);
    diferencia=Number.isFinite(dif)?Math.max(diferencia,dif):Infinity;
  };
  for(const l of f.labores){
    const etiqueta=String(l.labor);
    const partidas:Partida[]=[];
    let contenido='';
    function bloque(titulo:string,items:Partida[],eq?:any){
      if(!items.length)return;
      const proveedor=eq?extra.proveedores?.[f.id+' · '+eq.tipo+' · P'+eq.paq.numero]||'':'';
      const datos:Valor[][]=[];
      for(const z of items){
        partidas.push(z);
        filas.push([f.id,etiqueta,eq?.tipo??'',eq?'P'+eq.paq.numero:'',z.grupo,z.rubro,z.forma,
          z.cantidad??'',z.unidad??'',z.precio??'',z.cop,porT(z.cop)??'',z.guia??'',z.pm??'',z.corr??'',proveedor]);
        datos.push([z.rubro,z.forma.startsWith('Incluido')?'Incluido':n(z.cop),n(porT(z.cop)),n(z.guia),z.forma,z.cantidad==null?'—':n(z.cantidad)+' '+z.unidad,n(z.precio),n(z.pm),n(z.corr)]);
      }
      const costo=suma(items);
      const title=titulo+' · $'+mm(costo)+' MM directos'+(t?' · $'+n(porT(costo))+'/t':'');
      contenido+='<h4>'+esc(title)+'</h4>';
      if(eq){
        const tieneGuia=items.some(i=>i.guia!=null&&i.forma.startsWith('Incluido'));
        const guia=items.reduce((s,z)=>s+(z.forma.startsWith('Incluido')?z.guia??0:0),0);
        contenido+=aviso(eq.unidades+' unidades · '+n(eq.horasMes)+' h de flota · '+eq.paq.eventos+' preventivos'+
          (proveedor?' · '+proveedor:'')+(eq.horasMes?' · $'+n(costo/eq.horasMes)+'/h de uso':'')+
          (t?' · $'+n(costo*(1+per.ggPct)/t/(1-meta))+'/t de aporte al piso con gastos generales':''));
        if(tieneGuia){
          const saldo=eq.paq.maquina-guia;
          contenido+=aviso('El precio del paquete cubre los conceptos incluidos. La guía suma $'+n(guia)+
            '. '+(saldo<0?'Faltarían $'+n(-saldo)+' para cubrir esos componentes.':'Quedarían $'+n(saldo)+' para la máquina y el resto del servicio.')+
            ' Confirmá el desglose con el proveedor.');
        }
      }
      contenido+=cuadro(titulo,'Concepto|Costo período COP|Costo COP/t|Guía COP · no sumar|Base|Cantidad|COP/unidad|h preventivas|h correctivas',datos);
    }
    if(l.activa){
      const personas:Partida[]=[];
      for(const p of f.personal){
        if(p.incluido||especialidades14.includes(p.cargoId))continue;
        const destino=asignacion[p.cargoId];
        if(destino&&destino!==etiqueta)continue;
        const parte=destino?1:1/activas.length;
        const esJornal=p.porDemanda||p.tercerizado;
        const cantidad=esJornal?p.jornalesFacturados??p.jornales:p.plantilla;
        personas.push({grupo:apoyo,rubro:p.nombre,forma:modoCargo(p)+(destino?'':' · '+n(100*parte)+' % del cargo'),
          cop:p.costo*parte,cantidad,unidad:esJornal?'jornales':'plazas',precio:cantidad?p.costo/cantidad:undefined});
      }
      if(etiqueta==='Corte'&&f.corteManual)for(const z of f.corteManual.tipos){
        personas.push({grupo:apoyo,rubro:z.nombre,forma:'Contrato · '+n(z.porcentaje)+' % de las toneladas',cantidad:z.toneladas,unidad:'t',precio:z.tarifa,cop:z.costo});
      }
      conciliar(suma(personas),l.personal+(l.servicio??0));
      bloque('Personal y servicios de la labor',personas);
      for(const eq of f.equipos.filter((eq:any)=>eq.labor===etiqueta)){
        const p=eq.paq, d=p.detalleAdministracion;
        const esIntegral=p.numero===5||p.numero===10;
        const tallerIncluido=esIntegral||p.numero===8;
        const opIncluido=esIntegral||p.operadorEnCanon;
        const propio=p.numero<=4;
        const cantidad=propio?eq.unidades*per.horasMesCanon:p.numero===9?eq.unidades:p.numero===10?eq.toneladas:eq.horasMes;
        const equipo:Partida[]=[{grupo:maquina,rubro:propio?'Posesión':p.numero===9?'Canon':esIntegral?'Servicio integral':'Alquiler',
          forma:p.nombre,cop:p.maquina,cantidad,unidad:propio?'h de referencia':p.numero===9?'unidades':p.unidad,precio:p.precio}];
        const op=f.personal.find((v:any)=>v.cargoId===eq.personaId);
        if(op){
          const cant=p.externo?eq.horasMes:op.plantilla;
          const cobro=p.operador+d.operador;
          equipo.push({grupo:operador,rubro:op.nombre,forma:opIncluido?'Incluido · guía por uso':p.externo?p.numero===4?'Administrador por hora':'Tercero por hora':'Nómina con relevos',
            cop:cobro,cantidad:cant,unidad:p.externo?'h':'plazas',precio:cant?(opIncluido?op.integral?.parteUso:cobro)/cant:undefined,guia:opIncluido?op.integral?.parteUso:undefined});
        }
        if(p.nominaRetenida)equipo.push({grupo:operador,rubro:'Nómina retenida',forma:'Planta conservada',cop:p.nominaRetenida});
        if(eq.tipo!=='Vagón cañero'){
          const precio=eq.eq.precioGal;
          equipo.push({grupo:diesel,rubro:'Diésel',forma:esIntegral?'Incluido · guía de consumo':p.numero===4?'Administrador':'A cargo',
            cop:p.combustible+d.combustible,cantidad:p.galones,unidad:'gal',precio,guia:esIntegral?p.galones*precio:undefined});
        }
        const taller=p.preventivo+d.taller;
        const asignado=horasInternas?p.horasTecnico/horasInternas:0;
        if(!p.contrataTaller){
          equipo.push({grupo:mtto,rubro:'Preventivo',forma:'Reserva de insumos',cop:p.preventivo,cantidad:eq.horasMotor??eq.horasMes,unidad:'h',precio:eq.eq.pmH},
            {grupo:mtto,rubro:'Correctivo',forma:'Reserva de insumos',cop:p.correctivo,cantidad:eq.horasMotor??eq.horasMes,unidad:'h',precio:eq.eq.correctivoH});
          if(asignado)equipo.push({grupo:mtto,rubro:'Traslado de taller',forma:'Participación por h técnicas',cop:f.movilidad*asignado});
        }else if(!tallerIncluido&&!eq.porDemandaPM&&!eq.tecnica.horas){
          equipo.push({grupo:mtto,rubro:'Taller contratado',forma:p.numero===4?'Administrador por h de máquina':'Tercero por h de máquina',cop:taller,cantidad:eq.horasMotor??eq.horasMes,unidad:'h',precio:eq.eq.mttoTerceroH});
        }
        for(const z of oficios.filter(r=>r.tipo===eq.tipo)){
          // La nómina del taller es fija. La participación por máquina usa las
          // mismas horas de reparto de la labor, no otra factura de horas.
          const externo=p.contrataTaller&&!tallerIncluido;
          const contrato=externo&&!eq.porDemandaPM;
          const cop=!p.contrataTaller?z.fijo*asignado:tallerIncluido||contrato&&!eq.tecnica.horas?0:z.adicional;
          equipo.push({grupo:tecnico,rubro:z.nombre,forma:tallerIncluido?'Incluido · guía por oficio':contrato?'Taller por h de máquina · reparto estimado':externo?z.vinculo+' · '+z.fuente:'Taller fijo · '+n(100*asignado)+' %',
            cop,cantidad:z.hh,unidad:'h-persona',pm:z.hPM,corr:z.hCorr,precio:z.tarifa,guia:externo&&!contrato?undefined:z.importe});
        }
        if(p.patioFijo)equipo.push({grupo:otros,rubro:'Apoyo fijo de maniobras',forma:'Adicional del frente',cop:p.patioFijo});
        if(p.patioVariable)equipo.push({grupo:otros,rubro:'Maniobras y peajes',forma:'Adicional por viaje',cop:p.patioVariable});
        if(p.llantas)equipo.push({grupo:otros,rubro:'Llantas',forma:'Reserva por uso',cop:p.llantas});
        if(p.seguro)equipo.push({grupo:otros,rubro:'Seguro',forma:'Activo propio',cop:p.seguro});
        if(p.tenenciaRetenida)equipo.push({grupo:otros,rubro:'Tenencia retenida',forma:'Activo conservado',cop:p.tenenciaRetenida});
        const costoTaller=f.personal.filter((p:any)=>especialidades14.includes(p.cargoId)).reduce((a:number,p:any)=>a+p.costo,0)+f.movilidad;
        conciliar(suma(equipo),p.total+costoTaller*asignado);
        bloque(eq.tipo+' · P'+p.numero,equipo,eq);
      }
      const viaje=f.transportePersonal;
      const costoRuta=l.rutaPersonal??0, costoAdm=l.administracionPlanta??0;
      const tituloRuta=viaje?.modo==='Apoyo'?'Relevos en supervisión y apoyo':viaje?.pendiente?'Pendiente de cotización':viaje?.modo==='Incluido'?'Incluida en el contrato':
        viaje?.costo?'Participación de la labor · '+n(100*costoRuta/viaje.costo)+' %':viaje?.modo==='Extra'?'Sin recorrido adicional':'Sin cargo separado';
      const apoyoAdmin:Partida[]=[{grupo:ruta,rubro:ruta,forma:tituloRuta,cop:costoRuta,
        cantidad:viaje?.precio?costoRuta/viaje.precio:undefined,unidad:viaje?.unidad,precio:viaje?.precio||undefined}];
      const plantilla=f.administracion??[], totalAdm=plantilla.reduce((s:number,a:any)=>s+a.costo,0);
      const parte=totalAdm?costoAdm/totalAdm:0;
      for(const a of plantilla){
        apoyoAdmin.push({grupo:admin,rubro:a.nombre,forma:a.vinculo==='Incluido'?'Incluido en gastos generales':
          a.vinculo+' · '+n(100*parte)+' % del cargo',cop:a.costo*parte});
      }
      conciliar(costoAdm,suma(apoyoAdmin,admin));
      bloque('Traslados y administración',apoyoAdmin);
    }
    const directo=suma(partidas);
    if(l.activa)filas.push([f.id,etiqueta,'','',gg,gg,n(per.ggPct*100)+' % del costo directo',directo,'COP',per.ggPct,l.gg,porT(l.gg)??'','','','','']);
    conciliar(directo+l.gg,l.costo);
    total+=directo+l.gg;
    const cuentas=nombres.map(g=>g===gg?l.gg:suma(partidas,g));
    const tieneBase=l.activa&&t>0;
    resumen.push([f.id,etiqueta,l.activa?'Activa':'No aplica',l.activa?t:0,l.costo,tieneBase?l.costoT:'',l.activa?l.referencia:'',
      tieneBase?l.propuesta:'',tieneBase?l.brecha:'',l.utilidad,...cuentas]);
    const importes=cuentas.map((c,i)=>{
      acumulado[i]+=c;
      if(!l.activa)return '—';
      if(nombres[i]===ruta&&f.transportePersonal?.pendiente)return 'Por cotizar';
      const incluye=partidas.some(z=>z.grupo===nombres[i]&&z.forma.startsWith('Incluido'));
      return incluye?c?mm(c)+' + incl.':'Incluido':mm(c);
    });
    vista.push([etiqueta,l.activa?mm(l.costo):'No aplica',tieneBase?n(l.costoT):'—',l.activa?n(l.referencia):'—',tieneBase?n(l.propuesta):'—',
      tieneBase?n(l.brecha):'—',...importes]);
    if(l.activa)detalle.push('<details><summary>'+esc(etiqueta)+' · $'+mm(l.costo)+' MM'+(t?' · Piso $'+n(l.propuesta)+'/t':' · Sin volumen')+
      '</summary><div>'+contenido+aviso('Directo $'+n(directo)+' + gastos generales $'+n(l.gg)+' = $'+n(l.costo)+' COP.')+'</div></details>');
  }
  vista.push(['Frente',mm(f.costo),n(porT(f.costo)),n(f.referencia),t?n(f.tarifa):'—',t?n(f.tarifa-f.referencia):'—',
    ...acumulado.map((x,i)=>nombres[i]===ruta&&f.transportePersonal?.pendiente?'Por cotizar':mm(x))]);
  conciliar(total,f.costo);
  const cuadra=diferencia<.01;
  const html='<div class="estructura14"><h3 class="subt">Composición de las tarifas · '+esc(f.id)+'</h3>'+
    (f.transportePersonal?.pendiente?aviso('Falta cotizar la ruta de personal. El costo y el piso son parciales hasta incorporar ese precio.'):'')+
    aviso('Costos del período en millones de COP. El piso cubre el costo y deja '+n(meta*100)+' % sobre la venta. Una brecha positiva indica cuánto falta cobrar por tonelada.')+
    cuadro('Tarifas por labor','Labor|Costo MM|Costo COP/t|Referencia COP/t|Piso COP/t|Brecha COP/t|Apoyos y corte|Operadores|Técnicos|Máquina y paquete|Mantenimiento|Diésel|Otros de equipo|Ruta de personal|Administración|Generales',vista)+
    '<p class="'+(cuadra?'minor':'badbox')+'">'+(cuadra?'Los componentes concilian con el costo del frente de $'+n(f.costo)+' COP.':'Revisá la conciliación de componentes. Diferencia máxima de $'+n(diferencia)+' COP.')+'</p>'+
    aviso('Abrí cada labor para ver los equipos y la mano de obra. Solo se suma la columna de costo. Lo marcado como incluido ya está en el paquete o en gastos generales. La guía valora horas de uso y de taller, incluso en los paquetes que ya las cubren. El taller fijo se distribuye según la participación de cada equipo en las horas técnicas internas.')+
    detalle.join('')+'</div>';
  return {html,filas,resumen,diferencia:cuadra?0:diferencia};
}
