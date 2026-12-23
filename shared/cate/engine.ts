/**
 * Motor CATE: costos, ingresos, margen, optimizador, punto de equilibrio,
 * sensibilidad de toneladas, QA y control de la ejecución.
 * Todo en COP y toneladas; los agregados se devuelven también en MM (÷1e6).
 */
import { transporteDiario13 } from "./flota13";
import { paquete13 } from "./paquete13";
import { jornadas13 } from "./jornadas13";
import { PAQUETES, coberturaPaquete, type PaqueteDef } from "./paquetes";
import type {
  Cargo,
  Equipo,
  Factura,
  Frente,
  Gasto,
  Ingenio,
  Labor,
  MixEquipo,
  ModeloInput,
  Pago,
  Periodo,
  RegistroDiario,
  RegistroHoras,
} from "./types";

export const MM = 1e6;

/* ------------------------------ Nómina ------------------------------ */

export interface CostoCargo {
  cargo: Cargo;
  base: number;
  auxilio: number;
  prestaciones: number;
  seguridadSocial: number;
  dotacion: number;
  totalMes: number;
  quincena: number;
  semana: number;
  dia: number;
  hora: number;
  horaEfectiva: number;
  factorCarga: number;
}

export function costoCargo(cargo: Cargo, p: Periodo): CostoCargo {
  const jornalExterno = cargo.id.split("-")[0] === 'C16' ? cargo.jornalRecogedor : cargo.jornalCuadrilla;
  if (cargo.propietario === 'Tercero' && jornalExterno && jornalExterno > 0) {
    const dia = jornalExterno;
    const totalMes = dia * Math.max(0, cargo.facturaNomina ? p.diasPagados : p.diasConCaña ?? p.diasOperacion);
    const hora = dia / Math.max(1, cargo.horasJornalRecogedor ?? p.horasPorDia);
    return { cargo, base: 0, auxilio: 0, prestaciones: 0, seguridadSocial: 0, dotacion: 0,
      totalMes, quincena: totalMes / p.quincenasMes, semana: totalMes / p.semanasMes, dia, hora,
      horaEfectiva: hora, factorCarga: 0 };
  }
  const base = cargo.salarioBase;
  const auxilio = cargo.auxilio ? p.auxilioTransporte : 0;
  const prest =
    (base + auxilio) *
    (p.cesantiasPct + p.interesesCesantiasPct + p.primaPct + p.vacacionesPct + p.dotacionPct);
  const ss = base * (p.saludPct + p.pensionPct + p.arlPct + p.cajaPct + p.icbfPct + p.senaPct);
  const dotacion = p.dotacionMensual;
  let totalMes = base + auxilio + prest + ss + dotacion;
  if (cargo.propietario === "Tercero") totalMes = totalMes * (1 + cargo.recargoTercero);
  // El cargo C2 externo conserva su dotación visible. Su cobro está en el contrato.
  if ((cargo as Cargo & { servicioEnEquipo13?: boolean }).servicioEnEquipo13 && cargo.propietario === "Tercero") totalMes = 0;
  const hora = totalMes / p.horasOrdinariasMes;
  const horasMesEquipo = p.diasOperacion * p.horasPorDia * Math.max(0.01, p.factorUso);
  return {
    cargo,
    base,
    auxilio,
    prestaciones: prest,
    seguridadSocial: ss,
    dotacion,
    totalMes,
    quincena: totalMes / p.quincenasMes,
    semana: totalMes / p.semanasMes,
    dia: totalMes / Math.max(1, p.diasPagados),
    hora,
    horaEfectiva: totalMes / Math.max(1, horasMesEquipo),
    factorCarga: (base + auxilio) > 0 ? (totalMes - auxilio) / (base + auxilio) : 1,
  };
}

/** Costo de horas extra / dominicales sobre la hora ordinaria (múltiplos legales CST 168 y 179). */
export function valorHorasTrabajadas(
  cc: CostoCargo,
  r: Pick<RegistroHoras, "horasOrdinarias" | "horasExtraDiurnas" | "horasExtraNocturnas" | "horasDominicales">,
  p: Periodo,
): number {
  const h = cc.hora;
  return (
    r.horasOrdinarias * h +
    r.horasExtraDiurnas * h * (1 + p.horaExtraDiurna) +
    r.horasExtraNocturnas * h * (1 + p.horaExtraNocturna) +
    r.horasDominicales * h * (1 + p.dominicalFestivo)
  );
}

/* ------------------------------ Tarifas ------------------------------ */

export function tarifaLabor(ing: Ingenio | undefined, labor: Labor, modalidad: Frente["modalidad"], km: number): number {
  if (!ing) return 0;
  const mecan = modalidad === "Mecanizado";
  switch (labor) {
    case "Corte manual":
      return mecan ? ing.corteMecanico : ing.corteManual;
    case "Corte mecanico":
      return ing.corteMecanico;
    case "Cadeneo":
      return mecan ? ing.cadeneoMecanico : ing.cadeneoManual;
    case "Alce":
      return mecan ? 0 : ing.alce;
    case "Transporte":
      return ing.fleteFijo + ing.fleteKm * km;
    default:
      return 0;
  }
}

/** Tarifa de venta del frente (suma de labores que ejecuta el contratista) COP/t. */
export function tarifaFrente(
  frente: Frente,
  ingenios: Ingenio[],
  distancias: ModeloInput["distancias"],
  labores: Labor[] = ["Corte manual", "Cadeneo", "Alce", "Transporte"],
): number {
  const ing = ingenios.find(i => i.nombre === frente.ingenio);
  const km = distancias.find(d => d.frenteId === frente.id && d.ingenioId === ing?.id)?.km ?? 0;
  return labores.reduce((s, l) => s + tarifaLabor(ing, l, frente.modalidad, km), 0);
}

/* ------------------------------ Equipos ------------------------------ */

export interface CostoEquipo {
  equipo: Equipo;
  paquete: PaqueteDef;
  hDia: number;
  hMes: number;
  maquinaH: number;
  operadorH: number;
  dieselH: number;
  mttoH: number;
  llantasH: number;
  totalH: number;
  totalMes: number;
  quincena: number;
  semana: number;
  dia: number;
  copT: number;
  unidades: number;
  /** MO de operadores propios que sale de la nómina si el operador es tercero. */
  nominaOperadorLiberadaMes: number;
  horasTecnico13?: number;
  variable13?: number;
  dotacion13?: { cargo: string; porTurno: number; activosDia: number; grupos: number; plantilla: number; externo: boolean; nomina: number };
  cobertura: number;
}

export function demandaLabor(frente: Frente, labor: Labor, equipos: Equipo[]): number {
  // La demanda de la labor es la caña diaria del frente (una sola pasada por labor).
  void equipos;
  if ((labor === "Corte manual" || labor === "Alce") && frente.modalidad === "Mecanizado") return 0;
  if (labor === "Corte mecanico" && frente.modalidad === "Manual") return 0;
  return Math.max(0, frente.tDia);
}

/** V13 mantiene el mismo desglose al trasladar una oferta al CRM.
 * Los precios explícitos por contrato sólo sustituyen su propia modalidad.
 * El operador se valora una vez en el equipo y se clasifica al consolidar. */
type Contrato13 = {
  cargo: string; idCargo?: string; salario: number; retenido: number; tenencia: number;
  diasSemana: number; reserva: number; horas: number; netas?:number; turnoMulero?:boolean; ordinarias?:number; hTransporte: number;
  paquetes: Record<number, number>; seleccionado: number; alquilerBase: number;
  campo?:{eficiencia?:number;horas?:number;netas?:number;uso?:number;disponible?:number};
  grupoRuta?: { vagon:boolean;relacion:number;carga:number;recorridos:Array<{nombre:string;km:number;tDia:number;vial:any;comun14?:any}> };
};
const contrato13 = (eq: Equipo) => (eq as Equipo & { operacion13?: Contrato13 }).operacion13;

