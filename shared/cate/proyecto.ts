/** Asistente puro CATE: toda cifra financiera nace del motor, sin React ni BD. */
import { costoCargo, costoEquipo, type CostoCargo, evaluarModelo, optimizar, puntoEquilibrio, sensibilidadToneladas, tarifaLabor, type ResultadoModelo } from "./engine";
import { paqueteById, PAQUETES, coberturaPaquete, type PaqueteDef } from "./paquetes";
import { modeloBase, INGENIOS_BASE, PERIODO_BASE, CARGOS_BASE } from "./seed";
import type { Cargo, Equipo, Ingenio, MixEquipo, ModeloInput, Periodo, Turno } from "./types";
import { modeloTurno, dimensionarOperacion, type ModeloTurno } from "./plan";
import { MUNICIPIOS, INGENIOS_UBICACIONES, municipioById, distanciaKm } from "./ubicacion";

export type Modalidad = "Manual" | "Mecanizado";
/** calcular: tarifa de referencia del ingenio + distancia; rentable: tarifa que cumple la meta; ingresar: tarifa fijada. */
export type Tarifas = { modo: "calcular" | "rentable"; corte?: number; cadeneo?: number; alce?: number; fleteFijo?: number; fleteKm?: number }
  | { modo: "ingresar"; corte: number; cadeneo: number; alce: number; fleteFijo: number; fleteKm: number };
export interface DetalleProyecto {
  diasOperacion?: number; diasPagados?: number; diasConCaña?: number; turno?: Turno;
  tHa?: number; paqueteForzado?: "auto" | `P${number}`;
  ajustes?: Partial<Periodo>;
  salarios?: Record<string, number>;
  municipiosPorHectareas?: Record<string, number>;
  /** Overrides por frente; los campos omitidos se calculan con el ingenio. */
  tarifasPorFrente?: Record<string, Partial<Omit<Extract<Tarifas, { modo: "ingresar" }>, "modo">>>;
  personasFijas?: Record<string, number>;
  unidadesFijas?: Record<string, number>;
  ingenioPorFrente?: Record<string, string>;
  modalidadPorFrente?: Record<string, Modalidad>;
  municipiosPorFrente?: Record<string, string[]>;
  numeroFrentes?: number;
  precioGal?: number;
  kmAdicional?: number;
  kmPorMunicipio?: Record<string, number>;
  diasCredito?: number;
  capitalTrabajo?: number;
  reservaPersonalPct?: number;
  guardaviaJornal?: number;
  /** Guardavías propuestos por frente (mínimo 5; el usuario puede fijar 3). */
  guardaviasPorFrente?: Record<string, number>;
  /** Fuerza el proveedor de guardavías; "auto" compara propio vs tercero por jornal. */
  guardaviasProveedorAuto?: boolean;
  proveedorGuardavias?: "Propio" | "Tercero";
  turnoGuardavias?: number;
  cargoOverrides?: Record<string, Partial<Cargo>>;
  equiposOverrides?: Record<string, Partial<Equipo>>;
  ingenioOverrides?: Record<string, Partial<Ingenio>>;
  mixOverrides?: Record<string, Partial<MixEquipo>>;
  margenPorFrente?: Record<string, number>;
  hectareasDisponibles?: number;
  llegada06?: boolean;
  horasEsperaIngenio?: number;
  stockMinimoRepuestos?: number;
  mermaPct?: number;
  mttoRutinaEstimado?: number;
  supuestosExtra?: string[];
}
export interface EntradaProyecto {
  nombre: string; modalidad: Modalidad; toneladasDia: number; ingenioId: string; municipios: string[];
  tarifas: Tarifas; metaMargen: number; detalle?: DetalleProyecto;
}
export interface Condicion {
  id?: string; condicion: string; valor: string | number | boolean; unidad?: string;
  aplicarA: "proyecto" | "municipio" | "cargo" | "equipo" | "labor" | "turno";
  /** ID de municipio, cargo, equipo o frente (F1, F2...). */
  objetivo?: string;
  /** Frente específico para personal/equipos, sin perder el ID de cargo/equipo. */
  frenteId?: string;
}
export const CATALOGO_CONDICIONES = [
  "diasOperacion", "diasPagados", "diasConCaña", "hectareasDisponibles", "tHa", "rendimiento",
  "turno", "maxHorasExtraSemana", "numeroFrentes", "modalidad", "ingenioAsignado", "municipiosFrente",
  "metaMargen", "tarifa", "km", "precioGal", "salario", "personasFijas", "unidadesFijas", "paqueteForzado",
  "alquilerH", "canonMes", "precioOfertaT", "creditoIngenio", "capitalTrabajo", "reservaPersonalPct",
  "pctDominicalFestivo", "precioHoraTecnicoTercero", "precioRutinaTercero", "pmH", "mermaPct",
  "llegada06", "horasEsperaIngenio", "kmAdicional", "seguroAdminPctAnual", "ggPct", "guardaviaJornal",
  "proveedorGuardavias", "turnoGuardavias", "stockMinimoRepuestos", "factorUso", "disponibilidad", "eficiencia",
  "precioHoraOperadorTercero", "maxHorasExtraDia", "recargoTercero", "velKmh", "capacidadViajeT",
] as const;
export type CondicionNombre = typeof CATALOGO_CONDICIONES[number];

interface ConfigProyecto {
  entrada: EntradaProyecto;
  /** Personal por frente y tipo, para recalcular reglas tras cambiar el periodo. */
  basePorFrente: Record<string, { tDia: number; municipios: string[]; ingenioId: string; modalidad: Modalidad; km: number }>;
  supuestos: string[];
  motivosCondiciones: string[];
  restricciones: { margenPorFrente: Record<string, number>; hectareasDisponibles?: number; llegada06?: boolean; horasEsperaIngenio?: number };
}
export interface MunicipioFrente { municipioId: string; nombre: string; hectareas: number; tDia: number; km: number }
export interface TarifaFrente { frenteId: string; ingenioId: string; corte: number; cadeneo: number; alce: number; fleteFijo: number; fleteKm: number; km: number; total: number; explicacion: string }
export interface Viabilidad {
  metaMargen: number; veredicto: "VIABLE" | "NO VIABLE"; motivos: string[];
  kpis: { toneladas: number; ingreso: number; costo: number; margen: number; margenPct: number; copT: number; hectareas: number; km: number; horasPeriodo: number; personas: number };
  tarifasUsadas: TarifaFrente[];
  frente: { frenteId: string; nombre: string; modalidad: Modalidad; hectareas: number; tDia: number; tHa: number; ingenioId: string; municipios: MunicipioFrente[] }[];
  dotacion: { cargoId: string; cargo: string; frenteId: string; personas: number; costoMM: number; regla: string }[];
  turnos: { turno: Turno; personas: number; horasExtraEstimadas: number; costo: number; margen: number; margenPct: number; ahorro: number }[];
  equipos: { equipoId: string; frenteId: string; tipo: string; labor: string; unidades: number; rendTH: number; horasDia: number; paqueteOptimo: string; costoMM: number; alternativas: { id: string; costoMM: number }[] }[];
  estructura: Estructura;
  paqueteOptimo: string; alternativasGlobales: { id: string; costoMM: number; margenMM: number; margenPct: number; viable: boolean }[];
  puntoEquilibrio: ReturnType<typeof puntoEquilibrio>;
  tMetaDia: number;
  sensibilidad: { factor: number; tDia: number; margen: number; margenPct: number; costo: number }[];
  brechas: { tFaltantesDia: number; costoABajarMM: number; desviacionMeta: number; margenFaltanteMM: number; acciones: string[] };
  capitalTrabajoEstimado: { nominaFijos: number; combustible: number; contingencias: number; total: number; totalMM: number; supuestos: string[] };
  workflow: { paso: number; titulo: string; estado: "hecho" | "pendiente"; pagina: string; nota: string }[];
  supuestos: string[]; advertencias: string[];
}
export interface ResultadoProyecto { modelo: ModeloInput; viabilidad: Viabilidad }
export interface ResultadoCondiciones extends ResultadoProyecto {
  condicionesAplicadas: { condicion: string; valor: string | number | boolean; efecto: string; nota: string }[];
  condicionesNoAplicables: { condicion: string; valor: string | number | boolean; motivo: string }[];
}
const num = (v: unknown, fallback = 0) => typeof v === "number" && Number.isFinite(v) ? v : fallback;
const frac = (v: unknown, fallback = 0) => { const x = num(v, fallback); return x > 1 ? x / 100 : x; };
const minMm = (v: number) => `${v < 0 ? "−" : ""}${(Math.abs(v) / 1e6).toLocaleString("es-CO", { maximumFractionDigits: 1 })} MM`;
const chunk = <T,>(a: T[], n: number): T[][] => Array.from({ length: n }, (_, i) => a.filter((_, j) => j % n === i));

function periodoDetalle(e: EntradaProyecto): Periodo {
  const d = e.detalle ?? {};
  const p = { ...modeloBase().periodo, ...d.ajustes, metaMargen: e.metaMargen };
  p.diasOperacion = d.diasOperacion ?? p.diasOperacion;
  p.diasPagados = d.diasPagados ?? p.diasPagados;
  p.diasConCaña = d.diasConCaña ?? p.diasConCaña;
  p.turno = d.turno ?? p.turno;
  const mt = modeloTurno(p.turno);
  p.turno = mt.id; p.horasPorDia = mt.horasPorDia;
  p.factorHorasPersona = mt.factorHorasPersona; p.operadoresPorEquipo = mt.operadoresPorEquipo;
  return p;
}
function ingeniosCatalogo(): Ingenio[] {
  const base = INGENIOS_BASE;
  const inc = base.find(i => i.id === "INCAUCA")!;
  const man = base.find(i => i.id === "MANUELITA")!;
  return INGENIOS_UBICACIONES.map(ub => {
    const ing = base.find(i => i.id === ub.id);
    if (ing) return { ...ing, nombre: ub.nombre };
    const avg = (a: number, b: number) => (a + b) / 2;
    return { id: ub.id, nombre: ub.nombre, corteManual: avg(inc.corteManual, man.corteManual), corteMecanico: avg(inc.corteMecanico, man.corteMecanico), cadeneoManual: avg(inc.cadeneoManual, man.cadeneoManual), cadeneoMecanico: avg(inc.cadeneoMecanico, man.cadeneoMecanico), alce: avg(inc.alce, man.alce), fleteFijo: avg(inc.fleteFijo, man.fleteFijo), fleteKm: avg(inc.fleteKm, man.fleteKm), pagoCaña: 0 };
  });
}
function normalizar(e: EntradaProyecto): EntradaProyecto {
  if (typeof e.metaMargen !== "number" || !Number.isFinite(e.metaMargen) || e.metaMargen < 0 || e.metaMargen >= 1) throw new Error("La rentabilidad mínima es obligatoria y debe estar entre 0 % y 99,9 %.");
  if (!e.toneladasDia || e.toneladasDia <= 0) throw new Error("Las toneladas por día deben ser mayores que cero.");
  if (!e.municipios.length) throw new Error("Seleccione al menos un municipio de operación.");
  if (e.municipios.some(id => !municipioById(id))) throw new Error("Municipio desconocido en la selección.");
  const p = periodoDetalle(e);
  if (!Number.isInteger(p.diasOperacion) || ![25, 30].includes(p.diasOperacion)) throw new Error("El periodo debe ser de 25 o 30 días.");
  if (p.diasPagados <= 0 || p.diasConCaña <= 0 || p.diasConCaña > p.diasOperacion || p.diasPagados > p.diasOperacion) throw new Error("Los días pagados y con caña deben ser positivos y no exceder los días de operación.");
  return { ...e, municipios: [...new Set(e.municipios)], detalle: { ...e.detalle } };
}

