/**
 * Cierre del déficit de JUEVES 5 (libro CapacidadFrentes V11) con costo real del seed CATE 2026.
 * Reutiliza cicloTransporte, flotaRequerida, costoEquipo y tarifaLabor; no inventa precios.
 * Uso: npx tsx scripts/cierre_jueves5.ts  → /home/ubuntu/deliver/cierre_jueves5.json
 */
import fs from "fs";
import { cicloTransporte, flotaRequerida, PARAMS_TRANSPORTE } from "../shared/cate/plan";
import { costoEquipo } from "../shared/cate/engine";
import { PERIODO_BASE, INGENIOS_BASE, MIX_BASE, EQUIPOS_BASE } from "../shared/cate/seed";
import { tarifaLabor } from "../shared/cate/engine";
import type { Equipo, Frente, Periodo } from "../shared/cate/types";

const NUM = { frenteId: "F1", modoMaquina: "Propio", modoOperador: "Propio", modoMtto: "Propio", dieselIncluido: false, operadorPropioH: 21361, operadorTerceroH: 24150 } as any;
const baseEq: Equipo = EQUIPOS_BASE.find(e => e.id === "M1-F1")!;
void MIX_BASE;
const frente = (tDia: number): Frente => ({ id: "F1", nombre: "J", modalidad: "Manual", hectareas: 0, tDia, tHa: 0, ingenio: "INCAUCA", turno: "2x12", activo: true });
const per = (h: number): Periodo => ({ ...PERIODO_BASE, horasPorDia: h });
const COLA_LIBRO = 60;
const colaDefault = PARAMS_TRANSPORTE.minutosEsperaIngenio;

interface FrontLibro { id: string; h: string; km: number; cuota: number; tv: number; flotaDespues: number }
// Datos de la hoja JUEVES 5 del libro V11 (D, E, N) y flota tras reasignación (4→1:286 t).
const fronts: FrontLibro[] = [
  { id: "F1", h: "GENOVA", km: 31, cuota: 1500, tv: 53, flotaDespues: 3 },
  { id: "F2", h: "TABANERO", km: 37, cuota: 1400, tv: 53, flotaDespues: 4 },
  { id: "F3", h: "VERDUN", km: 41, cuota: 800, tv: 81, flotaDespues: 3 },
  { id: "F4", h: "HATO NUEVO", km: 50, cuota: 900, tv: 81, flotaDespues: 3 },
];
const ciclo = (km: number, tv: number, o: { cola?: number; horas?: number; viaje?: number } = {}) =>
  cicloTransporte({ km, toneladasPorViaje: o.viaje ?? tv, horasDisponiblesDia: o.horas ?? 22, minutosEsperaIngenio: o.cola ?? COLA_LIBRO,
    minutosPorKmVacio: 1.99, minutosPorKmCargado: 2.5 });

/* Costo por hora de una tractomula adicional bajo cada paquete (seed, operador propio 21.361 COP/h). */
function costoTractorH(paquete: string, tDia: number): number {
  const eq: Equipo = { ...baseEq, id: "M1-J5", frenteId: "F1", unidades: 1 };
  return costoEquipo(eq, NUM, paquete, per(22), frente(tDia)).totalH;
}
const OPCIONES = ["P1", "P2", "P3", "P5", "P6", "P8", "P9", "P10"] as const;
const NOMBRE: Record<string, string> = { P1: "Propio (máquina, operador, mtto, diésel propios)", P2: "Propio + operador tercero por hora", P3: "Propio + taller tercero por rutina",
  P5: "Alquiler todo incluido por hora", P6: "Alquiler + operador propio + mtto propio", P8: "Alquiler + operador por hora + mtto del alquilante", P9: "Canon mensual + operador y mtto propios", P10: "Pago por tonelada (todo incluido)" };

const tarifaRef = (km: number) => Object.fromEntries(INGENIOS_BASE.map(i => [i.id, tarifaLabor(i, "Transporte", "Manual", km)]));
const meta = PERIODO_BASE.metaMargen;