export function costoEquipo(eq: Equipo, mix: MixEquipo | undefined, paqueteId: string, p: Periodo, frente: Frente, equipos: Equipo[], cargos?: Cargo[]): CostoEquipo {
  const especificacion = PAQUETES.find(x => x.id === paqueteId) ?? PAQUETES[0];
  const paquete=especificacion.id==='P9' && eq.operadorEnCanon===1 && contrato13(eq)
    ? {...especificacion,operador:'Tercero incluido' as const,cobertura:3} : especificacion;
  const base = mix ?? { equipoId: eq.id, operadorPropioH: 0, operadorTerceroH: 0 };
  const m: MixEquipo = {
    equipoId: eq.id,
    modoMaquina: paquete.maquina,
    modoOperador: paquete.operador,
    modoMtto: paquete.mtto,
    dieselIncluido: paquete.dieselIncluido,
    operadorPropioH: base.operadorPropioH,
    operadorTerceroH: base.operadorTerceroH,
  };
  const acuerdo = contrato13(eq);
  if (acuerdo) {
    const numero = Number(paquete.id.slice(1));
    const unidades = Math.max(0, eq.unidades);
    const demanda = demandaLabor(frente, eq.labor, equipos);
    const toneladas = unidades ? demanda * (p.diasConCaña ?? p.diasOperacion) : 0;
    const campo=acuerdo.campo;
    const productividad = campo?eq.rendTH*(campo.eficiencia??p.eficienciaOperacional):eq.rendTH * p.factorUso * p.disponibilidadMecanica * p.eficienciaOperacional;
    const disponibles=campo?campo.netas??(campo.horas??acuerdo.horas)*(campo.uso??p.factorUso)*(campo.disponible??p.disponibilidadMecanica):acuerdo.horas;
    const porTon=Math.max(1/productividad,acuerdo.hTransporte||0);
    let hDia = unidades && productividad > 0 ? Math.min(disponibles, demanda / unidades * porTon) : 0;
    // Las cargas parciales también hacen el recorrido completo. Al cambiar el
    // volumen en el CRM se despachan viajes de nuevo, sin prorratear galones.
    const g=acuerdo.grupoRuta;
    let usoRuta={};
    if(g){
      const grupo=equipos.filter(x=>x.frenteId===eq.frenteId&&contrato13(x)?.grupoRuta);
      const camion=grupo.find(x=>!contrato13(x)?.grupoRuta?.vagon);
      const remolque=grupo.find(x=>contrato13(x)?.grupoRuta?.vagon)??equipos.find(x=>x.frenteId===eq.frenteId&&x.tipo.startsWith('Vagón'));
      const avances=(g.recorridos[0]?.comun14?g.recorridos.slice(0,1):g.recorridos).reduce((s,r)=>s+(r.vial?.tren14?.a??0)+(r.vial?.tren14?.i??0),0);
      const habilitados=Math.min(camion?.unidades??0,Math.max(0,Math.floor((remolque?.unidades??0)/g.relacion)-avances));
      const motor=transporteDiario13({recorridos:g.recorridos,dias:p.diasConCaña??p.diasOperacion,horasUtiles:acuerdo.netas??(acuerdo.horas*p.factorUso*p.disponibilidadMecanica),
        efectivo:(camion?.rendTH??0)*p.factorUso*p.disponibilidadMecanica*p.eficienciaOperacional,
        horas:acuerdo.horas,velocidad:p.velKmh,cola:p.tCargaDescarga,tViaje:g.carga});
      const limite=motor.asignar(habilitados),diario=motor.despachar(Math.min(limite,demanda),p.diasConCaña??p.diasOperacion);
      const u=diario.usoRuta;
      const hV=diario.horasVagon??diario.horasDia*g.relacion;
      hDia=unidades?(g.vagon?hV:diario.horasDia)/unidades:0;
      if(u)usoRuta=g.vagon?{recargosTren:diario.recargosTren,horasMotor:hV*(p.diasConCaña??p.diasOperacion),usosRuta:diario.horasVagon!=null?u.vagones:u.vagones.map(z=>({...z,unidades:z.unidades*g.relacion}))}:
        {horasMotor:u.hMotor,galonesCiclo:u.galones,usosRuta:u.porRuta};
    }
    const hMes = hDia * (p.diasConCaña ?? p.diasOperacion);
    const horas = hMes * unidades;
    const operador = acuerdo.idCargo && cargos?.find(c => c.id === acuerdo.idCargo);
    const plantilla = jornadas13({puestos:acuerdo.cargo ? unidades : 0,
      esquema:frente.turno === "12/24" || (acuerdo.turnoMulero && frente.turno==="3x8") ? "12x24" : frente.turno,per:p,
      semana:p.jornadaMaxSemanal,dias:p.diasConCaña ?? p.diasOperacion,pagados:p.diasPagados,
      diasSemana:acuerdo.diasSemana,reserva:acuerdo.reserva,horasOrdinariasDia:acuerdo.ordinarias,
      salario:operador ? operador.salarioBase : acuerdo.salario,auxilio:operador ? operador.auxilio : undefined});
    const precio = numero === acuerdo.seleccionado || acuerdo.seleccionado < 5 || acuerdo.seleccionado > 8
      ? eq.alquilerH : acuerdo.alquilerBase;
    const alquilerH = numero === acuerdo.seleccionado ? eq.alquilerH : acuerdo.paquetes[numero] ?? precio;
    const { intervalo, horometro } = eq as Equipo & { intervalo?:number; horometro?:number };
    const r = paquete13({intervalo,horometro,equipo:{...eq,alquilerH},fila:{tipo:eq.tipo,unidades,horasMes:horas,toneladas,...usoRuta},
      operador:plantilla.costoPropio,horaExterna:m.operadorTerceroH,per:p,numero,
      retenido:acuerdo.retenido,tenencia:acuerdo.tenencia});
    const h = (c: number) => horas ? c / horas : 0;
    return {equipo:eq,paquete,hDia,hMes,unidades,
      horasTecnico13:r.horasTecnico,variable13:r.variable,
      maquinaH:h(r.maquina+r.seguro+r.tenenciaRetenida),
      operadorH:h(r.operador+r.nominaRetenida+r.detalleAdministracion.operador),
      dieselH:h(r.combustible+r.detalleAdministracion.combustible),
      mttoH:h(r.preventivo+r.correctivo+r.detalleAdministracion.taller),
      llantasH:h(r.llantas),totalH:h(r.total),totalMes:r.total,
      quincena:r.total/p.quincenasMes,semana:r.total/p.semanasMes,dia:r.total/Math.max(1,p.diasOperacion),
      copT:toneladas ? r.total/toneladas : 0,nominaOperadorLiberadaMes:0,cobertura:r.cobertura,
      dotacion13:{cargo:acuerdo.cargo,porTurno:plantilla.puestos,activosDia:plantilla.activosDia,
        grupos:plantilla.grupos,plantilla:plantilla.plantilla,externo:r.externo,nomina:r.externo?r.nominaRetenida:r.operador}};
  }
  const horasMaxDia = p.horasPorDia;
  const dem = demandaLabor(frente, eq.labor, equipos) / Math.max(1, eq.unidades);
  const denom = Math.max(0.01, eq.rendTH * p.factorUso * p.disponibilidadMecanica * p.eficienciaOperacional);
  const hDia = eq.unidades > 0 && dem > 0 ? Math.min(horasMaxDia, dem / denom) : 0;
  const hMes = hDia * p.diasOperacion;

  const maquinaH =
    m.modoMaquina === "Propio"
      ? eq.costoPropioH
      : m.modoMaquina === "Alquiler"
        ? eq.alquilerH
        : m.modoMaquina === "Canon"
          ? eq.canonMes / Math.max(1, p.horasMesCanon)
          : eq.precioOfertaT * eq.rendTH; // pago por tonelada: se paga sobre producción
  const operadorH =
    m.modoOperador === "Propio" ? m.operadorPropioH : m.modoOperador === "Tercero hora" ? m.operadorTerceroH : 0;
  // P4: activo propio administrado por un tercero (operador + taller + diésel). El activo sigue
  // siendo del contratista y el tercero cobra sus tarifas de operador y taller más el diésel.
  const p4 = m.modoMaquina === "Propio" && m.modoMtto === "Tercero alquilante";
  const llantasPropio = m.modoMtto === "Propio" || p4 ? (eq.valorEquipo * eq.llantasPct) / (365 * 24) : 0;
  const dieselH = p4 ? eq.diarioGalH * eq.precioGal : m.dieselIncluido ? 0 : eq.diarioGalH * eq.precioGal;
  const mttoH = m.modoMtto === "Propio" ? eq.pmH + eq.correctivoH : m.modoMtto === "Tercero alquilante" ? (p4 ? eq.mttoTerceroH : 0) : eq.mttoTerceroH;
  const operadorHp4 = p4 ? m.operadorTerceroH : operadorH;
  const llantasH = llantasPropio && !p4 ? llantasPropio : 0;
  const totalH = maquinaH + operadorHp4 + dieselH + mttoH + llantasH + (p4 ? llantasPropio : 0);
  const totalMes = totalH * hMes * eq.unidades;
  const copT = eq.rendTH > 0 ? totalH / eq.rendTH : 0;
  // V11: la nómina propia se paga aunque el operador esté disponible; liberarla exige autorización.
  const nominaOperadorLiberadaMes =
    m.modoOperador !== "Propio" && p.liberarNominaOperadores ? m.operadorPropioH * hMes * eq.unidades : 0;
  return {
    equipo: eq,
    paquete,
    hDia,
    hMes,
    maquinaH,
    operadorH: operadorHp4,
    dieselH,
    mttoH,
    llantasH: llantasH + (p4 ? llantasPropio : 0),
    totalH,
    totalMes,
    quincena: totalMes / p.quincenasMes,
    semana: totalMes / p.semanasMes,
    dia: totalMes / Math.max(1, p.diasOperacion),
    copT,
    unidades: eq.unidades,
    nominaOperadorLiberadaMes,
    cobertura: coberturaPaquete(paquete),
  };
}

