import { describe, expect, it } from "vitest";
import {
  PARAMS_PLAN,
  alquilerJusto,
  alquilerLimiteH,
  calcularAlzadores,
  calcularCapacidadFrente,
  calcularCredito,
  calcularDotacion,
  calcularJornalLegal,
  calcularMantenimiento,
  calcularSensibilidad,
  cicloTransporte,
  flotaRequerida,
  reasignarFlota,
  type FrenteFlota,
  capitalCajaFrente,
  capacidadLabor,
  costoPropioMensual,
  evaluarDatoCampo,
  evaluarZonaAlquiler,
  garantiaMensual,
  planMateriales,
  semanaISO,
  tarifaObjetivo,
  validarSemanaJornales,
} from "./plan";
import { evaluarModelo } from "./engine";
import { modeloBase } from "./seed";
import type { Equipo, Frente, Labor } from "./types";

const m = modeloBase();
const f3 = m.frentes.find(f => f.id === "F3")!;
const eq: Equipo = {
  ...m.equipos[0],
  frenteId: "F1",
  labor: "Corte manual",
  unidades: 1,
  rendTH: 10,
  diarioGalH: 4,
};
const frente: Frente = { ...m.frentes[0], modalidad: "Manual", tDia: 500 };
const equipoLabor = (labor: Labor, rendTH: number): Equipo => ({
  ...eq,
  id: `prueba-${labor}`,
  labor,
  rendTH,
});
const frenteTresLabores = [
  equipoLabor("Corte manual", 100),
  equipoLabor("Alce", 200),
  equipoLabor("Cadeneo", 200),
  equipoLabor("Transporte", 200),
];

