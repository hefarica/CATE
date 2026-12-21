/**
 * Simulación CATE: tarifa rentable por labor a 300/400/600 t/día y efecto de un tope de alce.
 * Uso: npx tsx scripts/simulacion_escenarios.ts [--json salida.json]
 * Salida: tablas Markdown en stdout (MM = millones COP; COP/t por labor).
 */
import { writeFileSync } from "node:fs";
import { evaluarModelo } from "../shared/cate/engine";
import { generarProyecto, type EntradaProyecto } from "../shared/cate/proyecto";
import type { Turno } from "../shared/cate/types";

const args = process.argv.slice(2);
const jsonIdx = args.indexOf("--json");
const jsonOut = jsonIdx >= 0 ? args[jsonIdx + 1] : undefined;

const base = (t: number, turno?: Turno): EntradaProyecto => ({
  nombre: `Frente mecanizado ${t} t/día`, modalidad: "Mecanizado", toneladasDia: t,
  ingenioId: "INCAUCA", municipios: ["cauca-miranda", "cauca-caloto"],
  tarifas: { modo: "rentable" }, metaMargen: 0.08, detalle: { turno, diasOperacion: 30, diasConCaña: 25 },
});
const mm = (x: number) => (x / 1e6).toFixed(1);
const cop = (x: number) => Math.round(x).toLocaleString("es-CO");

/** Margen con tarifas fijas del ingenio: ingreso = costo / (1−meta) − sobrecosto de un tope. */
function margenConTope(t: number, turno: Turno, topeAlce: number | undefined) {
  const { modelo, viabilidad } = generarProyecto({ ...base(t, turno), modalidad: "Manual" });
  const ton = viabilidad.kpis.toneladas;
  const req = viabilidad.estructura.tarifasRentables.find(f => f.labor === "Alce")!;
  const alce = topeAlce ?? req.tarifaRequerida;
  const ingreso = viabilidad.estructura.ingresoRequerido + (alce - req.tarifaRequerida) * ton;
  const costo = viabilidad.kpis.costo;
  return { margenPct: (ingreso - costo) / ingreso, margenMM: (ingreso - costo) / 1e6, alce, reqAlce: req.tarifaRequerida, ton };
}

/** Tarifa rentable de una labor si el alce queda topado: el hueco lo absorben las otras 3 proporcional a su costo. */
function reasignar(t: number, turno: Turno, cap: number) {
  const { viabilidad } = generarProyecto({ ...base(t, turno), modalidad: "Manual" });
  const filas = viabilidad.estructura.tarifasRentables;
  const alce = filas.find(f => f.labor === "Alce")!;
  const gap = (alce.tarifaRequerida - cap) * viabilidad.kpis.toneladas; // pesos que faltan
  const otras = filas.filter(f => f.labor !== "Alce");
  const totCosto = otras.reduce((s, f) => s + f.costoCOPt, 0);
  const out = otras.map(f => ({ ...f, tarifaConTope: Math.round(f.tarifaRequerida + gap / viabilidad.kpis.toneladas * f.costoCOPt / totCosto) }));
  const ingTope = filas.find(f => f.labor === "Alce")!.tarifaIngenio;
  const margenTopeMM = (viabilidad.estructura.ingresoRequerido + (cap - alce.tarifaRequerida) * viabilidad.kpis.toneladas - viabilidad.kpis.costo) / 1e6;
  return { filas, alce, out, gap, ingTope, margenTopeMM, ton: viabilidad.kpis.toneladas, ingresoReq: viabilidad.estructura.ingresoRequerido, costo: viabilidad.kpis.costo };
}

const out: any[] = [];
for (const t of [300, 400, 600]) {
  for (const turno of ["2x12", "3x8", "12/24"] as const) {
    const { viabilidad } = generarProyecto(base(t, turno));
    const e = viabilidad.estructura;
    const costoSinGuard = viabilidad.kpis.costo;
    const resumen = {
      tDia: t, turno,
      toneladas: viabilidad.kpis.toneladas, hectareas: viabilidad.kpis.hectareas,
      personas: viabilidad.kpis.personas, costoMM: viabilidad.kpis.costo / 1e6, copT: viabilidad.kpis.copT,
      margenPct: viabilidad.kpis.margenPct,
      veredicto: viabilidad.veredicto,
      operadores: e.operadores.map(o => ({ labor: o.labor, tipo: o.tipo, maquinas: o.maquinas, porEquipo: o.operadoresPorEquipo, operadores: o.operadores, activos: o.activosPorDia, horasMaquinaDia: o.horasMaquinaDia, capTDia: o.capacidadTDia, demanda: o.demandaTDia, cuello: o.cuello })),
      guardavias: e.guardavias.map(g => ({ elegido: g.elegido, jornal: g.jornal, costoMM: g.opciones.find(o => `${o.personas} guardavías ${o.proveedor}` === g.elegido)?.costoMM, opciones: g.opciones })),
      tarifas: e.tarifasRentables,
      decisiones: e.decisiones.map(d => ({ frente: d.frenteId, labor: d.labor, elegida: d.elegida.paqueteId, tarifa: d.tarifaJusta })),
      horasMaquinaPeriodo: e.operadores.reduce((s, o) => s + o.horasMaquinaPeriodo, 0),
    };
    out.push(resumen);
  }
}