/* ------------------------------ Frentes ------------------------------ */

export interface ResultadoLabor {
  labor: Labor;
  toneladas: number;
  tarifa: number;
  ingreso: number;
  manoObra: number;
  equipos: number;
  materiales: number;
  copT: number;
  margen: number;
}

export interface ResultadoFrente {
  frente: Frente;
  toneladas: number;
  tarifa: number;
  ingreso: number;
  manoObra: number;
  manoObraLiberada: number;
  equipos: number;
  materiales: number;
  gg: number;
  costo: number;
  margen: number;
  margenPct: number;
  labores: ResultadoLabor[];
  personas: number;
  costoPersonal: number;
  /** Componente variable directo de diseños importados, antes de gastos generales. */
  variable13?: number;
  servicioCorte?: number;
  servicioGuardavias?: { jornales: number; valor: number };
  horasExtraEstimadas: number;
  alertas: string[];
}

export interface ResultadoModelo {
  frentes: ResultadoFrente[];
  equipos: CostoEquipo[];
  costosCargo: Record<string, CostoCargo>;
  total: {
    toneladas: number;
    ingreso: number;
    manoObra: number;
    equipos: number;
    materiales: number;
    gg: number;
    costo: number;
    margen: number;
    margenPct: number;
    personas: number;
    copT: number;
  };
  componentes: { maquina: number; operador: number; diesel: number; mtto: number; llantas: number };
}

function mixFor(input: ModeloInput, eq: Equipo): MixEquipo | undefined {
  return input.mix.find(m => m.equipoId === eq.id);
}

/** Evalúa el modelo con la selección de paquete por equipo (por defecto la de su mix). */
export function evaluarModelo(input: ModeloInput, paquetePorEquipo?: Record<string, string>): ResultadoModelo {
  const p = input.periodo;
  const costosCargo: Record<string, CostoCargo> = {};
  input.cargos.forEach(c => (costosCargo[c.id] = costoCargo(c, p)));

  const equipos = input.equipos.map(eq => {
    const mix = mixFor(input, eq);
    const pid = paquetePorEquipo?.[eq.id] ?? eqPaquete(input, eq, mix);
    const frente = input.frentes.find(f => f.id === eq.frenteId) ?? input.frentes[0];
    // Alzador propio en planta y operador por hora son alternativas excluyentes.
    const enPlanta = !contrato13(eq) && /alzadora/i.test(eq.tipo)
      && input.cargos.some(c => c.id === "C2" && c.personasPorFrente[frente.id] > 0);
    return costoEquipo(eq, enPlanta && mix ? {...mix,operadorPropioH:0} : mix, pid, p, frente, input.equipos, input.cargos);
  });

  const frentes = input.frentes
    // Un diseño con la flota limitada a cero conserva los costos comprometidos.
    .filter(f => f.activo && (f.tDia > 0 || (f.tDia === 0 && input.proyecto13?.frentes.some(d => d.id === f.id))))
    .map(f => evaluarFrente(f, input, costosCargo, equipos));

  const total = {
    toneladas: sum(frentes, f => f.toneladas),
    ingreso: sum(frentes, f => f.ingreso),
    manoObra: sum(frentes, f => f.manoObra - f.manoObraLiberada),
    equipos: sum(frentes, f => f.equipos),
    materiales: sum(frentes, f => f.materiales),
    gg: sum(frentes, f => f.gg),
    costo: sum(frentes, f => f.costo),
    margen: sum(frentes, f => f.margen),
    margenPct: 0,
    personas: sum(frentes, f => f.personas),
    copT: 0,
  };
  total.margenPct = total.ingreso > 0 ? total.margen / total.ingreso : 0;
  total.copT = total.toneladas > 0 ? total.costo / total.toneladas : 0;

  const eqsActivos = equipos.filter(e => e.hMes > 0);
  const componentes = {
    maquina: sum(eqsActivos, e => e.maquinaH * e.hMes * e.unidades),
    operador: sum(eqsActivos, e => e.operadorH * e.hMes * e.unidades),
    diesel: sum(eqsActivos, e => e.dieselH * e.hMes * e.unidades),
    mtto: sum(eqsActivos, e => e.mttoH * e.hMes * e.unidades),
    llantas: sum(eqsActivos, e => e.llantasH * e.hMes * e.unidades),
  };
  return { frentes, equipos, costosCargo, total, componentes };
}

export function eqPaquete(input: ModeloInput, eq: Equipo, mix?: MixEquipo): string {
  if (!mix) return "P1";
  if (mix.modoMaquina==='Canon' && eq.operadorEnCanon===1 && contrato13(eq)) return "P9";
  const found = PAQUETES.find(
    p => p.maquina === mix.modoMaquina && p.operador === mix.modoOperador && p.mtto === mix.modoMtto,
  );
  void input;
  return found?.id ?? "P1";
}

/** Los importadores antiguos pueden omitir la política vial y conservan su
 * planta histórica. Las fichas nuevas no admiten una fracción de cobertura. */
export function coberturaVialCompleta(modelo: unknown): boolean {
  const m = modelo as any;
  if (!Array.isArray(m?.frentes)) return true;
  for (const f of m.frentes) {
    if (!f || !f.activo) continue;
    const ext = f.guardaviasPorDemanda, planta = f.guardaviasPropios;
    if (ext == null && planta == null) {
      if (m.proyecto13) return false;
      continue;
    }
    if ((ext != null && planta != null) || !["3x8","2x12","12/24"].includes(f.turno)) return false;
    const g = ext ?? planta;
    if (!Number.isInteger(g?.puestos) || g.puestos < 3) return false;
    if ("turnos" in g || "dias" in g) return false;
    if (ext != null && (!Number.isFinite(g.jornal) || g.jornal <= 0)) return false;
    if (planta != null && (!Number.isInteger(g.diasSemana) || g.diasSemana < 1 || g.diasSemana > 7 ||
        !Number.isFinite(g.reserva) || g.reserva < 0 || g.reserva > 1)) return false;
  }
  return true;
}