/** Genera primero una configuración profunda; las condiciones se aplican aparte, en orden. */
export function generarProyecto(e: EntradaProyecto): ResultadoProyecto {
  const n = normalizar(e);
  // Sin turno explícito el motor prueba los tres modelos y se queda con el de menor costo
  // (isomorfismo: pedirlo o no, el plan completo es el mismo).
  if (n.detalle?.turno) { const r = configurarProyecto(n); return adoptarDecisiones(n, r); }
  const cands = (["12/24", "2x12", "3x8"] as const).map(turno => ({ turno, r: configurarProyecto({ ...n, detalle: { ...n.detalle, turno } }) }));
  cands.sort((a, b) => a.r.viabilidad.kpis.costo - b.r.viabilidad.kpis.costo || (a.turno === "12/24" ? -1 : b.turno === "12/24" ? 1 : 0));
  const best = adoptarDecisiones(n, cands[0].r);
  best.viabilidad.estructura.turnoAuto = true;
  best.viabilidad.estructura.turnoJustificacion = `Turno elegido automáticamente: ${cands[0].turno}, el de menor costo entre 12/24, 2x12 y 3x8 (${cands.map(c => `${c.turno} ${minMm(c.r.viabilidad.kpis.costo)}`).join(", ")}).`;
  return best;
}
interface AplicarDecisiones { paquetes: Record<string, string>; personas?: Record<string, number>; recogProv?: "Propio" | "Tercero"; recogJornal?: number; /** Cargos de personal contratados por jornal de 12 h en días con caña. */ terceroJornal?: Record<string, number> }
function configurarProyecto(e: EntradaProyecto, aplicar?: AplicarDecisiones): ResultadoProyecto {
  const p = periodoDetalle(e);
  const m = modeloBase();
  const templates = m.equipos;
  const mixTemplates = m.mix;
  // No heredar frentes, distancias ni activos del seed: solo las plantillas.
  m.frentes = [];
  m.ingenios = [];
  m.distancias = [];
  m.equipos = [];
  m.mix = [];
  m.periodo = p;
  const ingenios = ingeniosCatalogo();
  const ingenioId = e.ingenioId || "MANUELITA";
  if (!ingenios.some(i => i.id === ingenioId)) throw new Error("Ingenio no disponible.");
  const det = e.detalle ?? {};
  const n = Math.max(1, Math.round(det.numeroFrentes ?? 1));
  const grupos = chunk(e.municipios, n).map(g => g.length ? g : [...e.municipios]);
  const modelos: ModeloInput[] = [];
  const basePorFrente: ConfigProyecto["basePorFrente"] = {};
  const frentes: Viabilidad["frente"] = [];
  const supuestos = ["Coordenadas y rutas aproximadas (Haversine × 1,30; 30 km/h). Editar distancias reales cuando estén disponibles.", "Salarios, tarifas de ingenios, rendimientos y costos de equipos del seed CATE 2026; no cotizaciones actuales verificadas.", "Nómina fija sin causación de horas extra; HE se informa por separado.", "Periodo laboral de 25 días, 6 % administrativos y turno de menor costo (12/24, 2×12 o 3×8) si no se detallan."];
  for (let k = 0; k < n; k++) {
    const fid = `F${k + 1}`;
    const municipios = det.municipiosPorFrente?.[fid] ?? grupos[k];
    const ingId = det.ingenioPorFrente?.[fid] ?? ingenioId;
    const modalidad = det.modalidadPorFrente?.[fid] ?? e.modalidad;
    const tDia = e.toneladasDia / n;
    const tHa = det.tHa ?? (modalidad === "Manual" ? 120 : 115);
    const ha = tDia * p.diasConCaña / Math.max(.01, tHa);
    const reparto = det.municipiosPorHectareas ?? {};
    const pesos = municipios.map(id => reparto[id]);
    const totalPesos = pesos.every(x => x !== undefined) ? pesos.reduce((s, x) => s + num(x), 0) : 0;
    const pesosValidos = totalPesos > 0 ? pesos : municipios.map(() => 1 / municipios.length);
    const listaMuni = municipios.map((id, j) => {
      const mu = municipioById(id)!;
      const km = det.kmPorMunicipio?.[id] ?? distanciaKm(mu, INGENIOS_UBICACIONES.find(i => i.id === ingId) ?? mu);
      return { municipioId: id, nombre: mu.nombre, hectareas: ha * pesosValidos[j] / (totalPesos > 0 ? totalPesos : 1), tDia: tDia * pesosValidos[j] / (totalPesos > 0 ? totalPesos : 1), km: Math.max(0, km + (det.kmAdicional ?? 0)) };
    });
    const km = listaMuni.reduce((s, mu) => s + mu.km * mu.tDia, 0) / Math.max(.01, tDia);
    frentes.push({ frenteId: fid, nombre: `${e.nombre} · ${fid}`, modalidad, hectareas: ha, tDia, tHa, ingenioId: ingId, municipios: listaMuni });
    basePorFrente[fid] = { tDia, municipios, ingenioId: ingId, modalidad, km };
    const ing = { ...ingenios.find(i => i.id === ingId)! };
    const override = det.tarifasPorFrente?.[fid];
    const t = e.tarifas.modo === "calcular" ? null : e.tarifas;
    ing.corteManual = override?.corte ?? t?.corte ?? ing.corteManual;
    ing.corteMecanico = override?.corte ?? t?.corte ?? ing.corteMecanico;
    ing.cadeneoManual = override?.cadeneo ?? t?.cadeneo ?? ing.cadeneoManual;
    ing.cadeneoMecanico = override?.cadeneo ?? t?.cadeneo ?? ing.cadeneoMecanico;
    ing.alce = override?.alce ?? t?.alce ?? ing.alce;
    ing.fleteFijo = override?.fleteFijo ?? t?.fleteFijo ?? ing.fleteFijo;
    ing.fleteKm = override?.fleteKm ?? t?.fleteKm ?? ing.fleteKm;
    Object.assign(ing, det.ingenioOverrides?.[fid]);
    // El motor localiza por nombre; cada frente conserva su propio destino.
    ing.nombre = `${ing.nombre} · ${fid}`;
    const personas = { ...(e.detalle?.personasFijas ?? {}) };
    const mt = modeloTurno(p.turno);
    const shifts = mt.turnos;
    const fleet = (labor: string) => templates.filter(eq => eq.labor === labor);
    const eqs: Equipo[] = [];
    const prensa = ["Alce", "Cadeneo", "Transporte"];
    if (modalidad === "Mecanizado") prensa.unshift("Corte mecanico");
    for (const labor of prensa) {
      const template = fleet(labor)[0];
      const rend = labor === "Corte mecanico" ? 20 : labor === "Alce" ? (template?.rendTH ?? 33.3) : labor === "Cadeneo" ? 20.83 : 17.51;
      const units = det.unidadesFijas?.[`${fid}:${labor}`] ?? Math.max(1, Math.ceil(tDia / (rend * p.horasPorDia * p.factorUso * p.disponibilidadMecanica * p.eficienciaOperacional)));
      const types = labor === "Alce" ? (modalidad === "Mecanizado" ? ["Vagón cañero"] : ["Alzadora", "Vagón cañero"]) : [template?.tipo ?? "Tractor cadeneo"];
      for (const tipo of types) {
        const base = templates.find(e => e.labor === labor && e.tipo === tipo) ?? template;
        if (!base) continue;
        const scale = modalidad === "Mecanizado" && labor === "Alce" ? 5 / 210.084 : 1;
        const u = tipo === "Vagón cañero" ? Math.max(1, Math.ceil(tDia / (6 * p.horasPorDia * p.factorUso * p.disponibilidadMecanica * p.eficienciaOperacional))) : units;
        eqs.push({ ...base, ...det.equiposOverrides?.[base.tipo], ...det.equiposOverrides?.[labor], id: `${base.id}-${fid}`, frenteId: fid, tipo: `${base.tipo} · ${fid}`, unidades: det.unidadesFijas?.[`${fid}:${base.tipo}`] ?? det.unidadesFijas?.[`${fid}:${labor}`] ?? det.equiposOverrides?.[base.tipo]?.unidades ?? det.equiposOverrides?.[labor]?.unidades ?? u, diarioGalH: base.diarioGalH * scale, precioGal: det.precioGal ?? base.precioGal });
        void units;
      }
    }
    const salarios: Record<string, number> = { ...(det.salarios ?? {}) };
    m.cargos = m.cargos.map(c => ({ ...c, ...Object.fromEntries(Object.entries(det.cargoOverrides?.[c.id] ?? {}).filter(([key]) => key !== "personasPorFrente")), salarioBase: salarios[c.id] ?? det.cargoOverrides?.[c.id]?.salarioBase ?? c.salarioBase, personasPorFrente: { ...c.personasPorFrente, ...det.cargoOverrides?.[c.id]?.personasPorFrente, [fid]: 0 } }));
    const add = (id: string, amount: number) => { const c = m.cargos.find(c => c.id === id); if (c) c.personasPorFrente[fid] = amount; };
    m.cargos.forEach(c => {
      const fixed = det.cargoOverrides?.[c.id]?.personasPorFrente?.[fid] ?? det.cargoOverrides?.[c.id]?.personasPorFrente?.["*"] ?? det.personasFijas?.[c.id];
      if (fixed !== undefined) c.personasPorFrente[fid] = fixed;
    });
    if (modalidad === "Manual") {
      const cort = personas.C5 ?? aplicar?.personas?.C5 ?? shifts * Math.ceil(tDia / 3.5);
      add("C5", cort);
      add("C4", aplicar?.personas?.C4 ?? personas.C4 ?? shifts * Math.ceil(tDia / 3.5 / CUADRILLA_BASE));
      add("C12", aplicar?.personas?.C12 ?? personas.C12 ?? 1);
    }
    // Manual: 6 t por alzador-día. Mecanizado: 1 alzador de caña por alzadora/vagón de alce (regla V11).
    const alceUnits = eqs.filter(e => e.labor === "Alce").reduce((s, e) => s + e.unidades, 0);
    // C2 = alzador: operador que va manejando la alzadora (1 por máquina y turno activo). C16 = recogedores a pie detrás de la máquina.
    add("C2", aplicar?.personas?.C2 ?? personas.C2 ?? (modalidad === "Mecanizado" ? shifts * alceUnits : shifts * Math.ceil(tDia / 6)));
    add("C16", aplicar?.personas?.C16 ?? personas.C16 ?? (modalidad === "Mecanizado" ? RECOGEDORES_BASE * shifts * alceUnits : 0));
    for (const [id, j] of Object.entries(aplicar?.terceroJornal ?? {})) { const c = m.cargos.find(c => c.id === id); if (c) { c.propietario = "Tercero"; c.salarioBase = salarioParaJornal(c, p, j, p.diasConCaña); } }
    if (aplicar?.recogProv) { const c16 = m.cargos.find(c => c.id === "C16")!; c16.propietario = aplicar.recogProv; if (aplicar.recogProv === "Tercero") c16.salarioBase = salarioParaJornal(c16, p, aplicar.recogJornal ?? jornalDe(c16, e), p.diasConCaña); }
    // Operadores = equipos × operadores por equipo del modelo de turno (rotación 12/24: 3 por máquina).
    add("C7", personas.C7 ?? mt.operadoresPorEquipo * eqs.filter(e => e.labor === "Cadeneo").reduce((s, e) => s + e.unidades, 0));
    add("C8", personas.C8 ?? mt.operadoresPorEquipo * eqs.filter(e => e.tipo.startsWith("Vagón")).reduce((s, e) => s + e.unidades, 0));
    add("C6", personas.C6 ?? mt.operadoresPorEquipo * eqs.filter(e => e.labor === "Corte mecanico").reduce((s, e) => s + e.unidades, 0));
    add("C9", personas.C9 ?? mt.operadoresPorEquipo * eqs.filter(e => e.labor === "Transporte").reduce((s, e) => s + e.unidades, 0));
    add("C10", personas.C10 ?? shifts);
    add("C12", personas.C12 ?? 1);
    const flota = eqs.reduce((s, e) => s + e.unidades, 0);
    add("C13", personas.C13 ?? Math.max(1, Math.ceil(flota / 8)));
    add("C15", personas.C15 ?? (flota ? 1 : 0));
    add("C14", personas.C14 ?? (flota >= 4 ? 1 : 0));
    add("C1", personas.C1 ?? (det.guardaviasPorFrente?.[fid] ?? 5));
    const totalBase = m.cargos.reduce((s, c) => s + c.personasPorFrente[fid], 0);
    add("C11", personas.C11 ?? Math.max(1, Math.ceil(totalBase / 50)));
    m.cargos.forEach(c => { const fixed = det.cargoOverrides?.[c.id]?.personasPorFrente?.[fid] ?? det.cargoOverrides?.[c.id]?.personasPorFrente?.["*"] ?? personas[c.id]; if (fixed !== undefined) c.personasPorFrente[fid] = Math.max(0, fixed); });
    if (det.guardaviaJornal) { const c = m.cargos.find(c => c.id === "C1")!; c.salarioBase = Math.max(0, det.guardaviaJornal * 30 / p.diasPagados); }
    if (det.proveedorGuardavias === "Tercero") { const c = m.cargos.find(c => c.id === "C1")!; c.propietario = "Tercero"; }
    if (det.turnoGuardavias) { const c = m.cargos.find(c => c.id === "C1")!; c.personasPorFrente[fid] = municipios.length * 2 * Math.min(4, Math.max(1, Math.round(det.turnoGuardavias))); }
    m.ingenios.push(ing);
    m.distancias.push({ frenteId: fid, ingenioId: ingId, km });
    m.frentes.push({ id: fid, nombre: `${e.nombre} · ${fid}`, modalidad, hectareas: ha, tDia, tHa, ingenio: ing.nombre, turno: p.turno, activo: true });
    m.equipos.push(...eqs);
    m.mix.push(...eqs.map(eq => {
      const tipoBase = eq.tipo.split(" · ")[0];
      const template = mixTemplates.find(x => templates.find(t => t.id === x.equipoId)?.tipo === tipoBase);
      const paqDec = aplicar?.paquetes[eq.labor] ? paqueteById(aplicar.paquetes[eq.labor]) : null;
      return paqDec
        ? { equipoId: eq.id, modoMaquina: paqDec.maquina, modoOperador: paqDec.operador, modoMtto: paqDec.mtto, dieselIncluido: paqDec.dieselIncluido, operadorPropioH: template?.operadorPropioH ?? 17089, operadorTerceroH: template?.operadorTerceroH ?? 19320 }
        : { equipoId: eq.id, modoMaquina: "Propio" as const, modoOperador: "Propio" as const, modoMtto: "Propio" as const, dieselIncluido: false, operadorPropioH: template?.operadorPropioH ?? 17089, operadorTerceroH: template?.operadorTerceroH ?? 19320, ...det.mixOverrides?.[tipoBase] };
    }));
  }
  m.cargos.forEach(c => { if (det.salarios?.[c.id] !== undefined) c.salarioBase = det.salarios[c.id]; });
  aplicarGuardavias(e, m);
  const antes = evaluarModelo(m);
  const fixed: Record<string, string> = {};
  m.equipos.forEach(eq => { const pid = aplicar?.paquetes[eq.labor] ?? (det.paqueteForzado && det.paqueteForzado !== "auto" ? det.paqueteForzado : optimizar(m).equipos.find(o => o.equipoId === eq.id)?.paqueteOptimo ?? "P1"); fixed[eq.id] = pid; const pq = paqueteById(pid); const mix = m.mix.find(x => x.equipoId === eq.id)!; Object.assign(mix, { modoMaquina: pq.maquina, modoOperador: pq.operador, modoMtto: pq.mtto, dieselIncluido: pq.dieselIncluido }); });
  let rentables: FilaTarifaRentable[] = [];
  if (e.tarifas.modo === "rentable") rentables = resolverTarifasRentables(m, evaluarModelo(m, fixed));
  const out = evaluarViabilidad(e, m, frentes, basePorFrente, fixed, rentables, [...supuestos, ...(det.supuestosExtra ?? [])], [], { margenPorFrente: det.margenPorFrente ?? {}, hectareasDisponibles: det.hectareasDisponibles, llegada06: det.llegada06, horasEsperaIngenio: det.horasEsperaIngenio });
  // Efecto del optimizador de paquetes sobre el margen, visible en el entregable.
  const ahorro = out.resultado.total.margen - antes.total.margen;
  out.viabilidad.advertencias.push(`Optimización por equipo: ${ahorro >= 0 ? "+" : ""}${minMm(ahorro)} de margen frente a P1. Selección por menor costo y cobertura, no garantía de margen global.`);
  return { modelo: m, viabilidad: out.viabilidad };
}
function evaluarViabilidad(e: EntradaProyecto, m: ModeloInput, frentes: Viabilidad["frente"], basePorFrente: ConfigProyecto["basePorFrente"], fixed: Record<string, string>, rentables: FilaTarifaRentable[], supuestos: string[], extraMotivos: string[] = [], restricciones: ConfigProyecto["restricciones"] = { margenPorFrente: {} }): { viabilidad: Viabilidad; resultado: ResultadoModelo } {
  const r = evaluarModelo(m, fixed);
  const p = m.periodo;
  const motivos: string[] = [...extraMotivos];
  const jornadaAvisos: string[] = [];
  if (r.total.margenPct + 1e-4 < p.metaMargen) motivos.push(`Margen ${(r.total.margenPct * 100).toFixed(1)} % < rentabilidad mínima ${(p.metaMargen * 100).toFixed(1)} %.`);
  r.frentes.forEach(f => { if (f.margen < 0) motivos.push(`${f.frente.nombre}: pérdida de ${minMm(f.margen)}.`); const target = restricciones.margenPorFrente[f.frente.id]; if (target !== undefined && f.margenPct < target) motivos.push(`${f.frente.nombre}: margen ${(f.margenPct * 100).toFixed(1)} % < meta propia ${(target * 100).toFixed(1)} %.`); if (f.alertas.some(a => a.startsWith("Jornada"))) jornadaAvisos.push(`${f.frente.nombre}: ${f.alertas.find(a => a.startsWith("Jornada"))}`); });
  const advertencias = [...supuestos.filter(s => /horas extra|2 turnos|6 %/.test(s)), ...jornadaAvisos.map(a => `Advertencia de jornada (no bloquea): ${a}. Revise autorización de jornada y dominicales.`)];
  frentes.forEach(f => {
    const gasto = f.tDia * p.diasConCaña / Math.max(.01, f.tHa);
    if (restricciones.hectareasDisponibles !== undefined && gasto > restricciones.hectareasDisponibles + .001) motivos.push(`${f.frenteId}: requiere ${gasto.toFixed(1)} ha frente a ${restricciones.hectareasDisponibles.toFixed(1)} ha disponibles.`);
    const haRep = f.municipios.reduce((s, x) => s + x.hectareas, 0);
    if (Math.abs(haRep - f.hectareas) > .1) advertencias.push(`${f.frenteId}: el reparto fijado suma ${haRep.toFixed(1)} ha; la demanda calcula ${f.hectareas.toFixed(1)} ha. Revise disponibilidad por municipio.`);
  });
  const tarifas: TarifaFrente[] = r.frentes.map(fr => {
    const ing = m.ingenios.find(i => i.nombre === fr.frente.ingenio)!;
    const base = INGENIOS_BASE.find(i => i.id === ing.id);
    const b = base ?? INGENIOS_BASE.find(i => i.id === "INCAUCA")!;
    const km = m.distancias.find(d => d.frenteId === fr.frente.id)?.km ?? 0;
    const mecan = fr.frente.modalidad === "Mecanizado";
    const explic = base ? `Tarifa ${mecan ? "mecánica" : "manual"} del seed ${ing.id}; ` : "Tarifa promedio de INCAUCA y MANUELITA: ingenio no cargado en seed; ";
    return { frenteId: fr.frente.id, ingenioId: ing.id, corte: tarifaLabor(ing, mecan ? "Corte mecanico" : "Corte manual", fr.frente.modalidad, km), cadeneo: tarifaLabor(ing, "Cadeneo", fr.frente.modalidad, km), alce: ing.alce, fleteFijo: ing.fleteFijo, fleteKm: ing.fleteKm, km, total: fr.tarifa, explicacion: explic + `flete = ${ing.fleteFijo.toLocaleString("es-CO")} + ${km.toFixed(1)} km × ${ing.fleteKm.toLocaleString("es-CO")}. ` + (e.tarifas.modo === "ingresar" || e.detalle?.tarifasPorFrente?.[fr.frente.id] ? "Tarifa ingresada por el usuario; sustituye la base, conserva distancia y ajuste de modalidad." : "Corte y cadeneo se seleccionan por modalidad; alce fijo y transporte por distancia.") };
  });
  const costos = m.cargos.map(c => ({ c, cc: costoCargo(c, p) }));
  const dotacion = frentes.flatMap(f => costos.filter(x => x.c.personasPorFrente[f.frenteId] > 0).map(x => ({ cargoId: x.c.id, cargo: x.c.nombre, frenteId: f.frenteId, personas: x.c.personasPorFrente[f.frenteId], costoMM: x.c.personasPorFrente[f.frenteId] * x.cc.totalMes / 1e6, regla: x.c.id === "C1" ? "1 cruce por municipio × 2 puestos × turnos" : x.c.id === "C5" ? "3,5 t por persona-día × turnos" : x.c.id === "C2" ? "6 t por persona-día × turnos" : x.c.id === "C7" ? "8 t por persona-día × turnos" : x.c.id === "C11" ? "1 supervisor por cada 50 personas" : "Cargo generado / condición fija" })));
  const turnos = (["2x12", "3x8", "12/24"] as const).map(turno => {
    const mt = modeloTurno(turno);
    const sim: ModeloInput = { ...m, periodo: { ...p, turno, horasPorDia: mt.horasPorDia, factorHorasPersona: mt.factorHorasPersona, operadoresPorEquipo: mt.operadoresPorEquipo }, frentes: m.frentes.map(f => ({ ...f, turno })), equipos: m.equipos.map(e => ({ ...e })), mix: m.mix.map(x => ({ ...x })), cargos: m.cargos.map(c => ({ ...c, personasPorFrente: { ...c.personasPorFrente } })) };
    const shifts = mt.turnos;
    const mtBase = modeloTurno(p.turno);
    // Volver a dimensionar las reglas y flota; los cargos fijados por condición se conservan.
    for (const f of sim.frentes) {
      const original = basePorFrente[f.id];
      if (!original) continue;
      const person: Record<string, number> = {};
      for (const c of m.cargos) { const n = c.personasPorFrente[f.id]; if (n > 0) person[c.id] = n; }
      const scale = shifts / mtBase.turnos;
      const scaleEq = mt.operadoresPorEquipo / mtBase.operadoresPorEquipo;
      for (const c of sim.cargos) { const n = c.personasPorFrente[f.id] ?? 0; if (c.id === "C11" || c.id === "C12" || c.id === "C1" || c.id === "C13" || c.id === "C14" || c.id === "C15") c.personasPorFrente[f.id] = n; else if (["C7", "C8", "C9", "C6"].includes(c.id)) c.personasPorFrente[f.id] = Math.ceil(n * scaleEq); else if (["C5", "C2", "C10", "C16"].includes(c.id)) c.personasPorFrente[f.id] = Math.ceil(n * scale); }
      const first = sim.cargos.reduce((s, c) => s + c.personasPorFrente[f.id], 0);
      for (const c of sim.cargos) if (c.id === "C11") c.personasPorFrente[f.id] = Math.max(1, Math.ceil((first - c.personasPorFrente[f.id]) / 50));
    }
    sim.equipos.forEach(eq => { const f = sim.frentes.find(f => f.id === eq.frenteId)!; eq.unidades = Math.max(1, Math.ceil(f.tDia / (eq.rendTH * sim.periodo.horasPorDia * p.factorUso * p.disponibilidadMecanica * p.eficienciaOperacional))); });
    const o = optimizar(sim); const packs: Record<string, string> = {}; o.equipos.forEach(x => { packs[x.equipoId] = x.paqueteOptimo; const mix = sim.mix.find(y => y.equipoId === x.equipoId)!; const pq = paqueteById(x.paqueteOptimo); Object.assign(mix, { modoMaquina: pq.maquina, modoOperador: pq.operador, modoMtto: pq.mtto, dieselIncluido: pq.dieselIncluido }); });
    if (e.tarifas.modo === "rentable") resolverTarifasRentables(sim, evaluarModelo(sim, packs));
    const rr = evaluarModelo(sim, packs);
    return { turno, personas: rr.total.personas, horasExtraEstimadas: rr.frentes.reduce((s, x) => s + x.horasExtraEstimadas, 0), costo: rr.total.costo, margen: rr.total.margen, margenPct: rr.total.margenPct, ahorro: 0 };
  });
  turnos.forEach(t => t.ahorro = turnos[0].costo - t.costo);
  const o = optimizar(m);
  const eqs = r.equipos.map(eq => ({ equipoId: eq.equipo.id, frenteId: eq.equipo.frenteId, tipo: eq.equipo.tipo, labor: eq.equipo.labor, unidades: eq.unidades, rendTH: eq.equipo.rendTH, horasDia: eq.hDia, paqueteOptimo: eq.paquete.id, costoMM: eq.totalMes / 1e6, alternativas: ["P1", "P5", "P8", "P10"].map(id => ({ id, costoMM: costoEquipoPack(eq.equipo, m, id) / 1e6 })) }));
  const pe = puntoEquilibrio(m, r);
  const tariffProm = r.total.toneladas > 0 ? r.total.ingreso / r.total.toneladas : 0;
  const variableProm = r.total.toneladas > 0 ? r.total.equipos / r.total.toneladas : 0;
  const fixedLabor = r.frentes.reduce((s, f) => s + f.manoObra - f.manoObraLiberada, 0);
  const fixedCost = fixedLabor * (1 + p.ggPct);
  const contrib = tariffProm * (1 - p.metaMargen) - variableProm * (1 + p.ggPct);
  const tMeta = contrib > 0 ? Math.max(0, fixedCost / contrib) : Infinity;
  const tMetaDia = tMeta / p.diasConCaña;
  const gapMargin = Math.max(0, tariffProm * r.total.toneladas * p.metaMargen - r.total.margen);
  const extraTon = contrib > 0 ? gapMargin / contrib : Infinity;
  const acciones = [
    r.total.margenPct < p.metaMargen ? `Aumentar ${extraTon.toFixed(0)} t en el periodo (${extraTon / p.diasConCaña < 1 ? (extraTon / p.diasConCaña).toFixed(2) : (extraTon / p.diasConCaña).toFixed(0)} t/día adicionales) o bajar ${minMm(gapMargin / (1 + p.ggPct))} de costo fijo.` : "El margen global alcanza la meta; validar las restricciones y ejecutar el workflow antes de comprometer recursos.",
    "Renegociar operador y mantenimiento de los equipos con mayor COP/t; la mezcla óptima ya está seleccionada.",
    "Verificar rutas y adicionales de espera con el ingenio; no se cobra una espera sin acuerdo tarifario.",
  ];
  const active = r.equipos.filter(e => e.hMes > 0);
  const nominaFijos = costos.reduce((s, x) => s + frentes.reduce((t, f) => t + x.c.personasPorFrente[f.frenteId] * x.cc.totalMes, 0), 0) * 1.5;
  const combustible = active.reduce((s, eq) => s + (eq.dieselH > 0 ? eq.equipo.diarioGalH * eq.equipo.precioGal * eq.hDia * 30 * eq.unidades : 0), 0);
  const totalCapital = e.detalle?.capitalTrabajo ?? (nominaFijos + combustible) * 1.1;
  const reserveCapital = e.detalle?.capitalTrabajo === undefined ? (nominaFijos + combustible) * .1 : 0;
  const horasPeriodo = r.frentes.reduce((s, f) => s + f.personas * p.diasOperacion * p.horasPorDia, 0);
  const haTotal = frentes.reduce((s, f) => s + f.hectareas, 0);
  const kmTotal = frentes.reduce((s, f) => s + f.municipios.reduce((z, x) => z + x.km * x.tDia, 0), 0) / Math.max(.01, e.toneladasDia);
  const viabilidad: Viabilidad = {
    metaMargen: p.metaMargen, veredicto: motivos.length ? "NO VIABLE" : "VIABLE", motivos,
    kpis: { toneladas: r.total.toneladas, ingreso: r.total.ingreso, costo: r.total.costo, margen: r.total.margen, margenPct: r.total.margenPct, copT: r.total.copT, hectareas: haTotal, km: kmTotal, horasPeriodo, personas: r.total.personas }, tarifasUsadas: tarifas, frente: frentes, dotacion, turnos, equipos: eqs,
    paqueteOptimo: [...new Set(eqs.map(e => e.paqueteOptimo))].join(" / ") || "P1",
    alternativasGlobales: ["P1", "P5", "P8", "P10"].map(id => { const cost = m.equipos.reduce((s, eq) => s + costoEquipoPack(eq, m, id), 0); const ing = r.total.ingreso; return { id, costoMM: cost / 1e6, margenMM: (ing - cost - r.total.gg + r.frentes.reduce((s, f) => s + f.manoObraLiberada, 0)) / 1e6, margenPct: ing > 0 ? (ing - cost - r.total.gg + r.frentes.reduce((s, f) => s + f.manoObraLiberada, 0)) / ing : 0, viable: cost + r.total.gg - r.frentes.reduce((s, f) => s + f.manoObraLiberada, 0) <= ing * (1 - p.metaMargen) }; }),
    estructura: construirEstructura(e, m, r, rentables),
    puntoEquilibrio: pe, tMetaDia, sensibilidad: sensibilidadToneladas(m, undefined, [.75, 1, 1.25]).map(s => ({ factor: s.factor, tDia: s.tDia, margen: s.margen, margenPct: s.margenPct, costo: s.costo })),
    brechas: { tFaltantesDia: extraTon / p.diasConCaña, costoABajarMM: gapMargin / (1 + p.ggPct) / 1e6, desviacionMeta: p.metaMargen - r.total.margenPct, margenFaltanteMM: gapMargin / 1e6, acciones },
    capitalTrabajoEstimado: { nominaFijos, combustible, contingencias: reserveCapital, total: totalCapital, totalMM: totalCapital / 1e6, supuestos: ["1,5 periodos de nómina fija; 30 días de diésel no incluido en paquetes; 10 % de contingencias.", e.detalle?.capitalTrabajo !== undefined ? "Capital total fijado por condición." : "No incluye compra de activos ni financiamiento de facturas; el crédito del ingenio se controla en Finanzas."] }, workflow: [
      { paso: 1, titulo: "Frentes y destino", estado: "hecho", pagina: "/config/frentes", nota: "Configuración inicial generada; validar parcelas y destino." },
      { paso: 2, titulo: "Periodo y reglas laborales", estado: "hecho", pagina: "/config/periodo", nota: "Periodo, días y salarios precargados." },
      { paso: 3, titulo: "Dotación y turnos", estado: "pendiente", pagina: "/turnos", nota: "Confirmar nombres, disponibilidad y programación." },
      { paso: 4, titulo: "Activos y contratación", estado: "pendiente", pagina: "/activos", nota: "Validar propiedad, disponibilidad y capacidad." },
      { paso: 5, titulo: "Ofertas y cotizaciones", estado: "pendiente", pagina: "/ofertas", nota: "Sustituir supuestos por cotizaciones reales." },
      { paso: 6, titulo: "Simulación y aceptación", estado: r.total.margenPct >= p.metaMargen ? "hecho" : "pendiente", pagina: "/simulador", nota: "Rentabilidad global comparada con la meta." },
      { paso: 7, titulo: "Escenarios y decisiones", estado: "pendiente", pagina: "/escenarios", nota: "Aceptar solo decisiones que cumplen la meta." },
      { paso: 8, titulo: "Capital de trabajo y cartera", estado: "pendiente", pagina: "/finanzas", nota: "Conciliar crédito, anticipos y caja." },
      { paso: 9, titulo: "Ejecución y mantenimiento", estado: "pendiente", pagina: "/operacion", nota: "Cargar diario, horas y combustible reales." },
      { paso: 10, titulo: "Control presupuestal", estado: "pendiente", pagina: "/presupuesto", nota: "Controlar presupuesto frente al causado." },
    ], supuestos, advertencias,
  };
  return { viabilidad, resultado: r };
}

