/** Reglas de planificación V11. Son hipótesis editables, no mediciones de campo. */
import { costoCargo, evaluarModelo } from "./engine";
import type {
  Cargo,
  Equipo,
  Frente,
  ModeloInput,
  Periodo,
  Labor,
} from "./types";

export const PARAMS_PLAN = {
  uso: 0.85,
  disponibilidad: 0.92,
  eficiencia: 0.88,
  pautaAlta: 3,
  pautaBase: 2,
  umbralRecogedores: 0.85,
  reservaOperativaViajes: 0.1,
  intervalosPM: [250, 500, 1000, 2000] as readonly number[],
  hhPMPor1000h: 8,
  hhCorrectivoPor1000h: 10,
  camionetaMes: 3500000,
  horasTecnicoMes: 210,
  seguridadStock: 0.15,
  zonaAlquiler: 0.1,
  trm: 3800,
  precioGal: 11500,
  vidaH: 20000,
  residual: 0.15,
  vidaMeses: 60,
  corteManualTHPersona: 1.5,
  nota: "hipótesis editable: valida horómetro, rutina, precio y soporte antes de presupuestar",
} as const;

const finito = (v: number, defecto = 0) => (Number.isFinite(v) ? v : defecto);
const noNeg = (v: number) => Math.max(0, finito(v));
const cociente = (a: number, b: number) => (finito(b) > 0 ? a / b : 0);
const suma = <T>(xs: T[], f: (x: T) => number) =>
  xs.reduce((s, x) => s + f(x), 0);

/* ------------------------------ Turnos y dotación ------------------------------ */
export interface PuestoDotacion {
  id: string;
  nombre: string;
  puestosPorTurno: number;
  disponibles: number;
}
export interface EsquemaTurnos {
  id: "2x12" | "3x8" | "12/24";
  turnos: number;
  horasTurno: number;
  diasTrabajoSemana: number;
  jornadaMaxSemanal: number;
  relevos?: number;
  horasSemana?: number;
}
export interface DotacionFila {
  puestoId: string;
  puesto: string;
  necesarios: number;
  disponibles: number;
  faltantes: number;
  sobrantes: number;
  reserva: number;
  relevos: number;
  horasPersonaSemana: number;
  horasExtraSemanaPersona: number;
  horasExtraSemanaTotal: number;
  horasExtraPeriodo: number;
  costoSemanal: number;
  costoPeriodoSinExtras: number;
  costoHorasExtraPeriodo: number;
  costoPeriodo: number;
  alertaJornada: boolean;
}
export interface ResultadoDotacion {
  esquema: string;
  filas: DotacionFila[];
  necesarios: number;
  disponibles: number;
  faltantes: number;
  reserva: number;
  costoSemanal: number;
  costoPeriodo: number;
  horasExtraPeriodo: number;
  costoPeriodoSinExtras: number;
  costoHorasExtraPeriodo: number;
  alertaJornada: boolean;
  semanasPeriodo: number;
}
/** ROUNDUP de horas semanales / capacidad legal semanal; 2×12 y 3×8 no se mezclan. */
export function calcularDotacion(
  puestos: PuestoDotacion[],
  cargo: Cargo,
  periodo: Periodo,
  esquema: EsquemaTurnos
): ResultadoDotacion {
  const { turnos, horasTurno, diasTrabajoSemana, jornadaMaxSemanal } = esquema;
  const horas = finito(horasTurno);
  if (
    !Number.isInteger(turnos) ||
    turnos < 1 ||
    !finito(horasTurno) ||
    horasTurno <= 0 ||
    turnos * horasTurno > 24 ||
    !Number.isInteger(diasTrabajoSemana) ||
    diasTrabajoSemana < 1 ||
    diasTrabajoSemana > 7 ||
    !finito(jornadaMaxSemanal) ||
    jornadaMaxSemanal <= 0
  ) {
    throw new Error(
      "Turnos enteros ≥ 1, horas > 0, turnos × horas ≤ 24, días 1–7 y jornada positiva."
    );
  }
  const cc = costoCargo(cargo, periodo);
  const semanasPeriodo = Math.max(1 / 7, noNeg(periodo.diasOperacion) / 7);
  const relevos = Math.max(1, Math.ceil(finito(esquema.relevos ?? turnos)));
  const filas = puestos.map(p => {
    const puestosTurno = noNeg(p.puestosPorTurno);
    const horasSemana =
      esquema.horasSemana ?? puestosTurno * turnos * horas * diasTrabajoSemana;
    const necesarios = ["C2", "C16"].includes(cargo.id.split("-")[0])
      ? Math.ceil(puestosTurno) * modeloTurno(esquema.id).operadoresPorEquipo
      : horasSemana > 0
        ? Math.ceil(
            finito(horasSemana) / (jornadaMaxSemanal * diasTrabajoSemana) -
              1e-10
          )
        : 0;
    const disponibles = noNeg(p.disponibles);
    const faltantes = Math.max(0, necesarios - disponibles);
    const sobrantes = Math.max(0, disponibles - necesarios);
    const horasPersonaSemana = cociente(finito(horasSemana), necesarios);
    const horasExtraSemanaPersona =
      Math.max(0, horas - 8) * turnos * diasTrabajoSemana;
    const horasExtraPeriodo = horasExtraSemanaPersona * semanasPeriodo;
    const extraUnitario =
      cc.hora * (1 + periodo.horaExtraDiurna) * horasExtraPeriodo;
    const base = disponibles * cc.totalMes;
    const extra = disponibles * extraUnitario;
    const costoPeriodo = base + extra;
    return {
      puestoId: p.id,
      puesto: p.nombre,
      necesarios,
      disponibles,
      faltantes,
      sobrantes,
      reserva: sobrantes,
      relevos,
      horasPersonaSemana,
      horasExtraSemanaPersona,
      horasExtraSemanaTotal: horasExtraSemanaPersona * disponibles,
      horasExtraPeriodo: horasExtraPeriodo * disponibles,
      costoSemanal: cociente(costoPeriodo, semanasPeriodo),
      costoPeriodoSinExtras: base,
      costoHorasExtraPeriodo: extra,
      costoPeriodo,
      alertaJornada:
        necesarios > 0 && horasPersonaSemana > jornadaMaxSemanal + 1e-9,
    };
  });
  const total = (
    k: keyof Pick<
      DotacionFila,
      | "necesarios"
      | "disponibles"
      | "faltantes"
      | "reserva"
      | "costoSemanal"
      | "costoPeriodo"
      | "horasExtraPeriodo"
    >
  ) => suma(filas, f => f[k]);
  return {
    esquema: `${turnos}×${horas}`,
    filas,
    necesarios: total("necesarios"),
    disponibles: total("disponibles"),
    faltantes: total("faltantes"),
    reserva: total("reserva"),
    costoSemanal: total("costoSemanal"),
    costoPeriodo: total("costoPeriodo"),
    horasExtraPeriodo: total("horasExtraPeriodo"),
    costoPeriodoSinExtras: suma(filas, f => f.costoPeriodoSinExtras),
    costoHorasExtraPeriodo: suma(filas, f => f.costoHorasExtraPeriodo),
    alertaJornada: filas.some(f => f.alertaJornada),
    semanasPeriodo,
  };
}

/* -------------------------- Alce manual -------------------------- */
export interface AlzadoraDotacion {
  id: string;
  nombre: string;
  unidades: number;
  utilizacion: number;
  turno?: "2x12" | "3x8" | "12/24";
  mecanizado?: boolean;
  incluido?: boolean;
  pautaAuto?: boolean;
  pautaManual?: number;
}
export interface FilaAlzadores {
  id: string;
  nombre: string;
  pautaAuto: number;
  pautaAplicada: number;
  grupos: number;
  turnos: number;
  alzadoresPorTurno: number;
  alzadoresPropios: number;
  alzadoresTerceros: number;
  recogedoresPorTurno: number;
  recogedores: number;
  cantidad: number;
}
/** C2 cubre una cabina por turno. C16 es la cuadrilla manual detrás de la máquina.
 * El paso de dos turnos diarios a tres grupos en 12/24 solo se aplica una vez. */