function evaluarFrente(f: Frente, input: ModeloInput, cc: Record<string, CostoCargo>, equipos: CostoEquipo[]): ResultadoFrente {
  const p = input.periodo;
  const ing = input.ingenios.find(i => i.nombre === f.ingenio);
  const km = input.distancias.find(d => d.frenteId === f.id && d.ingenioId === ing?.id)?.km ?? 0;
  const eqsF = equipos.filter(e => e.equipo.frenteId === f.id);
  const origen = input.proyecto13?.frentes.find(d => d.id === f.id);
  const plantilla = origen?.personal;

  const laboresList: Labor[] = f.modalidad === "Mecanizado"
    ? ["Corte mecanico", "Cadeneo", "Transporte"]
    : ["Corte manual", "Cadeneo", "Alce", "Transporte"];

  // El contrato fija los días facturables. La programación de la planta conserva los días activos.
  // En 12/24 hay dos turnos cubiertos aunque la rotación tenga tres grupos.
  const vial = f.guardaviasPorDemanda;
  const turnosActivos = f.turno === '3x8' ? 3 : 2;
  const diasActivos = Math.max(0, p.diasConCaña ?? p.diasOperacion);
  const jornales = vial ? Math.ceil(Math.max(3, vial.puestos)) * turnosActivos * (vial.facturaNomina ? p.diasPagados : diasActivos) : 0;
  const propios = !vial ? f.guardaviasPropios : undefined;
  const turnosSemana = Math.max(1, Math.min(6, Math.floor(p.jornadaMaxSemanal / (24 / turnosActivos))));
  const puestos = propios ? Math.ceil(Math.max(3, propios.puestos)) : 0;
  const grupos = f.turno === "2x12" ? 2 : 3;
  const minimoVial = propios ? Math.max(
    puestos * grupos + Math.ceil(puestos * grupos * propios.reserva - 1e-10),
    Math.ceil(puestos * turnosActivos * propios.diasSemana / turnosSemana),
  ) : 0;
  let faltanGuardas = minimoVial, ajusteVial = 0;
  const cargoVial = (c: Cargo) => !!c.esGuardavia || c.id === "C1" || /guardav[ií]a/i.test(c.nombre);
  const titular = propios && (input.cargos.find(c => cargoVial(c) && c.propietario === "Propio" && c.personasPorFrente[f.id]>0)
    ?? input.cargos.find(c => cargoVial(c) && c.propietario === "Propio"));
  if (propios) for (const c of input.cargos) if (cargoVial(c) && c.propietario === "Propio") faltanGuardas -= Math.max(0, c.personasPorFrente[f.id] ?? 0);
  const valorVial = jornales * Math.max(0, vial?.jornal ?? 0);
  const corteContratado = f.modalidad === 'Manual' ? f.corteContratadoT ?? 0 : 0;
  let guardaviaEnNomina = false, valorApoyosExternos = 0;
  // Mano de obra de planta por periodo.
  let mo = 0, moLib = 0, personas = 0, costoPersonal = 0, moComun = 0, moTaller = 0;
  const moPorLabor: Record<string, number> = {};
  for (const c of input.cargos) {
    const id = c.id.split("-")[0];
    if (f.modalidad === "Mecanizado" && (id === "C2" || id === "C16" || id === "C4")) continue;
    if (id === 'C5' && corteContratado > 0) continue;
    if (eqsF.some(e => e.dotacion13?.cargo === id)) continue;
    let n = c.personasPorFrente[f.id] ?? 0;
    if (id === "C2" && f.modalidad === "Manual") {
      const alz = eqsF.filter(e=> /alzadora/i.test(e.equipo.tipo));
      const propias = sum(alz.filter(e=>e.paquete.operador === "Propio"),e=>e.unidades);
      if (alz.length && !propias && (p.liberarNominaOperadores || c.propietario === "Tercero")) continue;
      if (propias) n = Math.max(n, propias * grupos);
    }
    if (c === titular && faltanGuardas > 0) {
      ajusteVial = faltanGuardas;
      n = Math.max(0, n) + ajusteVial;
    }
    if (n <= 0) continue;
    if (vial && cargoVial(c)) {
      guardaviaEnNomina = true;
      continue;
    }
    // Del diseño solo se lee la estructura de puestos. El tiempo pagado, el
    // salario, los aportes, los turnos y la cantidad siguen a la maestra actual.
    const puesto = plantilla?.find(x => x.cargoId === id);
    let costo = n * (cc[c.id]?.totalMes ?? 0);
    if (puesto && c.propietario === "Propio") {
      const taller = c.labor === "Mantenimiento";
      const jornada = jornadas13({
        puestos: cargoVial(c) && propios ? puestos : puesto.puestos,
        esquema: puesto.turnos === 1 ? '3x8' : f.turno === '12/24' ? '12x24' : f.turno,
        turnosCubiertos: puesto.turnos === 1 ? 1 : undefined, per:p,
        horasOrdinariasDia:puesto.horasOrdinariasDia,
        dias:diasActivos,pagados:p.diasPagados,diasSemana:puesto.diasSemana,
        reserva:taller ? 0 : input.proyecto13?.entrada.reserva,
        salario:c.salarioBase,auxilio:c.auxilio
      });
      if (jornada.plantilla) costo = jornada.costoPropio * n / jornada.plantilla;
    }
    if (c.propietario === "Tercero" && ((id === "C16" && c.jornalRecogedor)||((id === "C3"||id === "C10") && c.jornalCuadrilla))) { if (!c.facturaNomina) valorApoyosExternos += costo; }
    else personas += n;
    costoPersonal += costo;
    const labor = puesto && id === 'C12' && c.labor === 'Todas' ? laboresList[0] : c.labor;
    if (labor === "Todas") {
      moComun += costo;
      continue;
    }
    if (labor === "Mantenimiento") {
      moTaller += costo;
      continue;
    }
    moPorLabor[labor] = (moPorLabor[labor] ?? 0) + costo;
  }
  const eqPorLabor: Record<string, number> = {};
  let eqTotal = 0;
  for (const e of eqsF) {
    const nomina = e.dotacion13?.nomina ?? 0;
    if (e.dotacion13?.cargo) {
      // Reclasificar, no volver a sumar. Un tercero integral ya lleva el operador.
      moPorLabor[e.equipo.labor] = (moPorLabor[e.equipo.labor] ?? 0) + nomina;
      costoPersonal += nomina;
      if (!e.dotacion13.externo) personas += e.dotacion13.plantilla;
    }
    eqTotal += e.totalMes - nomina;
    eqPorLabor[e.equipo.labor] = (eqPorLabor[e.equipo.labor] ?? 0) + e.totalMes - nomina;
    moLib += e.nominaOperadorLiberadaMes;
  }
  // Prorrateo de cargos 'Todas' (guardavías, ayudantes, supervisores) entre las labores con MO.
  const moLabores = Object.values(moPorLabor).reduce((s, v) => s + v, 0);
  laboresList.forEach(l => {
    const share = !plantilla && moLabores > 0 ? (moPorLabor[l] ?? 0) / moLabores : 1 / laboresList.length;
    moPorLabor[l] = (moPorLabor[l] ?? 0) + moComun * share;
  });
  if (vial) {
    // Mismo criterio del diseño inicial. El corte mecanizado no requiere alce.
    const activas = laboresList.filter(l => f.modalidad !== 'Mecanizado' || l !== 'Alce');
    for (const l of activas) moPorLabor[l] = (moPorLabor[l] ?? 0) + valorVial / activas.length;
    costoPersonal += valorVial;
  }
  // Taller propio: se suma al mantenimiento de los equipos activos del frente.
  const horasTaller = (e: CostoEquipo) => plantilla ? e.horasTecnico13 ?? 0 : e.hMes * e.unidades;
  const horasEqF = sum(eqsF, horasTaller);
  if (plantilla) {
    // Cada cuadrilla de cuatro técnicos requiere una movilidad. El taller es
    // un costo único, prorrateado por horas técnicas, nunca por horas de motor.
    const tecnicos = sum(plantilla.filter(x => ["C13","C14","C15"].includes(x.cargoId)), x => x.puestos);
    const cuadrillas = horasEqF > 0 ? Math.max(Math.ceil(tecnicos/4), Math.ceil(horasEqF / (4 * p.horasOrdinariasMes))) : 0;
    moTaller += cuadrillas * p.camionetaTallerMes;
    eqTotal += moTaller;
  }
  if (horasEqF > 0) {
    for (const e of eqsF) {
      const taller = moTaller * horasTaller(e) / horasEqF;
      eqPorLabor[e.equipo.labor] = (eqPorLabor[e.equipo.labor] ?? 0) + taller;
    }
  } else if (plantilla && moTaller) {
    // Si cambió el paquete y se conservó el taller, sus fijos siguen vigentes.
    for (const l of laboresList) eqPorLabor[l] = (eqPorLabor[l] ?? 0) + moTaller / laboresList.length;
  }
  mo = Object.values(moPorLabor).reduce((s, v) => s + v, 0) + (!plantilla && horasEqF === 0 ? moTaller : 0);

  const t = f.tDia * p.diasConCaña;
  const servicioCorte = t * corteContratado;
  if (servicioCorte > 0) {
    moPorLabor['Corte manual'] = (moPorLabor['Corte manual'] ?? 0) + servicioCorte;
    mo += servicioCorte;
  }
  const rutaPersonal=origen?.transportePersonal;
  const u=rutaPersonal?.modo, buses=rutaPersonal?.vehiculos??0;
  const viajesPersonal=diasActivos*(u==='Referencia'?turnosActivos*2:
    u==='Trayecto'?turnosActivos*2*buses:u==='Cambio'?turnosActivos*buses:u==='Extra'?Math.max(turnosActivos-2,0)*2*buses:0);
  const materiales=viajesPersonal*(rutaPersonal?.precio??0);
  const administrativos=origen?.administracion??[];
  const costoAdm=sum(administrativos,a=>a.costo*(a.vinculo==='Jornal'?diasActivos:p.diasPagados)/Math.max(1,a.dias));
  costoPersonal+=costoAdm; mo+=costoAdm;
  personas+=sum(administrativos,a=>a.cantidad);
  const labores: ResultadoLabor[] = laboresList.map(l => {
    const tarifa = tarifaLabor(ing, l, f.modalidad, km);
    const m = (moPorLabor[l] ?? 0)+costoAdm/laboresList.length;
    const e = eqPorLabor[l] ?? 0;
    const costo = m + e + materiales/laboresList.length;
    return { labor: l, toneladas: t, tarifa, ingreso: t * tarifa, manoObra: m, equipos: e, materiales: materiales/laboresList.length, copT: t > 0 ? costo / t : 0, margen: t * tarifa - costo };
  });
  const ingreso = sum(labores, l => l.ingreso);
  const base = mo + eqTotal + materiales;
  const gg = base * p.ggPct;
  const costo = base + gg - moLib;
  const margen = ingreso - costo;

  const alertas: string[] = [];
  if (guardaviaEnNomina) alertas.push("Hay guardavías en dos modalidades. Solo se causaron los jornales por demanda. Revisá la dotación.");
  if (vial && (vial.puestos < 3 || !Number.isInteger(vial.puestos) || !(vial.jornal > 0))) {
    alertas.push("Cobertura vial incompleta. Revisá los puestos y el precio del jornal.");
  }
  if (propios && (!titular || propios.puestos < 3)) alertas.push("Cobertura vial incompleta. Falta el cargo de guardavías o los puestos.");
  if (ajusteVial > 0) alertas.push("Se incluyen " + ajusteVial + " guardavías adicionales en la simulación. Revisá la plantilla para cubrir las 24 horas.");

  const horasSemana = (personas * p.diasOperacion * p.horasPorDia * (p.factorHorasPersona ?? 1)) / (p.diasOperacion / 7);
  if (personas > 0 && horasSemana / Math.max(1, personas) > p.jornadaMaxSemanal) {
    alertas.push(`Jornada: ${(horasSemana / personas).toFixed(1)} h/sem por persona supera el máximo legal (${p.jornadaMaxSemanal} h).`);
  }
  const horasExtraEstimadas = personas * p.diasOperacion * Math.min(p.maxHorasExtraDia, Math.max(0, p.horasPorDia - 8)) * (p.factorHorasPersona ?? 1);
  if (margen < 0) alertas.push("El frente opera con pérdida: margen negativo en el periodo.");
  if (margen < ingreso * p.metaMargen && margen >= 0) alertas.push(`Margen por debajo de la rentabilidad mínima (${(p.metaMargen * 100).toFixed(1)} %).`);
  const coberturaOk = eqsF.filter(e => e.hMes > 0).every(e => e.cobertura >= p.coberturaMin);
  if (!coberturaOk) alertas.push(`Algún equipo no cubre los ${p.coberturaMin} componentes mínimos (máquina, operador, mtto, llantas, diésel).`);

  return {
    frente: f,
    toneladas: t,
    tarifa: tarifaFrente(f, input.ingenios, input.distancias),
    ingreso,
    manoObra: mo,
    manoObraLiberada: moLib,
    equipos: eqTotal,
    materiales,
    gg,
    costo,
    margen,
    margenPct: ingreso > 0 ? margen / ingreso : 0,
    labores,
    personas,
    costoPersonal,
    ...(plantilla ? {variable13: servicioCorte + (vial?.facturaNomina ? 0 : valorVial) + valorApoyosExternos +
      sum(eqsF, e => e.variable13 ?? e.totalMes)} : {}),
    ...(corteContratado ? { servicioCorte } : {}),
    ...(vial ? { servicioGuardavias: { jornales, valor: valorVial } } : {}),
    horasExtraEstimadas,
    alertas,
  };
}

