import type { Cargo, Equipo, Frente, Ingenio, MixEquipo, ModeloInput, Periodo } from "./types";

/** Parámetros CATE 2026 (PASO01 + 18_LEGAL_RECARGOS + MX_PASO06B parámetros). */
export const PERIODO_BASE: Periodo = {
  nombre: "Periodo de 25 días — zafra 2026",
  diasOperacion: 25,
  diasPagados: 25,
  diasConCaña: 25,
  horasPorDia: 12,
  turno: "2x12",
  smmlv: 1750905,
  auxilioTransporte: 249095,
  jornadaMaxSemanal: 42,
  horasOrdinariasMes: 210,
  horasMesCanon: 170,
  semanasMes: 4.33,
  quincenasMes: 2,
  factorUso: 0.85,
  disponibilidadMecanica: 0.92,
  eficienciaOperacional: 0.88,
  ggPct: 0.06,
  pctDominicalFestivo: 0.19,
  recargoNocturno: 0.35,
  horaExtraDiurna: 0.25,
  horaExtraNocturna: 0.75,
  dominicalFestivo: 0.9,
  nocturnoDominical: 1.25,
  maxHorasExtraDia: 2,
  maxHorasExtraSemana: 12,
  saludPct: 0.085,
  pensionPct: 0.12,
  arlPct: 0.0435,
  cajaPct: 0.04,
  icbfPct: 0.03,
  senaPct: 0.02,
  cesantiasPct: 0.0833,
  interesesCesantiasPct: 0.01,
  primaPct: 0.0833,
  vacacionesPct: 0.0417,
  dotacionPct: 0.03,
  dotacionMensual: 50000,
  metaMargen: 0.08,
  coberturaMin: 4,
  horasTecnicoPM: 8,
  horasCorrectivo: 10,
  camionetaTallerMes: 3500000,
  precioHoraTecnicoTercero: 28000,
  precioRutinaTercero: 450000,
  llantasPctAnual: 0.02,
  seguroAdminPctAnual: 0.06,
  velKmh: 30,
  tViaje: 35,
  liberarNominaOperadores: false,
  tCargaDescarga: 3.5,
};

export const FRENTES_BASE: Frente[] = [
  { id: "F1", nombre: "Frente 1", modalidad: "Manual", hectareas: 60, tDia: 399.6, tHa: 165, ingenio: "MANUELITA", turno: "2x12", activo: true },
  { id: "F3", nombre: "Frente 3", modalidad: "Mecanizado", hectareas: 45, tDia: 210.084, tHa: 115, ingenio: "INCAUCA", turno: "2x12", activo: true },
  { id: "F4", nombre: "Frente 4", modalidad: "Inactivo", hectareas: 0, tDia: 0, tHa: 0, ingenio: "MAYAGUEZ", turno: "2x12", activo: false },
  { id: "F19", nombre: "Frente 19", modalidad: "Inactivo", hectareas: 0, tDia: 0, tHa: 0, ingenio: "OCCIDENTE", turno: "2x12", activo: false },
  { id: "AD1", nombre: "Adicional 1", modalidad: "Manual", hectareas: 0, tDia: 0, tHa: 0, ingenio: "MANUELITA", turno: "2x12", activo: false },
];

export const INGENIOS_BASE: Ingenio[] = [
  { id: "INCAUCA", nombre: "INCAUCA", corteManual: 42338.85, corteMecanico: 49988.59, cadeneoManual: 9082.48, cadeneoMecanico: 12264.41, alce: 10831.67, fleteFijo: 12000, fleteKm: 190, pagoCaña: 0 },
  { id: "MAYAGUEZ", nombre: "MAYAGUEZ", corteManual: 44000, corteMecanico: 52000, cadeneoManual: 9300, cadeneoMecanico: 12300, alce: 10800, fleteFijo: 9000, fleteKm: 170, pagoCaña: 0 },
  { id: "MANUELITA", nombre: "MANUELITA", corteManual: 45000, corteMecanico: 53000, cadeneoManual: 9500, cadeneoMecanico: 12500, alce: 11000, fleteFijo: 9000, fleteKm: 175, pagoCaña: 0 },
  { id: "OCCIDENTE", nombre: "OCCIDENTE", corteManual: 43500, corteMecanico: 51500, cadeneoManual: 9100, cadeneoMecanico: 12200, alce: 10700, fleteFijo: 8500, fleteKm: 165, pagoCaña: 0 },
];

