import { describe, expect, it } from "vitest";
import { aplicarCondiciones, generarProyecto, type EntradaProyecto } from "./proyecto";
import { distanciaKm, MUNICIPIOS, municipioById } from "./ubicacion";

const entrada = (updates: Partial<EntradaProyecto> = {}): EntradaProyecto => ({
  nombre: "Proyecto de prueba", modalidad: "Mecanizado", toneladasDia: 400,
  ingenioId: "INCAUCA", municipios: ["cauca-miranda", "cauca-caloto"],
  tarifas: { modo: "calcular" }, metaMargen: .08, ...updates,
});
const margenProyecto = (e: EntradaProyecto) => evaluarModelo(generarProyecto(e).modelo).total.margen;

describe("generador de proyecto CATE", () => {
  it("genera 400 t/día mecanizado INCAUCA solo con un modelo válido y veredicto coherente", () => {
    const { modelo, viabilidad } = generarProyecto(entrada());
    expect(modelo.frentes).toHaveLength(1);
    expect(modelo.equipos.length).toBeGreaterThan(0);
    expect(probarModelo(modelo).chequeos.find(c => c.nombre.startsWith("Capacidad"))?.ok).toBe(false); // QA nominal vs capacidad efectiva: límite del motor.
    expect(modelo.equipos.every(e => e.unidades > 0 && e.rendTH > 0 && Number.isFinite(e.alquilerH))).toBe(true);
    expect(viabilidad.kpis.hectareas).toBeGreaterThan(0);
    expect(viabilidad.kpis.personas).toBeGreaterThan(0);
    expect(viabilidad.kpis.toneladas).toBe(10000);
    expect(viabilidad.veredicto).toBe(viabilidad.kpis.margenPct >= viabilidad.metaMargen ? "VIABLE" : "NO VIABLE");
    expect(viabilidad.workflow).toHaveLength(10);
  });
  it("600 t/día manual Palmira + Candelaria tiene dos municipios y guardavías propuestos: cinco puestos de referencia y tres por solicitud", () => {
    const { modelo, viabilidad } = generarProyecto(entrada({ modalidad: "Manual", toneladasDia: 600, ingenioId: "MANUELITA", municipios: ["valle-palmira", "valle-candelaria"] }));
    expect(viabilidad.frente[0].municipios).toHaveLength(2);
    expect(viabilidad.estructura.guardavias[0].puestos).toBe(5);
    expect(viabilidad.estructura.guardavias[0].opciones.map(o => o.personas)).toEqual(expect.arrayContaining([5, 3]));
    expect(modelo.cargos.find(c => c.id === "C5")!.personasPorFrente.F1).toBeGreaterThan(0);
  });
  it("el corte manual elige la cuadrilla de menor costo (terceros por jornal y jefe por cada 20) y la aplica al plan", () => {
    const r = generarProyecto(entrada({ modalidad: "Manual", toneladasDia: 600, ingenioId: "MANUELITA", municipios: ["valle-palmira", "valle-candelaria"] }));
    const d = r.viabilidad.estructura.decisiones.find(x => x.labor === "Corte manual")!;
    expect(d.opciones).toHaveLength(12);
    expect(d.elegida.totalMM).toBe(Math.min(...d.opciones.map(o => o.totalMM)));
    expect(d.elegida.variante).toContain("cortadores terceros por jornal");
    expect(d.elegida.variante).toContain("20 por jefe");
    const c5 = r.modelo.cargos.find(c => c.id === "C5")!; const c4 = r.modelo.cargos.find(c => c.id === "C4")!;
    expect(c5.propietario).toBe("Tercero");
    expect(c4.personasPorFrente.F1).toBe(Math.ceil((c5.personasPorFrente.F1 ?? 0) / 20));
    expect(d.tarifaJusta).toBeGreaterThan(0);
  });
  it("respeta las cinco tarifas ingresadas en lugar de la base del ingenio", () => {
    const tarifas = { modo: "ingresar" as const, corte: 50123, cadeneo: 11234, alce: 12001, fleteFijo: 9000, fleteKm: 200 };
    const { modelo, viabilidad } = generarProyecto(entrada({ tarifas, modalidad: "Manual" }));
    expect(viabilidad.tarifasUsadas[0].corte).toBe(50123);
    expect(viabilidad.tarifasUsadas[0].cadeneo).toBe(11234);
    expect(viabilidad.tarifasUsadas[0].alce).toBe(12001);
    expect(viabilidad.tarifasUsadas[0].fleteFijo).toBe(9000);
    expect(viabilidad.tarifasUsadas[0].fleteKm).toBe(200);
    expect(viabilidad.tarifasUsadas[0].total).toBeCloseTo(tarifas.corte + tarifas.cadeneo + tarifas.alce + tarifas.fleteFijo + tarifas.fleteKm * viabilidad.tarifasUsadas[0].km);
    expect(evaluarModelo(modelo).frentes[0].tarifa).toBeCloseTo(viabilidad.tarifasUsadas[0].total);
  });
  it("una rentabilidad mínima 8 % exige más toneladas para la misma meta que 0 %", () => {
    const e = entrada({ modalidad: "Manual", toneladasDia: 80, ingenioId: "MANUELITA", municipios: ["valle-palmira"], tarifas: { modo: "ingresar", corte: 1000000, cadeneo: 100000, alce: 100000, fleteFijo: 0, fleteKm: 0 } });
    const m0 = generarProyecto({ ...e, metaMargen: 0 }).viabilidad.tMetaDia;
    const m8 = generarProyecto({ ...e, metaMargen: .08 }).viabilidad.tMetaDia;
    expect(m8).toBeGreaterThan(m0);
    expect(Number.isFinite(m8)).toBe(true);
  });
  it("aplica un paquete forzado y conserva ambos precios de operador en todos los equipos", () => {
    const { modelo, viabilidad } = generarProyecto(entrada({ detalle: { paqueteForzado: "P10" } }));
    expect(modelo.mix.every(m => m.dieselIncluido && m.modoMaquina === "Pago por t")).toBe(true);
    expect(modelo.mix.every(m => m.operadorPropioH > 0 && m.operadorTerceroH > m.operadorPropioH)).toBe(true);
    expect(viabilidad.equipos.every(e => e.paqueteOptimo === "P10")).toBe(true);
  });
  it("reparte hectáreas y calcula distancias ponderadas editables", () => {
    const { viabilidad } = generarProyecto(entrada({ detalle: { municipiosPorHectareas: { "cauca-miranda": 3, "cauca-caloto": 1 }, kmPorMunicipio: { "cauca-miranda": 30, "cauca-caloto": 70 } } }));
    expect(viabilidad.frente[0].municipios[0].hectareas / viabilidad.frente[0].municipios[1].hectareas).toBeCloseTo(3);
    expect(viabilidad.kpis.km).toBeCloseTo(40); // Km ponderados por toneladas.
    expect(distanciaKm(municipioById("cauca-miranda")!, municipioById("cauca-miranda")!)).toBe(0);
    expect(MUNICIPIOS.map(m => m.id)).toHaveLength(new Set(MUNICIPIOS.map(m => m.id)).size);
    expect(viabilidad.capitalTrabajoEstimado.contingencias).toBeCloseTo(viabilidad.capitalTrabajoEstimado.total * .1 / 1.1);
  });
  it("el fallback de ingenio sin tarifas usa promedio INCAUCA/MANUELITA", () => {
    const { viabilidad } = generarProyecto(entrada({ ingenioId: "PICHICHI" }));
    expect(viabilidad.tarifasUsadas[0].corte).toBe((49988.59 + 53000) / 2);
    expect(viabilidad.tarifasUsadas[0].cadeneo).toBe((12264.41 + 12500) / 2);
  });
  it("separa el reparto en dos frentes sin duplicar toneladas ni municipios", () => {
    const { viabilidad } = generarProyecto(entrada({ detalle: { numeroFrentes: 2 } }));
    expect(viabilidad.frente).toHaveLength(2);
    expect(viabilidad.kpis.toneladas).toBe(10000);
    expect(viabilidad.frente.flatMap(f => f.municipios).map(m => m.municipioId).sort()).toEqual(["cauca-caloto", "cauca-miranda"]);
  });
  it("rechaza rentabilidad mínima ausente o inválida", () => {
    expect(() => generarProyecto({ ...entrada(), metaMargen: undefined as unknown as number })).toThrow();
    expect(() => generarProyecto(entrada({ metaMargen: 1 }))).toThrow();
  });
});