const res: any = { parametros: { colaMin: COLA_LIBRO, maniobraLargo: PARAMS_TRANSPORTE.minutosManiobraFrenteLargo, minKmVacio: 1.99, minKmCargado: 2.5, horas: 22, metaMargen: meta, precioOfertaT: baseEq.precioOfertaT }, frentes: [] as any[], palancas: [] as any[], costoHora: {} as any };
for (const o of OPCIONES) res.costoHora[o] = costoTractorH(o, 1500);

for (const f of fronts) {
  const c = ciclo(f.km, f.tv);
  const r = flotaRequerida(f.cuota, c, f.flotaDespues, 22, f.tv);
  const tH = c.toneladasEquipoDia / 22;
  const opciones = OPCIONES.map(o => {
    const costoT = o === "P10" ? baseEq.precioOfertaT : res.costoHora[o] / tH;
    return { opcion: o, nombre: NOMBRE[o], copT: costoT, conTarifa: Object.fromEntries(Object.entries(tarifaRef(f.km)).map(([k, v]) => [k, { margen: (v as number) > 0 ? 1 - costoT / (v as number) : null }])),
      cubrePorTM: c.toneladasEquipoDia };
  }).sort((a, b) => a.copT - b.copT);
  res.frentes.push({ ...f, cicloMin: c.cicloMin, viajesTM: c.viajesEquipoDia, tPorTM: c.toneladasEquipoDia, capacidad: r.capacidadTDia, deficit: r.deficitTDia, requeridas: r.equiposRequeridos,
    tHTM: tH, tarifas: tarifaRef(f.km), opciones, ingresoPorTonPerdida: tarifaRef(f.km).INCAUCA, costoDeficitDia: r.deficitTDia * tarifaRef(f.km).INCAUCA });
}

/* Palancas de ciclo (costo marginal de la tractomula P1 y P5) por frente receptor. */
for (const f of fronts) {
  const base = flotaRequerida(f.cuota, ciclo(f.km, f.tv), f.flotaDespues, 22, f.tv);
  const palancas = [
    { clave: "base", desc: "Base libro: cola 60 min, maniobra 45, 22 h, 53/81 t", r: base },
    { clave: "cola30", desc: "Reducir la cola en ingenio de 60 a 30 min", r: flotaRequerida(f.cuota, ciclo(f.km, f.tv, { cola: 30 }), f.flotaDespues, 22, f.tv) },
    { clave: "cola70", desc: "Cola 70 min (parámetro app: ESCENARIO)", r: flotaRequerida(f.cuota, ciclo(f.km, f.tv, { cola: 70 }), f.flotaDespues, 22, f.tv) },
    { clave: "h24", desc: "Horas disponibles 22 → 24 (sin varada)", r: flotaRequerida(f.cuota, ciclo(f.km, f.tv, { horas: 24 }), f.flotaDespues, 22, f.tv) },
    { clave: "h17", desc: "Horas netas 17 (ESCENARIO)", r: flotaRequerida(f.cuota, ciclo(f.km, f.tv, { horas: 17 }), f.flotaDespues, 22, f.tv) },
    { clave: "carga81", desc: f.tv === 53 ? "Carga útil 53 → 81 t/viaje (como VERDUN/HATO NUEVO)" : "Carga 81 t (ya es la del libro)", r: flotaRequerida(f.cuota, ciclo(f.km, f.tv, { viaje: 81 }), f.flotaDespues, 22, f.tv) },
  ].map(p => ({ ...p, deficit: p.r.deficitTDia, capacidad: p.r.capacidadTDia, recupera: base.deficitTDia - p.r.deficitTDia }));
  const tH81 = ciclo(f.km, 81, { viaje: 81 }).toneladasEquipoDia / 22;
  res.palancas.push({ frente: f.id, km: f.km, palancas, copTP1conCarga81: res.costoHora.P1 / tH81 });
}