export function calcularAlzadores(alzadoras: AlzadoraDotacion[]): FilaAlzadores[] {
  return alzadoras.map(a => {
    const mt = modeloTurno(a.turno ?? "2x12");
    const grupos = mt.operadoresPorEquipo;
    const alzadoresPorTurno = a.mecanizado ? 0 : Math.ceil(noNeg(a.unidades));
    const pautaAuto = a.utilizacion >= PARAMS_PLAN.umbralRecogedores ? PARAMS_PLAN.pautaAlta : PARAMS_PLAN.pautaBase;
    const pautaAplicada = !alzadoresPorTurno ? 0 : a.pautaAuto === false ? a.pautaManual ?? 2 : pautaAuto;
    if (![0, 1, 2, 3].includes(pautaAplicada)) throw new Error("Elegí 0, 1, 2 o 3 recogedores por alzadora y turno.");
    const cantidad = alzadoresPorTurno * grupos;
    const recogedoresPorTurno = alzadoresPorTurno * pautaAplicada;
    return {
      id: a.id, nombre: a.nombre, pautaAuto, pautaAplicada, grupos,
      turnos: mt.turnos, alzadoresPorTurno, cantidad,
      alzadoresPropios: a.incluido ? 0 : cantidad,
      alzadoresTerceros: a.incluido ? cantidad : 0,
      recogedoresPorTurno, recogedores: recogedoresPorTurno * grupos,
    };
  });
}

/* ------------------------------- Capacidad y horas ------------------------------- */
export interface FilaCapacidad {
  labor: "Corte" | "Alce" | "Cadeneo" | "Transporte";
  unidades: number;
  rendTH: number;
  nominalTHDia: number;
  efectivaTHDia: number;
  uso: number;
  disponibilidad: number;
  eficiencia: number;
  horasUnidadDia: number;
  horasEquipoDia: number;
  horasEquipoSemana: number;
  horasEquipoPeriodo: number;
  horasEquipoAnio: number;
  dieselGalDia: number;
  origen: string;
}
export interface CapacidadFrente {
  frenteId: string;
  nombre: string;
  demandaTDia: number;
  cuotaTDia: number;
  nominalTHDia: number;
  efectivaTHDia: number;
  entregaTHDia: number;
  cuello: string;
  labores: FilaCapacidad[];
  viajesDia: number;
  cicloH: number;
  horasUnidadDia: number;
  dieselGalDia: number;
  diasAnio: number;
  tarifaCOP: number;
  facturacionDia: number;
  alerta: string;
  /** Libro V11: ciclo por distancia (ida y vuelta) y flota requerida/ociosa por frente. */
  transporte: ResultadoCiclo & ResultadoFlota & { km: number };
}
export interface OpcionesCapacidad {
  uso: number;
  disponibilidad: number;
  eficiencia: number;
  tarifaCOP: number;
  km: number;
  manualCutTH: number;
  personasCorte: number;
  personasAlce: number;
  personasCadeneo: number;
  personasTransporte: number;
  /** Horas útiles de tractomula al día (libro: 17 = 24 − 7 de mtto/varada). */
  horasTransporte?: number;
  minutosEsperaIngenio?: number;
  minutosPorKmVacio?: number;
  minutosPorKmCargado?: number;
}
/* --------------------- Transporte (libro CapacidadFrentes V11) ---------------------
 * Ciclo = espera en ingenio + km×min/km vacío + maniobra en el frente + km×min/km cargado.
 * Valida contra la hoja "JUEVES 26": F1 5 km → 112,45 min, 11,74 viajes, 622,1 t/TM/día. */
export const PARAMS_TRANSPORTE = {
  minutosEsperaIngenio: 70, // ESCENARIO: 23 cargue + 22 descargue + 5 muestreo + 5 revisión + 5 tanqueo + 10 calibración
  minutosManiobraFrente: 30,
  minutosManiobraFrenteLargo: 45, // el libro lo usa cuando km > 10
  kmFrenteLargo: 10,
  minutosPorKmVacio: 1.99, // hoja diaria: ≈30 km/h real
  minutosPorKmCargado: 2.5, // hoja diaria: ≈24 km/h real
  horasDisponiblesDia: 17, // ESCENARIO: 24 h − 7 h de mantenimiento y varada
  cubrimientoMinimo: 1.1, // margen por averías en frentes medios (análisis UMAP)
};
export interface ParametrosCiclo {
  km: number;
  toneladasPorViaje: number;
  horasDisponiblesDia?: number;
  minutosEsperaIngenio?: number;
  minutosManiobraFrente?: number;
  minutosPorKmVacio?: number;
  minutosPorKmCargado?: number;
}
export interface ResultadoCiclo {
  cicloMin: number;
  horasCiclo: number;
  minutosManiobraFrente: number;
  viajesEquipoDia: number;
  toneladasEquipoDia: number;
}
export function cicloTransporte(c: ParametrosCiclo): ResultadoCiclo {
  const km = noNeg(c.km);
  const t = PARAMS_TRANSPORTE;
  const maniobra = finito(
    c.minutosManiobraFrente ?? NaN,
    km > t.kmFrenteLargo ? t.minutosManiobraFrenteLargo : t.minutosManiobraFrente
  );
  const minVacio = c.minutosPorKmVacio ?? t.minutosPorKmVacio;
  const minCargado = c.minutosPorKmCargado ?? t.minutosPorKmCargado;
  const cicloMin =
    noNeg(c.minutosEsperaIngenio ?? t.minutosEsperaIngenio) +
    km * minVacio +
    maniobra +
    km * minCargado;
  const horasCiclo = cicloMin / 60;
  const viajes = cociente(
    c.horasDisponiblesDia ?? t.horasDisponiblesDia,
    Math.max(1e-6, horasCiclo)
  );
  return {
    cicloMin,
    horasCiclo,
    minutosManiobraFrente: maniobra,
    viajesEquipoDia: viajes,
    toneladasEquipoDia: viajes * noNeg(c.toneladasPorViaje),
  };
}
export interface ResultadoFlota {
  viajesFrenteDia: number;
  equiposRequeridos: number;
  flotaAsignada: number;
  capacidadTDia: number;
  cubrimiento: number;
  deficitTDia: number;
  equiposOciosos: number;
  tHTractomula: number;
  alerta: string;
}
/** Flota hacia atrás desde la cuota. flotaAsignada 0/undefined = la calculada (redondeo hacia arriba). */
export function flotaRequerida(
  cuotaTDia: number,
  ciclo: ResultadoCiclo,
  flotaAsignada?: number,
  horasDisponiblesDia = PARAMS_TRANSPORTE.horasDisponiblesDia,
  toneladasPorViaje?: number
): ResultadoFlota {
  const cuota = noNeg(cuotaTDia);
  const tEq = ciclo.toneladasEquipoDia;
  const tViaje =
    toneladasPorViaje && toneladasPorViaje > 0
      ? toneladasPorViaje
      : cociente(tEq, Math.max(1e-6, ciclo.viajesEquipoDia));
  const viajesFrenteDia = cociente(cuota, Math.max(1e-6, tViaje));
  const req = cociente(viajesFrenteDia, Math.max(1e-6, ciclo.viajesEquipoDia));
  const flota = flotaAsignada && flotaAsignada > 0 ? Math.round(flotaAsignada) : Math.ceil(req - 1e-9);
  const capacidad = flota * tEq;
  const cubrimiento = cociente(capacidad, cuota);
  const deficit = Math.max(0, cuota - capacidad);
  // Ociosa = tractomula que no hace falta ni parcialmente (la fracción que completa la cuota sigue siendo necesaria).
  const ociosos = Math.max(0, Math.floor(flota - req + 1e-9));
  const alerta =
    deficit > 0
      ? `Falta flota: ${deficit.toFixed(0)} t/día sin cubrir (${req.toFixed(2)} TM requeridas, ${flota} asignadas).`
      : ociosos > 0
        ? `${ociosos} tractomula(s) ociosas: capacidad ${cubrimiento.toFixed(2)}× la cuota.`
        : "";
  return {
    viajesFrenteDia,
    equiposRequeridos: req,
    flotaAsignada: flota,
    capacidadTDia: capacidad,
    cubrimiento,
    deficitTDia: deficit,
    equiposOciosos: ociosos,
    tHTractomula: cociente(capacidad, Math.max(1e-6, horasDisponiblesDia)),
    alerta,
  };
}
/* --------------------- Reasignación diaria de flota entre frentes ---------------------
 * Hallazgo UMAP del libro V11: 26 TM faltantes en frentes largos vs 36 ociosas en frentes cercanos.
 * Mover solo unidades ociosas (no rompe la cuota del donante) al receptor con más t/TM por día. */
