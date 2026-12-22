/**
 * Tipos de entrada del modelo CATE (espejo del esquema maestro Excel V11).
 * Unidades: COP, toneladas, horas, días. Cifras agregadas en MM COP se calculan en engine.ts.
 */

export type Modalidad = "Manual" | "Mecanizado" | "Inactivo";
/** 2x12: dos turnos de 12 h; 3x8: tres de 8 h; 12/24: rotación 12 h, 3 operadores por equipo, 2 trabajan y 1 descansa. */
export type Turno = "2x12" | "3x8" | "12/24";
export type Labor =
  | "Corte manual"
  | "Corte mecanico"
  | "Alce"
  | "Cadeneo"
  | "Transporte"
  | "Todas"
  | "Mantenimiento";
export type ModoMaquina = "Propio" | "Alquiler" | "Canon" | "Pago por t";
export type ModoOperador = "Propio" | "Tercero incluido" | "Tercero hora";
export type ModoMtto = "Propio" | "Tercero alquilante" | "Tercero rutina";
export type Propietario = "Propio" | "Tercero";

export interface Periodo {
  nombre: string;
  /** Días de operación del periodo (25 o 30). No es un mes calendario. */
  diasOperacion: number;
  /** Días que se paga al personal fijo. */
  diasPagados: number;
  /** Días reales con caña ingresada al ingenio. */
  diasConCaña: number;
  /** Horas por turno (12 para 2x12, 8 para 3x8). */
  horasPorDia: number;
  turno: Turno;
  /** Fracción de horas efectivas por persona en el periodo (2/3 en rotación 12/24). */
  factorHorasPersona?: number;
  /** Operadores por equipo según el modelo de turno (2, 3 o 3 en rotación). */
  operadoresPorEquipo?: number;
  smmlv: number;
  auxilioTransporte: number;
  jornadaMaxSemanal: number;
  horasOrdinariasMes: number;
  horasMesCanon: number;
  semanasMes: number;
  quincenasMes: number;
  factorUso: number;
  disponibilidadMecanica: number;
  eficienciaOperacional: number;
  ggPct: number;
  pctDominicalFestivo: number;
  recargoNocturno: number;
  horaExtraDiurna: number;
  horaExtraNocturna: number;
  dominicalFestivo: number;
  nocturnoDominical: number;
  maxHorasExtraDia: number;
  maxHorasExtraSemana: number;
  saludPct: number;
  pensionPct: number;
  arlPct: number;
  cajaPct: number;
  icbfPct: number;
  senaPct: number;
  cesantiasPct: number;
  interesesCesantiasPct: number;
  primaPct: number;
  vacacionesPct: number;
  dotacionPct: number;
  dotacionMensual: number;
  /** Rentabilidad mínima exigida al optimizador (fracción sobre ingreso). */
  metaMargen: number;
  coberturaMin: number;
  horasTecnicoPM: number;
  horasCorrectivo: number;
  camionetaTallerMes: number;
  precioHoraTecnicoTercero: number;
  precioRutinaTercero: number;
  llantasPctAnual: number;
  seguroAdminPctAnual: number;
  velKmh: number;
  tViaje: number;
  tCargaDescarga: number;
  /** Solo autoriza la liberación de nómina de operadores con soporte y aprobación (regla V11). */
  liberarNominaOperadores?: boolean;
}

export interface Frente {
  id: string;
  nombre: string;
  modalidad: Modalidad;
  hectareas: number;
  tDia: number;
  tHa: number;
  ingenio: string;
  turno: Turno;
  activo: boolean;
  /** Servicio variable del contratista en COP por tonelada manual. */
  corteContratadoT?: number;
  /** Puestos simultáneos. Cada puesto cubre 24 h por día de actividad.
   * El frente determina dos turnos de 12 h o tres de 8 h, sin fracciones. */
  guardaviasPorDemanda?: { puestos: number; jornal: number; facturaNomina?: boolean };
  guardaviasPropios?: { puestos: number; diasSemana: number; reserva: number };
}

