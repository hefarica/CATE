/**
 * Presupuesto de puestos de trabajo. Valores en COP, sin GG.
 * Es una estimación de personal y precios de servicio, no una liquidación de nómina.
 * Referencias para el régimen ordinario colombiano (segundo semestre 2026)
 * https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=260676 arts. 10–14
 * https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=166506 art. 3
 * https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=199983 art. 168
 */
import { factores14 } from './calendario14';
export function jornadas13(p:any) {
  const per = p.per || {};
  const num = (v: unknown, def = 0) => typeof v === 'number' && Number.isFinite(v) ? v : def;
  const rate = (v: unknown, def = 0) => Math.max(0, num(v, def));
  const ratio = (v: unknown, def = 0) => Math.min(1, rate(v,def));
  const cantidad = (v:unknown, def = 0) => Math.ceil(rate(v,def));
  const division = (n:number,d:number) => d>0 ? n/d : 0;
  const arriba = (n:number) => Math.max(0,Math.ceil(n-1e-10));
  const alertas:string[]=[];
  const esquema:string=p.esquema || '3x8';
  if(!['3x8','2x12','12x24'].includes(esquema)) throw new Error('Elegí 3×8, 2×12 o 12×24.');
  const puestos=cantidad(p.puestos);
  const hTurno = esquema==='3x8'?8:12;
  const horasOrdinariasDia = Math.min(hTurno,cantidad(p.horasOrdinariasDia,8));
  const turnos = Math.min(24/hTurno, Math.max(1,cantidad(p.turnosCubiertos,24/hTurno)));
  const grupos = esquema==='12x24'?3:turnos;
  const inicio = cantidad(p.inicio,6)%24;
  const dias = cantidad(p.dias,25), pagados=cantidad(p.pagados,30);
  const semana = Math.min(42,Math.max(1,num(p.semana,per.jornadaMaxSemanal||42)));
  // Dimensionamiento por semana de máxima demanda. Calendario separado de los días facturables.
  const diasSemana = Math.min(7,Math.max(1,cantidad(p.diasSemana,7)));
  const base=puestos*grupos;
  const activosDia=puestos*turnos;
  const reserva=arriba(base*ratio(p.reserva,0.05));
  const conReserva=base+reserva;
  const turnosMaxPersona = Math.min(6,Math.floor(semana/hTurno));
  const relevos = Math.max(0,Math.ceil(activosDia*diasSemana/Math.max(1,turnosMaxPersona))-conReserva);
  const plantilla=conReserva+relevos;
  const horasSemana=division(activosDia*diasSemana*hTurno,base);
  const picoSemana=Math.ceil(horasSemana/hTurno)*hTurno;
  const extraSemana=Math.max(0,horasSemana-semana);
  const horasConRelevo=division(activosDia*diasSemana*hTurno,plantilla);
  const picoConRelevo=Math.ceil(horasConRelevo/hTurno)*hTurno;
  const jornales=dias*activosDia, horasCubiertas=hTurno*jornales;
  const diasSinLabor=Math.max(0,(per.calCATE?.lim??pagados)-dias);
  const mesCompleto=pagados===30&&per.calCATE?.lim===31;
  const rotacionBase = esquema==='12x24' ? [['A','B'],['C','A'],['B','C']] : [hTurno===8?['A','B','C']:['A','B']];
  const secuencia = rotacionBase.map(d=>d.slice(0,turnos));
  const rotacion = secuencia.map(d=>d.join(' / ')).join('  →  ');
  const nocturna=(h:number)=>(inicio+h)%24>=19||(inicio+h)%24<6;
  const hora=(a:number)=>String((inicio+a)%24).padStart(2,'0')+':00';
  const bloques=Array.from({length:turnos},(_,j)=>{
    const a=j*hTurno;
    let noche=0,extraNoche=0;
    for(let h=0;h<hTurno;h++) if(nocturna(a+h)) {noche++;if(h>=horasOrdinariasDia)extraNoche++;}
    return {inicio:hora(a),fin:hora(a+hTurno),horas:hTurno,nocturnas:noche,extraNoche,extraDia:Math.max(0,hTurno-horasOrdinariasDia)-extraNoche};
  });
  const nocheDia=bloques.reduce((s,t)=>s+t.nocturnas,0);
  const noches=nocheDia*puestos*dias;
  const extraTurno=Math.max(0,hTurno-horasOrdinariasDia);
  const extraNocheDia=bloques.reduce((s,t)=>s+t.extraNoche,0);
  const extraDiaDia=extraTurno*turnos-extraNocheDia;
  const salarioMin = rate(per.smmlv);
  const salario = Math.max(salarioMin,rate(p.salario,salarioMin));
  const horasMes = Math.max(1,num(per.horasOrdinariasMes,210));
  const horaBase=salario/horasMes;
  const refNoche=rate(per.recargoNocturno,.35);
  const civil=per.calCATE?factores14(per.calCATE,inicio,hTurno,turnos,horasOrdinariasDia,horasMes):null;
  const refFestivo=civil?.fest??ratio(per.pctDominicalFestivo)*rate(per.dominicalFestivo,.90);
  const ajusteDia=civil&&extraDiaDia?civil.ed/extraDiaDia:1;
  const ajusteNoche=civil&&extraNocheDia?civil.en/extraNocheDia:1;
  const refExtraDia=1+rate(per.horaExtraDiurna,.25),refExtraNoche=1+rate(per.horaExtraNocturna,.75);
  const aux = (s:number) => p.auxilio!==false && s<=salarioMin*2 ? rate(per.auxilioTransporte) : 0;
  // Partida única de dotación. Se usa el monto presupuestado y, en su ausencia, el porcentaje.
  const dot = (s:number)=>s<=2*salarioMin?(rate(per.dotacionMensual)||s*rate(per.dotacionPct)):0;
  const factorAportes = rate(per.saludPct)+rate(per.pensionPct)+rate(per.arlPct)+rate(per.cajaPct)+rate(per.icbfPct)+rate(per.senaPct);
  const factorPrest = rate(per.cesantiasPct)+rate(per.interesesCesantiasPct)+rate(per.primaPct);
  const factorVac = rate(per.vacacionesPct,1/24);
  // Recargos por horas efectivamente cubiertas. No se duplica el nocturno en las HE nocturnas.
  const costo = (personas:number, heDia:number, heNoche:number) => {
    const meses=personas*pagados/30;
    const basico=salario*meses, auxilio=aux(salario)*meses;
    const nocturno=((civil?civil.n*puestos*dias+extraNocheDia*puestos*dias:noches)-heNoche)*horaBase*refNoche;
    const festivo=horasCubiertas*horaBase*refFestivo;
    const extras=(heDia*refExtraDia*ajusteDia+heNoche*refExtraNoche*ajusteNoche)*horaBase;
    const ibc=basico+nocturno+festivo+extras;
    const aportes=ibc*factorAportes;
    const prestaciones=(ibc+auxilio)*factorPrest;
    const vacaciones=(basico+nocturno)*factorVac;
    const dotacion=dot(salario)*meses;
    const total=ibc+auxilio+aportes+prestaciones+vacaciones+dotacion;
    return {basico,auxilio,nocturno,festivo,extras,aportes,prestaciones,vacaciones,dotacion,total};
  };
  const extraDia=extraDiaDia*puestos*dias, extraNoche=extraNocheDia*puestos*dias;
  const detalle=costo(plantilla,extraDia,extraNoche);
  // El desglose horario se informa aparte de los rubros contables aditivos.
  const desgloseHoras={horasED:extraDia,horasEN:extraNoche,extraDia:extraDia*horaBase*refExtraDia*ajusteDia,
    extraNoche:extraNoche*horaBase*refExtraNoche*ajusteNoche,hNocturnasOrd:noches-extraNoche,hFestivas:civil?civil.hf*puestos*dias:horasCubiertas*ratio(per.pctDominicalFestivo)};
  const costoPropio=detalle.total;
  // Comparación contrafactual con solo la base. Los excesos semanal y diario se intersectan.
  const excesoGlobal=Math.max(0,horasCubiertas-base*semana*dias/diasSemana);
  const extraAdicional=Math.max(0,excesoGlobal-extraDia-extraNoche);
  const adicionalNoche=extraAdicional*division(noches-extraNoche,horasCubiertas-extraDia-extraNoche);
  const sinRelevo=costo(base,extraDia+extraAdicional-adicionalNoche,extraNoche+adicionalNoche);
  const costoSinRelevo=sinRelevo.total;
  const extraCosto=sinRelevo.extras;
  const extraHoras=extraAdicional+extraDia+extraNoche;
  const extraHorasPlan=extraDia+extraNoche;
  // Comparador económico del servicio por turno. El turno largo incluye una reserva por HE.
  // El proveedor debe acreditar su programación y pagos. El jornal no es un salario legal diario.
  const jornalReferencia=(s:number) => {
    const ord=horasOrdinariasDia;
    const nocheOrd=(nocheDia-extraNocheDia)/turnos*refNoche;
    const salarial=ord+nocheOrd+hTurno*refFestivo+(extraDiaDia*refExtraDia+extraNocheDia*refExtraNoche)/turnos;
    const compensacion=s/horasMes*salarial;
    const apoyo=aux(s)*hTurno/horasMes;
    return Math.ceil(compensacion*(1+factorAportes)+(compensacion+apoyo)*factorPrest+apoyo+
      s/horasMes*(ord+nocheOrd)*factorVac+dot(s)*hTurno/horasMes);
  };
  const jornalMinimo=jornalReferencia(salarioMin);
  const jornalSugerido=Math.ceil(jornalReferencia(salario)*(1+rate(p.recargoTercero)));
  const oferta=num(hTurno===8?p.jornal8:p.jornal12);
  const jornalCotizado=oferta>0;
  const jornal=jornalCotizado?oferta:jornalSugerido;
  const jornalApto=jornal>=jornalMinimo && jornal>0 && oferta>=0;
  const costoTercero=jornal*jornales;
  const jornalTope=division(costoPropio,jornales);
  const ahorroTercero=costoPropio-costoTercero;
  const excedeDia=extraTurno>rate(per.maxHorasExtraDia,2);
  const excedeSem=Math.max(picoSemana-semana,Math.ceil(picoSemana/hTurno)*extraTurno)>rate(per.maxHorasExtraSemana,12);
  const salarioApto=salarioMin>0 && num(p.salario,salarioMin)>=salarioMin;
  const aprobable=puestos===0 || (salarioApto&&(pagados>=dias||mesCompleto)&&semana>=hTurno&&hTurno===8&&picoConRelevo<=semana&&dias>0);
  if(puestos>0){
    if(!salarioApto) alertas.push('Verificá salario y mínimo. El costo usa como piso el mínimo configurado.');
    if(pagados<dias&&!mesCompleto) alertas.push('Hay menos días pagados que activos.');
    if(excedeDia || hTurno>8) alertas.push('Turno de 12 h sujeto a revisión. El cálculo simula '+extraTurno+' horas extras por turno.');
    if(excedeSem) alertas.push('Sin relevos se supera el límite semanal de extras presupuestado.');
    if(picoConRelevo>semana) alertas.push('La duración de un turno excede las horas semanales permitidas.');
    if(!jornalApto) alertas.push('Revisá la oferta por jornal. Queda fuera de la recomendación por su costo de cobertura.');
  }
  return {esquema,horasOrdinariasDia,puestos,grupos,turnos,hTurno,base,activosDia,reserva,conReserva,relevos,plantilla,horasSemana,picoSemana,
    extraSemana,horasCubiertas,horasConRelevo,picoConRelevo,diasSemana,dias,pagados,diasSinLabor,horasMes,salario,horaBase,
    costoPropio,costoSinRelevo,extraCosto,extraHoras,extraHorasPlan,jornales,jornal,jornalMinimo,jornalSugerido,jornalTope,
    costoTercero,ahorroTercero,jornalCotizado,jornalApto,detalle,desgloseHoras,sinRelevo,rotacion,secuencia,bloques,alertas,aprobable};
}