export interface FrenteFlota {
  frenteId: string;
  nombre?: string;
  cuotaTDia: number;
  ciclo: ResultadoCiclo;
  flota: number;
  horasDisponiblesDia?: number;
  toneladasPorViaje?: number;
  /** Unidades máximas que puede recibir (restricción de vía, hacienda, patio). */
  maxExtra?: number;
  /** Unidades que no puede ceder (piso operativo). */
  minFlota?: number;
}
export interface MovimientoFlota {
  de: string;
  a: string;
  unidades: number;
  toneladasRecuperadas: number;
}
export interface FilaReasignacion extends ResultadoFlota {
  frenteId: string;
  nombre: string;
  flotaInicial: number;
  recibidas: number;
  cedidas: number;
  deficitAntes: number;
  cubrimientoAntes: number;
  capacidadAntes: number;
}
export interface ResultadoReasignacion {
  frentes: FilaReasignacion[];
  movimientos: MovimientoFlota[];
  deficitAntesTDia: number;
  deficitDespuesTDia: number;
  ociosasAntes: number;
  ociosasDespues: number;
  toneladasRecuperadas: number;
  cubrimientoPromedioAntes: number;
  cubrimientoPromedioDespues: number;
  alertas: string[];
}
export function reasignarFlota(frentes: FrenteFlota[]): ResultadoReasignacion {
  const base = frentes.map(f => {
    const flotaInicial = Math.max(0, Math.round(noNeg(f.flota)));
    const horas = f.horasDisponiblesDia ?? PARAMS_TRANSPORTE.horasDisponiblesDia;
    const r = flotaRequerida(f.cuotaTDia, f.ciclo, flotaInicial, horas, f.toneladasPorViaje);
    return { f, horas, flota: flotaInicial, minFlota: Math.max(0, Math.round(f.minFlota ?? 0)) };
  });
  const estado = base.map(b => ({
    ...b,
    antes: flotaRequerida(b.f.cuotaTDia, b.f.ciclo, b.flota, b.horas, b.f.toneladasPorViaje),
    recibidas: 0,
    cedidas: 0,
  }));
  const movimientos: MovimientoFlota[] = [];
  const promedio = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
  const capacidadDe = (e: (typeof estado)[number]) => e.flota * e.f.ciclo.toneladasEquipoDia;
  // Repetir hasta que no haya traslados útiles (cada traslado mueve 1 unidad; máx. unidades en juego).
  const limite = estado.reduce((s, e) => s + e.flota, 0) + 1;
  for (let paso = 0; paso < limite; paso++) {
    const receptores = estado
      .filter(e => {
        const falta = noNeg(e.f.cuotaTDia) - capacidadDe(e);
        const tope = e.f.maxExtra ?? Infinity;
        return falta > 1e-9 && e.recibidas < tope && e.f.ciclo.toneladasEquipoDia > 0;
      })
      .sort((a, b) =>
        b.f.ciclo.toneladasEquipoDia - a.f.ciclo.toneladasEquipoDia ||
        a.f.frenteId.localeCompare(b.f.frenteId)
      );
    const donantes = estado
      .filter(e => e.flota - 1 >= Math.ceil(e.f.cuotaTDia > 0 ? e.antes.equiposRequeridos - 1e-9 : 0) && e.flota - 1 >= e.minFlota)
      .sort((a, b) =>
        a.f.ciclo.toneladasEquipoDia - b.f.ciclo.toneladasEquipoDia ||
        a.f.frenteId.localeCompare(b.f.frenteId)
      );
    const a = receptores[0];
    const d = donantes.find(x => x !== a);
    if (!a || !d) break;
    const faltaA = noNeg(a.f.cuotaTDia) - capacidadDe(a);
    const ganancia = Math.min(a.f.ciclo.toneladasEquipoDia, faltaA);
    d.flota -= 1;
    d.cedidas += 1;
    a.flota += 1;
    a.recibidas += 1;
    movimientos.push({
      de: d.f.frenteId,
      a: a.f.frenteId,
      unidades: 1,
      toneladasRecuperadas: ganancia,
    });
  }
  const filas: FilaReasignacion[] = estado.map(e => {
    const despues = flotaRequerida(e.f.cuotaTDia, e.f.ciclo, e.flota, e.horas, e.f.toneladasPorViaje);
    return {
      ...despues,
      frenteId: e.f.frenteId,
      nombre: e.f.nombre ?? e.f.frenteId,
      flotaInicial: e.antes.flotaAsignada,
      recibidas: e.recibidas,
      cedidas: e.cedidas,
      deficitAntes: e.antes.deficitTDia,
      cubrimientoAntes: e.antes.cubrimiento,
      capacidadAntes: e.antes.capacidadTDia,
    };
  });
  const deficitAntes = filas.reduce((s, f) => s + f.deficitAntes, 0);
  const deficitDespues = filas.reduce((s, f) => s + f.deficitTDia, 0);
  const alertas = filas
    .filter(f => f.deficitTDia > 1e-6)
    .map(
      f =>
        `${f.nombre}: siguen faltando ${f.deficitTDia.toFixed(0)} t/día; no hay tractomulas ociosas que ceder o se alcanzó maxExtra.`
    );
  return {
    frentes: filas,
    movimientos,
    deficitAntesTDia: deficitAntes,
    deficitDespuesTDia: deficitDespues,
    ociosasAntes: estado.reduce((s, e) => s + e.antes.equiposOciosos, 0),
    ociosasDespues: filas.reduce((s, f) => s + f.equiposOciosos, 0),
    toneladasRecuperadas: movimientos.reduce((s, m) => s + m.toneladasRecuperadas, 0),
    cubrimientoPromedioAntes: promedio(
      filas.map(f => cociente(f.capacidadAntes, f.deficitAntes + f.capacidadAntes))
    ),
    cubrimientoPromedioDespues: promedio(
      filas.map(f => cociente(f.capacidadTDia, f.deficitTDia + f.capacidadTDia))
    ),
    alertas,
  };
}
export function capacidadLabor(
  eq: Equipo,
  p: Periodo,
  demanda?: number,
  opciones?: Partial<OpcionesCapacidad>
): FilaCapacidad {
  const uso = finito(opciones?.uso ?? p.factorUso);
  const disponibilidad = finito(
    opciones?.disponibilidad ?? p.disponibilidadMecanica
  );
  const eficiencia = finito(opciones?.eficiencia ?? p.eficienciaOperacional);
  const nominal = noNeg(eq.unidades) * noNeg(eq.rendTH) * noNeg(p.horasPorDia);
  const efectiva = nominal * uso * disponibilidad * eficiencia;
  const dem = noNeg(demanda ?? 0);
  const hDia = cociente(
    dem,
    noNeg(eq.unidades) *
      Math.max(0.01, eq.rendTH * uso * disponibilidad * eficiencia)
  );
  const horasUnidad = Math.min(noNeg(p.horasPorDia), hDia);
  const horasEquipo = horasUnidad * noNeg(eq.unidades);
  const diasAnio = (noNeg(p.diasOperacion) * 365) / 30;
  return {
    labor: laborCorta(eq.labor),
    unidades: noNeg(eq.unidades),
    rendTH: eq.rendTH,
    nominalTHDia: nominal,
    efectivaTHDia: efectiva,
    uso,
    disponibilidad,
    eficiencia,
    horasUnidadDia: horasUnidad,
    horasEquipoDia: horasEquipo,
    horasEquipoSemana: horasEquipo * 7,
    horasEquipoPeriodo: horasEquipo * noNeg(p.diasOperacion),
    horasEquipoAnio: horasEquipo * diasAnio,
    dieselGalDia: horasEquipo * noNeg(eq.diarioGalH),
    origen: eq.tipo,
  };
}
function laborCorta(l: Labor): FilaCapacidad["labor"] {
  if (l === "Corte manual" || l === "Corte mecanico") return "Corte";
  if (l === "Alce" || l === "Cadeneo" || l === "Transporte") return l;
  return "Corte"; // se descarta en el agregador por no tener rendimiento de producción
}
/** Entrega = cuello de botella, no suma de equipos. Cosechadora incluye alce. */
export function calcularCapacidadFrente(
  frente: Frente,
  equipos: Equipo[],
  p: Periodo,
  opciones?: Partial<OpcionesCapacidad>
): CapacidadFrente {
  const filas: FilaCapacidad[] = equipos
    .filter(
      e =>
        e.frenteId === frente.id &&
        !(frente.modalidad === "Mecanizado" && e.labor === "Alce") &&
        noNeg(e.unidades) > 0 &&
        e.rendTH > 0 &&
        e.labor !== "Todas" &&
        e.labor !== "Mantenimiento"
    )
    .map(e => capacidadLabor(e, p, frente.tDia, opciones));
  const humanos: [FilaCapacidad["labor"], number, number][] = [
    [
      "Corte",
      opciones?.personasCorte ?? 0,
      opciones?.manualCutTH ?? PARAMS_PLAN.corteManualTHPersona,
    ],
    [
      "Alce",
      opciones?.personasAlce ?? 0,
      opciones?.manualCutTH ?? PARAMS_PLAN.corteManualTHPersona,
    ],
    [
      "Cadeneo",
      opciones?.personasCadeneo ?? 0,
      opciones?.manualCutTH ?? PARAMS_PLAN.corteManualTHPersona,
    ],
    [
      "Transporte",
      opciones?.personasTransporte ?? 0,
      opciones?.manualCutTH ?? PARAMS_PLAN.corteManualTHPersona,
    ],
  ];
  for (const [lab, personas, rend] of humanos) {
    const existeMecanico = filas.some(f => f.labor === lab && f.unidades > 0);
    if (
      personas <= 0 ||
      existeMecanico ||
      lab === "Alce" ||
      (lab === "Corte" && frente.modalidad === "Mecanizado")
    )
      continue;
    filas.push(
      capacidadLabor(
        {
          id: `manual-${frente.id}-${lab}`,
          frenteId: frente.id,
          tipo: "Cuadrilla manual",
          labor: lab === "Corte" ? "Corte manual" : lab,
          unidades: personas,
          rendTH: rend,
          costoPropioH: 0,
          alquilerH: 0,
          canonMes: 0,
          precioOfertaT: 0,
          diarioGalH: 0,
          precioGal: 0,
          pmH: 0,
          correctivoH: 0,
          mttoTerceroH: 0,
          llantasPct: 0,
          valorEquipo: 0,
        },
        p,
        frente.tDia,
        opciones
      )
    );
  }
  const capacidad = (
    lab: FilaCapacidad["labor"],
    key: "nominalTHDia" | "efectivaTHDia"
  ) =>
    suma(
      filas.filter(f => f.labor === lab),
      f => f[key]
    );
  const entregaCorte = filas.some(f => f.labor === "Corte" && f.unidades > 0)
    ? frente.modalidad === "Mecanizado" ||
      !filas.some(f => f.labor === "Alce" && f.unidades > 0)
      ? capacidad("Corte", "efectivaTHDia")
      : Math.min(
          capacidad("Corte", "efectivaTHDia"),
          capacidad("Alce", "efectivaTHDia")
        )
    : 0;
  const etapas: { nombre: string; cap: number }[] = [
    { nombre: "Corte/alce", cap: entregaCorte },
    { nombre: "Cadeneo", cap: capacidad("Cadeneo", "efectivaTHDia") },
    { nombre: "Transporte", cap: capacidad("Transporte", "efectivaTHDia") },
  ];
  const entrega = Math.min(...etapas.map(e => e.cap));
  const cuello = etapas
    .filter(e => e.cap === entrega)
    .map(e => e.nombre)
    .join(", ");
  const cuota = Math.min(noNeg(frente.tDia), entrega);
  const ciclo =
    noNeg(p.tCargaDescarga) +
    (2 * noNeg(opciones?.km ?? 0)) / Math.max(1, finito(p.velKmh));
  const viajes = Math.floor(cuota / Math.max(0.01, noNeg(p.tViaje) * 0.9));
  const transportes = filas.filter(f => f.labor === "Transporte");
  const unidades = suma(transportes, f => f.unidades);
  // Transporte según el libro CapacidadFrentes V11: ciclo por distancia y flota requerida hacia atrás.
  const transporte = {
    km: noNeg(opciones?.km ?? 0),
    ...cicloTransporte({
      km: noNeg(opciones?.km ?? 0),
      toneladasPorViaje: noNeg(p.tViaje),
      horasDisponiblesDia: opciones?.horasTransporte,
      minutosEsperaIngenio: opciones?.minutosEsperaIngenio,
      minutosPorKmVacio: opciones?.minutosPorKmVacio,
      minutosPorKmCargado: opciones?.minutosPorKmCargado,
    }),
  };
  const flota = flotaRequerida(
    cuota,
    transporte,
    unidades,
    opciones?.horasTransporte ?? PARAMS_TRANSPORTE.horasDisponiblesDia,
    noNeg(p.tViaje)
  );
  const alertaFlota =
    unidades > 0 && flota.alerta && cuota > 0 && cuota >= frente.tDia ? flota.alerta : "";
  const hUnidad = cociente(
    cuota,
    unidades *
      Math.max(
        0.01,
        (transportes[0]?.rendTH ?? 0) *
          (opciones?.uso ?? p.factorUso) *
          (opciones?.disponibilidad ?? p.disponibilidadMecanica) *
          (opciones?.eficiencia ?? p.eficienciaOperacional)
      )
  );
  // Recalcular horas de cada labor con la cuota efectiva, no con la demanda incumplible.
  const operativas = filas.map(f => {
    const equipo = equipos.find(
      e =>
        e.frenteId === frente.id &&
        laborCorta(e.labor) === f.labor &&
        e.tipo === f.origen
    ) ?? {
      id: `manual-${frente.id}-${f.labor}`,
      frenteId: frente.id,
      tipo: f.origen,
      labor: f.labor === "Corte" ? "Corte manual" : f.labor,
      unidades: f.unidades,
      rendTH: f.rendTH,
      costoPropioH: 0,
      alquilerH: 0,
      canonMes: 0,
      precioOfertaT: 0,
      diarioGalH: 0,
      precioGal: 0,
      pmH: 0,
      correctivoH: 0,
      mttoTerceroH: 0,
      llantasPct: 0,
      valorEquipo: 0,
    };
    return equipo ? capacidadLabor(equipo, p, cuota, opciones) : f;
  });
  const tarifaCOP = finito(opciones?.tarifaCOP ?? 0);
  return {
    frenteId: frente.id,
    nombre: frente.nombre,
    demandaTDia: noNeg(frente.tDia),
    cuotaTDia: cuota,
    nominalTHDia: Math.min(
      ...etapas.map(e => capacidadPorEtapa(filas, e.nombre, "nominalTHDia"))
    ),
    efectivaTHDia: entrega,
    entregaTHDia: entrega,
    cuello: entrega > 0 ? cuello : "Falta capacidad de una labor",
    labores: operativas,
    viajesDia: viajes,
    cicloH: ciclo,
    transporte: { ...transporte, ...flota },
    horasUnidadDia: hUnidad,
    dieselGalDia: suma(operativas, f => f.dieselGalDia),
    diasAnio: (noNeg(p.diasOperacion) * 365) / 30,
    tarifaCOP,
    facturacionDia: cuota * tarifaCOP,
    alerta:
      entrega <= 0
        ? "Sin capacidad: revisa unidades, rendimiento y las cuatro labores."
        : cuota < frente.tDia
          ? `Faltan ${(frente.tDia - cuota).toLocaleString("es-CO")} t/día para la demanda.`
          : alertaFlota,
  };
}
function capacidadPorEtapa(
  filas: FilaCapacidad[],
  etapa: string,
  key: "nominalTHDia" | "efectivaTHDia"
): number {
  const corte = suma(
    filas.filter(f => f.labor === "Corte"),
    f => f[key]
  );
  const alce = suma(
    filas.filter(f => f.labor === "Alce"),
    f => f[key]
  );
  return etapa === "Corte/alce"
    ? alce > 0
      ? Math.min(corte, alce)
      : corte
    : suma(
        filas.filter(f => f.labor === etapa),
        f => f[key]
      );
}