const KM: Record<string, Record<string, number>> = {
  F1: { INCAUCA: 180, MAYAGUEZ: 70, MANUELITA: 63, OCCIDENTE: 55 },
  F3: { INCAUCA: 150, MAYAGUEZ: 75, MANUELITA: 63, OCCIDENTE: 50 },
  F4: { INCAUCA: 170, MAYAGUEZ: 20, MANUELITA: 80, OCCIDENTE: 45 },
  F19: { INCAUCA: 175, MAYAGUEZ: 60, MANUELITA: 85, OCCIDENTE: 25 },
};
export const DISTANCIAS_BASE = Object.entries(KM).flatMap(([f, ing]) =>
  Object.entries(ing).map(([i, km]) => ({ frenteId: f, ingenioId: i, km })),
);

/**
 * Planta por frente. F1 corregido según auditoría del 20-dic-2026 (ChatGPT/Desktop Commander):
 * la V11 contaba dos veces los grupos de turno (01_CAPACIDAD × 17_STAFF_FRENTE): 149 → 55 plazas + 6
 * conductores de tractomula. F3 aplica la misma corrección ÷3 (+5 % cobertura), pendiente de auditoría propia.
 */
export const CARGOS_BASE: Cargo[] = [
  { id: "C1", nombre: "Guardavía (seguridad vial)", labor: "Todas", salarioBase: 3614045, auxilio: true, personasPorFrente: {"F1": 16, "F3": 16, "F4": 0, "F19": 0, "AD1": 0}, propietario: "Propio", recargoTercero: 0.1 },
  { id: "C2", nombre: "Alzador (operador de alzadora)", labor: "Alce", salarioBase: 2179246, auxilio: true, personasPorFrente: {"F1": 10, "F3": 10, "F4": 0, "F19": 0, "AD1": 0}, propietario: "Propio", recargoTercero: 0.1 },
  { id: "C3", nombre: "Ayudante de cosecha", labor: "Todas", salarioBase: 1750905, auxilio: true, personasPorFrente: {"F1": 10, "F3": 10, "F4": 0, "F19": 0, "AD1": 0}, propietario: "Propio", recargoTercero: 0.1 },
  { id: "C4", nombre: "Jefe de cuadrilla", labor: "Corte manual", salarioBase: 1796633, auxilio: true, personasPorFrente: {"F1": 4, "F3": 0, "F4": 0, "F19": 0, "AD1": 0}, propietario: "Propio", recargoTercero: 0.1 },
  { id: "C5", nombre: "Cortador manual", labor: "Corte manual", salarioBase: 1750905, auxilio: true, personasPorFrente: {"F1": 0, "F3": 0, "F4": 0, "F19": 0, "AD1": 0}, propietario: "Propio", recargoTercero: 0.1 },
  { id: "C6", nombre: "Operador de cosechadora", labor: "Corte mecanico", salarioBase: 3135779, auxilio: true, personasPorFrente: {"F1": 0, "F3": 4, "F4": 0, "F19": 0, "AD1": 0}, propietario: "Propio", recargoTercero: 0.1 },
  { id: "C7", nombre: "Tractorista (cadeneo / vagón)", labor: "Cadeneo", salarioBase: 2083593, auxilio: true, personasPorFrente: {"F1": 7, "F3": 7, "F4": 0, "F19": 0, "AD1": 0}, propietario: "Propio", recargoTercero: 0.1 },
  { id: "C8", nombre: "Apoyo de vagón cañero", labor: "Transporte", salarioBase: 1750905, auxilio: true, personasPorFrente: {"F1": 0, "F3": 0, "F4": 0, "F19": 0, "AD1": 0}, propietario: "Propio", recargoTercero: 0.1 },
  { id: "C9", nombre: "Conductor tractomula", labor: "Transporte", salarioBase: 2657512, auxilio: true, personasPorFrente: {"F1": 6, "F3": 3, "F4": 0, "F19": 0, "AD1": 0}, propietario: "Propio", recargoTercero: 0.1 },
  { id: "C10", nombre: "Despachador / báscula", labor: "Transporte", salarioBase: 1796633, auxilio: true, personasPorFrente: {"F1": 0, "F3": 0, "F4": 0, "F19": 0, "AD1": 0}, propietario: "Propio", recargoTercero: 0.1 },
  { id: "C11", nombre: "Supervisor de frente", labor: "Todas", salarioBase: 3450068, auxilio: true, personasPorFrente: {"F1": 4, "F3": 4, "F4": 0, "F19": 0, "AD1": 0}, propietario: "Propio", recargoTercero: 0.1 },
  { id: "C12", nombre: "Monitor de calidad corte", labor: "Corte manual", salarioBase: 2466206, auxilio: true, personasPorFrente: {"F1": 0, "F3": 0, "F4": 0, "F19": 0, "AD1": 0}, propietario: "Propio", recargoTercero: 0.1 },
  { id: "C13", nombre: "Mecánico", labor: "Mantenimiento", salarioBase: 3447335, auxilio: true, personasPorFrente: {"F1": 2, "F3": 2, "F4": 0, "F19": 0, "AD1": 0}, propietario: "Propio", recargoTercero: 0.1 },
  { id: "C14", nombre: "Soldador", labor: "Mantenimiento", salarioBase: 2715451, auxilio: true, personasPorFrente: {"F1": 1, "F3": 1, "F4": 0, "F19": 0, "AD1": 0}, propietario: "Propio", recargoTercero: 0.1 },
  { id: "C15", nombre: "Técnico / eléctrico", labor: "Mantenimiento", salarioBase: 2820006, auxilio: true, personasPorFrente: {"F1": 1, "F3": 1, "F4": 0, "F19": 0, "AD1": 0}, propietario: "Propio", recargoTercero: 0.1 },
  // Recogedor de caña: persona a pie detrás de la alzadora que recoge la caña complementando la operación (feedback Héctor 20-dic-2026).
  // Salario de referencia: mismo perfil físico que el cortador manual (C5); reemplazar por cotización real.
  { id: "C16", nombre: "Recogedor de caña", labor: "Alce", salarioBase: 1750905, auxilio: true, personasPorFrente: {"F1": 0, "F3": 0, "F4": 0, "F19": 0, "AD1": 0}, propietario: "Propio", recargoTercero: 0.1 },
];