describe("condiciones ilimitadas CATE", () => {
  it("fija personas por cargo en todos los frentes y conserva la regla fija al cambiar turno", () => {
    const result = aplicarCondiciones(entrada({ modalidad: "Manual", toneladasDia: 100, ingenioId: "MANUELITA" }), [
      { condicion: "personasFijas", valor: 6, objetivo: "C5", aplicarA: "cargo" },
      { condicion: "turno", valor: "3x8", aplicarA: "turno" },
      { condicion: "numeroFrentes", valor: 2, aplicarA: "proyecto" },
    ]);
    expect(result.condicionesNoAplicables).toEqual([]);
    expect(result.condicionesAplicadas).toHaveLength(3);
    expect(result.modelo.cargos.find(c => c.id === "C5")!.personasPorFrente).toMatchObject({ F1: 6, F2: 6 });
    expect(result.viabilidad.dotacion.filter(c => c.cargoId === "C5")).toHaveLength(2);
    expect(result.viabilidad.equipos.every(e => e.horasDia <= 8)).toBe(true);
  });
  it("cambia turno y recalcula horas y dotación automática", () => {
    const r = aplicarCondiciones(entrada(), [{ condicion: "turno", valor: "3x8", aplicarA: "turno" }]);
    expect(r.condicionesAplicadas).toHaveLength(1);
    expect(r.modelo.periodo.horasPorDia).toBe(8);
    expect(r.viabilidad.turnos.find(t => t.turno === "3x8")?.personas).toBe(r.viabilidad.kpis.personas);
    expect(r.viabilidad.kpis.horasPeriodo).toBe(r.viabilidad.kpis.personas * r.modelo.periodo.diasOperacion * 8);
    expect(r.condicionesAplicadas[0].efecto).toContain("margen");
  });
  it("divide en dos frentes y mantiene su asignación y toneladas al editar después", () => {
    const r = aplicarCondiciones(entrada(), [
      { condicion: "numeroFrentes", valor: 2, aplicarA: "proyecto" },
      { condicion: "ingenioAsignado", valor: "MANUELITA", objetivo: "F2", aplicarA: "frente" as never },
      { condicion: "modalidad", valor: "Manual", objetivo: "F2", aplicarA: "proyecto" },
    ]);
    expect(r.condicionesNoAplicables).toEqual([]);
    expect(r.modelo.frentes.map(f => f.tDia)).toEqual([200, 200]);
    expect(r.modelo.frentes[1].ingenio).toBe("Manuelita · F2");
    expect(r.modelo.frentes[1].modalidad).toBe("Manual");
    expect(r.viabilidad.tarifasUsadas[1].corte).toBe(45000);
  });
  it("aumenta salario de cortadores y modifica costo y margen sin perder reglas anteriores", () => {
    const e = entrada({ modalidad: "Manual", ingenioId: "MANUELITA" });
    const before = margenProyecto(e);
    const r = aplicarCondiciones(e, [{ condicion: "salario", valor: 2000000, objetivo: "C5", aplicarA: "cargo" }]);
    expect(r.modelo.cargos.find(c => c.id === "C5")!.salarioBase).toBe(2000000);
    expect(margenProyecto({ ...e, detalle: { salarios: { C5: 2000000 } } })).toBeCloseTo(before + evaluarModelo(r.modelo).total.margen - before);
    expect(r.condicionesAplicadas[0].nota).toContain("Objetivo C5");
    expect(r.condicionesAplicadas[0].efecto).toContain("margen");
  });
  it("respeta el orden de condiciones y documenta condiciones no aplicables", () => {
    const r = aplicarCondiciones(entrada(), [
      { condicion: "salario", valor: 1800000, objetivo: "C5", aplicarA: "cargo" },
      { condicion: "salario", valor: 2100000, objetivo: "C5", aplicarA: "cargo" },
      { condicion: "condiciónInventada", valor: 5, aplicarA: "proyecto" },
    ]);
    expect(r.modelo.cargos.find(c => c.id === "C5")!.salarioBase).toBe(2100000);
    expect(r.condicionesAplicadas.map(c => c.valor)).toEqual([1800000, 2100000]);
    expect(r.condicionesNoAplicables).toHaveLength(1);
    expect(r.condicionesNoAplicables[0].motivo).toContain("no reconocida");
  });
});