describe("planificación V11", () => {
  it("precarga hipótesis editables y no confunde TRM con COP/gal", () => {
    expect(PARAMS_PLAN.uso).toBe(0.85);
    expect(PARAMS_PLAN.eficiencia).toBe(0.88);
    expect(PARAMS_PLAN.trm).toBe(3800);
    expect(PARAMS_PLAN.precioGal).toBe(11500);
    expect(PARAMS_PLAN.nota).toContain("hipótesis editable");
  });

  it("aplica ROUNDUP semanal y no elimina exceso por rotar turnos", () => {
    const puestos = [
      { id: "op", nombre: "Operadores", puestosPorTurno: 1, disponibles: 4 },
    ];
    const cargo = m.cargos.find(c => c.id === "C6")!;
    const dos = calcularDotacion(puestos, cargo, m.periodo, {
      id: "2x12",
      turnos: 2,
      horasTurno: 12,
      diasTrabajoSemana: 7,
      jornadaMaxSemanal: 42,
      horasSemana: 168,
    });
    const tres = calcularDotacion(puestos, cargo, m.periodo, {
      id: "3x8",
      turnos: 3,
      horasTurno: 8,
      diasTrabajoSemana: 7,
      jornadaMaxSemanal: 42,
      horasSemana: 168,
    });
    expect(dos.filas[0].necesarios).toBe(Math.ceil(168 / (42 * 7)));
    expect(tres.filas[0].necesarios).toBe(dos.filas[0].necesarios);
    expect(dos.alertaJornada).toBe(true);
    expect(tres.alertaJornada).toBe(true);
    expect(dos.filas[0].horasPersonaSemana).toBe(168 / dos.filas[0].necesarios);
  });

  it("paga la reserva disponible y calcula HE sin duplicarla con el costo fijo", () => {
    const puestos = [
      { id: "op", nombre: "Operadores", puestosPorTurno: 1, disponibles: 4 },
    ];
    const cargo = m.cargos.find(c => c.id === "C6")!;
    const r = calcularDotacion(puestos, cargo, m.periodo, {
      id: "2x12",
      turnos: 2,
      horasTurno: 12,
      diasTrabajoSemana: 7,
      jornadaMaxSemanal: 42,
      horasSemana: 168,
    });
    const fila = r.filas[0];
    expect(fila.reserva).toBe(3);
    expect(fila.faltantes).toBe(0);
    expect(fila.costoPeriodoSinExtras).toBe(
      4 *
        (m.cargos.find(c => c.id === "C6")!.salarioBase > 0
          ? evaluarModelo(m).costosCargo.C6.totalMes
          : 0)
    );
    expect(fila.costoPeriodo).toBe(
      fila.costoPeriodoSinExtras + fila.costoHorasExtraPeriodo
    );
  });

  it("compara faltantes y rechaza turnos que exceden 24 horas", () => {
    const puestos = [
      { id: "a", nombre: "Recogedores", puestosPorTurno: 2, disponibles: 1 },
    ];
    const cargo = m.cargos.find(c => c.id === "C16")!;
    const r = calcularDotacion(puestos, cargo, m.periodo, {
      id: "2x12",
      turnos: 2,
      horasTurno: 12,
      diasTrabajoSemana: 7,
      jornadaMaxSemanal: 42,
    });
    expect(r.filas[0].faltantes).toBeGreaterThan(0);
    expect(() =>
      calcularDotacion(puestos, cargo, m.periodo, {
        id: "2x12",
        turnos: 2,
        horasTurno: 13,
        diasTrabajoSemana: 7,
        jornadaMaxSemanal: 42,
      })
    ).toThrow();
  });

  it("separa C2 de C16, incluso con cero recogedores o con operador externo", () => {
    const a = { id: "A", nombre: "Alzadora", unidades: 2, utilizacion: 0.85 };
    const filas = calcularAlzadores([
      { ...a, turno: "2x12" },
      { ...a, turno: "3x8", utilizacion: 0.84, incluido: true },
      { ...a, turno: "12/24", pautaAuto: false, pautaManual: 0 },
      { ...a, mecanizado: true },
    ]);
    expect(filas.map(f => f.alzadoresPorTurno)).toEqual([2, 2, 2, 0]);
    expect(filas.map(f => f.alzadoresPropios)).toEqual([4, 0, 6, 0]);
    expect(filas.map(f => f.alzadoresTerceros)).toEqual([0, 6, 0, 0]);
    expect(filas.map(f => f.recogedores)).toEqual([12, 12, 0, 0]);
    expect(() => calcularAlzadores([{...a, pautaAuto: false, pautaManual: 4}])).toThrow();
  });

  it("capacidad efectiva y entrega usan el MIN de las labores, no la suma", () => {
    const r = calcularCapacidadFrente(frente, frenteTresLabores, m.periodo, {
      km: 60,
      tarifaCOP: 50000,
    });
    const efectiva =
      1 *
      100 *
      12 *
      m.periodo.factorUso *
      m.periodo.disponibilidadMecanica *
      m.periodo.eficienciaOperacional;
    expect(r.nominalTHDia).toBe(1200);
    expect(r.efectivaTHDia).toBeCloseTo(efectiva, 5);
    expect(r.cuotaTDia).toBe(frente.tDia);
    expect(r.cuello).toBe("Corte/alce");
    expect(r.facturacionDia).toBe(frente.tDia * 50000);
  });

  it("no produce nada si falta transporte y cosechadora incluye alce", () => {
    const sinTransporte = frenteTresLabores.filter(
      e => e.labor !== "Transporte"
    );
    expect(
      calcularCapacidadFrente(frente, sinTransporte, m.periodo).cuotaTDia
    ).toBe(0);
    const mecanizado: Frente = { ...frente, modalidad: "Mecanizado" };
    const r = calcularCapacidadFrente(
      mecanizado,
      [
        equipoLabor("Corte mecanico", 100),
        ...frenteTresLabores.filter(e => e.labor !== "Corte manual"),
      ],
      m.periodo
    );
    expect(r.entregaTHDia).toBeGreaterThan(0);
  });

  it("redondea viajes hacia abajo y calcula ciclo, horas y diésel sin sumar unidades dos veces", () => {
    const r = calcularCapacidadFrente(frente, frenteTresLabores, m.periodo, {
      km: 90,
    });
    const cuota = frente.tDia;
    const hDia = cuota / (200 * 0.85 * 0.92 * 0.88);
    const transporte = r.labores.find(f => f.labor === "Transporte")!;
    expect(r.viajesDia).toBe(Math.floor(frente.tDia / (35 * 0.9)));
    expect(r.cicloH).toBeCloseTo(3.5 + 180 / 30, 5);
    expect(transporte.horasUnidadDia).toBeCloseTo(hDia, 5);
    expect(transporte.horasEquipoSemana).toBeCloseTo(hDia * 7, 5);
    expect(transporte.horasEquipoPeriodo).toBeCloseTo(
      hDia * m.periodo.diasOperacion,
      5
    );
    expect(transporte.dieselGalDia).toBeCloseTo(hDia * 4, 5);
  });

  it("cuota limita también las horas y la base manual no paga diésel", () => {
    const r = calcularCapacidadFrente(
      { ...frente, tDia: 20 },
      frenteTresLabores,
      m.periodo
    );
    expect(r.cuotaTDia).toBe(20);
    expect(
      r.labores.every(
        l => l.horasEquipoDia <= m.periodo.horasPorDia * l.unidades
      )
    ).toBe(true);
    const transporte = r.labores.find(l => l.labor === "Transporte")!;
    expect(transporte.horasEquipoDia).toBeCloseTo(
      20 / (200 * 0.85 * 0.92 * 0.88),
      5
    );
    const manual = calcularCapacidadFrente(
      frente,
      [
        equipoLabor("Transporte", 200),
        equipoLabor("Cadeneo", 200),
        equipoLabor("Alce", 200),
      ],
      m.periodo,
      { personasCorte: 10, manualCutTH: 2 }
    );
    expect(manual.labores.find(l => l.labor === "Corte")?.dieselGalDia).toBe(0);
  });

  it("mantenimiento por rutina: 1 evento inicial, intervalo exacto y cero en activo inactivo", () => {
    const rutinas = PARAMS_PLAN.intervalosPM.map(i => ({
      id: `${i}`,
      intervaloH: i,
      hh: (i * PARAMS_PLAN.hhPMPor1000h) / 1000,
      piezas: i,
      aceites: 100,
      tarifaOficio: 20000,
    }));
    const r = calcularMantenimiento(rutinas, 1000, 0);
    expect(r.detalle.map(x => x.eventos)).toEqual([5, 3, 2, 1]);
    expect(r.costo).toBe(
      5 * (2 * 20000 + 350) +
        3 * (4 * 20000 + 600) +
        2 * (8 * 20000 + 1100) +
        (16 * 20000 + 2100)
    );
    expect(calcularMantenimiento(rutinas, 0).eventos).toBe(0);
  });

  it("materiales incluye seguridad, stock y tránsito sin negativos", () => {
    expect(planMateriales(100, 0.5, 10, 5)).toEqual({
      consumo: 50,
      seguridad: 7.5,
      pedido: 42.5,
    });
    expect(planMateriales(10, 1, 100, 0).pedido).toBe(0);
  });

  it("alquiler justo conserva horas-mes y clasifica los dos lados de la zona ±10 %", () => {
    const r = alquilerJusto(
      {
        valor: 350000000,
        residual: 0.15,
        vidaH: 20000,
        preventivoH: 45000,
        correctivoH: 35000,
        galH: 4,
        precioGal: 16000,
        operadorH: 18000,
        seguroAdminAnual: 0.06,
        recargo: 0.1,
      },
      170
    );
    const esperado =
      ((350000000 * 0.85) / 20000 +
        45000 +
        35000 +
        4 * 16000 +
        18000 +
        (350000000 * 0.06) / (12 * 170)) *
      1.1;
    expect(r.justoH).toBeCloseTo(esperado, 5);
    expect(r.justoMes).toBeCloseTo(esperado * 170, 5);
    expect(evaluarZonaAlquiler(r.justoH * 0.89, r.justoH).estado).toBe("bajo");
    expect(evaluarZonaAlquiler(r.justoH * 1.11, r.justoH).alerta).toBe(
      "Sobreprecio"
    );
    expect(evaluarZonaAlquiler(r.justoH, r.justoH).estado).toBe("dentro");
  });

  it("alquiler límite aplica GG una vez y tarifa objetivo divide por 1 − meta", () => {
    expect(
      alquilerLimiteH(1000000, 0.08, 0.06, 200000, 300000, 100)
    ).toBeCloseTo(((1000000 * 0.92) / 1.06 - 500000) / 100, 5);
    expect(tarifaObjetivo(920, 10, 0.08)).toBeCloseTo(100, 8);
  });

  it("crédito a tasa cero y con interés cuadra capital, intereses y saldo final", () => {
    const cero = calcularCredito(1200000, 0.2, 0, 12);
    expect(cero.principal).toBe(960000);
    expect(cero.cuota).toBe(80000);
    expect(cero.totalIntereses).toBe(0);
    const r = calcularCredito(12000000, 0.2, 0.12, 24);
    expect(r.tabla).toHaveLength(24);
    expect(r.tabla[0].interes).toBeCloseTo(9600000 * 0.01, 5);
    expect(r.tabla.at(-1)!.saldoFinal).toBe(0);
    expect(r.totalIntereses).toBeCloseTo(
      r.tabla.reduce((s, f) => s + f.interes, 0),
      4
    );
    expect(costoPropioMensual(1200000, 0.2, 12)).toEqual({
      posesionCaja: 80000,
      depreciacion: 80000,
      residualCOP: 240000,
    });
  });

  it("caja del frente separa días de crédito y compra directa", () => {
    expect(capitalCajaFrente(100, 3, 200, 15, 50)).toBe(250);
    expect(capitalCajaFrente(100, 3, 200, 45, 50)).toBe(450);
  });

  it("jornal diurno usa base guía y extra diurna sin piso salarial inferior", () => {
    const r = calcularJornalLegal(
      {
        salario: 1000000,
        fecha: "2026-12-20",
        horas: 10,
        inicioTurno: "06:00",
        baseDiaria: 0,
      },
      m.periodo
    );
    expect(r.baseGuiaH).toBe(m.periodo.smmlv / 210);
    expect(r.baseGuia).toBe((m.periodo.smmlv / 210) * 8);
    expect(r.base).toBe(r.baseGuia);
    expect(r.horasExtraDiurnas).toBe(2);
    expect(r.bruto).toBeCloseTo(r.base * (1 + (2 * 1.25) / 8), 5);
    expect(r.excedeExtraDia).toBe(false);
    expect(r.admitido).toBe(true);
  });

  it("franja 19–06 cruza medianoche y extra nocturna reemplaza nocturnidad", () => {
    const r = calcularJornalLegal(
      {
        salario: m.periodo.smmlv,
        fecha: "2026-12-20",
        horas: 12,
        inicioTurno: "18:00",
      },
      m.periodo
    );
    expect(r.horasNocturnasOrdinarias).toBe(7);
    expect(r.horasExtraNocturnas).toBe(4);
    expect(r.recargos.nocturno).toBeCloseTo(r.baseAplicadaH * 7 * 0.35, 5);
    expect(r.recargos.extraNocturno).toBeCloseTo(r.baseAplicadaH * 4 * 0.75, 5);
    expect(r.recargos.extraDiurno).toBe(0);
    expect(r.excedeExtraDia).toBe(true);
    const nueve = calcularJornalLegal(
      {
        salario: m.periodo.smmlv,
        fecha: "2026-12-20",
        horas: 9,
        inicioTurno: "19:00",
      },
      m.periodo
    );
    expect(nueve.bruto).toBeCloseTo(nueve.baseAplicadaH * (8 * 1.35 + 1.75), 5);
  });

  it("domingo/festivo 90 % y nocturno-festivo 125 % son excluyentes", () => {
    const d = calcularJornalLegal(
      {
        salario: m.periodo.smmlv,
        fecha: "2026-12-20",
        horas: 8,
        inicioTurno: "06:00",
        diaFestivo: true,
      },
      m.periodo
    );
    expect(d.bruto).toBeCloseTo(d.base * 1.9, 5);
    const nf = calcularJornalLegal(
      {
        salario: m.periodo.smmlv,
        fecha: "2026-12-20",
        horas: 8,
        inicioTurno: "19:00",
        diaFestivo: true,
        diaFestivoSiguiente: true,
      },
      m.periodo
    );
    expect(nf.bruto).toBeCloseTo(nf.base * 2.25, 5);
    expect(nf.recargos.nocturno).toBe(0);
  });

  it("control semanal y piso de garantía no autorizan jornadas excesivas", () => {
    expect(
      validarSemanaJornales(
        [
          { fecha: "2026-12-20", horas: 13 },
          { fecha: "2026-12-21", horas: 13 },
          { fecha: "2026-12-22", horas: 13 },
        ],
        m.periodo
      ).alertas
    ).toHaveLength(1);
    expect(semanaISO("2026-12-20")).toBe("2026-W51");
    expect(garantiaMensual(m.periodo.smmlv, 1000000)).toBe(750905);
    expect(garantiaMensual(m.periodo.smmlv, 2000000)).toBe(0);
  });

  it("sensibilidad de demanda crece y la de diésel reduce margen sin sumar escenarios", () => {
    const filas = calcularSensibilidad(m);
    expect(filas).toHaveLength(20);
    expect(
      filas.find(f => f.factor === "demanda" && f.cambio === 1.2)!.deltaMargen
    ).toBeGreaterThan(0);
    expect(
      filas.find(f => f.factor === "diesel" && f.cambio === 1.2)!.deltaMargen
    ).toBeLessThan(0);
    expect(
      filas.find(f => f.factor === "vidaH" && f.cambio === 0.8)!.deltaMargen
    ).toBeLessThan(0);
    expect(
      filas.find(f => f.factor === "inversion" && f.cambio === 0.8)!.deltaMargen
    ).toBeGreaterThan(0);
    expect(filas.every(f => f.escenario.startsWith(f.etiqueta))).toBe(true);
    const f1 = calcularSensibilidad(m, "F1", { residual: 0.2, vidaH: 10000 });
    expect(
      f1.find(f => f.factor === "demanda" && f.cambio === 1.2)!.margen
    ).toBeGreaterThan(f1[0].margen);
  });

  it("prioriza impacto absoluto por unidad y no muta el modelo base", () => {
    const antes = JSON.stringify(m);
    const filas = calcularSensibilidad(m);
    expect(JSON.stringify(m)).toBe(antes);
    const f1 = calcularSensibilidad(m, "F1");
    expect(
      f1.find(f => f.factor === "demanda" && f.cambio === 1.2)!.margen
    ).toBeGreaterThan(f1[0].margen);
    expect(
      filas.every(f => f.prioridad === Math.abs(f.deltaMargen) * f.unidades)
    ).toBe(true);
  });

  it("clasifica datos de campo sin inventar mediciones ni dividir entre cero", () => {
    const base = {
      concepto: "Uso",
      valorHipotesis: 0.85,
      metodo: "Horómetro",
      fuente: "Parte diario",
      frecuencia: "Diaria",
      responsable: "Jefe de frente",
      umbralAlerta: 0.1,
    };
    expect(evaluarDatoCampo(base).estado).toBe("SIN MEDIR");
    expect(evaluarDatoCampo({ ...base, valorMedido: 0.86 }).estado).toBe("OK");
    expect(evaluarDatoCampo({ ...base, valorMedido: 0.5 }).estado).toBe(
      "REVISAR DATO"
    );
    expect(evaluarDatoCampo({ ...base, valorMedido: -1 }).estado).toBe(
      "REVISAR DATO"
    );
    expect(
      evaluarDatoCampo({ ...base, valorHipotesis: 0, valorMedido: 1 }).estado
    ).toBe("REVISAR DATO");
    expect(
      evaluarDatoCampo({ ...base, valorHipotesis: 0, valorMedido: 0 }).estado
    ).toBe("OK");
  });
});