/* -------------------- Estructura mínima, guardavías y tarifa rentable -------------------- */
export interface FilaTarifaRentable { frenteId: string; labor: string; costoCOPt: number; tarifaIngenio: number; tarifaRequerida: number; diferencia: number }
export interface OpcionLabor {
  id: string; paqueteId: string; paquete: string; variante: string; componentes: string;
  equiposMM: number; personalMM: number; totalMM: number; copT: number; tarifaJusta: number; cobertura: number; nota: string;
}
export interface DecisionLabor {
  frenteId: string; labor: string; equipos: number; tipos: string; demandaTDia: number;
  elegida: OpcionLabor; opciones: OpcionLabor[]; asignadoActual: string;
  tarifaIngenio: number; tarifaJusta: number; diferenciaIngenio: number; explicacion: string;
  /** Solo alce: variante con la máquina sin recogedores a pie, a validar en campo. */
  escenarioSinRecogedores?: OpcionLabor;
}
export interface OpcionGuardavia { personas: number; proveedor: "Propio" | "Tercero"; diasPagados: number; costoPorPersona: number; costoMM: number }
export interface Estructura {
  modelo: ModeloTurno; turno: Turno; turnoAuto: boolean; turnoJustificacion: string;
  operadores: { frenteId: string; labor: string; tipo: string; maquinas: number; operadoresPorEquipo: number; operadores: number; activosPorDia: number; horasMaquinaDia: number; horasMaquinaPeriodo: number; capacidadTDia: number; demandaTDia: number; rendEfectivo: number; cuello: boolean }[];
  guardavias: { frenteId: string; jornal12h: number; minimo: number; opciones: OpcionGuardavia[]; elegido: string; motivo: string; forzado: boolean; propioCostoPeriodoMM: number; terceroCostoPeriodoMM: number }[];
  tarifasRentables: FilaTarifaRentable[];
  /** Mejor opción por labor entre los 10 paquetes de contratación y las variantes de personal (alzadores). */
  decisiones: DecisionLabor[];
  modoTarifa: "rentable" | "ingenio" | "ingresar";
  ingresoRequerido: number;
}
const GUARD_MIN = 5;
/** Cortadores manuales por jefe de cuadrilla (regla V11: 1 jefe por cada 10). */
export const CUADRILLA_BASE = 10;
/** Recogedores por unidad de alce (supuesto de Héctor: 3 por máquina; el optimizador prueba 2, 1 y 0). */
export const RECOGEDORES_BASE = 3;
/** Costo mensual de un cargo como función lineal del salario base (para fijar el jornal tercero). */
function costoLineal(c: Cargo, p: Periodo, propietario: "Propio" | "Tercero") {
  const a = costoCargo({ ...c, propietario, salarioBase: 0 }, p).totalMes;
  const b = costoCargo({ ...c, propietario, salarioBase: 1_000_000 }, p).totalMes;
  const k = b - a;
  return { a, k, f: (s: number) => a + k * s / 1e6 };
}
/** Jornal de 12 h sugerido: salario diario + 50 % de carga del proveedor (prestaciones, ARL, EPS, admin). */
export function jornalSugerido(c: Cargo, e?: EntradaProyecto) {
  const seed = CARGOS_BASE.find(x => x.id === c.id) ?? c;
  const diario = ((e?.detalle?.salarios?.[c.id] ?? seed.salarioBase) + 249095) / 30;
  return Math.round(diario * 1.5 / 1000) * 1000;
}
function salarioParaJornal(c: Cargo, p: Periodo, jornal: number, dias: number) {
  const { a, k } = costoLineal(c, p, "Tercero");
  const target = jornal * Math.max(1, dias);
  return Math.max(0, (target - a) / Math.max(1e-6, k));
}
export function proponerGuardavias(e: EntradaProyecto, m: ModeloInput) {
  const p = m.periodo; const d = e.detalle ?? {};
  // Siempre desde el salario base (no desde el cargo ya ajustado a jornal) para comparar de forma estable.
  const seedC1 = CARGOS_BASE.find(x => x.id === "C1")!;
  const c: Cargo = { ...m.cargos.find(c => c.id === "C1")!, propietario: "Propio", recargoTercero: seedC1.recargoTercero, salarioBase: d.salarios?.C1 ?? seedC1.salarioBase };
  const jornal = d.guardaviaJornal ?? jornalSugerido(c, e);
  const propio = costoCargo({ ...c, propietario: "Propio" }, p).totalMes;
  // Jornal de 12 h todo incluido (valor hora, ARL, EPS, prestaciones y admin del proveedor).
  const tercero = jornal * p.diasConCaña;
  const forzadoProv = d.guardaviasProveedorAuto === true ? undefined : d.proveedorGuardavias;
  return m.frentes.map(f => {
    const conteos = [...new Set([GUARD_MIN, 3, d.guardaviasPorFrente?.[f.id] ?? GUARD_MIN].map(n => Math.max(1, Math.round(n))))];
    const opciones: OpcionGuardavia[] = [];
    for (const n of conteos) for (const prov of (["Tercero", "Propio"] as const)) {
      if (forzadoProv && prov !== forzadoProv) continue;
      const por = prov === "Tercero" ? tercero : propio;
      opciones.push({ personas: n, proveedor: prov, diasPagados: prov === "Tercero" ? p.diasConCaña : p.diasPagados, costoPorPersona: por, costoMM: n * por / 1e6 });
    }
    opciones.sort((x, y) => x.costoMM - y.costoMM || (x.proveedor === "Tercero" ? -1 : 1) - (y.proveedor === "Tercero" ? -1 : 1));
    const fijo = d.guardaviasPorFrente?.[f.id] !== undefined;
    const elegido = fijo ? opciones.find(o => o.personas === Math.max(1, Math.round(d.guardaviasPorFrente![f.id])))! : opciones[0];
    const ahorroVsPropio5 = (GUARD_MIN * propio - elegido.costoMM * 1e6) / 1e6;
    return {
      frenteId: f.id, jornal12h: jornal, minimo: GUARD_MIN, opciones, elegido: `${elegido.personas} guardavías ${elegido.proveedor}`,
      forzado: fijo || !!forzadoProv,
      motivo: `${fijo ? "Cantidad fijada por el usuario. " : `Mínimo ${GUARD_MIN}; la propuesta escoge la de menor costo. `}${elegido.proveedor === "Tercero" ? `Tercero: paga ${p.diasConCaña} jornadas de caña, no los ${p.diasPagados} días de nómina. ` : "Propio: salario completo del periodo. "}${elegido.proveedor === "Tercero" ? `Diferencia vs 5 propios: ${ahorroVsPropio5.toFixed(1)} MM.` : ""}`,
      propioCostoPeriodoMM: GUARD_MIN * propio / 1e6, terceroCostoPeriodoMM: GUARD_MIN * tercero / 1e6,
    };
  });
}
function aplicarGuardavias(e: EntradaProyecto, m: ModeloInput) {
  const c = m.cargos.find(c => c.id === "C1")!;
  const propuesta = proponerGuardavias(e, m);
  const pick = (x: (typeof propuesta)[number]) => x.opciones.find(o => x.elegido === `${o.personas} guardavías ${o.proveedor}`) ?? x.opciones[0];
  propuesta.forEach(x => { c.personasPorFrente[x.frenteId] = pick(x).personas; });
  const tercero = propuesta.some(x => pick(x).proveedor === "Tercero");
  c.propietario = tercero ? "Tercero" : "Propio";
  if (tercero) c.salarioBase = salarioParaJornal(c, m.periodo, propuesta[0]?.jornal12h ?? jornalSugerido(c), m.periodo.diasConCaña);
}
/** Tarifa por labor que deja exactamente la rentabilidad mínima: ingreso = costo / (1 − meta). */
export function resolverTarifasRentables(m: ModeloInput, r: ResultadoModelo): FilaTarifaRentable[] {
  const meta = m.periodo.metaMargen; const filas: FilaTarifaRentable[] = [];
  for (const fr of r.frentes) {
    const ing = m.ingenios.find(i => i.nombre === fr.frente.ingenio); if (!ing || fr.toneladas <= 0) continue;
    const reqT = fr.costo / fr.toneladas / Math.max(1e-9, 1 - meta);
    const costoLab = fr.labores.map(l => ({ l, c: (l.manoObra + l.equipos) * (1 + m.periodo.ggPct) }));
    const total = costoLab.reduce((s, x) => s + x.c, 0);
    const km = m.distancias.find(d => d.frenteId === fr.frente.id)?.km ?? 0;
    const mecan = fr.frente.modalidad === "Mecanizado";
    for (const { l, c } of costoLab) {
      const req = Math.round(total > 0 ? reqT * c / total : reqT / Math.max(1, fr.labores.length));
      if (l.labor === "Transporte") {
        const base = ing.fleteFijo + ing.fleteKm * km;
        if (base > 0) { const sc = req / base; ing.fleteFijo *= sc; ing.fleteKm *= sc; }
        else if (km > 0) ing.fleteKm = req / km; else ing.fleteFijo = req;
      } else if (l.labor === "Alce") ing.alce = req;
      else if (l.labor === "Cadeneo") { if (mecan) ing.cadeneoMecanico = req; else ing.cadeneoManual = req; }
      else if (mecan) ing.corteMecanico = req; else ing.corteManual = req;
      filas.push({ frenteId: fr.frente.id, labor: l.labor, costoCOPt: c / fr.toneladas, tarifaIngenio: l.tarifa, tarifaRequerida: req, diferencia: req - l.tarifa });
    }
  }
  return filas;
}
function construirEstructura(e: EntradaProyecto, m: ModeloInput, r: ResultadoModelo, rentables: FilaTarifaRentable[]): Estructura {
  const p = m.periodo; const mt = modeloTurno(p.turno);
  const operadores: Estructura["operadores"] = [];
  for (const fr of r.frentes) {
    const porLabor = new Map<string, { tipo: string; maquinas: number; rend: number }>();
    r.equipos.filter(x => x.equipo.frenteId === fr.frente.id && x.equipo.labor !== "Alce" || (x.equipo.frenteId === fr.frente.id && x.equipo.labor === "Alce" && x.unidades > 0)).forEach(x => {
      if (!["Corte mecanico", "Cadeneo", "Transporte", "Alce"].includes(x.equipo.labor)) return;
      const k = x.equipo.labor; const cur = porLabor.get(k) ?? { tipo: x.equipo.tipo, maquinas: 0, rend: 0 };
      porLabor.set(k, { tipo: cur.tipo, maquinas: cur.maquinas + (x.equipo.labor === "Alce" && !x.equipo.tipo.startsWith("Vagón") ? 0 : x.unidades), rend: cur.rend + x.equipo.rendTH * x.unidades });
    });
    porLabor.forEach((v, labor) => {
      if (v.maquinas <= 0) return;
      const d = dimensionarOperacion(fr.frente.tDia, v.rend / Math.max(1, v.maquinas), p, mt.id);
      operadores.push({ frenteId: fr.frente.id, labor, tipo: v.tipo, maquinas: v.maquinas, operadoresPorEquipo: mt.operadoresPorEquipo, operadores: v.maquinas * mt.operadoresPorEquipo, activosPorDia: v.maquinas * mt.turnos, horasMaquinaDia: d.horasPorMaquinaDia, horasMaquinaPeriodo: d.horasPorMaquinaPeriodo, capacidadTDia: d.capacidadInstaladaTDia, demandaTDia: fr.frente.tDia, rendEfectivo: d.rendEfectivo, cuello: d.capacidadInstaladaTDia < fr.frente.tDia * 1.0001 });
    });
  }
  return { decisiones: [], modelo: mt, turno: p.turno, turnoAuto: !e.detalle?.turno, turnoJustificacion: e.detalle?.turno ? `Turno fijado por el usuario: ${mt.id} (${mt.operadoresPorEquipo} operadores por equipo).` : `Turno elegido automáticamente: ${mt.id}, el de menor costo entre 12/24, 2x12 y 3x8.`, operadores, guardavias: proponerGuardavias(e, m), tarifasRentables: rentables, modoTarifa: e.tarifas.modo === "calcular" ? "ingenio" : e.tarifas.modo, ingresoRequerido: r.total.costo / Math.max(1e-9, 1 - p.metaMargen) };
}
function costoEquipoPack(eq: Equipo, m: ModeloInput, pid: string): number {
  const mix = m.mix.find(x => x.equipoId === eq.id); const pq = paqueteById(pid);
  const fake = { ...m, mix: m.mix.map(x => x.equipoId === eq.id ? { ...x, modoMaquina: pq.maquina, modoOperador: pq.operador, modoMtto: pq.mtto, dieselIncluido: pq.dieselIncluido } : x) };
  return evaluarModelo(fake).equipos.find(x => x.equipo.id === eq.id)?.totalMes ?? 0;
  void mix;
}
/** Las condiciones se aplican secuencialmente sobre el mismo detalle de entrada.
 * Cada iteración reconstruye el modelo para preservar dimensionamiento y costos.
 * No se confunde un supuesto no modelado con una reducción de costo.
 */