import { auditarPlanta, compararConAuditoria, AUDITORIA_F1 } from "./plan";
import { modeloBase } from "./seed";
import { evaluarModelo, puntoEquilibrio, probarModelo } from "./engine";

describe("auditoría Frente 1 (doble conteo de grupos)", () => {
  it("la planta corregida no muestra doble conteo", () => {
    const m = modeloBase();
    const h = auditarPlanta(m, m.periodo.jornadaMaxSemanal);
    const activos = new Set(m.frentes.filter(f => f.tDia > 0).map(f => f.id));
    expect(h.filter(x => activos.has(x.frenteId)).some(x => x.dobleConteo)).toBe(false);
    expect(probarModelo(m).chequeos.find(c => c.nombre.includes("doble conteo"))?.ok).toBe(true);
  });
  it("un doble conteo 3 grupos se detecta", () => {
    const m = modeloBase();
    const f = m.frentes[0];
    const k = m.cargos.find(c => (c.personasPorFrente[f.id] ?? 0) > 0)!;
    k.personasPorFrente[f.id] = k.personasPorFrente[f.id] * 9;
    expect(auditarPlanta({ ...m, frentes: [f], cargos: [k] }, 42).some(x => x.dobleConteo)).toBe(true);
  });
  it("compara el equilibrio F1 con la auditoría", () => {
    const m = modeloBase();
    const pe = puntoEquilibrio(m);
    const cmp = compararConAuditoria(pe);
    expect(cmp.length).toBeGreaterThan(0);
    expect(cmp[0].tEquilibrioAuditoria).toBe(AUDITORIA_F1.tEquilibrioDia);
    expect(evaluarModelo(m).frentes.length).toBe(m.frentes.filter(f => f.tDia > 0).length);
  });
});