/* -------------------------------- Mantenimiento -------------------------------- */
export interface RutinaPM {
  id: string;
  intervaloH: number;
  hh: number;
  piezas: number;
  aceites: number;
  tarifaOficio: number;
  horasHastaProximoPM?: number;
}
export interface ResultadoPM {
  eventos: number;
  horasTecnico: number;
  costo: number;
  horasHastaProximoPM: number;
  detalle: { id: string; intervaloH: number; eventos: number; costo: number }[];
}
/** Eventos = 1 + INT(MAX(0, h − hasta próximo PM)/intervalo), solo si hay uso. */
export function calcularMantenimiento(
  rutinas: RutinaPM[],
  horas: number,
  horasHastaProximoPM = 0
): ResultadoPM {
  const detalle = rutinas
    .filter(r => r.intervaloH > 0 && r.hh >= 0)
    .map(r => {
      const eventos =
        noNeg(horas) > 0 && noNeg(horas) >= noNeg(r.horasHastaProximoPM ?? horasHastaProximoPM)
          ? 1 +
            Math.floor(
              Math.max(
                0,
                noNeg(horas) -
                  noNeg(r.horasHastaProximoPM ?? horasHastaProximoPM)
              ) / r.intervaloH
            )
          : 0;
      return {
        id: r.id,
        intervaloH: r.intervaloH,
        eventos,
        costo:
          eventos *
          (r.hh * noNeg(r.tarifaOficio) + noNeg(r.piezas) + noNeg(r.aceites)),
      };
    });
  return {
    eventos: suma(detalle, r => r.eventos),
    horasTecnico: suma(
      rutinas,
      r => (detalle.find(d => d.id === r.id)?.eventos ?? 0) * noNeg(r.hh)
    ),
    costo: suma(detalle, r => r.costo),
    horasHastaProximoPM,
    detalle,
  };
}

