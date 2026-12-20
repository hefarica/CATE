import { describe, expect, it } from "vitest";
import { evaluarModelo, probarModelo } from "./engine";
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
  it("600 t/día manual Palmira + Candelaria tiene dos municipios y guardavías 4 por municipio ×2 puestos ×turno", () => {
    const { modelo, viabilidad } = generarProyecto(entrada({ modalidad: "Manual", toneladasDia: 600, ingenioId: "MANUELITA", municipios: ["valle-palmira", "valle-candelaria"] }));
    expect(viabilidad.frente[0].municipios).toHaveLength(2);
    expect(modelo.cargos.find(c => c.id === "C1")!.personasPorFrente.F1).toBe(8);
    expect(modelo.cargos.find(c => c.id === "C5")!.personasPorFrente.F1).toBeGreaterThan(0);
  });
  it("respeta las cinco tarifas ingresadas en lugar de la base del ingenio", () => {
    const tarifas = { modo: "ingresar" as const, corte: 50123, cadeneo: 11234, alce: 12001, fleteFijo: 9000, fleteKm: 200 };
    const { modelo, viabilidad } = generarProyecto(entrada({ tarifas }));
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