export interface Ingenio {
  id: string;
  nombre: string;
  corteManual: number;
  corteMecanico: number;
  cadeneoManual: number;
  cadeneoMecanico: number;
  alce: number;
  fleteFijo: number;
  fleteKm: number;
  pagoCaña: number;
}

export interface Distancia {
  frenteId: string;
  ingenioId: string;
  km: number;
}

export interface Cargo {
  id: string;
  nombre: string;
  labor: Labor;
  salarioBase: number;
  auxilio: boolean;
  personasPorFrente: Record<string, number>;
  propietario: Propietario;
  recargoTercero: number;
  /** Cargo de guardavía: se cuenta por cada kilómetro/frente según programación. */
  esGuardavia?: boolean;
  /** Ayudante C3 y recogedor C16 externos. Precio por persona y turno efectivamente cubierto. */
  jornalCuadrilla?: number;
  facturaNomina?: boolean; // Servicio por turno contratado durante los días pagados.
  jornalRecogedor?: number;
  horasJornalRecogedor?: 8 | 12;
}

export interface Equipo {
  operadorEnCanon?:number;
  id: string;
  frenteId: string;
  tipo: string;
  labor: Labor;
  unidades: number;
  rendTH: number;
  /** Costo propio COP/h sin operador (posesión, combustible no incluido, lubricantes). */
  costoPropioH: number;
  alquilerH: number;
  canonMes: number;
  precioOfertaT: number;
  diarioGalH: number;
  precioGal: number;
  pmH: number;
  correctivoH: number;
  mttoTerceroH: number;
  llantasPct: number;
  /** Valor del activo COP para llantas/seguro cuando es propio. */
  valorEquipo: number;
}

export interface MixEquipo {
  equipoId: string;
  modoMaquina: ModoMaquina;
  modoOperador: ModoOperador;
  modoMtto: ModoMtto;
  dieselIncluido: boolean;
  /** Operador propio COP/h (si modoOperador = Propio). */
  operadorPropioH: number;
  /** Operador tercero COP/h (si modoOperador = Tercero hora). */
  operadorTerceroH: number;
}

export interface ModeloInput {
  /** Diseño original para comparar una propuesta con el simulador de operación. */
  proyecto13?: {
    entrada: { meta: number; reserva?: number };
    costo: number;
    ingreso: number;
    tarifa: number | null;
    ingresoMeta: number | null;
    utilidadMeta: number | null;
    frentes: {
      id?: string;
      turno: string;
      rutas: unknown[];
      transportePersonal?: { modo: string; precio: number; vehiculos: number; pendiente: boolean; politica?: string };
      administracion?: { vinculo: string; costo: number; dias: number; cantidad: number }[];
      flota?: { factible?: boolean };
      personal?: { cargoId: string; puestos: number; turnos: number; diasSemana: number; horasOrdinariasDia?: number }[];
    }[];
    [key: string]: unknown;
  };
  periodo: Periodo;
  frentes: Frente[];
  ingenios: Ingenio[];
  distancias: Distancia[];
  cargos: Cargo[];
  equipos: Equipo[];
  mix: MixEquipo[];
}

/* ------------------------- Control de la ejecución ------------------------- */

export interface RegistroDiario {
  fecha: string;
  frenteId: string;
  ingenioId: string;
  toneladas: number;
  galones: number;
}

export interface RegistroHoras {
  fecha: string;
  frenteId: string;
  cargoId: string;
  equipoId?: string;
  labor: Labor;
  horasOrdinarias: number;
  horasExtraDiurnas: number;
  horasExtraNocturnas: number;
  horasDominicales: number;
}

export interface Factura {
  fecha: string;
  frenteId: string;
  ingenioId: string;
  numero: string;
  toneladas: number;
  valor: number;
  diasCredito: number;
}

export interface Gasto {
  fecha: string;
  categoria: "Nomina" | "Combustible" | "Repuestos" | "Mantenimiento" | "GG" | "Otros";
  frenteId: string;
  labor: Labor | "";
  proveedor: string;
  descripcion: string;
  valor: number;
}

export interface Pago {
  fecha: string;
  tipo: "Cobro" | "Pago";
  contraparte: string;
  concepto: string;
  valor: number;
}