describe("Transporte según el libro CapacidadFrentes V11", () => {
  it("reproduce la hoja JUEVES 26: F1 Pichichi 5 km, 22 h, 53 t por viaje", () => {
    const c = cicloTransporte({
      km: 5,
      toneladasPorViaje: 53,
      horasDisponiblesDia: 22,
      minutosEsperaIngenio: 60,
      minutosManiobraFrente: 30,
      minutosPorKmVacio: 1.99,
      minutosPorKmCargado: 2.5,
    });
    expect(c.cicloMin).toBeCloseTo(112.45, 6);
    expect(c.viajesEquipoDia).toBeCloseTo(11.7386, 3);
    expect(c.toneladasEquipoDia).toBeCloseTo(622.14, 1);
    const f = flotaRequerida(1400, c, 3, 22, 53);
    expect(f.capacidadTDia).toBeCloseTo(1866.43, 1);
    expect(f.deficitTDia).toBe(0);
  });

  it("Sensibilidad por distancia con maniobra de 45 min en F2", () => {
    const c = cicloTransporte({
      perfil:"Distancia", km: 45, toneladasPorViaje: 53, horasDisponiblesDia: 22,
      minutosEsperaIngenio: 60,
      minutosPorKmVacio: 1.99, minutosPorKmCargado: 2.5,
    });
    expect(c.minutosManiobraFrente).toBe(45); // sensibilidad opcional
    expect(c.cicloMin).toBeCloseTo(307.05, 6);
    const f = flotaRequerida(1400, c, 5, 22, 53);
    expect(f.capacidadTDia).toBeCloseTo(1139.23, 1);
    expect(f.deficitTDia).toBeCloseTo(260.77, 1);
    expect(f.alerta).toMatch(/Falta flota/);
  });

  it("sin flota asignada calcula la requerida hacia arriba y marca ociosas", () => {
    const c = cicloTransporte({ km: 5, toneladasPorViaje: 58.28 });
    const f = flotaRequerida(1900, c);
    expect(f.flotaAsignada).toBe(Math.ceil(f.equiposRequeridos));
    expect(f.deficitTDia).toBe(0);
    const ociosa = flotaRequerida(300, c, 3);
    expect(ociosa.equiposOciosos).toBeGreaterThan(0);
    expect(ociosa.alerta).toMatch(/ociosas/);
  });

  it("calcularCapacidadFrente expone el ciclo por distancia y la flota", () => {
    const r = calcularCapacidadFrente(frente, frenteTresLabores, m.periodo, { km: 45 });
    expect(r.transporte.km).toBe(45);
    expect(r.transporte.cicloMin).toBeCloseTo(
      70 + 90 * 60 / 21.9,
      6
    );
    expect(r.transporte.viajesEquipoDia).toBeGreaterThan(0);
    expect(r.transporte.capacidadTDia).toBeGreaterThan(0);
    expect(r.transporte.cubrimiento).toBeGreaterThanOrEqual(0);
  });
});