export const EQUIPOS_BASE: Equipo[] = [
  { id: "A1-F1", frenteId: "F1", tipo: "Alzadora", labor: "Alce", unidades: 1, rendTH: 33.3, costoPropioH: 43765, alquilerH: 57769, canonMes: 9820800, precioOfertaT: 6262, diarioGalH: 4.0, precioGal: 16000, pmH: 45000, correctivoH: 35000, mttoTerceroH: 88000, llantasPct: 0.02, valorEquipo: 350000000.0 },
  { id: "T1-F1", frenteId: "F1", tipo: "Tractor cadeneo", labor: "Cadeneo", unidades: 2, rendTH: 20.83, costoPropioH: 47412, alquilerH: 62584, canonMes: 10639200, precioOfertaT: 11434, diarioGalH: 5.0, precioGal: 16000, pmH: 50000, correctivoH: 40000, mttoTerceroH: 99000, llantasPct: 0.02, valorEquipo: 380000000.0 },
  { id: "M1-F1", frenteId: "F1", tipo: "Tractomula", labor: "Transporte", unidades: 2, rendTH: 17.51, costoPropioH: 41765, alquilerH: 55129, canonMes: 9372000, precioOfertaT: 14547, diarioGalH: 7.0, precioGal: 16000, pmH: 40000, correctivoH: 35000, mttoTerceroH: 82500, llantasPct: 0.02, valorEquipo: 350000000.0 },
  { id: "V1-F1", frenteId: "F1", tipo: "Vagón cañero", labor: "Transporte", unidades: 10, rendTH: 6.0, costoPropioH: 4924, alquilerH: 6499, canonMes: 1104840, precioOfertaT: 6517, diarioGalH: 0.5, precioGal: 16000, pmH: 6000, correctivoH: 4000, mttoTerceroH: 11000, llantasPct: 0.02, valorEquipo: 39000000.0 },
  { id: "C1-F3", frenteId: "F3", tipo: "Cosechadora", labor: "Corte mecanico", unidades: 1, rendTH: 20.0, costoPropioH: 153078, alquilerH: 202064, canonMes: 34350800, precioOfertaT: 26867, diarioGalH: 9.0, precioGal: 16000, pmH: 120000, correctivoH: 90000, mttoTerceroH: 231000, llantasPct: 0.02, valorEquipo: 1080000000.0 },
  { id: "T1-F3", frenteId: "F3", tipo: "Tractor cadeneo", labor: "Cadeneo", unidades: 2, rendTH: 20.83, costoPropioH: 47412, alquilerH: 62584, canonMes: 10639200, precioOfertaT: 11434, diarioGalH: 5.0, precioGal: 16000, pmH: 50000, correctivoH: 40000, mttoTerceroH: 99000, llantasPct: 0.02, valorEquipo: 380000000.0 },
  { id: "M1-F3", frenteId: "F3", tipo: "Tractomula", labor: "Transporte", unidades: 1, rendTH: 17.51, costoPropioH: 41765, alquilerH: 55129, canonMes: 9372000, precioOfertaT: 14547, diarioGalH: 7.0, precioGal: 16000, pmH: 40000, correctivoH: 35000, mttoTerceroH: 82500, llantasPct: 0.02, valorEquipo: 350000000.0 },
  { id: "V1-F3", frenteId: "F3", tipo: "Vagón cañero", labor: "Transporte", unidades: 5, rendTH: 6.0, costoPropioH: 4924, alquilerH: 6499, canonMes: 1104840, precioOfertaT: 6517, diarioGalH: 0.5, precioGal: 16000, pmH: 6000, correctivoH: 4000, mttoTerceroH: 11000, llantasPct: 0.02, valorEquipo: 39000000.0 }
];