/* --------------------------------- Materiales --------------------------------- */
export function planMateriales(
  necesidadH: number,
  tasaPorH: number,
  stock: number,
  transito: number,
  seguridadPct: number = PARAMS_PLAN.seguridadStock
) {
  const necesidad = noNeg(necesidadH) * noNeg(tasaPorH);
  const seguridad = necesidad * noNeg(seguridadPct);
  return {
    consumo: necesidad,
    seguridad,
    pedido: Math.max(0, necesidad + seguridad - noNeg(stock) - noNeg(transito)),
  };
}

/* ----------------------------- Alquiler y negociación ----------------------------- */
export interface EntradaAlquilerJusto {
  valor: number;
  residual: number;
  vidaH: number;
  preventivoH: number;
  correctivoH: number;
  galH: number;
  precioGal: number;
  operadorH: number;
  seguroAdminAnual: number;
  recargo: number;
}
export function alquilerJusto(e: EntradaAlquilerJusto, horasMes = 170) {
  const horas = Math.max(1, finito(horasMes));
  const h =
    ((noNeg(e.valor) *
      (1 -
        Math.max(0, Math.min(1, finito(e.residual, PARAMS_PLAN.residual))))) /
      Math.max(1, noNeg(e.vidaH)) +
      noNeg(e.preventivoH) +
      noNeg(e.correctivoH) +
      noNeg(e.galH) * noNeg(e.precioGal) +
      noNeg(e.operadorH) +
      (noNeg(e.valor) * noNeg(e.seguroAdminAnual)) / (12 * horas)) *
    (1 + noNeg(e.recargo));
  return { justoH: h, justoMes: h * horas, horasMes };
}
export function evaluarZonaAlquiler(cotizadoH: number, justoH: number) {
  const inferior = noNeg(justoH) * (1 - PARAMS_PLAN.zonaAlquiler);
  const superior = noNeg(justoH) * (1 + PARAMS_PLAN.zonaAlquiler);
  const estado =
    cotizadoH < inferior ? "bajo" : cotizadoH > superior ? "alto" : "dentro";
  return {
    inferior,
    superior,
    estado,
    alerta:
      estado === "bajo"
        ? "Barato para el arrendador, renegociar a la baja"
        : estado === "alto"
          ? "Sobreprecio"
          : "Dentro de la zona de negociación ±10 %",
  };
}
export function alquilerLimiteH(
  ingresoPeriodo: number,
  margen: number,
  gg: number,
  fijos: number,
  variables: number,
  horasPeriodo: number
) {
  return (
    ((noNeg(ingresoPeriodo) * (1 - noNeg(margen))) / (1 + noNeg(gg)) -
      noNeg(fijos) -
      noNeg(variables)) /
    Math.max(0.01, noNeg(horasPeriodo))
  );
}
export function tarifaObjetivo(costo: number, toneladas: number, meta: number) {
  const margen = Math.min(0.99, noNeg(meta));
  return cociente(noNeg(costo), noNeg(toneladas) * (1 - margen));
}

/* ---------------------------------- Crédito ---------------------------------- */
export interface FilaCredito {
  mes: number;
  saldoInicial: number;
  cuota: number;
  interes: number;
  capital: number;
  saldoFinal: number;
}
export function calcularCredito(
  precio: number,
  inicialPct: number,
  tasaAnual: number,
  plazoMeses: number
) {
  const n = Math.max(1, Math.floor(finito(plazoMeses, 1)));
  const p = noNeg(precio) * (1 - Math.max(0, Math.min(1, finito(inicialPct))));
  const r = Math.max(0, finito(tasaAnual)) / 12;
  const cuota = r === 0 ? p / n : (p * r) / (1 - Math.pow(1 + r, -n));
  const tabla: FilaCredito[] = [];
  let saldo = p;
  for (let mes = 1; mes <= n; mes++) {
    const interes = saldo * r;
    const cuotaMes =
      mes === n ? saldo + interes : Math.min(saldo + interes, cuota);
    const capital = mes === n ? saldo : cuotaMes - interes;
    const saldoFinal = Math.max(0, saldo - capital);
    tabla.push({
      mes,
      saldoInicial: saldo,
      cuota: cuotaMes,
      interes,
      capital,
      saldoFinal,
    });
    saldo = saldoFinal;
  }
  return {
    principal: p,
    tasaMensual: r,
    cuota,
    totalIntereses: suma(tabla, f => f.interes),
    totalPagar: p + suma(tabla, f => f.interes),
    tabla,
  };
}
/** Posesión de caja; depreciación y pago de principal se muestran aparte. */
export function costoPropioMensual(
  valor: number,
  residual: number,
  vidaMeses: number
) {
  const meses = Math.max(1, noNeg(vidaMeses));
  const v = noNeg(valor);
  const residualCOP = v * noNeg(residual);
  const posesionCaja = (v - residualCOP) / meses;
  return { posesionCaja, depreciacion: posesionCaja, residualCOP };
}