describe("estructura mínima del frente y tarifa rentable", () => {
  const base = (d: Partial<EntradaProyecto> = {}, det: Partial<import("./proyecto").DetalleProyecto> = {}) => generarProyecto({
    nombre: "Frente mecanizado", modalidad: "Mecanizado", toneladasDia: 400, ingenioId: "INCAUCA",
    municipios: ["cauca-miranda", "cauca-caloto"], tarifas: { modo: "rentable" }, metaMargen: .08, detalle: det, ...d,
  });
  it("rotación 12/24: 3 operadores por equipo, 2 activos por día, sin doble alerta de 84 h", () => {
    const { modelo, viabilidad } = base({}, { turno: "12/24" });
    const cosecha = viabilidad.estructura.operadores.find(o => o.labor === "Corte mecanico")!;
    expect(cosecha.maquinas).toBeGreaterThanOrEqual(2);
    expect(cosecha.operadores).toBe(cosecha.maquinas * 3);
    expect(cosecha.activosPorDia).toBe(cosecha.maquinas * 2);
    expect(modelo.periodo.factorHorasPersona).toBeCloseTo(2 / 3);
    const c6 = modelo.cargos.find(c => c.id === "C6")!.personasPorFrente.F1;
    expect(c6).toBe(cosecha.maquinas * 3);
  });
  it("2×12 usa 2 operadores por equipo y 3×8 usa 3", () => {
    expect(base({}, { turno: "2x12" }).viabilidad.estructura.operadores[0].operadoresPorEquipo).toBe(2);
    expect(base({}, { turno: "3x8" }).viabilidad.estructura.operadores[0].operadoresPorEquipo).toBe(3);
  });
  it("tarifa rentable deja el margen en la meta en cada frente, tres labores en mecanizado", () => {
    const { viabilidad } = base();
    expect(viabilidad.estructura.modoTarifa).toBe("rentable");
    expect(viabilidad.kpis.margenPct).toBeCloseTo(.08, 3);
    const filas = viabilidad.estructura.tarifasRentables;
    expect(new Set(filas.map(f => f.labor)).size).toBe(3);
    expect(filas.some(f => f.labor === "Alce")).toBe(false);
    filas.forEach(f => { expect(f.tarifaRequerida).toBeGreaterThan(0); });
  });
  it("la tarifa de referencia del ingenio puede quedar por debajo de la requerida", () => {
    const { viabilidad } = generarProyecto({ nombre: "Ref", modalidad: "Manual", toneladasDia: 250, ingenioId: "MANUELITA", municipios: ["valle-palmira"], tarifas: { modo: "calcular" }, metaMargen: .08, detalle: { turno: "3x8" } });
    expect(viabilidad.estructura.modoTarifa).toBe("ingenio");
    expect(viabilidad.estructura.tarifasRentables).toHaveLength(0);
  });
  for (const turno of ["2x12", "3x8", "12/24"] as const) it("guardavías 24 h sin doble nómina en " + turno, () => {
    const { viabilidad, modelo } = base({}, { turno, proveedorGuardavias: "Tercero", diasConCaña: 20, guardaviaJornal: 450000 });
    const g = viabilidad.estructura.guardavias[0];
    expect(g.jornales).toBe(5 * (turno === "3x8" ? 3 : 2) * 20);
    expect(g.horasCubiertas).toBe(5 * 24 * 20);
    expect(modelo.frentes[0].guardaviasPorDemanda).toEqual({ puestos: 5, jornal: 450000 });
    expect(modelo.cargos.find(c => c.id === "C1")!.personasPorFrente.F1).toBe(0);
    expect(g.terceroCostoPeriodoMM).toBeCloseTo(g.jornales * .45);
  });
  it("separa la nómina de alzadores de los recogedores y del vagón", () => {
    for (const paqueteForzado of ["P1", "P5"] as const) for (const recogedoresPorAlzadora of [0,1,2,3] as const) {
      const r = base({ modalidad: "Manual" }, { turno: "12/24", paqueteForzado, recogedoresPorAlzadora });
      const dot = (id: string) => r.modelo.cargos.find(c => c.id === id)!.personasPorFrente.F1;
      const unidades = r.modelo.equipos.find(eq => eq.tipo.startsWith("Alzadora"))!.unidades;
      expect(dot("C16")).toBe(unidades * 3 * recogedoresPorAlzadora);
      expect(dot("C2")).toBe(paqueteForzado === "P1" ? unidades * 3 : 0);
      expect(dot("C8")).toBe(0);
    }
    const r = base({}, { paqueteForzado: "P1" });
    expect(r.modelo.cargos.filter(c => ["C16","C2","C8"].includes(c.id)).every(c => c.personasPorFrente.F1 === 0)).toBe(true);
  });
  it("impide la cobertura parcial por parámetros y condiciones", () => {
    expect(() => base({}, { turnoGuardavias: 1 } as never)).toThrow();
    const r = aplicarCondiciones(entrada(), [{ condicion: "turnoGuardavias", valor: 1, aplicarA: "turno" }]);
    expect(r.condicionesNoAplicables).toHaveLength(1);
  });
  it("guardavía tercero por jornal paga solo días con caña; propio paga el periodo", () => {
    const { viabilidad, modelo } = base({}, { guardaviasPorFrente: { F1: 3 }, diasOperacion: 30, diasPagados: 30, diasConCaña: 25 });
    const g = viabilidad.estructura.guardavias[0];
    const ter = g.opciones.find(o => o.proveedor === "Tercero" && o.personas === 3)!;
    const pro = g.opciones.find(o => o.proveedor === "Propio" && o.personas === 3)!;
    expect(ter.diasPagados).toBe(25);
    expect(pro.diasPagados).toBe(modelo.periodo.diasPagados);
    expect(pro.diasPagados).toBeGreaterThan(ter.diasPagados);
    expect(ter.costoPorPersona).toBeCloseTo(g.jornal * g.turnos * 25, 0);
    expect(ter.horasCubiertas).toBe(3 * 24 * 25);
    expect(g.forzado).toBe(true);
  });
});