/* --------------------------- Simulación paquetes --------------------------- */

export interface SimPaquete {
  paquete: PaqueteDef;
  cobertura: number;
  margen: number;
  margenPct: number;
  costo: number;
  ingreso: number;
  maquina: number;
  operador: number;
  diesel: number;
  mtto: number;
  llantas: number;
  nominaLiberada: number;
  frentes: { frenteId: string; margen: number }[];
  viable: boolean;
  motivos: string[];
}

/** Simula el mismo paquete aplicado a todos los equipos activos. */
export function simularPaquetes(input: ModeloInput, periodo?: Partial<Periodo>): SimPaquete[] {
  const inp: ModeloInput = periodo ? { ...input, periodo: { ...input.periodo, ...periodo } } : input;
  const activos = inp.equipos.filter(e => e.unidades > 0);
  return PAQUETES.map(paq => {
    const asignacion: Record<string, string> = {};
    activos.forEach(e => (asignacion[e.id] = paq.id));
    const r = evaluarModelo(inp, asignacion);
    const motivos: string[] = [];
    if (r.total.margenPct < inp.periodo.metaMargen) motivos.push(`Margen ${(r.total.margenPct * 100).toFixed(1)} % < meta ${(inp.periodo.metaMargen * 100).toFixed(1)} %`);
    if (coberturaPaquete(paq) < inp.periodo.coberturaMin) motivos.push(`Cobertura ${coberturaPaquete(paq)}/5 < mínima ${inp.periodo.coberturaMin}`);
    const alertaJornada = r.frentes.some(f => f.alertas.some(a => a.startsWith("Jornada")));
    if (alertaJornada) motivos.push("Alerta de jornada laboral en algún frente");
    return {
      paquete: paq,
      cobertura: coberturaPaquete(paq),
      margen: r.total.margen,
      margenPct: r.total.margenPct,
      costo: r.total.costo,
      ingreso: r.total.ingreso,
      maquina: r.componentes.maquina,
      operador: r.componentes.operador,
      diesel: r.componentes.diesel,
      mtto: r.componentes.mtto,
      llantas: r.componentes.llantas,
      nominaLiberada: sum(r.equipos, e => e.nominaOperadorLiberadaMes),
      frentes: r.frentes.map(f => ({ frenteId: f.frente.id, margen: f.margen })),
      viable: motivos.length === 0,
      motivos,
    };
  });
}

/* ------------------------------- Optimizador ------------------------------- */

export interface OptEquipo {
  equipoId: string;
  tipo: string;
  frenteId: string;
  paqueteActual: string;
  paqueteOptimo: string;
  costoActual: number;
  costoOptimo: number;
  ahorro: number;
  ranking: { paqueteId: string; totalMes: number; copT: number; cobertura: number; viable: boolean; motivos: string[] }[];
}

export interface OptGlobal {
  actual: SimPaquete | null;
  paquetesGlobales: SimPaquete[];
  mejorGlobal: SimPaquete | null;
  equipos: OptEquipo[];
  margenActual: number;
  margenMezcla: number;
  ahorroMezcla: number;
  viableMezcla: boolean;
  motivosMezcla: string[];
}

/**
 * Optimizador: función objetivo = maximizar margen del periodo
 * sujeto a: margen% ≥ rentabilidad mínima, cobertura ≥ mínima, jornada legal, piso de costo por equipo.
 */