/* ------------------------------------ Caja ------------------------------------ */
export function capitalCajaFrente(
  fijos: number,
  meses: number,
  ingreso: number,
  diasCredito: number,
  compraDirecta: number
) {
  return (
    noNeg(fijos) * noNeg(meses) -
    noNeg(ingreso) * (1 - noNeg(diasCredito) / 30) +
    noNeg(compraDirecta)
  );
}

/* ---------------------------------- Jornales ---------------------------------- */
export interface JornalLegal {
  salario: number;
  fecha: string;
  horas: number;
  inicioTurno: string;
  baseDiaria?: number;
  diaFestivo?: boolean;
  diaFestivoSiguiente?: boolean;
}
export interface ResultadoJornal {
  baseGuiaH: number;
  baseAplicadaH: number;
  baseGuia: number;
  base: number;
  nivelacion: number;
  horasOrdinarias: number;
  horasExtraDiurnas: number;
  horasExtraNocturnas: number;
  horasNocturnasOrdinarias: number;
  horasDominicales: number;
  horasNocturnoFestivo: number;
  recargos: {
    nocturno: number;
    extraDiurno: number;
    extraNocturno: number;
    festivo: number;
    nocturnoFestivo: number;
  };
  extraDiurnaCOP: number;
  extraNocturnaCOP: number;
  bruto: number;
  excedeExtraDia: boolean;
  excedeJornada: boolean;
  admitido: boolean;
  alertas: string[];
}
export function calcularJornalLegal(
  e: JornalLegal,
  p: Periodo
): ResultadoJornal {
  const partes = (e.inicioTurno || "00:00").split(":").map(Number);
  const minInicio = partes[0] * 60 + partes[1];
  const minutos = Math.round(noNeg(e.horas) * 60);
  const salario = Math.max(noNeg(p.smmlv), noNeg(e.salario));
  const baseGuiaH = salario / Math.max(1, p.horasOrdinariasMes);
  const baseGuiaDiaria = baseGuiaH * Math.min(8, noNeg(e.horas));
  const horasOrd = Math.min(8, noNeg(e.horas));
  const baseGuia = baseGuiaDiaria;
  const baseAplicadaH = Math.max(
    baseGuiaH,
    noNeg(e.baseDiaria ?? baseGuiaH * 8) / 8
  );
  const base = baseAplicadaH * horasOrd;
  const acumulado = {
    ordDia: 0,
    ordNoche: 0,
    ordNF: 0,
    ordFest: 0,
    exDia: 0,
    exNoche: 0,
    exFest: 0,
    exNF: 0,
  };
  // Captura por tramos horarios: franjas 19–06, cambio de fecha y combinaciones sin duplicar.
  for (let inicio = minInicio; inicio < minInicio + minutos; inicio += 1) {
    const minutoDia = inicio % 1440;
    const h = minutoDia / 60;
    const manana = inicio >= 1440;
    const festivo = manana ? !!e.diaFestivoSiguiente : !!e.diaFestivo;
    const noche = h >= 19 || h < 6;
    const extra = inicio - minInicio >= 8 * 60;
    if (!extra) {
      if (festivo && noche) acumulado.ordNF += 1 / 60;
      else if (festivo) acumulado.ordFest += 1 / 60;
      else if (noche) acumulado.ordNoche += 1 / 60;
      else acumulado.ordDia += 1 / 60;
    } else if (festivo && noche) acumulado.exNF += 1 / 60;
    else if (festivo) acumulado.exFest += 1 / 60;
    else if (noche) acumulado.exNoche += 1 / 60;
    else acumulado.exDia += 1 / 60;
  }
  const recargos = {
    nocturno: acumulado.ordNoche * baseAplicadaH * p.recargoNocturno,
    extraDiurno: acumulado.exDia * baseAplicadaH * p.horaExtraDiurna,
    extraNocturno: acumulado.exNoche * baseAplicadaH * p.horaExtraNocturna,
    festivo:
      (acumulado.ordFest + acumulado.exFest) *
      baseAplicadaH *
      p.dominicalFestivo,
    nocturnoFestivo:
      (acumulado.ordNF + acumulado.exNF) * baseAplicadaH * p.nocturnoDominical,
  };
  const extraDiurnaCOP =
    acumulado.exDia * baseAplicadaH * (1 + p.horaExtraDiurna);
  const extraNocturnaCOP =
    acumulado.exNoche * baseAplicadaH * (1 + p.horaExtraNocturna);
  const extraFestivo =
    acumulado.exFest * baseAplicadaH * (1 + p.dominicalFestivo);
  const extraNF = acumulado.exNF * baseAplicadaH * (1 + p.nocturnoDominical);
  const totalHorasExtra =
    acumulado.exDia + acumulado.exNoche + acumulado.exFest + acumulado.exNF;
  const excedeExtraDia = totalHorasExtra > p.maxHorasExtraDia + 1e-9;
  const excedeJornada = noNeg(e.horas) > 8;
  const alertas: string[] = [];
  if (excedeExtraDia)
    alertas.push(
      `Extras ${totalHorasExtra.toLocaleString("es-CO", { maximumFractionDigits: 2 })} h/día: excede ${p.maxHorasExtraDia} h.`
    );
  if (noNeg(e.horas) > 24)
    alertas.push("No se admite un registro superior a 24 horas.");
  return {
    baseGuiaH,
    baseAplicadaH,
    baseGuia,
    base,
    nivelacion: Math.max(0, base - noNeg(e.baseDiaria ?? 0)),
    horasOrdinarias: horasOrd,
    horasExtraDiurnas: Math.round(acumulado.exDia * 10000) / 10000,
    horasExtraNocturnas: Math.round(acumulado.exNoche * 10000) / 10000,
    horasNocturnasOrdinarias:
      Math.round((acumulado.ordNoche + acumulado.ordNF) * 10000) / 10000,
    horasDominicales:
      Math.round(
        (acumulado.ordFest +
          acumulado.ordNF +
          acumulado.exFest +
          acumulado.exNF) *
          10000
      ) / 10000,
    horasNocturnoFestivo: acumulado.exNF,
    recargos,
    extraDiurnaCOP,
    extraNocturnaCOP,
    bruto:
      base +
      (acumulado.exDia + acumulado.exNoche) * baseAplicadaH +
      suma(Object.values(recargos), v => v) +
      extraFestivo +
      extraNF,
    excedeExtraDia,
    excedeJornada,
    admitido: alertas.length === 0,
    alertas,
  };
}
export function semanaISO(fecha: string): string {
  const d = new Date(`${fecha}T12:00:00Z`);
  if (!Number.isFinite(d.getTime())) return "";
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const anio = d.getUTCFullYear();
  const inicio = new Date(Date.UTC(anio, 0, 1));
  return `${anio}-W${String(Math.ceil(((d.getTime() - inicio.getTime()) / 86400000 + 1) / 7)).padStart(2, "0")}`;
}
export function validarSemanaJornales(
  registros: Pick<JornalLegal, "fecha" | "horas">[],
  p: Periodo
) {
  const horas = suma(registros, r => noNeg(r.horas));
  const extras = suma(registros, r => Math.max(0, noNeg(r.horas) - 8));
  return {
    horas,
    extras,
    alertas:
      extras > p.maxHorasExtraSemana + 1e-9
        ? [
            `Extras ${extras.toLocaleString("es-CO", { maximumFractionDigits: 2 })} h/semana: excede ${p.maxHorasExtraSemana} h.`,
          ]
        : [],
  };
}
export function garantiaMensual(smmlv: number, ordinarioAcumulado: number) {
  return Math.max(0, noNeg(smmlv) - noNeg(ordinarioAcumulado));
}