export const MIX_BASE: MixEquipo[] = [
  { equipoId: "A1-F1", modoMaquina: "Propio", modoOperador: "Propio", modoMtto: "Propio", dieselIncluido: false, operadorPropioH: 17089, operadorTerceroH: 19320 },
  { equipoId: "T1-F1", modoMaquina: "Propio", modoOperador: "Propio", modoMtto: "Propio", dieselIncluido: false, operadorPropioH: 17089, operadorTerceroH: 19320 },
  { equipoId: "M1-F1", modoMaquina: "Propio", modoOperador: "Propio", modoMtto: "Propio", dieselIncluido: false, operadorPropioH: 21361, operadorTerceroH: 24150 },
  { equipoId: "V1-F1", modoMaquina: "Propio", modoOperador: "Propio", modoMtto: "Propio", dieselIncluido: false, operadorPropioH: 13321, operadorTerceroH: 15060 },
  { equipoId: "C1-F3", modoMaquina: "Propio", modoOperador: "Propio", modoMtto: "Propio", dieselIncluido: false, operadorPropioH: 24922, operadorTerceroH: 28175 },
  { equipoId: "T1-F3", modoMaquina: "Propio", modoOperador: "Propio", modoMtto: "Propio", dieselIncluido: false, operadorPropioH: 17089, operadorTerceroH: 19320 },
  { equipoId: "M1-F3", modoMaquina: "Propio", modoOperador: "Propio", modoMtto: "Propio", dieselIncluido: false, operadorPropioH: 21361, operadorTerceroH: 24150 },
  { equipoId: "V1-F3", modoMaquina: "Propio", modoOperador: "Propio", modoMtto: "Propio", dieselIncluido: false, operadorPropioH: 13321, operadorTerceroH: 15060 }
];

export function modeloBase(): ModeloInput {
  return {
    periodo: { ...PERIODO_BASE },
    frentes: FRENTES_BASE.map(f => ({ ...f })),
    ingenios: INGENIOS_BASE.map(i => ({ ...i })),
    distancias: DISTANCIAS_BASE.map(d => ({ ...d })),
    cargos: CARGOS_BASE.map(c => ({ ...c, personasPorFrente: { ...c.personasPorFrente } })),
    equipos: EQUIPOS_BASE.map(e => ({ ...e })),
    mix: MIX_BASE.map(m => ({ ...m })),
  };
}