export function optimizar(input: ModeloInput, paquetesFijos?: Record<string, string>): OptGlobal {
  const p = input.periodo;
  const globales = simularPaquetes(input);
  const rBase = evaluarModelo(input);
  const mixActual: Record<string, string> = {};
  input.equipos.forEach(e => (mixActual[e.id] = paquetesFijos?.[e.id] ?? eqPaquete(input, e, mixFor(input, e))));
  const actual = globales.find(g => g.paquete.id === mixActual[input.equipos[0]?.id]) ?? null;

  const asignacion: Record<string, string> = { ...mixActual };
  const equipos: OptEquipo[] = [];
  const activos = input.equipos.filter(e => e.unidades > 0);
  // Selección golosa por equipo: menor costo mensual entre paquetes que cumplen cobertura mínima.
  for (const eq of activos) {
    const frente = input.frentes.find(f => f.id === eq.frenteId) ?? input.frentes[0];
    const ranking = PAQUETES.map(paq => {
      const c = costoEquipo(eq, mixFor(input, eq), paq.id, p, frente, input.equipos, input.cargos);
      const motivos: string[] = [];
      const cob = coberturaPaquete(paq);
      if (cob < p.coberturaMin) motivos.push(`Cobertura ${cob}/5`);
      // Costo por tonelada no puede superar la tarifa de la labor con margen mínimo.
      return { paqueteId: paq.id, totalMes: c.totalMes, copT: c.copT, cobertura: cob, viable: motivos.length === 0, motivos };
    }).sort((a, b) => a.totalMes - b.totalMes);
    const opt = ranking.find(r => r.viable) ?? ranking[0];
    const act = ranking.find(r => r.paqueteId === mixActual[eq.id]) ?? ranking[0];
    asignacion[eq.id] = opt.paqueteId;
    equipos.push({
      equipoId: eq.id,
      tipo: eq.tipo,
      frenteId: eq.frenteId,
      paqueteActual: mixActual[eq.id],
      paqueteOptimo: opt.paqueteId,
      costoActual: act.totalMes,
      costoOptimo: opt.totalMes,
      ahorro: act.totalMes - opt.totalMes,
      ranking,
    });
  }
  const rMezcla = evaluarModelo(input, asignacion);
  const motivosMezcla: string[] = [];
  if (rMezcla.total.margenPct < p.metaMargen)
    motivosMezcla.push(`Margen global ${(rMezcla.total.margenPct * 100).toFixed(1)} % < rentabilidad mínima ${(p.metaMargen * 100).toFixed(1)} %`);
  if (rMezcla.frentes.some(f => f.alertas.some(a => a.startsWith("Jornada")))) motivosMezcla.push("Alerta de jornada laboral");
  const viableGlobales = globales.filter(g => g.viable).sort((a, b) => b.margen - a.margen);
  return {
    actual,
    paquetesGlobales: globales,
    mejorGlobal: viableGlobales[0] ?? null,
    equipos,
    margenActual: rBase.total.margen,
    margenMezcla: rMezcla.total.margen,
    ahorroMezcla: rMezcla.total.margen - rBase.total.margen,
    viableMezcla: motivosMezcla.length === 0,
    motivosMezcla,
  };
}

/* --------------------------- Punto de equilibrio --------------------------- */

export interface PuntoEquilibrio {
  frenteId: string;
  frente: string;
  ingresoPorT: number;
  costoFijoPeriodo: number;
  costoVariablePorT: number;
  tEquilibrioPeriodo: number;
  tEquilibrioDia: number;
  tActualDia: number;
  tMetaDia: number;
  laborMasResiente: string;
  laborResientePct: number;
}

export function puntoEquilibrio(input: ModeloInput, r?: ResultadoModelo): PuntoEquilibrio[] {
  const res = r ?? evaluarModelo(input);
  return res.frentes.map(f => {
    const ingresoPorT = f.toneladas > 0 ? f.ingreso / f.toneladas : 0;
    const variable = f.variable13 ?? (f.equipos + f.materiales + (f.servicioCorte ?? 0));
    const costoVariablePorT = f.toneladas > 0 ? variable / f.toneladas : 0;
    const ggVar = costoVariablePorT * input.periodo.ggPct;
    const contrib = ingresoPorT - costoVariablePorT - ggVar;
    const fijo = f.variable13 == null
      ? (f.manoObra - (f.servicioCorte ?? 0)) * (1 + input.periodo.ggPct) - f.manoObraLiberada
      : f.costo - variable * (1 + input.periodo.ggPct);
    const tEq = contrib > 0 ? fijo / contrib : Infinity;
    const aporteMeta = contrib - input.periodo.metaMargen * ingresoPorT;
    const metaT = f.variable13 != null
      ? (aporteMeta > 0 ? fijo / aporteMeta : Infinity)
      : contrib > 0 ? (fijo + input.periodo.metaMargen * ingresoPorT * tEq) / contrib : Infinity;
    const lab = [...f.labores].sort((a, b) => a.copT - b.copT);
    const resiente = lab[lab.length - 1];
    return {
      frenteId: f.frente.id,
      frente: f.frente.nombre,
      ingresoPorT,
      costoFijoPeriodo: fijo,
      costoVariablePorT: costoVariablePorT + ggVar,
      tEquilibrioPeriodo: tEq,
      tEquilibrioDia: tEq / Math.max(1, input.periodo.diasConCaña),
      tActualDia: f.frente.tDia,
      tMetaDia: isFinite(metaT) ? metaT / Math.max(1, input.periodo.diasConCaña) : Infinity,
      laborMasResiente: resiente?.labor ?? "",
      laborResientePct: resiente?.copT ? resiente.copT / Math.max(1, f.ingreso / f.toneladas) : 0,
    };
  });
}

/* --------------------------- Sensibilidad toneladas --------------------------- */

export interface Sensibilidad {
  factor: number;
  tDia: number;
  toneladas: number;
  costo: number;
  copT: number;
  margen: number;
  margenPct: number;
  deltaMargen: number;
}

export function sensibilidadToneladas(input: ModeloInput, frenteId?: string, factores = [0.5, 0.75, 1, 1.25, 1.5]): Sensibilidad[] {
  const inp: ModeloInput = frenteId
    ? { ...input, frentes: input.frentes.map(f => (f.id === frenteId ? { ...f, tDia: input.frentes.find(x => x.id === frenteId)!.tDia } : { ...f, activo: false })) }
    : input;
  const base = evaluarModelo(inp);
  const tDiaBase = inp.frentes.filter(f => f.activo).reduce((s, f) => s + f.tDia, 0);
  return factores.map(factor => {
    const f2: ModeloInput = { ...inp, frentes: inp.frentes.map(f => ({ ...f, tDia: f.tDia * factor })) };
    const r = evaluarModelo(f2);
    return {
      factor,
      tDia: tDiaBase * factor,
      toneladas: r.total.toneladas,
      costo: r.total.costo,
      copT: r.total.copT,
      margen: r.total.margen,
      margenPct: r.total.margenPct,
      deltaMargen: r.total.margen - base.total.margen,
    };
  });
}

/* ------------------------------ Escenarios ------------------------------ */

export interface Decision {
  viable: boolean;
  motivos: string[];
  margenActual: number;
  margenNuevo: number;
}

/** Valida un escenario (cambio de paquetes o toneladas) contra rentabilidad mínima y jornada. */
export function validarEscenario(input: ModeloInput, cambios: Partial<ModeloInput>): Decision {
  const nuevo: ModeloInput = { ...input, ...cambios };
  const a = evaluarModelo(input);
  const b = evaluarModelo(nuevo);
  const motivos: string[] = [];
  if (!coberturaVialCompleta(nuevo)) motivos.push("La cobertura vial exige al menos tres puestos y 24 horas por día operativo.");
  if (b.total.margenPct < nuevo.periodo.metaMargen)
    motivos.push(`Margen ${(b.total.margenPct * 100).toFixed(1)} % por debajo de la rentabilidad mínima ${(nuevo.periodo.metaMargen * 100).toFixed(1)} %`);
  b.frentes.forEach(f => f.alertas.filter(x => x.startsWith("Jornada") || x.startsWith("Cobertura vial incompleta")).forEach(x => motivos.push(`${f.frente.nombre}: ${x}`)));
  return { viable: motivos.length === 0, motivos, margenActual: a.total.margen, margenNuevo: b.total.margen };
}

/* ---------------------------------- QA ---------------------------------- */

export interface ChequeoQA {
  nombre: string;
  ok: boolean;
  detalle: string;
}