export function aplicarCondiciones(entradaBase: EntradaProyecto, condiciones: Condicion[]): ResultadoCondiciones {
  const e: EntradaProyecto = structuredClone(entradaBase);
  let current = generarProyecto(e);
  const applied: ResultadoCondiciones["condicionesAplicadas"] = [];
  const no: ResultadoCondiciones["condicionesNoAplicables"] = [];
  for (const c of condiciones) {
    const before = evaluarModelo(current.modelo); const d = (e.detalle ??= {}); const v = c.valor; const positive = num(v); let note = ""; let nonModeled = false;
    const frontTarget = !!c.frenteId || ["modalidad", "ingenioAsignado", "municipiosFrente", "tarifa", "metaMargen"].includes(c.condicion);
    const fid = frontTarget ? current.modelo.frentes.find(f => f.id === (c.frenteId ?? c.objetivo) || f.id === `F${c.frenteId ?? c.objetivo}`)?.id : undefined;
    const allFronts = ["personasFijas", "salario", "unidadesFijas", "alquilerH", "canonMes", "precioOfertaT", "rendimiento"].includes(c.condicion);
    const resolverIngenio = () => { const ing = INGENIOS_UBICACIONES.find(i => i.id === v || i.nombre.toLowerCase() === String(v).toLowerCase()); if (!ing) throw new Error("Ingenio desconocido: use el ID del catálogo."); return ing; };
    const resolverCargo = () => { const cargo = modeloBase().cargos.find(x => x.id === c.objetivo || x.nombre.toLowerCase() === String(c.objetivo ?? "").toLowerCase()); if (!cargo) throw new Error("Cargo desconocido: use ID o nombre exacto."); return cargo; };
    const resolverEquipo = () => { const eq = modeloBase().equipos.find(x => x.id === c.objetivo || x.tipo.toLowerCase() === String(c.objetivo ?? "").toLowerCase()) ?? modeloBase().equipos.find(x => x.tipo.toLowerCase().includes(String(c.objetivo ?? "").toLowerCase())); if (!eq) throw new Error("Equipo desconocido: use tipo o ID base."); return eq; };
    try {
      if (positive < 0 || ["factorUso", "disponibilidad", "eficiencia", "pctDominicalFestivo", "reservaPersonalPct", "seguroAdminPctAnual", "ggPct", "mermaPct"].includes(c.condicion) && (frac(v) < 0 || frac(v) > 1)) throw new Error("Valor negativo o porcentaje/factor fuera del rango 0–1 (o 0–100 %).");
      const targetFrente = () => { if (!fid && !allFronts) throw new Error("Indique un frente válido (F1, F2...)."); return c.frenteId ?? fid ?? "*"; };
      switch (c.condicion) {
        case "diasOperacion": d.diasOperacion = Math.round(positive); break;
        case "diasPagados": d.diasPagados = Math.round(positive); break;
        case "diasConCaña": d.diasConCaña = Math.round(positive); break;
        case "hectareasDisponibles": d.hectareasDisponibles = positive; break;
        case "tHa": d.tHa = positive; break;
        case "rendimiento": { const eq = resolverEquipo(); d.equiposOverrides = { ...d.equiposOverrides, [eq.labor]: { ...d.equiposOverrides?.[eq.labor], rendTH: positive } }; note = "Rendimiento aplicado a los equipos de esa labor; recalcula capacidad y COP/t."; break; }
        case "turno": if (v !== "2x12" && v !== "3x8") throw new Error("Turno debe ser 2x12 o 3x8."); d.turno = v; break;
        case "maxHorasExtraSemana": d.ajustes = { ...d.ajustes, maxHorasExtraSemana: positive }; nonModeled = true; note = "Tope semanal guardado; no modifica horas reales ni costo de HE, que se valida con programación."; break;
        case "numeroFrentes": d.numeroFrentes = Math.max(1, Math.round(positive)); note = "Toneladas y municipios se dividen en F1..Fn; las divisiones anteriores por frente ya fijadas no se sobrescriben."; break;
        case "modalidad": { const f = targetFrente(); if (v !== "Manual" && v !== "Mecanizado") throw new Error("Modalidad Manual o Mecanizado."); d.modalidadPorFrente = { ...d.modalidadPorFrente, [f]: v }; break; }
        case "ingenioAsignado": { const ing = resolverIngenio(); d.ingenioPorFrente = { ...d.ingenioPorFrente, [targetFrente()]: ing.id }; break; }
        case "municipiosFrente": { const ids = String(v).split(",").map(x => x.trim()).map(x => MUNICIPIOS.find(m => m.id === x || m.nombre.toLowerCase() === x.toLowerCase())?.id).filter((x): x is NonNullable<typeof x> => !!x); if (!ids.length) throw new Error("Seleccione municipios válidos (IDs o nombres separados por coma)."); d.municipiosPorFrente = { ...d.municipiosPorFrente, [targetFrente()]: ids }; break; }
        case "metaMargen": { const val = frac(v); if (!Number.isFinite(val) || val < 0 || val >= 1) throw new Error("Meta debe ser >0 y <100 %."); if (fid) d.margenPorFrente = { ...d.margenPorFrente, [fid]: val }; e.metaMargen = val; note = fid ? "Meta del frente aplicada al margen de ese frente y como piso global; las metas por frente previas se conservan." : "Meta global de todo el proyecto."; break; }
        case "tarifa": { const field = c.unidad === "cadeneo" ? "cadeneo" : c.unidad === "alce" ? "alce" : c.unidad === "fleteFijo" ? "fleteFijo" : c.unidad === "fleteKm" ? "fleteKm" : "corte"; if (!fid) throw new Error("Indique el frente al que aplica la tarifa."); d.tarifasPorFrente = { ...d.tarifasPorFrente, [fid]: { ...d.tarifasPorFrente?.[fid], [field]: positive } }; note = `Tarifa ${field} del ${fid} ingresada; conserva los demás conceptos y el flete por distancia.`; break; }
        case "km": { const mu = c.objetivo; if (!mu || !municipioById(mu)) throw new Error("Municipio de distancia desconocido: use ID del catálogo."); d.kmPorMunicipio = { ...d.kmPorMunicipio, [mu]: positive }; break; }
        case "precioGal": d.precioGal = positive; break;
        case "salario": { const cargo = resolverCargo(); d.salarios = { ...d.salarios, [cargo.id]: positive }; d.cargoOverrides = { ...d.cargoOverrides, [cargo.id]: { ...d.cargoOverrides?.[cargo.id], salarioBase: positive } }; break; }
        case "personasFijas": { const cargo = resolverCargo(); d.cargoOverrides = { ...d.cargoOverrides, [cargo.id]: { ...d.cargoOverrides?.[cargo.id], personasPorFrente: { ...d.cargoOverrides?.[cargo.id]?.personasPorFrente, [targetFrente()]: Math.round(positive) } } }; note = `Cantidad fija de ${Math.round(positive)} personas por frente sustituye la regla automática; no se multiplica por turnos.`; break; }
        case "unidadesFijas": { const eq = resolverEquipo(); const f = targetFrente(); d.unidadesFijas = { ...d.unidadesFijas, [`${f}:${eq.tipo}`]: Math.round(positive) }; d.equiposOverrides = { ...d.equiposOverrides, [eq.labor]: { ...d.equiposOverrides?.[eq.labor], unidades: Math.round(positive) } }; note = "Flota fija por labor/frente; capacidad y horas se calculan con el motor."; break; }
        case "paqueteForzado": if (v !== "auto" && !/^P(?:10|[1-9])$/.test(String(v))) throw new Error("Paquete P1 a P10 o auto."); d.paqueteForzado = String(v) as DetalleProyecto["paqueteForzado"]; break;
        case "alquilerH": case "canonMes": case "precioOfertaT": { const eq = resolverEquipo(); const field = c.condicion === "alquilerH" ? "alquilerH" : c.condicion === "canonMes" ? "canonMes" : "precioOfertaT"; d.equiposOverrides = { ...d.equiposOverrides, [eq.tipo]: { ...d.equiposOverrides?.[eq.tipo], [field]: positive } }; note = "Precio del equipo actualizado; solo entra al costo si el optimizador/paquete utiliza ese modo."; break; }
        case "creditoIngenio": d.diasCredito = positive; nonModeled = true; note = "Crédito guardado; el generador no incluye cartera ni financiamiento. El capital de trabajo exige conciliar el cobro en Finanzas."; break;
        case "capitalTrabajo": d.capitalTrabajo = positive; nonModeled = true; note = "Capital reemplaza la estimación de caja; no cambia margen operativo."; break;
        case "reservaPersonalPct": d.reservaPersonalPct = frac(v); d.ajustes = { ...d.ajustes, ggPct: (entradaBase.detalle?.ajustes?.ggPct ?? PERIODO_BASE.ggPct) + frac(v) }; nonModeled = true; note = "Reserva aplicada como porcentaje adicional sobre mano de obra + equipos (GG); no es causación individual de reserva."; break;
        case "pctDominicalFestivo": d.ajustes = { ...d.ajustes, pctDominicalFestivo: frac(v) }; nonModeled = true; note = "Porcentaje guardado; la nómina del asistente no causa dominicales individuales; usar programación de Turnos para costo ejecutado."; break;
        case "precioHoraTecnicoTercero": d.ajustes = { ...d.ajustes, precioHoraTecnicoTercero: positive }; nonModeled = true; note = "Parámetro guardado; el costo de taller actual usa COP/h tercero, sin reparto por horas del técnico."; break;
        case "precioRutinaTercero": d.ajustes = { ...d.ajustes, precioRutinaTercero: positive }; d.mttoRutinaEstimado = positive; d.equiposOverrides = Object.fromEntries(modeloBase().equipos.map(eq => [eq.tipo, { ...d.equiposOverrides?.[eq.tipo], mttoTerceroH: positive }])); nonModeled = true; note = "Costo de rutina estimado como COP/h sobre equipos; no representa la frecuencia real de PM. Entra solo en modo tercero."; break;
        case "pmH": d.ajustes = { ...d.ajustes, horasTecnicoPM: positive }; nonModeled = true; note = "Horas PM guardadas; el motor actual calcula pmH como COP/h, no frecuencia de PM. No se duplica costo."; break;
        case "mermaPct": d.mermaPct = frac(v); nonModeled = true; note = "Merma guardada como supuesto; el motor no descuenta toneladas perdidas ni incluye recuperación automática."; break;
        case "llegada06": d.llegada06 = Boolean(v); nonModeled = true; note = "Restricción de llegada guardada; no se crea automáticamente una jornada logística por hora."; break;
        case "horasEsperaIngenio": d.horasEsperaIngenio = positive; nonModeled = true; note = "Espera guardada; no se agregan flete/tiempo automático ni tarifa por espera sin acuerdo del ingenio."; break;
        case "kmAdicional": d.kmAdicional = positive; break;
        case "seguroAdminPctAnual": d.ajustes = { ...d.ajustes, seguroAdminPctAnual: frac(v) }; nonModeled = true; note = "Seguro anual guardado; el motor no carga esta fórmula. Para provisión usar GG (%); no se duplica el seguro."; break;
        case "ggPct": d.ajustes = { ...d.ajustes, ggPct: frac(v) }; break;
        case "guardaviaJornal": d.guardaviaJornal = positive; break;
        case "proveedorGuardavias": if (v !== "Propio" && v !== "Tercero") throw new Error("Proveedor debe ser Propio o Tercero."); d.proveedorGuardavias = v; break;
        case "turnoGuardavias": d.turnoGuardavias = Math.min(4, Math.max(1, Math.round(positive))); break;
        case "stockMinimoRepuestos": d.stockMinimoRepuestos = positive; nonModeled = true; note = "Stock mínimo guardado como supuesto; es inversión/inventario, no costo causado de margen."; break;
        case "factorUso": d.ajustes = { ...d.ajustes, factorUso: frac(v) }; break;
        case "disponibilidad": d.ajustes = { ...d.ajustes, disponibilidadMecanica: frac(v) }; break;
        case "eficiencia": d.ajustes = { ...d.ajustes, eficienciaOperacional: frac(v) }; break;
        case "precioHoraOperadorTercero": d.mixOverrides = Object.fromEntries(modeloBase().equipos.map(eq => [eq.tipo, { ...d.mixOverrides?.[eq.tipo], operadorTerceroH: positive }])); break;
        case "maxHorasExtraDia": d.ajustes = { ...d.ajustes, maxHorasExtraDia: positive }; nonModeled = true; note = "Tope diario guardado; la estimación HE del motor usa maxHorasExtraDia pero no paga cada HE en el total de nómina."; break;
        case "recargoTercero": d.cargoOverrides = Object.fromEntries(modeloBase().cargos.map(c => [c.id, { ...d.cargoOverrides?.[c.id], recargoTercero: frac(v) }])); break;
        case "velKmh": d.ajustes = { ...d.ajustes, velKmh: positive }; nonModeled = true; note = "Velocidad guardada para control; el asistente usa 30 km/h y rutas aproximadas. Cambiar km para flete."; break;
        case "capacidadViajeT": d.ajustes = { ...d.ajustes, tViaje: positive }; nonModeled = true; note = "Capacidad de viaje guardada; el motor actual no ajusta flota según t/viaje."; break;
        default: throw new Error(`Condición no reconocida (${c.condicion}). Use el catálogo de condiciones.`);
      }
      const next = generarProyecto(e); const after = evaluarModelo(next.modelo);
      const changed = JSON.stringify(before.total) !== JSON.stringify(after.total) || JSON.stringify(before.costosCargo) !== JSON.stringify(after.costosCargo) || before.frentes.length !== after.frentes.length || nonModeled || ["metaMargen", "hectareasDisponibles", "llegada06", "horasEsperaIngenio", "stockMinimoRepuestos", "velKmh", "capacidadViajeT"].includes(c.condicion);
      if (!changed) throw new Error("Valor ya aplicado: no cambia costo, margen, restricciones ni capital. No se registra como efecto nuevo.");
      if (!note) note = `${c.objetivo ? `Objetivo ${c.objetivo}: ` : ""}${c.unidad ?? ""} ${v}. Dotación, flota, paquetes y viabilidad recalculados.`;
      const delta = after.total.margen - before.total.margen;
      applied.push({ condicion: c.condicion, valor: v, nota: note, efecto: `Δ margen ${delta >= 0 ? "+" : ""}${minMm(delta)}; ${minMm(before.total.margen)} → ${minMm(after.total.margen)}. Δ costo ${minMm(after.total.costo - before.total.costo)}.${nonModeled ? " Supuesto/restricción: efecto operativo no monetizado; efecto financiero solo si corresponde al cambio GG o rutina." : ""}` });
      d.supuestosExtra = [...(d.supuestosExtra ?? []), `${c.condicion}: ${v} — ${note}`];
      current = next;
    } catch (err) { no.push({ condicion: c.condicion, valor: v, motivo: err instanceof Error ? err.message : "Condición inválida." }); }
  }
  current.viabilidad.supuestos.push(...(e.detalle?.supuestosExtra ?? []));
  return { ...current, condicionesAplicadas: applied, condicionesNoAplicables: no };
}