/* -------------------------- Sensibilidad y datos de campo -------------------------- */
export type FactorSensibilidad =
  | "uso"
  | "demanda"
  | "tarifa"
  | "disponibilidad"
  | "diesel"
  | "vidaH"
  | "residual"
  | "inversion"
  | "mtto"
  | "operador";
export interface FilaSensibilidad {
  factor: FactorSensibilidad;
  etiqueta: string;
  cambio: number;
  margen: number;
  deltaMargen: number;
  costo: number;
  ingreso: number;
  unidades: number;
  prioridad: number;
  escenario: string;
}
/** Cada fila evalúa un escenario aislado con evaluarModelo. Nunca se suman al presupuesto. */
export function calcularSensibilidad(
  input: ModeloInput,
  frenteId?: string,
  opciones?: { vidaH?: number; residual?: number }
): FilaSensibilidad[] {
  const base = evaluarModelo(input);
  const activos = input.equipos.filter(
    e => e.unidades > 0 && (!frenteId || e.frenteId === frenteId)
  );
  const objetivos = new Set(activos.map(e => e.id));
  const vidaH = Math.max(1, opciones?.vidaH ?? PARAMS_PLAN.vidaH);
  const residual = Math.max(
    0,
    Math.min(1, opciones?.residual ?? PARAMS_PLAN.residual)
  );
  const definiciones: [FactorSensibilidad, string][] = [
    ["uso", "Uso"],
    ["demanda", "Demanda"],
    ["tarifa", "Tarifa"],
    ["disponibilidad", "Disponibilidad"],
    ["diesel", "Diésel"],
    ["vidaH", "Vida útil h"],
    ["residual", "Residual"],
    ["inversion", "Inversión"],
    ["mtto", "Mantenimiento"],
    ["operador", "Operador"],
  ];
  return definiciones.flatMap(([factor, etiqueta]) =>
    [0.8, 1.2].map(cambio => {
      const m: ModeloInput = {
        ...input,
        periodo: { ...input.periodo },
        frentes: input.frentes.map(f => ({ ...f })),
        equipos: input.equipos.map(e => ({ ...e })),
        ingenios: input.ingenios.map(i => ({ ...i })),
        mix: input.mix.map(x => ({ ...x })),
      };
      if (factor === "uso")
        m.periodo.factorUso = noNeg(input.periodo.factorUso * cambio);
      if (factor === "disponibilidad")
        m.periodo.disponibilidadMecanica = Math.min(
          1,
          noNeg(input.periodo.disponibilidadMecanica * cambio)
        );
      if (factor === "demanda")
        m.frentes = m.frentes.map(f => ({
          ...f,
          tDia:
            f.activo && (!frenteId || f.id === frenteId)
              ? noNeg(f.tDia * cambio)
              : f.tDia,
        }));
      if (factor === "tarifa")
        m.ingenios = m.ingenios.map(i => ({
          ...i,
          corteManual: i.corteManual * cambio,
          corteMecanico: i.corteMecanico * cambio,
          cadeneoManual: i.cadeneoManual * cambio,
          cadeneoMecanico: i.cadeneoMecanico * cambio,
          alce: i.alce * cambio,
          fleteFijo: i.fleteFijo * cambio,
          fleteKm: i.fleteKm * cambio,
        }));
      m.equipos = m.equipos.map(e => {
        if (!objetivos.has(e.id)) return e;
        if (factor === "diesel") e.diarioGalH = noNeg(e.diarioGalH * cambio);
        if (factor === "mtto") {
          e.pmH *= cambio;
          e.correctivoH *= cambio;
          e.mttoTerceroH *= cambio;
        }
        if (factor === "operador")
          m.mix = m.mix.map(x =>
            x.equipoId === e.id
              ? {
                  ...x,
                  operadorPropioH: noNeg(x.operadorPropioH * cambio),
                  operadorTerceroH: noNeg(x.operadorTerceroH * cambio),
                }
              : x
          );
        if (
          factor === "inversion" ||
          factor === "residual" ||
          factor === "vidaH"
        ) {
          const posesionBase = (noNeg(e.valorEquipo) * (1 - residual)) / vidaH;
          const posesionNueva =
            (noNeg(e.valorEquipo * (factor === "inversion" ? cambio : 1)) *
              (1 -
                (factor === "residual"
                  ? Math.max(0, Math.min(1, residual * cambio))
                  : residual))) /
            (factor === "vidaH" ? vidaH * cambio : vidaH);
          e.costoPropioH = Math.max(
            0,
            e.costoPropioH + posesionNueva - posesionBase
          );
          if (factor === "inversion") e.valorEquipo *= cambio;
        }
        return e;
      });
      const r = evaluarModelo(m);
      const margen = frenteId
        ? (r.frentes.find(f => f.frente.id === frenteId)?.margen ?? 0)
        : r.total.margen;
      const baseMargen = frenteId
        ? (base.frentes.find(f => f.frente.id === frenteId)?.margen ?? 0)
        : base.total.margen;
      const deltaMargen = margen - baseMargen;
      return {
        factor,
        etiqueta,
        cambio,
        margen,
        deltaMargen,
        costo: r.total.costo,
        ingreso: r.total.ingreso,
        unidades: suma(activos, e => e.unidades),
        prioridad: Math.abs(deltaMargen) * suma(activos, e => e.unidades),
        escenario: `${etiqueta} ${cambio < 1 ? "−" : "+"}20 %${frenteId ? ` · ${frenteId}` : " · todos"}`,
      };
    })
  );
}
export type EstadoDatoCampo = "SIN MEDIR" | "REVISAR DATO" | "OK";
export interface DatoCampo {
  concepto: string;
  valorHipotesis: number;
  valorMedido?: number;
  metodo: string;
  fuente: string;
  frecuencia: string;
  responsable: string;
  umbralAlerta: number;
}
export function evaluarDatoCampo(d: DatoCampo): {
  estado: EstadoDatoCampo;
  desviacion: number;
  alerta: string;
} {
  if (d.valorMedido == null || !Number.isFinite(d.valorMedido))
    return {
      estado: "SIN MEDIR",
      desviacion: 0,
      alerta: "Registra una medición con soporte.",
    };
  if (
    !Number.isFinite(d.valorHipotesis) ||
    !Number.isFinite(d.umbralAlerta) ||
    d.umbralAlerta < 0
  )
    return {
      estado: "REVISAR DATO",
      desviacion: 0,
      alerta: "Hipótesis o umbral inválidos.",
    };
  const desviacion =
    d.valorHipotesis === 0
      ? d.valorMedido === 0
        ? 0
        : 1
      : Math.abs(d.valorMedido - d.valorHipotesis) / Math.abs(d.valorHipotesis);
  if (d.valorMedido < 0 || !Number.isFinite(desviacion))
    return {
      estado: "REVISAR DATO",
      desviacion,
      alerta: "Medición negativa o no calculable.",
    };
  const estado: EstadoDatoCampo =
    desviacion > d.umbralAlerta ? "REVISAR DATO" : "OK";
  return {
    estado,
    desviacion,
    alerta:
      estado === "OK"
        ? "Dentro del umbral."
        : "La medición supera el umbral; corrige una hipótesis por escenario.",
  };
}

/* -------------------- Auditoría de planta: doble conteo de grupos -------------------- */
/**
 * Hallazgo de la auditoría del Frente 1 (20-dic-2026): 01_CAPACIDAD multiplicaba puestos × grupos
 * de turno y 17_STAFF_FRENTE volvía a multiplicar por grupos. Aquí se detecta cuando la planta de
 * un cargo es divisible dos veces por los grupos legales, señal típica del mismo error.
 */