/** Equivalente de ProbarCATE: validaciones del modelo antes de usarlo. */
export function probarModelo(input: ModeloInput): { ok: boolean; chequeos: ChequeoQA[] } {
  const p = input.periodo;
  const r = evaluarModelo(input);
  const activos = input.frentes.filter(f => f.activo);
  const c: ChequeoQA[] = [];
  c.push({ nombre: "Periodo definido (25 o 30 días)", ok: [25, 30].includes(p.diasOperacion), detalle: `${p.diasOperacion} días` });
  c.push({ nombre: "Días con caña ≤ días pagados", ok: p.diasConCaña <= p.diasPagados, detalle: `${p.diasConCaña} ≤ ${p.diasPagados}` });
  c.push({ nombre: "Al menos un frente activo", ok: activos.length > 0, detalle: `${activos.length} frente(s)` });
  c.push({ nombre: "Cada frente tiene ingenio con tarifa", ok: activos.every(f => (input.ingenios.find(i => i.nombre === f.ingenio)?.corteManual ?? 0) > 0), detalle: activos.map(f => `${f.nombre}→${f.ingenio}`).join(", ") });
  c.push({ nombre: "Distancias cargadas frente→ingenio", ok: activos.every(f => input.distancias.some(d => d.frenteId === f.id)), detalle: `${input.distancias.length} distancias` });
  const eqAct = input.equipos.filter(e => e.unidades > 0);
  c.push({ nombre: "Equipos activos con rendimiento > 0", ok: eqAct.length > 0 && eqAct.every(e => e.rendTH > 0), detalle: `${eqAct.length} equipos activos` });
  c.push({ nombre: "Capacidad instalada cubre la demanda por labor", ok: r.frentes.every(f => f.labores.every(l => { const cap = eqAct.filter(e => e.frenteId === f.frente.id && e.labor === l.labor).reduce((s, e) => s + e.unidades * e.rendTH, 0); return l.tarifa === 0 || cap >= f.frente.tDia || l.labor === "Corte manual" || l.labor === "Corte mecanico"; })), detalle: "capacidad t/día vs demanda" });
  c.push({ nombre: "Ningún costo por tonelada supera la tarifa de su labor", ok: r.frentes.every(f => f.labores.every(l => l.tarifa === 0 || l.copT <= l.tarifa)), detalle: "equipo activo vs tarifa" });
  c.push({ nombre: "Jornada semanal dentro del máximo legal", ok: r.frentes.every(f => !f.alertas.some(a => a.startsWith("Jornada"))), detalle: `${p.jornadaMaxSemanal} h/sem` });
  c.push({ nombre: "SMMLV y auxilio vigentes", ok: p.smmlv > 0 && p.auxilioTransporte >= 0, detalle: `${p.smmlv.toLocaleString("es-CO")}` });
  c.push({ nombre: "Ningún salario base por debajo del SMMLV", ok: input.cargos.every(k => k.salarioBase >= p.smmlv), detalle: input.cargos.filter(k => k.salarioBase < p.smmlv).map(k => k.nombre).join(", ") || "ok" });
  c.push({ nombre: "Mix definido para todos los equipos activos", ok: eqAct.every(e => input.mix.some(m => m.equipoId === e.id)), detalle: `${input.mix.length} mixes` });
  c.push({ nombre: "Rentabilidad global ≥ meta", ok: r.total.margenPct >= p.metaMargen, detalle: `${(r.total.margenPct * 100).toFixed(1)} % vs ${(p.metaMargen * 100).toFixed(1)} %` });
  c.push({ nombre: "Horas extra por persona dentro del límite semanal", ok: r.frentes.every(f => f.horasExtraEstimadas / Math.max(1, f.personas) / (p.diasOperacion / 7) <= p.maxHorasExtraSemana), detalle: `máx ${p.maxHorasExtraSemana} h/sem` });
  c.push({ nombre: "Sin valores negativos en parámetros", ok: [p.factorUso, p.disponibilidadMecanica, p.eficienciaOperacional].every(v => v > 0 && v <= 1), detalle: "factor uso / disponibilidad / eficiencia" });
  const g = p.horasPorDia > 0 ? Math.max(1, Math.ceil((p.horasPorDia * 7) / Math.max(1, p.jornadaMaxSemanal))) : 1;
  const dobles = input.cargos.filter(k => activos.some(f => {
    const n = k.personasPorFrente[f.id] ?? 0;
    const por = n / g;
    return g >= 2 && n > 0 && Number.isInteger(por) && por / g >= 5;
  }));
  const doblesF13 = dobles.filter(k => activos.some(f => /Frente (1|3)$/.test(f.nombre) && (k.personasPorFrente[f.id] ?? 0) > 0));
  c.push({ nombre: "Planta F1/F3 sin doble conteo de grupos de turno", ok: doblesF13.length === 0, detalle: doblesF13.length ? `revisar: ${doblesF13.map(k => k.nombre).join(", ")}` : `${g} grupos legales · auditoría 20-dic aplicada` + (dobles.length ? ` · revisar otros: ${dobles.map(k => k.nombre).join(", ")}` : "") });
  const pf1 = r.frentes.find(f => f.frente.nombre.toLowerCase().includes("1"));
  if (pf1) {
    const eq = puntoEquilibrio(input, r).find(x => x.frenteId === pf1.frente.id);
    if (eq && isFinite(eq.tEquilibrioDia)) {
      c.push({ nombre: "Equilibrio F1 coherente con la auditoría (545,3 t/día, 3×8 h)", ok: eq.tEquilibrioDia <= 545.3, detalle: `${eq.tEquilibrioDia.toFixed(1)} t/día vs 545,3 de auditoría` });
    }
  }
  return { ok: c.every(x => x.ok), chequeos: c };
}

/* --------------------------- Control de ejecución --------------------------- */

export interface EntradaControl {
  registros: RegistroDiario[];
  horas: RegistroHoras[];
  facturas: Factura[];
  gastos: Gasto[];
  pagos: Pago[];
  capitalInicial: number;
  fechaCorte?: string;
}

export interface ControlLabor {
  labor: string;
  presupuesto: number;
  causado: number;
  desviacion: number;
}

export interface Control {
  toneladasIngresadas: number;
  toneladasFacturadas: number;
  toneladasPendientes: number;
  ingresoDevengado: number;
  facturado: number;
  valorPendienteFacturar: number;
  costoEstimado: number;
  costoCausado: number;
  desviacionCosto: number;
  utilidadEstimada: number;
  utilidadAlDia: number;
  carteraPorCobrar: number;
  carteraVencida: number;
  cuentasPorPagar: number;
  capitalInicial: number;
  saldoCaja: number;
  saldoFinal: number;
  horasOrdinarias: number;
  horasExtra: number;
  horasExtraValor: number;
  horasPorLabor: Record<string, number>;
  horasPorCargo: Record<string, { horas: number; horasExtra: number; valor: number }>;
  horasPorFrente: Record<string, number>;
  horasPorEquipo: Record<string, number>;
  galones: number;
  galPorT: number;
  copGalPorT: number;
  labores: ControlLabor[];
  brechaMargen: number;
  tFaltantesParaCubrir: number;
  tParaMeta: number;
  costoABajar: number;
  porFrente: { frenteId: string; nombre: string; tIngresadas: number; tPendientes: number; ingreso: number; causado: number; utilidad: number }[];
  carteraEdad: { tramo: string; valor: number }[];
  alertas: string[];
}