/* -------------------- Mejor opción por labor (paquete completo) -------------------- */
const LABORES_DECISION = ["Corte manual", "Corte mecanico", "Alce", "Cadeneo", "Transporte"] as const;
/** Jornal de 12 h todo incluido de un cargo (salario seed + auxilio) × 1,5 ÷ 30, redondeado a 1.000. */
function jornalDe(c: Cargo, e?: EntradaProyecto) {
  const seed = CARGOS_BASE.find(x => x.id === c.id) ?? c;
  return Math.round(((e?.detalle?.salarios?.[c.id] ?? seed.salarioBase) + 249095) / 30 * 1.5 / 1000) * 1000;
}
const cop = (x: number) => Math.round(x).toLocaleString("es-CO");
function descripcionPaquete(pq: PaqueteDef) {
  return [pq.maquina === "Propio" ? "máquina propia" : pq.maquina === "Alquiler" ? "alquilada" : pq.maquina === "Canon" ? "canon mensual" : "pago por t",
    pq.operador === "Propio" ? "operador propio" : pq.operador === "Tercero hora" ? "operador tercero por hora" : "operador del tercero",
    pq.mtto === "Propio" ? "mtto propio" : pq.mtto === "Tercero alquilante" ? "mtto del tercero" : "mtto por rutina tercero",
    pq.dieselIncluido ? "diésel incluido" : "diésel propio"].join(" + ");
}
/** El plan adopta la mejor opción de cada labor: paquete y personal de alce (alzador del tercero, recogedores). */
function adoptarDecisiones(e: EntradaProyecto, r: ResultadoProyecto): ResultadoProyecto {
  const decisiones = decidirLabores(e, r.modelo, paquetesFijosDe(r));
  const forzado = !!e.detalle?.paqueteForzado && e.detalle.paqueteForzado !== "auto"; // el usuario manda sobre el optimizador
  const aplicar: AplicarDecisiones = { paquetes: {} };
  if (forzado) return { ...r, viabilidad: { ...r.viabilidad, estructura: { ...r.viabilidad.estructura, decisiones } } };
  for (const d of decisiones) {
    if (d.labor === "Corte manual") {
      const cortTercero = d.elegida.variante.includes("cortadores terceros");
      const jefeTercero = d.elegida.variante.includes("terceros por jornal");
      const porJefe = Number(/(\d+) por jefe/.exec(d.elegida.variante)?.[1] ?? CUADRILLA_BASE);
      const cort = r.modelo.cargos.find(c => c.id === "C5")!.personasPorFrente[d.frenteId] ?? 0;
      aplicar.personas = { ...(aplicar.personas ?? {}), C4: Math.ceil(cort / porJefe), C12: 1 };
      const tj: Record<string, number> = {};
      if (cortTercero) tj.C5 = jornalDe(r.modelo.cargos.find(c => c.id === "C5")!, e);
      if (jefeTercero) { tj.C4 = jornalDe(r.modelo.cargos.find(c => c.id === "C4")!, e); tj.C12 = jornalDe(r.modelo.cargos.find(c => c.id === "C12")!, e); }
      if (Object.keys(tj).length) aplicar.terceroJornal = { ...(aplicar.terceroJornal ?? {}), ...tj };
      continue;
    }
    aplicar.paquetes[d.labor] = d.elegida.paqueteId;
    if (d.labor === "Alce") {
      const terceroIncluido = paqueteById(d.elegida.paqueteId).operador !== "Propio";
      const v = d.elegida.variante; const m = /(\d+) recogedor/.exec(v); const nRec = v.includes("sin recogedores") ? 0 : Number(m?.[1] ?? RECOGEDORES_BASE);
      const mt = modeloTurno(r.modelo.periodo.turno); const units = r.modelo.equipos.filter(x => x.labor === "Alce").reduce((s, x) => s + x.unidades, 0);
      aplicar.personas = { ...(aplicar.personas ?? {}), C2: v.includes("alzador del tercero") && terceroIncluido ? 0 : mt.turnos * units, C16: nRec * units * mt.turnos };
      if (v.includes("terceros por jornal")) { aplicar.recogProv = "Tercero"; aplicar.recogJornal = jornalDe(r.modelo.cargos.find(c => c.id === "C16")!, e); }
    }
  }
  const r2 = configurarProyecto(e, aplicar);
  r2.viabilidad.estructura.decisiones = decisiones;
  r2.viabilidad.estructura.turnoAuto = r.viabilidad.estructura.turnoAuto;
  r2.viabilidad.estructura.turnoJustificacion = r.viabilidad.estructura.turnoJustificacion;
  r2.viabilidad.advertencias.unshift(`Estructura adoptada por labor (mejor opción del paquete completo): ${decisiones.map(d => `${d.labor} ${d.elegida.paqueteId}${d.labor === "Alce" ? ` (${d.elegida.variante})` : ""}`).join("; ")}.`);
  return r2;
}
/** Corte manual: no tiene máquinas. Se optimizan cortadores (propios en nómina o terceros por jornal), tamaño de cuadrilla y jefe/monitor de calidad. */
function decidirCorteManual(e: EntradaProyecto, m: ModeloInput, fixed: Record<string, string>, base: ResultadoModelo, costoLabor: (r: ResultadoModelo, fid: string, labor: string) => number): DecisionLabor | null {
  const frente = m.frentes.find(f => f.modalidad === "Manual" && (m.cargos.find(c => c.id === "C5")?.personasPorFrente[f.id] ?? 0) > 0); if (!frente) return null;
  const p = m.periodo; const ing = m.ingenios.find(i => i.nombre === frente.ingenio)!;
  const tarifaIngenio = tarifaLabor(ing, "Corte manual", frente.modalidad, m.distancias.find(d => d.frenteId === frente.id)?.km ?? 0);
  const toneladas = frente.tDia * p.diasConCaña; const costoActual = costoLabor(base, frente.id, "Corte manual");
  const c5 = m.cargos.find(c => c.id === "C5")!; const cortadores = c5.personasPorFrente[frente.id] ?? 0;
  const opciones: OpcionLabor[] = [];
  for (const porJefe of [CUADRILLA_BASE, 15, 20]) for (const prov of ["Propio", "Tercero"] as const) for (const jefe of ["Propio", "Tercero"] as const) {
    const jefes = Math.ceil(cortadores / porJefe);
    const m2 = clonarModelo(m);
    for (const [id, prov2] of [["C5", prov], ["C4", jefe], ["C12", jefe]] as const) {
      const c = m2.cargos.find(x => x.id === id)!; c.propietario = prov2; if (prov2 === "Tercero") c.salarioBase = salarioParaJornal(c, p, jornalDe(c, e), p.diasConCaña);
    }
    m2.cargos.find(x => x.id === "C4")!.personasPorFrente[frente.id] = jefes;
    const costo = costoLabor(evaluarModelo(m2, fixed), frente.id, "Corte manual"); const copT = toneladas > 0 ? costo / toneladas : Infinity;
    const variante = `${prov === "Propio" ? "cortadores propios" : "cortadores terceros por jornal"} · ${porJefe} por jefe (${jefes} jefes) · ${jefe === "Propio" ? "jefe y monitor propios" : "jefe y monitor terceros por jornal"}`;
    opciones.push({ id: `MANO|${variante}`, paqueteId: "MANO", paquete: "Corte manual a mano (cuadrillas)", variante, componentes: "cortadores + jefe de cuadrilla + monitor de calidad; sin máquina",
      equiposMM: costo / (1 + p.ggPct) / 1e6, personalMM: costo / 1e6, totalMM: costo / 1e6, copT, tarifaJusta: copT / Math.max(1e-9, 1 - p.metaMargen), cobertura: 1,
      nota: `${cortadores} cortadores a 3,5 t por persona-día (${p.horasPorDia} h); ${prov === "Tercero" ? `jornal de 12 h ${cop(jornalDe(c5, e))} solo en días con caña` : `nómina completa (${p.diasPagados} días)`}.` });
  }
  opciones.sort((a, b) => a.totalMM - b.totalMM);
  const elegida = opciones[0]; const segundo = opciones[1];
  const ahorro = (costoActual - elegida.totalMM * 1e6) / 1e6;
  return {
    frenteId: frente.id, labor: "Corte manual", equipos: cortadores, tipos: "cortadores a mano", demandaTDia: frente.tDia, elegida, opciones,
    asignadoActual: "MANO (propio, 10 por jefe)", tarifaIngenio, tarifaJusta: elegida.tarifaJusta, diferenciaIngenio: elegida.tarifaJusta - tarifaIngenio,
    explicacion: [
      `Mejor opción: ${elegida.variante}.`, `Cuesta ${cop(elegida.copT)} COP/t (${minMm(elegida.totalMM * 1e6)} en el periodo), ${cop(Math.max(0, segundo.copT - elegida.copT))} COP/t menos que la siguiente.`,
      `Frente a la regla base (cortadores propios, 1 jefe por cada 10): ${ahorro >= -0.01 ? `ahorra ${minMm(ahorro)}` : `cuesta ${minMm(-ahorro)} más`}.`,
      `Tarifa justa: ${cop(elegida.tarifaJusta)} COP/t; el ingenio paga ${cop(tarifaIngenio)} COP/t (${elegida.tarifaJusta > tarifaIngenio ? `falta ${cop(elegida.tarifaJusta - tarifaIngenio)}` : `sobra ${cop(tarifaIngenio - elegida.tarifaJusta)}`} COP/t).`,
    ].join(" "),
  };
}
/** Paquetes que quedaron asignados en el modelo generado. */
function paquetesFijosDe(r: ResultadoProyecto) {
  return Object.fromEntries(r.viabilidad.equipos.map(e => [e.equipoId, e.paqueteOptimo]));
}
/** Clona el modelo para probar una alternativa sin tocar el original. */
function clonarModelo(m: ModeloInput): ModeloInput {
  return { ...m, frentes: m.frentes.map(f => ({ ...f })), ingenios: m.ingenios.map(i => ({ ...i })), distancias: m.distancias.map(d => ({ ...d })),
    equipos: m.equipos.map(e => ({ ...e })), mix: m.mix.map(x => ({ ...x })), cargos: m.cargos.map(c => ({ ...c, personasPorFrente: { ...c.personasPorFrente } })) };
}
/** Para cada labor compara P1–P10 × variantes de personal (alzadores 0/1/2/V11 × propio/tercero jornal) y deja la de menor costo.
 * Cada alternativa se evalúa con el motor completo y se lee el costo de esa labor, para que el número sea el mismo que ve la app. */