export interface HallazgoPlanta {
  cargoId: string;
  cargo: string;
  frenteId: string;
  personas: number;
  gruposLegales: number;
  puestosPorGrupo: number;
  dobleConteo: boolean;
  detalle: string;
}
export function auditarPlanta(
  input: { cargos: Cargo[]; frentes: { id: string; nombre: string }[]; periodo: Periodo },
  jornadaMaxSemanal = 42
): HallazgoPlanta[] {
  const p = input.periodo;
  const horasDia = noNeg(p.horasPorDia);
  const maxSem = jornadaMaxSemanal > 0 ? jornadaMaxSemanal : 42;
  const grupos = horasDia > 0 ? Math.max(1, Math.ceil((horasDia * 7) / maxSem)) : 1;
  const out: HallazgoPlanta[] = [];
  for (const c of input.cargos) {
    for (const f of input.frentes) {
      const n = c.personasPorFrente[f.id] ?? 0;
      if (n <= 0) continue;
      const porGrupo = n / grupos;
      const crews = porGrupo / grupos;
      const doble = grupos >= 2 && Number.isInteger(porGrupo) && crews >= 5;
      out.push({
        cargoId: c.id,
        cargo: c.nombre,
        frenteId: f.id,
        personas: n,
        gruposLegales: grupos,
        puestosPorGrupo: porGrupo,
        dobleConteo: doble,
        detalle: doble
          ? `${n} personas = ${crews} cuadrillas por grupo × ${grupos} grupos: revisar doble multiplicador`
          : `${n} personas · ${porGrupo.toFixed(1)} por grupo legal (${grupos} grupos)`,
      });
    }
  }
  return out;
}

/** Cifras de referencia de la auditoría del Frente 1 (PDF 20-dic-2026, simulación 3×8 h, 25 días). */
export const AUDITORIA_F1 = {
  fuente: "Frente-1-Costos-y-punto-de-equilibrio.pdf",
  plazasV11: 149,
  plazasAjustadas: 55,
  conductoresTractomula: 6,
  sobrecostoGrupos: 378_400_000,
  resultadoV11: -598_780_000,
  resultadoAjustado: -220_380_000,
  tarifa: 85_525,
  fijosAjustados: 444_580_000,
  tEquilibrioDia: 545.3,
  tActualDia: 399.6,
  perdidaA399: -118_790_000,
  tarifaNecesaria: 117_582,
  capacidadAlzadora: 274.99,
  capacidadTransporte: 70,
} as const;

export interface ComparacionAuditoria {
  frente: string;
  tEquilibrioModelo: number;
  tEquilibrioAuditoria: number;
  diferencia: number;
  tActual: number;
  explicacion: string;
}
export function compararConAuditoria(
  pe: { frente: string; tEquilibrioDia: number; tActualDia: number }[]
): ComparacionAuditoria[] {
  return pe
    .filter(x => x.frente.toLowerCase().includes("1"))
    .map(x => {
      const dif = x.tEquilibrioDia - AUDITORIA_F1.tEquilibrioDia;
      return {
        frente: x.frente,
        tEquilibrioModelo: x.tEquilibrioDia,
        tEquilibrioAuditoria: AUDITORIA_F1.tEquilibrioDia,
        diferencia: dif,
        tActual: x.tActualDia,
        explicacion:
          Math.abs(dif) < 1
            ? "Coincide con la auditoría."
            : dif > 0
              ? "El modelo pide más toneladas: revisa tarifa, variable por t o fijos frente a la auditoría."
              : "El modelo pide menos toneladas que la auditoría: revisa reserva de personal y destajo de corte.",
      };
    });
}

/* -------------------- Modelos de turno y operadores -------------------- */
export interface ModeloTurno {
  id: TurnoModelo;
  label: string;
  turnos: number;
  horasTurno: number;
  horasPorDia: number;
  operadoresPorEquipo: number;
  factorHorasPersona: number;
  diasTrabajoPorPersona: number;
  descripcion: string;
}
type TurnoModelo = "2x12" | "3x8" | "12/24";
export const MODELOS_TURNO: Record<TurnoModelo, ModeloTurno> = {
  "2x12": { id: "2x12", label: "2 × 12 h", turnos: 2, horasTurno: 12, horasPorDia: 12, operadoresPorEquipo: 2, factorHorasPersona: 1, diasTrabajoPorPersona: 7, descripcion: "Dos operadores por equipo; cada uno trabaja todos los días 12 h (84 h/semana, requiere análisis de jornada)." },
  "3x8": { id: "3x8", label: "3 × 8 h", turnos: 3, horasTurno: 8, horasPorDia: 8, operadoresPorEquipo: 3, factorHorasPersona: 1, diasTrabajoPorPersona: 7, descripcion: "Tres operadores por equipo, un turno de 8 h cada uno." },
  "12/24": { id: "12/24", label: "Rotación 12/24", turnos: 2, horasTurno: 12, horasPorDia: 12, operadoresPorEquipo: 3, factorHorasPersona: 2 / 3, diasTrabajoPorPersona: 7 * 2 / 3, descripcion: "Tres operadores por equipo; dos trabajan 12 h por día y uno descansa (≈ 56 h/semana por persona)." },
};
export function modeloTurno(t: string | undefined): ModeloTurno {
  return MODELOS_TURNO[(t as TurnoModelo) in MODELOS_TURNO ? (t as TurnoModelo) : "2x12"];
}
/** Operadores del periodo según el modelo: equipos × operadores por equipo; horas por máquina y por operador. */
export function planeacionOperadores(maquinas: number, turno: string | undefined, dias: number) {
  const mt = modeloTurno(turno);
  return {
    modelo: mt.id,
    maquinas,
    operadoresPorEquipo: mt.operadoresPorEquipo,
    operadores: maquinas * mt.operadoresPorEquipo,
    operadoresActivosPorDia: maquinas * mt.turnos,
    horasPorMaquinaDia: mt.turnos * mt.horasTurno,
    horasPorMaquinaPeriodo: mt.turnos * mt.horasTurno * Math.max(0, dias),
    horasPorOperadorPeriodo: mt.horasTurno * Math.max(0, dias) * mt.factorHorasPersona,
    horasSemanalesPorOperador: mt.horasTurno * mt.factorHorasPersona * 7,
    diasActivosPorOperador: Math.max(0, dias) * mt.factorHorasPersona,
  };
}
/** Resuelve la rotación de operadores según la demanda y el rendimiento efectivo. */
export function dimensionarOperacion(demandaTDia: number, rendTH: number, p: { diasConCaña: number; factorUso: number; disponibilidadMecanica: number; eficienciaOperacional: number }, turno: string | undefined) {
  const mt = modeloTurno(turno);
  const rendEfectivo = rendTH * p.factorUso * p.disponibilidadMecanica * p.eficienciaOperacional;
  const tPorMaquinaDia = rendEfectivo * mt.horasPorDia;
  const maquinas = demandaTDia > 0 ? Math.max(1, Math.ceil(demandaTDia / Math.max(1e-6, tPorMaquinaDia))) : 0;
  const horasMaquinaDia = rendEfectivo > 0 ? demandaTDia / (rendEfectivo * Math.max(1, maquinas)) : 0;
  return {
    turno: mt.id, rendEfectivo, tPorMaquinaDia, maquinas,
    horasPorMaquinaDia: horasMaquinaDia,
    horasPorMaquinaPeriodo: horasMaquinaDia * p.diasConCaña,
    capacidadInstaladaTDia: maquinas * tPorMaquinaDia,
    operadores: maquinas * mt.operadoresPorEquipo,
    operadoresActivosPorDia: maquinas * mt.turnos,
    descripcion: mt.descripcion,
  };
}