/* Escenarios combinados de cierre: mezcla de palancas + tractomulas adicionales. */
const P = res.costoHora.P1, P5 = res.costoHora.P5;
const escenarios: any[] = [];
for (const f of fronts) {
  if (flotaRequerida(f.cuota, ciclo(f.km, f.tv), f.flotaDespues, 22, f.tv).deficitTDia <= 0) continue;
  const tar = tarifaRef(f.km).INCAUCA;
  const combos = [
    { nombre: "A · Cola 30 min + 24 h con la misma flota", c: ciclo(f.km, f.tv, { cola: 30, horas: 24 }), extra: 0 },
    { nombre: "B · Cola 30 min + carga 81 t, misma flota", c: ciclo(f.km, f.tv, { cola: 30, viaje: 81 }), extra: 0, viaje: 81 },
    { nombre: "G · Cola 30 min + carga 81 t, misma flota (tolerancia 5 t/día)", c: ciclo(f.km, f.tv, { cola: 30, viaje: 81 }), extra: 0, viaje: 81, tolerancia: 5 },
    { nombre: "C · Carga 81 t + tractomulas adicionales propias (P1)", c: ciclo(f.km, f.tv, { viaje: 81 }), extra: -1, viaje: 81 },
    { nombre: "D · Tractomulas adicionales propias (P1), misma carga", c: ciclo(f.km, f.tv), extra: -1 },
    { nombre: "E · Tractomulas adicionales alquiladas todo incluido (P5)", c: ciclo(f.km, f.tv), extra: -1, p5: true },
    { nombre: "F · Tractomulas terceras pagadas por tonelada (P10)", c: ciclo(f.km, f.tv), extra: -1, p10: true },
  ];
  for (const k of combos) {
    // Mínimo de tractomulas para cubrir la cuota con este ciclo.
    // Nota: flotaRequerida() autocalcula la flota cuando recibe 0; aquí se compara explícitamente.
    const falta = (n: number) => Math.max(0, f.cuota - n * k.c.toneladasEquipoDia);
    const tol = (k as any).tolerancia ?? 0;
    let tm = 0;
    while (falta(tm) > tol && tm < 40) tm++;
    const baseCap = Math.min(f.cuota, f.flotaDespues * ciclo(f.km, f.tv).toneladasEquipoDia);
    const capacidad = tm * k.c.toneladasEquipoDia;
    const nuevas = Math.max(0, tm - f.flotaDespues);
    const deficit = falta(tm);
    const tExtra = Math.min(capacidad, f.cuota) - baseCap;
    const costoExtra = k.p10 ? tExtra * baseEq.precioOfertaT : nuevas * ((k as any).p5 ? P5 : P) * 22;
    const ingreso = tExtra * tar;
    escenarios.push({ frente: f.id, km: f.km, escenario: k.nombre, tractomulas: tm, nuevas, deficit, toneladasRecuperadas: tExtra, costoExtraDia: costoExtra, costoPorTon: tExtra ? costoExtra / tExtra : 0,
      ingresoExtraDia: ingreso, margen: ingreso > 0 ? 1 - costoExtra / ingreso : null, tarifaRef: tar, cumpleMeta: ingreso > 0 ? 1 - costoExtra / ingreso >= meta : false });
  }
}
res.escenarios = escenarios;
res.periodo25 = escenarios.reduce((a, e) => a + (e.cumpleMeta ? 1 : 0), 0);

fs.writeFileSync("/home/ubuntu/deliver/cierre_jueves5.json", JSON.stringify(res, null, 1));
const f = (n: number) => Math.round(n).toLocaleString("es-CO");
console.log("costo/h:", res.costoHora);
for (const x of res.frentes) console.log(x.id, x.h, x.km, "ciclo", x.cicloMin.toFixed(1), "t/TM", x.tPorTM.toFixed(1), "cap", x.capacidad.toFixed(0), "def", x.deficit.toFixed(0), "req", x.requeridas.toFixed(2), "tarifa", x.tarifas.INCAUCA);
for (const p of res.palancas) console.log(p.frente, p.palancas.map((q: any) => `${q.clave}:${q.recupera.toFixed(0)}`).join(" "));
for (const e of escenarios) console.log(e.frente, e.escenario, "TM", e.tractomulas, "nuevas", e.nuevas, "def", e.deficit.toFixed(0), "t+", e.toneladasRecuperadas.toFixed(0), "costo/t", f(e.costoPorTon), "margen", e.margen == null ? "-" : (e.margen * 100).toFixed(1) + "%");
console.log("pmin", f(P), "p5", f(P5), "colaDefault", colaDefault);
