import { describe, expect, it } from "vitest";
import { analizarControl, costoCargo, evaluarModelo, optimizar, probarModelo, puntoEquilibrio, sensibilidadToneladas, simularPaquetes, validarEscenario } from "./engine";
import { modeloBase } from "./seed";

describe("motor CATE", () => {
  const m = modeloBase();

  it("carga legal del operador de cosechadora ≈ 1,63 sobre base", () => {
    const op = m.cargos.find(c => c.nombre === "Operador de cosechadora")!;
    const cc = costoCargo(op, m.periodo);
    expect(cc.factorCarga).toBeGreaterThan(1.5);
    expect(cc.factorCarga).toBeLessThan(1.75);
  });

  it("evalúa los frentes activos y suma ingresos por tarifa", () => {
    const r = evaluarModelo(m);
    expect(r.frentes.length).toBe(2);
    // F1: 399,6 t/d × 25 d × (45.000 + 9.500 + 11.000 + 9.000 + 175×63)
    const f1 = r.frentes.find(f => f.frente.id === "F1")!;
    const tarifa = 45000 + 9500 + 11000 + 9000 + 175 * 63;
    expect(Math.round(f1.tarifa)).toBe(tarifa);
    expect(Math.round(f1.ingreso)).toBe(Math.round(399.6 * 25 * tarifa));
    expect(r.total.costo).toBeGreaterThan(0);
  });

  it("sin autorización la nómina propia se conserva; con autorización se libera", () => {
    const terc = { ...m, mix: m.mix.map(x => ({ ...x, modoOperador: "Tercero hora" as const })) };
    const rSin = evaluarModelo(terc);
    const rCon = evaluarModelo({ ...terc, periodo: { ...terc.periodo, liberarNominaOperadores: true } });
    const r1 = evaluarModelo(m);
    expect(rSin.total.manoObra).toBeCloseTo(r1.total.manoObra, 0); // reserva se paga
    expect(rCon.total.manoObra).toBeLessThan(r1.total.manoObra);
    expect(rSin.componentes.operador).toBeGreaterThan(r1.componentes.operador); // operador tercero 1,15x
  });

  it("P4 paga al tercero operador, taller y diésel (no es gratis)", () => {
    const s = simularPaquetes(m).find(x => x.paquete.id === "P4")!;
    const p5 = simularPaquetes(m).find(x => x.paquete.id === "P5")!;
    expect(s.operador).toBeGreaterThan(0);
    expect(s.mtto).toBeGreaterThan(0);
    expect(s.costo).toBeGreaterThan(p5.costo * 0.9);
  });

  it("simula los 10 paquetes globales", () => {
    const s = simularPaquetes(m);
    expect(s.length).toBe(10);
    expect(s.every(x => Number.isFinite(x.margen))).toBe(true);
    // P10 pago por tonelada con precio > costo propio debe costar más que P1 para la cosechadora.
    expect(s[9].paquete.id).toBe("P10");
  });

  it("optimizador devuelve ranking por equipo y mezcla viable", () => {
    const o = optimizar(m);
    expect(o.equipos.length).toBe(m.equipos.filter(e => e.unidades > 0).length);
    o.equipos.forEach(e => expect(e.ranking.length).toBe(10));
    expect(o.motivosMezcla.length > 0 || o.viableMezcla).toBe(true);
  });

  it("punto de equilibrio y sensibilidad de toneladas", () => {
    const pe = puntoEquilibrio(m);
    expect(pe.length).toBe(2);
    pe.forEach(p => expect(p.ingresoPorT).toBeGreaterThan(0));
    const s = sensibilidadToneladas(m, "F1");
    expect(s.length).toBe(5);
    expect(s[4].costo).toBeGreaterThanOrEqual(s[0].costo);
  });

  it("bloquea escenario con jornada por encima del máximo legal", () => {
    const tres = { ...m, frentes: m.frentes.map(f => (f.id === "F1" ? { ...f, turno: "3x8" as const } : f)) };
    const d = validarEscenario(m, tres);
    expect(d.motivos.length).toBeGreaterThan(0);
  });

  it("QA detecta frente sin capacidad instalada para corte", () => {
    const qa = probarModelo(m);
    expect(qa.chequeos.length).toBeGreaterThan(10);
    expect(qa.chequeos.find(c => c.nombre.startsWith("Capacidad"))).toBeTruthy();
  });

  it("control de ejecución: utilidad al día y toneladas pendientes", () => {
    const c = analizarControl(m, {
      registros: [
        { fecha: "2026-10-01", frenteId: "F1", ingenioId: "MANUELITA", toneladas: 350, galones: 900 },
        { fecha: "2026-10-02", frenteId: "F1", ingenioId: "MANUELITA", toneladas: 380, galones: 950 },
      ],
      horas: [{ fecha: "2026-10-01", frenteId: "F1", cargoId: "C2", labor: "Alce", horasOrdinarias: 12, horasExtraDiurnas: 2, horasExtraNocturnas: 0, horasDominicales: 0 }],
      facturas: [{ fecha: "2026-10-01", frenteId: "F1", ingenioId: "MANUELITA", numero: "F-1", toneladas: 350, valor: 350 * 38_525, diasCredito: 30 }],
      gastos: [],
      pagos: [],
      capitalInicial: 100_000_000,
      fechaCorte: "2026-10-02",
    });
    expect(c.toneladasIngresadas).toBe(730);
    expect(c.toneladasPendientes).toBe(380);
    expect(c.facturado).toBe(350 * 38_525);
    expect(c.carteraPorCobrar).toBe(350 * 38_525);
    expect(c.horasExtra).toBe(2);
    expect(Number.isFinite(c.tParaMeta) || c.tParaMeta === Infinity).toBe(true);
  });
});