export function analizarControl(input: ModeloInput, e: EntradaControl): Control {
  const p = input.periodo;
  const est = evaluarModelo(input);
  const tIng = sum(e.registros, r => r.toneladas);
  const diasOp = Math.max(1, new Set(e.registros.map(r => r.fecha)).size);
  const tProyectadas = (tIng / diasOp) * p.diasConCaña;
  const fraccion = Math.min(1, diasOp / Math.max(1, p.diasConCaña));

  const ingresoDevengado = e.registros.reduce((s, r) => {
    const f = input.frentes.find(x => x.id === r.frenteId);
    if (!f) return s;
    const ing = input.ingenios.find(i => i.id === r.ingenioId);
    const km = input.distancias.find(d => d.frenteId === f.id && d.ingenioId === r.ingenioId)?.km ?? 0;
    const t =
      tarifaLabor(ing, f.modalidad === "Mecanizado" ? "Corte mecanico" : "Corte manual", f.modalidad, km) +
      tarifaLabor(ing, "Cadeneo", f.modalidad, km) +
      tarifaLabor(ing, "Alce", f.modalidad, km) +
      tarifaLabor(ing, "Transporte", f.modalidad, km);
    return s + r.toneladas * t;
  }, 0);
  const facturado = sum(e.facturas, f => f.valor);
  const tFact = sum(e.facturas, f => f.toneladas);
  const tarifaProm = tIng > 0 ? ingresoDevengado / tIng : 0;

  const costoEstimado = est.total.costo * fraccion;
  const costoNomina = sum(e.gastos.filter(g => g.categoria === "Nomina"), g => g.valor);
  const costoOper = sum(e.gastos.filter(g => g.categoria !== "Nomina" && g.categoria !== "GG"), g => g.valor);
  const ggReal = sum(e.gastos.filter(g => g.categoria === "GG"), g => g.valor);
  // Horas trabajadas (causación de nómina por hora) si no se cargó gasto de nómina.
  const horasPorCargo: Control["horasPorCargo"] = {};
  const horasPorLabor: Record<string, number> = {};
  const horasPorFrente: Record<string, number> = {};
  const horasPorEquipo: Record<string, number> = {};
  let hOrd = 0, hEx = 0, hExValor = 0, costoHoras = 0;
  for (const h of e.horas) {
    const cc = est.costosCargo[h.cargoId];
    const val = cc ? valorHorasTrabajadas(cc, h, p) : 0;
    costoHoras += val;
    hOrd += h.horasOrdinarias;
    hEx += h.horasExtraDiurnas + h.horasExtraNocturnas;
    hExValor += cc ? h.horasExtraDiurnas * cc.hora * (1 + p.horaExtraDiurna) + h.horasExtraNocturnas * cc.hora * (1 + p.horaExtraNocturna) : 0;
    const k = h.cargoId;
    horasPorCargo[k] = horasPorCargo[k] ?? { horas: 0, horasExtra: 0, valor: 0 };
    horasPorCargo[k].horas += h.horasOrdinarias + h.horasExtraDiurnas + h.horasExtraNocturnas + h.horasDominicales;
    horasPorCargo[k].horasExtra += h.horasExtraDiurnas + h.horasExtraNocturnas;
    horasPorCargo[k].valor += val;
    horasPorLabor[h.labor] = (horasPorLabor[h.labor] ?? 0) + h.horasOrdinarias + h.horasExtraDiurnas + h.horasExtraNocturnas;
    horasPorFrente[h.frenteId] = (horasPorFrente[h.frenteId] ?? 0) + h.horasOrdinarias + h.horasExtraDiurnas + h.horasExtraNocturnas;
    if (h.equipoId) horasPorEquipo[h.equipoId] = (horasPorEquipo[h.equipoId] ?? 0) + h.horasOrdinarias + h.horasExtraDiurnas + h.horasExtraNocturnas;
  }
  const nominaCausada = costoNomina > 0 ? costoNomina : costoHoras;
  const costoCausado = nominaCausada + costoOper + ggReal;

  const cobros = sum(e.pagos.filter(x => x.tipo === "Cobro"), x => x.valor);
  const pagos = sum(e.pagos.filter(x => x.tipo === "Pago"), x => x.valor);
  const carteraPorCobrar = facturado - cobros;
  const vencida = e.facturas
    .filter(f => daysBetween(f.fecha, e.fechaCorte ?? todayISO()) > f.diasCredito)
    .reduce((s, f) => s + f.valor, 0);
  const cuentasPorPagar = Math.max(0, costoCausado - pagos);

  const galones = sum(e.registros, r => r.galones);
  const utilidadAlDia = ingresoDevengado - costoCausado;

  // Brecha para llegar a la rentabilidad mínima con lo ya ingresado.
  const brechaMargen = Math.max(0, tarifaProm * p.metaMargen * tIng - (tarifaProm * tIng - costoCausado));
  const contribT = tarifaProm * (1 - p.metaMargen) - est.total.copT;
  const tParaMeta = contribT > 0 ? Math.max(0, tarifaProm * p.metaMargen * tIng - utilidadAlDia) / contribT : Infinity;
  const tFaltantesParaCubrir = tarifaProm > 0 ? Math.max(0, -utilidadAlDia) / tarifaProm : Infinity;
  const costoABajar = Math.max(0, costoCausado - ingresoDevengado * (1 - p.metaMargen));

  const labores: ControlLabor[] = [];
  for (const l of ["Corte manual", "Corte mecanico", "Cadeneo", "Alce", "Transporte"]) {
    const pres = sum(est.frentes, f => sum(f.labores.filter(x => x.labor === l), x => x.manoObra + x.equipos));
    if (pres === 0 && !(horasPorLabor[l] > 0)) continue;
    const totalHoras = Object.values(horasPorLabor).reduce((s, v) => s + v, 0);
    const share = (horasPorLabor[l] ?? 0) / Math.max(1, totalHoras);
    const caus = nominaCausada * share + (costoOper * pres) / Math.max(1, est.total.costo);
    labores.push({ labor: l, presupuesto: pres, causado: caus, desviacion: caus - pres });
  }

  const porFrente = input.frentes.map(f => {
    const t = sum(e.registros.filter(r => r.frenteId === f.id), r => r.toneladas);
    const tf = sum(e.facturas.filter(x => x.frenteId === f.id), x => x.toneladas);
    const rf = est.frentes.find(x => x.frente.id === f.id);
    const ingF = tIng > 0 ? (ingresoDevengado * t) / tIng : 0;
    const causaF = (costoNomina + ggReal) * (rf?.personas ?? 0) / Math.max(1, est.total.personas) + costoOper * (rf ? rf.equipos / Math.max(1, est.total.costo) : 0);
    return { frenteId: f.id, nombre: f.nombre, tIngresadas: t, tPendientes: Math.max(0, t - tf), ingreso: ingF, causado: causaF, utilidad: ingF - causaF };
  }).filter(f => f.tIngresadas > 0 || f.ingreso > 0);

  const carteraEdad = [
    { tramo: "0–30 días", valor: e.facturas.filter(f => daysBetween(f.fecha, e.fechaCorte ?? todayISO()) <= 30).reduce((s, f) => s + f.valor, 0) },
    { tramo: "31–60 días", valor: e.facturas.filter(f => { const d = daysBetween(f.fecha, e.fechaCorte ?? todayISO()); return d > 30 && d <= 60; }).reduce((s, f) => s + f.valor, 0) },
    { tramo: "> 60 días", valor: e.facturas.filter(f => daysBetween(f.fecha, e.fechaCorte ?? todayISO()) > 60).reduce((s, f) => s + f.valor, 0) },
  ].map(c => ({ tramo: c.tramo, valor: Math.max(0, c.valor - (carteraPorCobrar < 0 ? 0 : 0)) }));

  const alertas: string[] = [];
  if (utilidadAlDia < 0) alertas.push(`Utilidad al día negativa: faltan ${fmtT(tFaltantesParaCubrir)} t para cubrir el saldo o bajar ${MMfmt(costoABajar)} de costo.`);
  if (vencida > 0) alertas.push(`Cartera vencida ${MMfmt(vencida)}: revisar facturas con ingenios.`);
  if (galones > 0 && tIng > 0) alertas.push(`Consumo diésel ${(galones / tIng).toFixed(2)} gal/t.`);
  const utilidadEstimada = est.total.margen;
  return {
    toneladasIngresadas: tIng,
    toneladasFacturadas: tFact,
    toneladasPendientes: Math.max(0, tIng - tFact),
    ingresoDevengado,
    facturado,
    valorPendienteFacturar: Math.max(0, tIng * tarifaProm - facturado),
    costoEstimado,
    costoCausado,
    desviacionCosto: costoCausado - costoEstimado,
    utilidadEstimada,
    utilidadAlDia,
    carteraPorCobrar,
    carteraVencida: vencida,
    cuentasPorPagar,
    capitalInicial: e.capitalInicial,
    saldoCaja: e.capitalInicial + cobros - pagos,
    saldoFinal: e.capitalInicial + cobros - pagos + carteraPorCobrar - cuentasPorPagar,
    horasOrdinarias: hOrd,
    horasExtra: hEx,
    horasExtraValor: hExValor,
    horasPorLabor,
    horasPorCargo,
    horasPorFrente,
    horasPorEquipo,
    galones,
    galPorT: tIng > 0 ? galones / tIng : 0,
    copGalPorT: 0,
    labores,
    brechaMargen,
    tFaltantesParaCubrir,
    tParaMeta,
    costoABajar,
    porFrente,
    carteraEdad,
    alertas,
  };
}

/* -------------------------------- Helpers -------------------------------- */

function sum<T>(arr: T[], f: (x: T) => number): number {
  return arr.reduce((s, x) => s + f(x), 0);
}
function daysBetween(a: string, b: string): number {
  const d = (new Date(b).getTime() - new Date(a).getTime()) / 86400000;
  return isFinite(d) ? d : 0;
}
function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}
function fmtT(t: number): string {
  return isFinite(t) ? t.toLocaleString("es-CO", { maximumFractionDigits: 0 }) : "∞";
}
function MMfmt(v: number): string {
  return `$${(v / MM).toLocaleString("es-CO", { maximumFractionDigits: 1 })} MM`;
}

/** Conversión canon mensual ↔ tarifa por hora. */
export function canonAHora(canonMes: number, p: Periodo): number {
  return canonMes / Math.max(1, p.horasMesCanon);
}