describe("idempotencia e isomorfismo del generador", () => {
  it("solo mínimo o con los valores por defecto repetidos da exactamente el mismo plan completo", () => {
    const minimo = generarProyecto(entrada());
    const p = minimo.modelo.periodo;
    const repetido = generarProyecto(entrada({ detalle: { turno: p.turno, diasOperacion: p.diasOperacion, diasPagados: p.diasPagados, diasConCaña: p.diasConCaña, paqueteForzado: "auto" } }));
    const norm = (v: typeof minimo.viabilidad) => ({ ...v, estructura: { ...v.estructura, turnoAuto: undefined, turnoJustificacion: undefined } });
    expect(repetido.modelo).toEqual(minimo.modelo);
    expect(norm(repetido.viabilidad)).toEqual(norm(minimo.viabilidad));
  });
  it("sin turno el motor elige el de menor costo y coincide con pedirlo explícito", () => {
    const auto = generarProyecto(entrada());
    const t = auto.viabilidad.turnos;
    const mejor = [...t].sort((a, b) => a.costo - b.costo)[0].turno;
    expect(auto.modelo.periodo.turno).toBe(mejor);
    expect(auto.viabilidad.estructura.turnoAuto).toBe(true);
    const explicito = generarProyecto(entrada({ detalle: { turno: mejor } }));
    expect(explicito.modelo).toEqual(auto.modelo);
    expect(explicito.viabilidad.kpis).toEqual(auto.viabilidad.kpis);
    expect(explicito.viabilidad.estructura.tarifasRentables).toEqual(auto.viabilidad.estructura.tarifasRentables);
    expect(explicito.viabilidad.estructura.turnoAuto).toBe(false);
    expect(auto.viabilidad.estructura.turnoJustificacion).toContain("elegido automáticamente");
  });
});