describe("Reasignación de tractomulas ociosas hacia frentes con déficit", () => {
  const libro = (km: number, ton: number, flota: number, extra: Partial<FrenteFlota> = {}): FrenteFlota => ({
    frenteId: extra.frenteId ?? `${km}km`,
    nombre: extra.nombre,
    cuotaTDia: ton,
    ciclo: cicloTransporte({ km, toneladasPorViaje: 53, horasDisponiblesDia: 22,
      minutosEsperaIngenio: 60, minutosPorKmVacio: 1.99, minutosPorKmCargado: 2.5 }),
    flota,
    horasDisponiblesDia: 22,
    toneladasPorViaje: 53,
    ...extra,
  });

  it("Escenario hipotético con una cuarta mula en Pichichí para apoyar La Negra", () => {
    const r = reasignarFlota([
      libro(5, 1400, 4, { frenteId: "F1", nombre: "Pichichi" }),
      libro(45, 1400, 5, { frenteId: "F2", nombre: "La Negra" }),
    ]);
    expect(r.deficitAntesTDia).toBeCloseTo(340, 1);
    expect(r.movimientos).toHaveLength(1);
    expect(r.movimientos[0]).toMatchObject({ de: "F1", a: "F2", unidades: 1 });
    expect(r.movimientos[0].toneladasRecuperadas).toBeCloseTo(212, 1); // 1 TM a 45 km
    expect(r.deficitDespuesTDia).toBeCloseTo(128, 1);
    const f1 = r.frentes.find(f => f.frenteId === "F1")!;
    const f2 = r.frentes.find(f => f.frenteId === "F2")!;
    expect(f1.cedidas).toBe(1);
    expect(f1.deficitTDia).toBe(0); // el donante no queda por debajo de su cuota
    expect(f1.capacidadTDia).toBeCloseTo(1749, 1);
    expect(f2.recibidas).toBe(1);
    expect(r.alertas).toHaveLength(1);
    expect(r.alertas[0]).toMatch(/La Negra/);
  });

  it("no cede si el donante solo tiene la flota justa (F1 con 3 TM en el libro)", () => {
    const r = reasignarFlota([
      libro(5, 1400, 3, { frenteId: "F1", nombre: "Pichichi" }),
      libro(45, 1400, 5, { frenteId: "F2", nombre: "La Negra" }),
    ]);
    expect(r.movimientos).toEqual([]);
    expect(r.alertas[0]).toMatch(/La Negra/);
  });

  it("prioriza el receptor con más toneladas por tractomula", () => {
    const r = reasignarFlota([
      libro(5, 300, 4, { frenteId: "donante" }),
      libro(30, 1200, 2, { frenteId: "cerca" }),
      libro(60, 900, 2, { frenteId: "lejos" }),
    ]);
    expect(r.movimientos.length).toBeGreaterThan(0);
    expect(r.movimientos[0].a).toBe("cerca");
    expect(r.deficitDespuesTDia).toBeLessThan(r.deficitAntesTDia);
  });

  it("sin frentes ociosos no mueve nada y alerta", () => {
    const r = reasignarFlota([libro(83, 900, 4, { frenteId: "F4", nombre: "Cencerro" })]);
    expect(r.movimientos).toEqual([]);
    expect(r.deficitAntesTDia).toBeCloseTo(r.deficitDespuesTDia, 6);
    expect(r.alertas[0]).toMatch(/siguen faltando/);
  });

  it("respeta maxExtra, minFlota y es determinista", () => {
    const frentes = [
      libro(5, 400, 5, { frenteId: "A" }),
      libro(50, 900, 2, { frenteId: "B", maxExtra: 1 }),
      libro(5, 200, 3, { frenteId: "C", minFlota: 3 }),
    ];
    const r1 = reasignarFlota(frentes);
    const r2 = reasignarFlota(frentes);
    expect(r1).toEqual(r2);
    expect(r1.frentes.find(f => f.frenteId === "B")!.recibidas).toBe(1);
    expect(r1.frentes.find(f => f.frenteId === "C")!.cedidas).toBe(0);
  });

  it("conserva el total de tractomulas y reduce las ociosas", () => {
    const frentes = [
      libro(3, 500, 3, { frenteId: "A" }),
      libro(3, 500, 3, { frenteId: "B" }),
      libro(45, 1400, 3, { frenteId: "C" }),
    ];
    const r = reasignarFlota(frentes);
    const totalIn = frentes.reduce((s, x) => s + x.flota, 0);
    const totalOut = r.frentes.reduce((s, x) => s + x.flotaAsignada, 0);
    expect(totalOut).toBe(totalIn);
    expect(r.ociosasDespues).toBeLessThanOrEqual(r.ociosasAntes);
    expect(r.toneladasRecuperadas).toBeCloseTo(r.deficitAntesTDia - r.deficitDespuesTDia, 6);
  });
});

describe('Parámetros diarios observados y alternativa V11 mensual',()=>{
 it("F2 a 45 km mantiene los 30 minutos de la hoja y separa las fracciones",()=>{
  const c=cicloTransporte({perfil:"Diario",km:45,toneladasPorViaje:53,minutosManiobraFrente:30});
  const r=flotaRequerida(1400,c,5);
  expect(c.cicloMin).toBeCloseTo(292.05,6);
  expect(r.deficitTDia).toBeCloseTo(202.26,2);
  expect(r.deficitEntero).toBe(340);
  expect(r.mulasEnteras).toBe(7);
  expect(r.tHTractomula).toBeCloseTo(53*60/292.05,5);
  expect(flotaRequerida(1400,c,0).flotaAsignada).toBe(0);
  expect(flotaRequerida(1400,c).flotaAsignada).toBe(7);
 });
 it("No inventa una mula ni ofrece reservas cuando el ciclo no cabe",()=>{
  const c=cicloTransporte({km:100,toneladasPorViaje:80,horasDisponiblesDia:1});
  const r=flotaRequerida(900,c,3);expect(r.mulasEnteras).toBe(null);expect(r.equiposOciosos).toBe(0);
  expect(r.deficitEntero).toBe(900);
 });
});