// Tope de alce: escenarios con cap fijo del ingenio vs requerido, y cap como % del requerido.
const topes: any[] = [];
for (const t of [300, 400, 600]) {
  const r = reasignar(t, "12/24", 0);
  const capIngenio = r.ingTope;
  const caps = [capIngenio, Math.round(r.alce.tarifaRequerida * 0.75), Math.round(r.alce.tarifaRequerida * 0.5)];
  for (const cap of [...new Set(caps)]) {
    const re = reasignar(t, "12/24", cap);
    topes.push({
      tDia: t, cap, reqAlce: re.alce.tarifaRequerida, ingAlce: re.ingTope, gapMM: re.gap / 1e6,
      margenPctTopeMM: re.margenTopeMM, margenPctTope: re.margenTopeMM / ((re.ingresoReq + (cap - re.alce.tarifaRequerida) * re.ton) / 1e6),
      reasignadas: re.out.map(o => ({ labor: o.labor, req: o.tarifaRequerida, conTope: o.tarifaConTope, ingenio: o.tarifaIngenio })),
      margenSinTope: (re.ingresoReq - re.costo) / re.ingresoReq,
    });
  }
}

const L: string[] = [];
L.push("## Escenarios 300/400/600 t/día (Miranda + Caloto → INCAUCA, 30 días, 25 con caña)\n");
L.push("| t/día | Turno | Costo MM | COP/t | Ingreso req. MM | Margen | Personas | Operadores (activos) | Guardavías |");
L.push("|---|---|---:|---:|---:|---:|---:|---|---|");
for (const s of out) L.push(`| ${s.tDia} | ${s.turno} | ${s.costoMM.toFixed(1)} | ${cop(s.copT)} | ${mm((s.costoMM * 1e6) / (1 - 0.08))} | ${(s.margenPct * 100).toFixed(2)} % | ${s.personas} | ${s.operadores.reduce((a: number, o: any) => a + o.operadores, 0)} (${s.operadores.reduce((a: number, o: any) => a + o.activos, 0)}) | ${s.guardavias.map((g: any) => `${g.elegido} · ${cop(g.jornal)}`).join("; ")} |`);
L.push("\n## Tarifa rentable por labor en 12/24\n");
L.push("| t/día | Labor | Costo COP/t | Tarifa ingenio | Tarifa rentable | Diferencia |");
L.push("|---|---|---:|---:|---:|---:|");
for (const s of out.filter(s => s.turno === "12/24")) for (const f of s.tarifas) L.push(`| ${s.tDia} | ${f.labor} | ${cop(f.costoCOPt)} | ${cop(f.tarifaIngenio)} | ${cop(f.tarifaRequerida)} | ${cop(f.diferencia)} |`);
L.push("\n## Estructura de equipos y operadores en 12/24\n");
L.push("| t/día | Labor | Máquinas | Op/equipo | Operadores | Activos/día | h máquina/día | Capacidad t/día | Cuello |");
L.push("|---|---|---:|---:|---:|---:|---:|---:|---|");
for (const s of out.filter(s => s.turno === "12/24")) for (const o of s.operadores) L.push(`| ${s.tDia} | ${o.labor} (${o.tipo}) | ${o.maquinas} | ${o.porEquipo} | ${o.operadores} | ${o.activos} | ${o.horasMaquinaDia.toFixed(1)} | ${Math.round(o.capTDia)} | ${o.cuello ? "SÍ" : "no"} |`);
L.push("\n## Alce manual en rotación 12/24 · dos turnos activos y tres grupos\n");
L.push("| t/día | Alzadoras | Alzadores C2 por turno | Recogedores C16 por turno | Paquete | Tarifa justa COP/t |");
L.push("|---|---:|---:|---:|---|---:|");
for (const t of [300,400,600]) {
  const { viabilidad } = generarProyecto({ ...base(t,"12/24"), modalidad:"Manual" });
  const d = viabilidad.estructura.decisiones.find(d => d.labor === "Alce")!;
  L.push(`| ${t} | ${d.equipos} | ${d.equipos} | ${d.equipos * (d.elegida.recog ?? 0)} | ${d.elegida.paqueteId} | ${cop(d.tarifaJusta)} |`);
}
L.push("\n## Tope de alce (manual, turno 12/24)\n");
L.push("| t/día | Tope alce COP/t | Alce requerido | Brecha MM | Margen solo con tope | Margen con reasignación | Reasignación a las otras 3 labores |");
L.push("|---|---:|---:|---:|---:|---:|---|");
for (const x of topes) L.push(`| ${x.tDia} | ${cop(x.cap)}${x.cap === x.ingAlce ? " (ingenio)" : ""} | ${cop(x.reqAlce)} | ${x.gapMM.toFixed(1)} | ${(x.margenPctTope * 100).toFixed(2)} % | 8.00 % | ${x.reasignadas.map((o: any) => `${o.labor} ${cop(o.req)}→${cop(o.conTope)} (ing. ${cop(o.ingenio)})`).join("; ")} |`);
console.log(L.join("\n"));
if (jsonOut) writeFileSync(jsonOut, JSON.stringify({ escenarios: out, topes }, null, 1));
