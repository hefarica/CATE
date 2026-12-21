import assert from 'node:assert/strict';
import { paquete13 } from '../shared/cate/paquete13.ts';
import { PERIODO_BASE as per, EQUIPOS_BASE as equipos, MIX_BASE as mix } from '../shared/cate/seed.ts';
import { PAQUETES, coberturaPaquete } from '../shared/cate/paquetes.ts';
const close=(a,b)=>assert(Math.abs(a-b)<1e-4,a+' ≠ '+b);
for (const equipo of equipos) {
 const fila={tipo:equipo.tipo,unidades:2,toneladas:10000,horasMes:800};
 const operador=36e6,horaExterna=mix.find(a=> a.equipoId===equipo.id).operadorTerceroH;
 const sim=(numero,args={})=>paquete13({numero,per,fila,equipo,horaExterna,operador,...args});
 const simple=sim(1);
 for (let n=1;n<=10;n++) {
  const a=sim(n);
  assert(a.valido,JSON.stringify(a.alertas));
  close(a.cobertura,coberturaPaquete(PAQUETES[n-1]));
  close(a.fijo+a.variable,a.total);
  close(a.total,a.maquina+a.operador+a.combustible+a.preventivo+a.correctivo+a.otros+a.nominaRetenida+a.tenenciaRetenida);
  close(a.eventos,2);
  const b=sim(n,{retenido:1,tenencia:1});
  close(b.total-a.total,(a.externo?operador:0)+(n>4?simple.maquina+simple.seguro:0));
  if (n===1) {close(a.maquina,equipo.costoPropioH*170*2);close(a.horasTecnico,12)}
  if (n===4) close(a.total,simple.maquina+simple.seguro+simple.llantas+a.detalleAdministracion.taller+a.detalleAdministracion.combustible+a.detalleAdministracion.operador);
  if (n===5) close(a.total,800*equipo.alquilerH);
  if (n===10) close(a.total,10000*equipo.precioOfertaT);
  if (n===9) close(sim(9,{fila:{...fila,toneladas:0,horasMes:0}}).maquina,2*equipo.canonMes);
  if (equipo.tipo.includes('Vagón')) { close(a.operador,0);close(a.galones,0);close(a.detalleAdministracion.operador,0);assert(!a.externo) }
  if (n===8&&!equipo.tipo.includes('Vagón')) close(a.total,800*(equipo.alquilerH+horaExterna+equipo.diarioGalH*equipo.precioGal));
 }
 assert(!sim(5,{equipo:{...equipo,alquilerH:0}}).valido);
 assert(!sim(10,{equipo:{...equipo,precioOfertaT:0}}).valido);
 assert(!sim(1,{intervalo:0}).valido);
 assert(!sim(1,{tenencia:1.1}).valido);
 close(sim(1,{horometro:220}).eventos,4);
}
console.log('OK · '+equipos.length*10+' combinaciones clase × paquete y controles adicionales.');