export function decidirLabores(e: EntradaProyecto, m: ModeloInput, fixed: Record<string, string> = {}): DecisionLabor[] {
  const p = m.periodo; const out: DecisionLabor[] = []; const mt = modeloTurno(p.turno);
  const costoLabor = (r: ResultadoModelo, fid: string, labor: string) => {
    const l = r.frentes.find(f => f.frente.id === fid)?.labores.find(x => x.labor === labor); return l ? (l.manoObra + l.equipos) * (1 + p.ggPct) : 0;
  };
  const base = evaluarModelo(m, fixed);
  for (const labor of LABORES_DECISION) {
    const eqs = m.equipos.filter(x => x.labor === labor && x.unidades > 0);
    if (labor === "Corte manual") { const d = decidirCorteManual(e, m, fixed, base, costoLabor); if (d) out.push(d); continue; }
    if (!eqs.length) continue;
    const frente = m.frentes.find(f => f.id === eqs[0].frenteId)!;
    const ing = m.ingenios.find(i => i.nombre === frente.ingenio)!;
    const tarifaIngenio = tarifaLabor(ing, labor, frente.modalidad, m.distancias.find(d => d.frenteId === frente.id)?.km ?? 0);
    const toneladas = frente.tDia * p.diasConCaña;
    const costoActual = costoLabor(base, frente.id, labor);
    type Variante = { label: string; nota: string; alzador: "Propio" | "Tercero"; recog: number; recogProv: "Propio" | "Tercero"; jornalC2: number; jornalC16: number };
    const variantes: Variante[] = [];
    if (labor === "Alce") {
      const c2 = m.cargos.find(x => x.id === "C2")!; const c16 = m.cargos.find(x => x.id === "C16")!;
      const units = eqs.reduce((s, x) => s + x.unidades, 0);
      // El alzador es el operador que va manejando la alzadora: 1 por máquina y turno activo, siempre obligatorio.
      const alzadores = mt.turnos * units;
      const jc2 = jornalDe(c2, e); const jc16 = jornalDe(c16, e);
      const porJornal = (j: number) => `Jornal de 12 h ${cop(j)} × ${p.diasConCaña} días con caña; no se paga en días sin caña.`;
      for (const alzador of ["Propio", "Tercero"] as const) for (const recog of [RECOGEDORES_BASE, 2, 1, 0]) for (const recogProv of ["Propio", "Tercero"] as const) {
        if (recog === 0 && recogProv === "Tercero") continue; // sin recogedores no hay proveedor que comparar
        const recogTexto = recog === 0 ? "sin recogedores (solo la máquina)" : `${recog} recogedor${recog === 1 ? "" : "es"} a pie por máquina · ${recogProv === "Propio" ? "propios" : "terceros por jornal"}`;
        variantes.push({
          label: `alzador ${alzador === "Propio" ? "propio" : "del tercero"} · ${recogTexto}`, alzador, recog, recogProv, jornalC2: jc2, jornalC16: jc16,
          nota: `${alzador === "Propio" ? `Alzador propio en nómina completa (${p.diasPagados} días).` : `Alzador puesto por el tercero que alquila la alzadora (solo paquetes con operador del tercero).`} ${recog === 0 ? "Máquina sin apoyo a pie: validar que la alzadora recupere todo sin recogedores." : recogProv === "Propio" ? `Recogedores propios en nómina completa.` : `Recogedores terceros: ${porJornal(jc16)}`}`,
        });
      }
    } else variantes.push({ label: "operadores del paquete", nota: "Los operadores van dentro del paquete (propio, por hora o incluidos).", alzador: "Propio", recog: 0, recogProv: "Propio", jornalC2: 0, jornalC16: 0 });
    const opciones: OpcionLabor[] = [];
    for (const pq of PAQUETES) for (const v of variantes) {
      const terceroIncluido = pq.operador !== "Propio";
      const m2 = clonarModelo(m); const ids = new Set(eqs.map(eq => eq.id));
      m2.mix.forEach(x => { if (!ids.has(x.equipoId)) return; Object.assign(x, { modoMaquina: pq.maquina, modoOperador: pq.operador, modoMtto: pq.mtto, dieselIncluido: pq.dieselIncluido }); });
      if (labor === "Alce") {
        const alz = m2.cargos.find(x => x.id === "C2")!; const rec = m2.cargos.find(x => x.id === "C16")!;
        const alzadores = mt.turnos * eqs.reduce((s, x) => s + x.unidades, 0);
        // Alzador del tercero solo si el paquete trae operador del tercero; si no, lo pone el contratista (nómina propia).
        const alzTercero = v.alzador === "Tercero" && terceroIncluido;
        alz.personasPorFrente[frente.id] = alzTercero ? 0 : alzadores; alz.propietario = "Propio";
        const nRec = v.recog * eqs.reduce((s, x) => s + x.unidades, 0) * mt.turnos;
        rec.personasPorFrente[frente.id] = nRec;
        rec.propietario = v.recogProv; if (v.recogProv === "Tercero") rec.salarioBase = salarioParaJornal(rec, p, v.jornalC16, p.diasConCaña);
      }
      const fixed2: Record<string, string> = { ...fixed }; ids.forEach(id => { fixed2[id] = pq.id; });
      const costo = costoLabor(evaluarModelo(m2, fixed2), frente.id, labor);
      const copT = toneladas > 0 ? costo / toneladas : Infinity;
      const valida = !(v.alzador === "Tercero" && !terceroIncluido);
      opciones.push({ id: `${pq.id}|${v.label}`, paqueteId: pq.id, paquete: pq.nombre, variante: valida ? v.label : `${v.label} (no aplica: ${pq.id} no incluye operador del tercero)`, componentes: descripcionPaquete(pq),
        equiposMM: costo / (1 + p.ggPct) / 1e6, personalMM: 0, totalMM: valida ? costo / 1e6 : Infinity, copT, tarifaJusta: copT / Math.max(1e-9, 1 - p.metaMargen), cobertura: coberturaPaquete(pq), nota: v.nota });
    }
    opciones.sort((a, b) => a.totalMM - b.totalMM);
    // El alzador (operador de la alzadora) es obligatorio en todas las opciones; gana la de menor costo.
    const sinAlzador = undefined as OpcionLabor | undefined;
    const elegida = opciones[0];
    const segundo = opciones[1];
    const escenarioSinRecogedores = labor === "Alce" ? opciones.find(o => o.variante.includes("sin recogedores")) : undefined;
    const asignadoActual = [...new Set(eqs.map(eq => fixed[eq.id] ?? "P1"))].join("/");
    const tipos = [...new Set(eqs.map(eq => eq.tipo.split(" · ")[0]))].join(" + ");
    const ahorro = (costoActual - elegida.totalMM * 1e6) / 1e6;
    out.push({
      frenteId: frente.id, labor, equipos: eqs.reduce((s, x) => s + x.unidades, 0), tipos, demandaTDia: frente.tDia,
      elegida, opciones, asignadoActual, tarifaIngenio, tarifaJusta: elegida.tarifaJusta, diferenciaIngenio: elegida.tarifaJusta - tarifaIngenio,
      ...(escenarioSinRecogedores && escenarioSinRecogedores !== elegida ? { escenarioSinRecogedores } : {}),
      explicacion: [
        `Mejor opción: ${elegida.paqueteId} (${elegida.componentes})${labor === "Alce" ? ` con ${elegida.variante}` : ""}.`,
        `Cuesta ${cop(elegida.copT)} COP/t de la labor (${minMm(elegida.totalMM * 1e6)} en el periodo)${segundo ? `, ${cop(Math.max(0, segundo.copT - elegida.copT))} COP/t menos que la siguiente (${segundo.paqueteId}${labor === "Alce" ? ` · ${segundo.variante}` : ""})` : ""}.`,
        `Frente a lo asignado hoy (${asignadoActual}): ${ahorro >= -0.01 ? `ahorra ${minMm(ahorro)}` : `cuesta ${minMm(-ahorro)} más`}.`,
        `Tarifa justa (costo ÷ (1 − ${(p.metaMargen * 100).toFixed(0)} %)): ${cop(elegida.tarifaJusta)} COP/t; el ingenio paga ${cop(tarifaIngenio)} COP/t (${elegida.tarifaJusta > tarifaIngenio ? `falta ${cop(elegida.tarifaJusta - tarifaIngenio)}` : `sobra ${cop(tarifaIngenio - elegida.tarifaJusta)}`} COP/t).`,
        "La tarifa justa cubre el costo propio de la labor; guardavías, supervisores y demás fijos compartidos se suman en la tarifa a cobrar.",
        escenarioSinRecogedores && escenarioSinRecogedores !== elegida ? `Escenario sin recogedores (validar en campo): ${cop(escenarioSinRecogedores.copT)} COP/t, ${minMm(elegida.totalMM * 1e6 - escenarioSinRecogedores.totalMM * 1e6)} de diferencia.` : "",
        labor === "Alce" ? "El alzador es el operador que va manejando la alzadora (1 por máquina y turno, obligatorio); los recogedores son personas a pie detrás de la máquina que complementan la recolección." : "",
      ].filter(Boolean).join(" "),
    });
  }
  return out;
}