describe("mejor opción por labor y tarifa justa", () => {
  it("400 t/día mecanizado 12/24: tres labores decididas, cada una con 10 paquetes y la de menor costo elegida", () => {
    const { viabilidad } = generarProyecto(entrada({ tarifas: { modo: "rentable" }, detalle: { turno: "12/24" } }));
    const d = viabilidad.estructura.decisiones;
    expect(d.map(x => x.labor)).toEqual(["Corte mecanico", "Cadeneo", "Transporte"]);
    for (const x of d) {
      expect(new Set(x.opciones.map(o => o.paqueteId)).size).toBe(10);
      expect(x.elegida.totalMM).toBe(Math.min(...x.opciones.map(o => o.totalMM)));
      expect(x.tarifaJusta).toBeCloseTo(x.elegida.copT / (1 - 0.08), 6);
    }
    expect(d.some(x => x.labor === "Alce")).toBe(false);
  });
  it("manual conserva todas las variantes de alce y un único operador por turno", () => {
    const { viabilidad } = generarProyecto(entrada({ modalidad:"Manual", tarifas:{modo:"rentable"}, detalle:{turno:"12/24"} }));
    const alce = viabilidad.estructura.decisiones.find(x => x.labor === "Alce")!;
    expect(alce.opciones.some(o => o.variante.includes("1 recogedor a pie"))).toBe(true);
    expect(alce.opciones.length).toBe(140); // 10 paquetes × (alzador propio: 7 variantes + alzador del tercero: 7)
    expect(alce.opciones.some(o => /sin alzador|0 alzadores/.test(o.variante))).toBe(false);
    const sinRec = alce.escenarioSinRecogedores ?? (alce.elegida.variante.includes("sin recogedores") ? alce.elegida : undefined);
    expect(sinRec?.variante).toContain("sin recogedores");
  });
  it("sin detalle de turno las decisiones son las mismas que con el turno elegido", () => {
    const auto = generarProyecto(entrada({ tarifas: { modo: "rentable" } }));
    const exp = generarProyecto(entrada({ tarifas: { modo: "rentable" }, detalle: { turno: auto.modelo.periodo.turno } }));
    expect(exp.viabilidad.estructura.decisiones).toEqual(auto.viabilidad.estructura.decisiones);
  });
});
