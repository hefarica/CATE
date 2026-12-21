import { calcular13 } from "@shared/cate/diseno13";
import { aCRM13 } from "@shared/cate/puente13";
import * as XLSX from "xlsx";
import { modeloBase } from "@shared/cate/seed";
import { PAQUETES } from "@shared/cate/paquetes";
import { eqPaquete, evaluarModelo } from "@shared/cate/engine";
import type {
  Cargo, Equipo, Factura, Frente, Gasto, Ingenio, Labor, MixEquipo, ModeloInput,
  Pago, Periodo, RegistroDiario, RegistroHoras,
} from "@shared/cate/types";

export const HOJAS_IMPORTACION = [
  "Periodo", "Frentes", "Ingenios", "Distancias", "Cargos", "Equipos", "Mix",
  "Registros", "Horas", "Facturas", "Gastos", "Pagos",
] as const;
export type HojaImportacion = (typeof HOJAS_IMPORTACION)[number];

/** Etiquetas de la plantilla. Los porcentajes se expresan en fracción (8 % = 0.08). */
export const ETIQUETAS_PERIODO: Record<string, keyof Periodo> = {
  "Nombre del periodo": "nombre",
  "Días de operación": "diasOperacion",
  "Días pagados": "diasPagados",
  "Días con caña": "diasConCaña",
  "Horas por turno": "horasPorDia",
  "Turno": "turno",
  "SMMLV (COP)": "smmlv",
  "Auxilio de transporte (COP)": "auxilioTransporte",
  "Jornada máxima semanal (h)": "jornadaMaxSemanal",
  "Horas ordinarias por mes (h)": "horasOrdinariasMes",
  "Horas del canon por mes (h)": "horasMesCanon",
  "Semanas por mes": "semanasMes",
  "Quincenas por mes": "quincenasMes",
  "Factor de uso": "factorUso",
  "Disponibilidad mecánica": "disponibilidadMecanica",
  "Eficiencia operacional": "eficienciaOperacional",
  "Gastos generales (%)": "ggPct",
  "Porcentaje de días dominicales/festivos": "pctDominicalFestivo",
  "Recargo nocturno": "recargoNocturno",
  "Hora extra diurna": "horaExtraDiurna",
  "Hora extra nocturna": "horaExtraNocturna",
  "Recargo dominical/festivo": "dominicalFestivo",
  "Recargo nocturno dominical": "nocturnoDominical",
  "Máximo de horas extra por día (h)": "maxHorasExtraDia",
  "Máximo de horas extra por semana (h)": "maxHorasExtraSemana",
  "Salud (%)": "saludPct",
  "Pensión (%)": "pensionPct",
  "ARL (%)": "arlPct",
  "Caja de compensación (%)": "cajaPct",
  "ICBF (%)": "icbfPct",
  "SENA (%)": "senaPct",
  "Cesantías (%)": "cesantiasPct",
  "Intereses de cesantías (%)": "interesesCesantiasPct",
  "Prima (%)": "primaPct",
  "Vacaciones (%)": "vacacionesPct",
  "Dotación (%)": "dotacionPct",
  "Dotación mensual (COP)": "dotacionMensual",
  "Rentabilidad mínima": "metaMargen",
  "Cobertura mínima de componentes": "coberturaMin",
  "Horas de técnico PM (h)": "horasTecnicoPM",
  "Horas de correctivo (h)": "horasCorrectivo",
  "Camioneta taller por mes (COP)": "camionetaTallerMes",
  "Precio de hora de técnico tercero (COP/h)": "precioHoraTecnicoTercero",
  "Precio de rutina tercero (COP)": "precioRutinaTercero",
  "Llantas anuales (%)": "llantasPctAnual",
  "Seguro administrativo anual (%)": "seguroAdminPctAnual",
  "Velocidad promedio (km/h)": "velKmh",
  "Toneladas por viaje": "tViaje",
  "Liberar nómina de operadores": "liberarNominaOperadores",
  "Horas de carga y descarga": "tCargaDescarga",
};
const LABELS = new Map(Object.entries(ETIQUETAS_PERIODO).map(([label, key]) => [normalizar(label), key]));

export const COLUMNAS: Record<Exclude<HojaImportacion, "Periodo">, string[]> = {
  Frentes: ["id", "nombre", "modalidad", "activo", "hectareas", "tDia", "tHa", "ingenio", "turno"],
  Ingenios: ["id", "nombre", "corteManual", "corteMecanico", "cadeneoManual", "cadeneoMecanico", "alce", "fleteFijo", "fleteKm", "pagoCaña"],
  Distancias: ["frenteId", "ingenioId", "km"],
  Cargos: ["id", "nombre", "labor", "salarioBase", "auxilio", "propietario", "recargoTercero", ...modeloBase().frentes.map(f => `personas_${f.id}`)],
  Equipos: ["id", "frenteId", "tipo", "labor", "unidades", "rendTH", "costoPropioH", "alquilerH", "canonMes", "precioOfertaT", "diarioGalH", "precioGal", "pmH", "correctivoH", "mttoTerceroH", "llantasPct", "valorEquipo", "paquete", "modoMaquina", "modoOperador", "modoMtto", "dieselIncluido"],
  Mix: ["equipoId", "operadorPropioH", "operadorTerceroH", "paquete", "modoMaquina", "modoOperador", "modoMtto", "dieselIncluido"],
  Registros: ["fecha", "frenteId", "ingenioId", "toneladas", "galones"],
  Horas: ["fecha", "frenteId", "cargoId", "equipoId", "labor", "horasOrdinarias", "horasExtraDiurnas", "horasExtraNocturnas", "horasDominicales"],
  Facturas: ["fecha", "frenteId", "ingenioId", "numero", "toneladas", "valor", "diasCredito"],
  Gastos: ["fecha", "categoria", "frenteId", "labor", "proveedor", "descripcion", "valor"],
  Pagos: ["fecha", "tipo", "contraparte", "concepto", "valor"],
};
const REQUERIDAS: Record<Exclude<HojaImportacion, "Periodo">, string[]> = {
  Frentes: ["id", "nombre", "modalidad", "activo", "hectareas", "tDia", "tHa", "ingenio", "turno"],
  Ingenios: COLUMNAS.Ingenios,
  Distancias: COLUMNAS.Distancias,
  Cargos: ["id", "nombre", "labor", "salarioBase", "propietario"],
  Equipos: ["id", "frenteId", "tipo", "labor", "unidades", "rendTH", "costoPropioH", "alquilerH", "canonMes", "precioOfertaT", "diarioGalH", "precioGal", "pmH", "correctivoH", "mttoTerceroH", "llantasPct", "valorEquipo"],
  Mix: ["equipoId", "operadorPropioH", "operadorTerceroH"],
  Registros: ["fecha", "frenteId", "ingenioId", "toneladas"],
  Horas: ["fecha", "frenteId", "cargoId", "labor", "horasOrdinarias"],
  Facturas: ["fecha", "frenteId", "ingenioId", "numero", "toneladas", "valor"],
  Gastos: ["fecha", "categoria", "frenteId", "valor"],
  Pagos: ["fecha", "tipo", "contraparte", "valor"],
};

export interface TablasImportacion {
  registros: RegistroDiario[];
  horas: RegistroHoras[];
  facturas: Factura[];
  gastos: Gasto[];
  pagos: Pago[];
}
export interface FilaError { hoja: string; fila: number; mensaje: string }
export interface ImportacionExcel {
  hojas: { nombre: string; filas: number }[];
  modelo: ModeloInput;
  tablas: TablasImportacion;
  errores: FilaError[];
  advertencias: string[];
}
type Fila = Record<string, unknown>;
const vacio = (v: unknown) => v === undefined || v === null || (typeof v === "string" && !v.trim());
export function normalizar(v: unknown): string {
  return String(v ?? "").trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ");
}
const clave = (v: string) => normalizar(v).replace(/[ _-]/g, "");
function enumDe<T extends string>(v: unknown, valores: readonly T[]): T | undefined {
  const n = normalizar(v);
  return valores.find(x => normalizar(x) === n || clave(x) === clave(n));
}
function boolDe(v: unknown, predeterminado?: boolean): boolean | undefined {
  if (vacio(v)) return predeterminado;
  if (typeof v === "boolean") return v;
  if (typeof v === "number" && (v === 0 || v === 1)) return v === 1;
  const n = normalizar(v);
  if (["true", "si", "1", "activo", "propio", "incluido"].includes(n)) return true;
  if (["false", "no", "0", "inactivo", "tercero", "no incluido"].includes(n)) return false;
  return undefined;
}
export function normalizarFecha(v: unknown): string | undefined {
  if (typeof v === "number" && Number.isFinite(v)) {
    const fecha = XLSX.SSF.parse_date_code(v);
    if (!fecha) return undefined;
    return `${String(fecha.y).padStart(4, "0")}-${String(fecha.m).padStart(2, "0")}-${String(fecha.d).padStart(2, "0")}`;
  }
  const s = String(v ?? "").trim();
  const m = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/) || s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (!m) return undefined;
  const [year, month, day] = /^\d{4}/.test(s) ? [m[1], m[2], m[3]] : [m[3], m[2], m[1]];
  const iso = `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  const fecha = new Date(`${iso}T00:00:00Z`);
  if (!Number.isFinite(fecha.getTime()) || fecha.toISOString().slice(0, 10) !== iso) return undefined;
  return iso;
}

const LABORES = ["Corte manual", "Corte mecanico", "Alce", "Cadeneo", "Transporte", "Todas", "Mantenimiento"] as const;
const LABOR_ES: Record<string, Labor> = {
  "corte manual": "Corte manual", "corte mecanico": "Corte mecanico", "corte mecanizada": "Corte mecanico",
  "corte": "Corte manual", alce: "Alce", cadeneo: "Cadeneo", transporte: "Transporte", todas: "Todas", mantenimiento: "Mantenimiento",
};
function leerEnum<T extends string>(fila: Fila, campo: string, valores: readonly T[], e: string[], etiqueta?: Record<string, T>, predeterminado?: T): T | undefined {
  const raw = fila[normalizar(campo)];
  if (vacio(raw)) { if (predeterminado === undefined) e.push(`Falta ${campo}`); return predeterminado; }
  const value = etiqueta?.[normalizar(raw)] ?? enumDe(raw, valores);
  if (!value) { e.push(`${campo} inválido: «${String(raw)}». Usa ${valores.join(", ")}`); return undefined; }
  return value;
}
function leerNum(fila: Fila, campo: string, e: string[], requerido = true, predeterminado = 0): number | undefined {
  const raw = fila[normalizar(campo)];
  if (vacio(raw)) { if (requerido) e.push(`Falta ${campo}`); return requerido ? undefined : predeterminado; }
  const texto = String(raw).trim().replace(/\s/g, "");
  const normalizado = texto.includes(",") ? texto.replace(/\./g, "").replace(",", ".") : texto;
  const value = typeof raw === "number" ? raw : Number(normalizado);
  if (!Number.isFinite(value) || value < 0) { e.push(`${campo} debe ser un número no negativo`); return undefined; }
  return value;
}
function leerTexto(fila: Fila, campo: string, e: string[], requerido = true): string | undefined {
  if (vacio(fila[normalizar(campo)])) { if (requerido) e.push(`Falta ${campo}`); return undefined; }
  return String(fila[normalizar(campo)]).trim();
}
function leerBool(fila: Fila, campo: string, e: string[], predeterminado?: boolean): boolean | undefined {
  const value = boolDe(fila[normalizar(campo)], predeterminado);
  if (value === undefined) e.push(`${campo} debe ser sí/no`);
  return value;
}
function leerPaquete(fila: Fila, e: string[]): string | undefined {
  if (vacio(fila.paquete)) return undefined;
  const value = String(fila.paquete).toUpperCase().trim();
  if (!PAQUETES.some(p => p.id === value)) { e.push("paquete debe ser P1 a P10"); return undefined; }
  return value;
}

/** Genera la plantilla maestra con datos base y una cabecera por cada tabla de control. */
export function crearPlantillaExcel(modelo: ModeloInput = modeloBase()): XLSX.WorkBook {
  const libro = XLSX.utils.book_new();
  const ancho = (filas: unknown[][], minimo = 18) => filas[0]?.map((_, i) => ({ wch: Math.max(minimo, ...filas.map(r => String(r[i] ?? "").length + 2)) }));
  const periodo = Object.entries(ETIQUETAS_PERIODO).map(([etiqueta, key]) => [etiqueta, modelo.periodo[key]]);
  const p = XLSX.utils.aoa_to_sheet([["clave", "valor"], ...periodo]);
  p["!cols"] = ancho(p["!ref"] ? [["clave", "valor"], ...periodo] : [], 36);
  XLSX.utils.book_append_sheet(libro, p, "Periodo");
  const maestros: Record<Exclude<HojaImportacion, "Periodo">, unknown[][]> = {
    Frentes: [COLUMNAS.Frentes, ...modelo.frentes.map(f => COLUMNAS.Frentes.map(k => f[k as keyof Frente]))],
    Ingenios: [COLUMNAS.Ingenios, ...modelo.ingenios.map(i => COLUMNAS.Ingenios.map(k => i[k as keyof Ingenio]))],
    Distancias: [COLUMNAS.Distancias, ...modelo.distancias.map(d => [d.frenteId, d.ingenioId, d.km])],
    Cargos: [[...COLUMNAS.Cargos.slice(0, 7), ...modelo.frentes.map(f => "personas_" + f.id)], ...modelo.cargos.map(c => [
      c.id, c.nombre, c.labor, c.salarioBase, c.auxilio, c.propietario, c.recargoTercero,
      ...modelo.frentes.map(f => c.personasPorFrente[f.id] ?? 0),
    ])],
    Equipos: [COLUMNAS.Equipos, ...modelo.equipos.map(e => {
      const m = modelo.mix.find(x => x.equipoId === e.id);
      return [...COLUMNAS.Equipos.slice(0, 17).map(k => e[k as keyof Equipo]), eqPaquete(modelo, e, m),
        m?.modoMaquina ?? "Propio", m?.modoOperador ?? "Propio", m?.modoMtto ?? "Propio", m?.dieselIncluido ?? false];
    })],
    Mix: [COLUMNAS.Mix, ...modelo.mix.map(m => [
      m.equipoId, m.operadorPropioH, m.operadorTerceroH, eqPaquete(modelo, modelo.equipos.find(e => e.id === m.equipoId)!, m),
      m.modoMaquina, m.modoOperador, m.modoMtto, m.dieselIncluido,
    ])],
    Registros: [COLUMNAS.Registros], Horas: [COLUMNAS.Horas], Facturas: [COLUMNAS.Facturas],
    Gastos: [COLUMNAS.Gastos], Pagos: [COLUMNAS.Pagos],
  };
  for (const nombre of Object.keys(maestros) as (keyof typeof maestros)[]) {
    const datos = maestros[nombre];
    const hoja = XLSX.utils.aoa_to_sheet(datos);
    hoja["!cols"] = ancho(datos);
    if (maestros[nombre].length > 1) hoja["!autofilter"] = { ref: XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: datos.length - 1, c: datos[0].length - 1 } }) };
    XLSX.utils.book_append_sheet(libro, hoja, nombre);
  }
  if(modelo.proyecto13?.entrada) {
    const fuente = JSON.stringify({entrada:modelo.proyecto13.entrada,datos14:modelo.proyecto13.datos14});
    const partes = fuente.match(/[\s\S]{1,11000}/gu) || [];
    const hoja = XLSX.utils.aoa_to_sheet([["Orden","Diseño original por fragmentos JSON. Conservar esta hoja."], ...partes.map((v,i)=>[i+1,v])]);
    hoja["!cols"]=[{wch:14},{wch:65}];
    XLSX.utils.book_append_sheet(libro,hoja,"Diseño CATE");
  }
  return libro;
}

export function descargarPlantillaExcel(modelo: ModeloInput = modeloBase()): void {
  const bytes = XLSX.write(crearPlantillaExcel(modelo), { type: "array", bookType: "xlsx", compression: true });
  const url = URL.createObjectURL(new Blob([bytes], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = "CATE-plantilla-maestra.xlsx";
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Lector reutilizable en navegador y en scripts Node para validar la plantilla. */
export function leerLibroExcel(buffer: ArrayBuffer | Uint8Array): XLSX.WorkBook {
  return XLSX.read(buffer, { type: "array", cellDates: false });
}

/** Maestros actualizan/agregan filas; movimientos se agregan al aplicar (upsert sin id). */
export function parseImportacionExcel(libro: XLSX.WorkBook, actual: ModeloInput): ImportacionExcel {
  const modelo: ModeloInput = {
    ...actual,
    periodo: { ...actual.periodo },
    frentes: actual.frentes.map(f => ({ ...f })),
    ingenios: actual.ingenios.map(i => ({ ...i })),
    distancias: actual.distancias.map(d => ({ ...d })),
    cargos: actual.cargos.map(c => ({ ...c, personasPorFrente: { ...c.personasPorFrente } })),
    equipos: actual.equipos.map(e => ({ ...e })),
    mix: actual.mix.map(m => ({ ...m })),
  };
  const errores: FilaError[] = [];
  const advertencias: string[] = [];
  const tablas: TablasImportacion = { registros: [], horas: [], facturas: [], gastos: [], pagos: [] };
  const sheets = HOJAS_IMPORTACION.filter(nombre => libro.Sheets[nombre]);
  if (!sheets.length) throw new Error("El archivo no contiene hojas reconocibles. Descarga la plantilla CATE.");
  const hojas = sheets.map(nombre => {
    const datos = XLSX.utils.sheet_to_json<unknown[]>(libro.Sheets[nombre], { header: 1, blankrows: false, defval: "", raw: true });
    return { nombre, filas: Math.max(0, datos.length - 1) };
  });
  const filasDe = (nombre: HojaImportacion): { fila: number; datos: Fila }[] => {
    const sheet = libro.Sheets[nombre];
    if (!sheet) return [];
    const data = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, blankrows: false, defval: "", raw: true });
    const headers = (data[0] ?? []).map(normalizar);
    return data.slice(1).flatMap((values, index) => {
      if (!values.some(v => !vacio(v))) return [];
      const datos: Fila = {};
      headers.forEach((h, col) => {
        if (h) {
          datos[h] = values[col];
          const original = String(data[0][col] ?? "").trim();
          if (original) datos[original] = values[col];
        }
      });
      return [{ fila: index + 2, datos }];
    });
  };
  const lote = (hoja: Exclude<HojaImportacion, "Periodo">, fn: (fila: Fila, errores: string[]) => void) => {
    if (!libro.Sheets[hoja]) return;
    const filas = filasDe(hoja);
    if (!filas.length) return;
    const headers = XLSX.utils.sheet_to_json<unknown[]>(libro.Sheets[hoja], { header: 1, defval: "", raw: true })[0]?.map(normalizar) ?? [];
    const faltan = REQUERIDAS[hoja].filter(c => !headers.includes(normalizar(c)));
    if (faltan.length) errores.push({ hoja, fila: 1, mensaje: `Faltan columnas: ${faltan.join(", ")}` });
    else for (const { fila, datos } of filas) {
      const filaErrores: string[] = [];
      try { fn(datos, filaErrores); } catch { filaErrores.push("La fila contiene un valor que no se puede procesar"); }
      errores.push(...filaErrores.map(mensaje => ({ hoja, fila, mensaje })));
    }
  };
  if (libro.Sheets.Periodo) {
    const filas = filasDe("Periodo");
    const headers = XLSX.utils.sheet_to_json<unknown[]>(libro.Sheets.Periodo, { header: 1, defval: "", raw: true })[0]?.map(normalizar) ?? [];
    if (!headers.includes("valor") || !headers.some(h => ["clave", "campo", "etiqueta"].includes(h))) errores.push({ hoja: "Periodo", fila: 1, mensaje: "Cabeceras requeridas: clave | valor" });
    const keys = Object.values(ETIQUETAS_PERIODO);
    for (const { fila, datos } of filas) {
      const raw = datos.clave ?? datos.campo ?? datos.etiqueta;
      const key = LABELS.get(normalizar(raw)) ?? keys.find(k => normalizar(k) === normalizar(raw));
      if (!key) { errores.push({ hoja: "Periodo", fila, mensaje: `Etiqueta desconocida: «${String(raw ?? "")}». Revisa la plantilla.` }); continue; }
      const e: string[] = [];
      const filaValor: Fila = { valor: datos.valor };
      if (key === "nombre") {
        const v = leerTexto(filaValor, "valor", e);
        if (v !== undefined) modelo.periodo.nombre = v;
      } else if (key === "liberarNominaOperadores") {
        modelo.periodo.liberarNominaOperadores = leerBool(filaValor, "valor", e, false);
      } else if (key === "turno") {
        const v = leerEnum(filaValor, "valor", ["2x12", "3x8", "12/24"] as const, e);
        if (v) modelo.periodo.turno = v;
      } else {
        const v = leerNum(filaValor, "valor", e);
        if (v !== undefined) (modelo.periodo as unknown as Record<keyof Periodo, string | number>)[key] = v;
      }
      errores.push(...e.map(mensaje => ({ hoja: "Periodo", fila, mensaje })));
    }
  }
  const filasMaster = {
    Frentes: filasDe("Frentes"), Ingenios: filasDe("Ingenios"), Cargos: filasDe("Cargos"), Equipos: filasDe("Equipos"),
  };
  const frenteIds = new Set([...modelo.frentes.map(f => f.id), ...filasMaster.Frentes.map(f => String(f.datos.id ?? "").trim()).filter(Boolean)]);
  const ingIds = new Set([...modelo.ingenios.map(i => i.id), ...filasMaster.Ingenios.map(i => String(i.datos.id ?? "").trim()).filter(Boolean)]);
  const cargoIds = new Set([...modelo.cargos.map(c => c.id), ...filasMaster.Cargos.map(c => String(c.datos.id ?? "").trim()).filter(Boolean)]);
  const equipoIds = new Set([...modelo.equipos.map(e => e.id), ...filasMaster.Equipos.map(e => String(e.datos.id ?? "").trim()).filter(Boolean)]);
  for (const [hoja, filas] of Object.entries(filasMaster) as [keyof typeof filasMaster, { fila: number; datos: Fila }[]][]) {
    const vistos = new Set<string>();
    for (const { fila, datos } of filas) {
      const id = String(datos.id ?? "").trim();
      if (!id) { errores.push({ hoja, fila, mensaje: "Falta id" }); continue; }
      if (vistos.has(id)) errores.push({ hoja, fila, mensaje: `id duplicado: ${id}` });
      vistos.add(id);
      const columnasPersonas = [...new Set(Object.keys(datos).filter(c => c.startsWith("personas_")).map(normalizar))];
      for (const c of columnasPersonas) {
        const fid = [...frenteIds].find(k => normalizar("personas_" + k) === c) ?? c.slice(9);
              if (!frenteIds.has(fid)) errores.push({ hoja, fila, mensaje: `Frente inexistente en columna personas_${fid}` });
      }
    }
  }
  const ingNombres = new Set([...modelo.ingenios.map(i => i.nombre), ...filasMaster.Ingenios.map(i => String(i.datos.nombre ?? "").trim()).filter(Boolean)]);
  lote("Frentes", (datos, e) => {
    const id = leerTexto(datos, "id", e)!;
    const f: Partial<Frente> = { id,
      nombre: leerTexto(datos, "nombre", e), modalidad: leerEnum(datos, "modalidad", ["Manual", "Mecanizado", "Inactivo"] as const, e),
      activo: leerBool(datos, "activo", e, true), hectareas: leerNum(datos, "hectareas", e), tDia: leerNum(datos, "tDia", e),
      tHa: leerNum(datos, "tHa", e), ingenio: leerTexto(datos, "ingenio", e), turno: leerEnum(datos, "turno", ["2x12", "3x8", "12/24"] as const, e),
    };
    if (f.ingenio && !ingNombres.has(f.ingenio)) e.push(`Ingenio inexistente: ${f.ingenio}`);
    if (!e.length) {
      const pos = modelo.frentes.findIndex(x => x.id === id);
      if (pos >= 0) modelo.frentes[pos] = { ...modelo.frentes[pos], ...f } as Frente;
      else modelo.frentes.push(f as Frente);
    }
  });
  lote("Ingenios", (datos, e) => {
    const id = leerTexto(datos, "id", e)!;
    const i: Partial<Ingenio> = { id,
      nombre: leerTexto(datos, "nombre", e),
      corteManual: leerNum(datos, "corteManual", e), corteMecanico: leerNum(datos, "corteMecanico", e),
      cadeneoManual: leerNum(datos, "cadeneoManual", e), cadeneoMecanico: leerNum(datos, "cadeneoMecanico", e),
      alce: leerNum(datos, "alce", e), fleteFijo: leerNum(datos, "fleteFijo", e), fleteKm: leerNum(datos, "fleteKm", e), pagoCaña: leerNum(datos, "pagoCaña", e),
    };
    if (!e.length) {
      const pos = modelo.ingenios.findIndex(x => x.id === id);
      if (pos >= 0) modelo.ingenios[pos] = { ...modelo.ingenios[pos], ...i } as Ingenio;
      else modelo.ingenios.push(i as Ingenio);
    }
  });
  const distanciasVistas = new Set<string>();
  lote("Distancias", (datos, e) => {
    const frenteId = leerTexto(datos, "frenteId", e)!;
    const ingenioId = leerTexto(datos, "ingenioId", e)!;
    const km = leerNum(datos, "km", e)!;
    if (!frenteIds.has(frenteId)) e.push(`Frente inexistente: ${frenteId}`);
    if (!ingIds.has(ingenioId)) e.push(`Ingenio inexistente: ${ingenioId}`);
    const k = `${frenteId}|${ingenioId}`;
    if (distanciasVistas.has(k)) e.push(`Distancia duplicada: ${frenteId} → ${ingenioId}`);
    distanciasVistas.add(k);
    if (!e.length) {
      const pos = modelo.distancias.findIndex(d => d.frenteId === frenteId && d.ingenioId === ingenioId);
      if (pos >= 0) modelo.distancias[pos] = { frenteId, ingenioId, km };
      else modelo.distancias.push({ frenteId, ingenioId, km });
    }
  });
  lote("Cargos", (datos, e) => {
    const id = leerTexto(datos, "id", e)!;
    const personas: Record<string, number> = {};
    const cargoActual = modelo.cargos.find(c => c.id === id);
    for (const fid of frenteIds) {
      const campo = `personas_${fid}`;
      if (!vacio(datos[normalizar(campo)])) {
        const n = leerNum({ [normalizar(campo)]: datos[normalizar(campo)] }, normalizar(campo), e);
        if (n !== undefined) personas[fid] = n;
      }
    }
    const c: Partial<Cargo> = { id,
      nombre: leerTexto(datos, "nombre", e), labor: leerEnum(datos, "labor", LABORES, e, LABOR_ES),
      salarioBase: leerNum(datos, "salarioBase", e), auxilio: leerBool(datos, "auxilio", e, true),
      propietario: leerEnum(datos, "propietario", ["Propio", "Tercero"] as const, e), recargoTercero: leerNum(datos, "recargoTercero", e, false, 0),
      personasPorFrente: personas,
      ...((!vacio(datos.esguardavia) || cargoActual?.esGuardavia !== undefined) ? { esGuardavia: !vacio(datos.esguardavia) ? boolDe(datos.esguardavia) ?? false : cargoActual!.esGuardavia } : {}),
    };
    if (!e.length) {
      const pos = modelo.cargos.findIndex(x => x.id === id);
      if (pos >= 0) modelo.cargos[pos] = { ...modelo.cargos[pos], ...c, personasPorFrente: { ...modelo.cargos[pos].personasPorFrente, ...personas } } as Cargo;
      else modelo.cargos.push(c as Cargo);
    }
  });
  const modos = (datos: Fila, paquete: ReturnType<typeof PAQUETES.find>, e: string[], actual?: MixEquipo) => ({
    modoMaquina: leerEnum(datos, "modoMaquina", ["Propio", "Alquiler", "Canon", "Pago por t"] as const, e, paquete ? { x: paquete.maquina } : undefined, paquete?.maquina ?? actual?.modoMaquina),
    modoOperador: leerEnum(datos, "modoOperador", ["Propio", "Tercero incluido", "Tercero hora"] as const, e, paquete ? { x: paquete.operador } : undefined, paquete?.operador ?? actual?.modoOperador),
    modoMtto: leerEnum(datos, "modoMtto", ["Propio", "Tercero alquilante", "Tercero rutina"] as const, e, paquete ? { x: paquete.mtto } : undefined, paquete?.mtto ?? actual?.modoMtto),
    dieselIncluido: leerBool(datos, "dieselIncluido", e, paquete?.dieselIncluido ?? actual?.dieselIncluido ?? false),
  });
  lote("Equipos", (datos, e) => {
    const id = leerTexto(datos, "id", e)!;
    const frenteId = leerTexto(datos, "frenteId", e)!;
    if (!frenteIds.has(frenteId)) e.push(`Frente inexistente: ${frenteId}`);
    const campos: (keyof Equipo)[] = ["unidades", "rendTH", "costoPropioH", "alquilerH", "canonMes", "precioOfertaT", "diarioGalH", "precioGal", "pmH", "correctivoH", "mttoTerceroH", "llantasPct", "valorEquipo"];
    const eq: Partial<Equipo> = { id, frenteId, tipo: leerTexto(datos, "tipo", e), labor: leerEnum(datos, "labor", LABORES, e, LABOR_ES) };
    const actual = modelo.mix.find(m => m.equipoId === id);
    for (const campo of campos) (eq as Record<string, number | undefined>)[campo] = leerNum(datos, campo, e);
    const paq = leerPaquete(datos, e);
    const m = modos(datos, PAQUETES.find(p => p.id === paq), e, actual);
    if (!e.length) {
      const pos = modelo.equipos.findIndex(x => x.id === id);
      if (pos >= 0) modelo.equipos[pos] = { ...modelo.equipos[pos], ...eq } as Equipo;
      else modelo.equipos.push(eq as Equipo);
      const mix: MixEquipo = { ...m, equipoId: id, modoMaquina: m.modoMaquina!, modoOperador: m.modoOperador!, modoMtto: m.modoMtto!, dieselIncluido: m.dieselIncluido!, operadorPropioH: actual?.operadorPropioH ?? 0, operadorTerceroH: actual?.operadorTerceroH ?? 0 };
      const mi = modelo.mix.findIndex(x => x.equipoId === id);
      if (mi >= 0) Object.assign(modelo.mix[mi], mix);
      else modelo.mix.push(mix);
    }
  });
  const mixVistos = new Set<string>();
  lote("Mix", (datos, e) => {
    const equipoId = leerTexto(datos, "equipoId", e)!;
    if (!equipoIds.has(equipoId)) e.push(`Equipo inexistente: ${equipoId}`);
    if (mixVistos.has(equipoId)) e.push(`Mix duplicado: ${equipoId}`);
    mixVistos.add(equipoId);
    const actual = modelo.mix.find(m => m.equipoId === equipoId);
    const opPropio = leerNum(datos, "operadorPropioH", e)!;
    const opTercero = leerNum(datos, "operadorTerceroH", e)!;
    const paq = leerPaquete(datos, e);
    const m = modos(datos, PAQUETES.find(p => p.id === paq), e, actual);
    if (!e.length) {
      const mix: MixEquipo = {
        equipoId, operadorPropioH: opPropio, operadorTerceroH: opTercero,
        modoMaquina: m.modoMaquina ?? actual?.modoMaquina ?? "Propio", modoOperador: m.modoOperador ?? actual?.modoOperador ?? "Propio",
        modoMtto: m.modoMtto ?? actual?.modoMtto ?? "Propio", dieselIncluido: m.dieselIncluido ?? actual?.dieselIncluido ?? false,
      };
      const pos = modelo.mix.findIndex(x => x.equipoId === equipoId);
      if (pos >= 0) modelo.mix[pos] = mix; else modelo.mix.push(mix);
    }
  });
  const frenteValido = (fid: string, e: string[]) => { if (!frenteIds.has(fid)) e.push(`Frente inexistente: ${fid}`); };
  lote("Registros", (datos, e) => {
    const frenteId = leerTexto(datos, "frenteId", e)!; frenteValido(frenteId, e);
    const ingenioId = leerTexto(datos, "ingenioId", e)!;
    if (!ingIds.has(ingenioId)) e.push(`Ingenio inexistente: ${ingenioId}`);
    const fecha = normalizarFecha(datos.fecha); if (!fecha) e.push("Fecha inválida (usa AAAA-MM-DD)");
    const toneladas = leerNum(datos, "toneladas", e)!;
    const galones = leerNum(datos, "galones", e, false)!;
    if (!e.length) tablas.registros.push({ fecha: fecha!, frenteId, ingenioId, toneladas, galones });
  });
  lote("Horas", (datos, e) => {
    const frenteId = leerTexto(datos, "frenteId", e)!; frenteValido(frenteId, e);
    const cargoId = leerTexto(datos, "cargoId", e)!;
    if (!cargoIds.has(cargoId)) e.push(`Cargo inexistente: ${cargoId}`);
    const equipoId = leerTexto(datos, "equipoId", e, false);
    if (equipoId && !equipoIds.has(equipoId)) e.push(`Equipo inexistente: ${equipoId}`);
    const fecha = normalizarFecha(datos.fecha); if (!fecha) e.push("Fecha inválida (usa AAAA-MM-DD)");
    const labor = leerEnum(datos, "labor", LABORES, e, LABOR_ES);
    const horasOrdinarias = leerNum(datos, "horasOrdinarias", e)!;
    const horasExtraDiurnas = leerNum(datos, "horasExtraDiurnas", e, false)!;
    const horasExtraNocturnas = leerNum(datos, "horasExtraNocturnas", e, false)!;
    const horasDominicales = leerNum(datos, "horasDominicales", e, false)!;
    if (!e.length) tablas.horas.push({ fecha: fecha!, frenteId, cargoId, equipoId, labor: labor!, horasOrdinarias, horasExtraDiurnas, horasExtraNocturnas, horasDominicales });
  });
  const numerosFactura = new Set<string>();
  lote("Facturas", (datos, e) => {
    const frenteId = leerTexto(datos, "frenteId", e)!; frenteValido(frenteId, e);
    const ingenioId = leerTexto(datos, "ingenioId", e)!;
    if (!ingIds.has(ingenioId)) e.push(`Ingenio inexistente: ${ingenioId}`);
    const numero = leerTexto(datos, "numero", e)!;
    if (numerosFactura.has(numero)) e.push(`Número de factura duplicado en el archivo: ${numero}`);
    numerosFactura.add(numero);
    const fecha = normalizarFecha(datos.fecha); if (!fecha) e.push("Fecha inválida (usa AAAA-MM-DD)");
    const toneladas = leerNum(datos, "toneladas", e)!;
    const valor = leerNum(datos, "valor", e)!;
    const diasCredito = leerNum(datos, "diasCredito", e, false, 30)!;
    if (!Number.isInteger(diasCredito)) e.push("diasCredito debe ser entero");
    if (!e.length) tablas.facturas.push({ fecha: fecha!, frenteId, ingenioId, numero, toneladas, valor, diasCredito });
  });
  lote("Gastos", (datos, e) => {
    const categoria = leerEnum(datos, "categoria", ["Nomina", "Combustible", "Repuestos", "Mantenimiento", "GG", "Otros"] as const, e, { "nómina": "Nomina", "gastos generales": "GG" });
    const frenteId = leerTexto(datos, "frenteId", e)!; frenteValido(frenteId, e);
    const fecha = normalizarFecha(datos.fecha); if (!fecha) e.push("Fecha inválida (usa AAAA-MM-DD)");
    const labor = vacio(datos.labor) ? undefined : leerEnum(datos, "labor", LABORES, e, LABOR_ES);
    const valor = leerNum(datos, "valor", e)!;
    if (!e.length) tablas.gastos.push({ fecha: fecha!, categoria: categoria!, frenteId, labor: labor || "", proveedor: leerTexto(datos, "proveedor", e, false) ?? "", descripcion: leerTexto(datos, "descripcion", e, false) ?? "", valor });
  });
  lote("Pagos", (datos, e) => {
    const tipo = leerEnum(datos, "tipo", ["Cobro", "Pago"] as const, e);
    const contraparte = leerTexto(datos, "contraparte", e)!;
    const fecha = normalizarFecha(datos.fecha); if (!fecha) e.push("Fecha inválida (usa AAAA-MM-DD)");
    const valor = leerNum(datos, "valor", e)!;
    if (!e.length) tablas.pagos.push({ fecha: fecha!, tipo: tipo!, contraparte, concepto: leerTexto(datos, "concepto", e, false) ?? "", valor });
  });
  const pares = new Set<string>();
  for (const d of modelo.distancias) {
    if (!frenteIds.has(d.frenteId)) errores.push({ hoja: "Distancias", fila: 1, mensaje: `Frente final inexistente: ${d.frenteId}` });
    if (!ingIds.has(d.ingenioId)) errores.push({ hoja: "Ingenios", fila: 1, mensaje: `Ingenio final inexistente: ${d.ingenioId}` });
    const k = `${d.frenteId}|${d.ingenioId}`; if (pares.has(k)) errores.push({ hoja: "Distancias", fila: 1, mensaje: `Distancia final duplicada: ${k}` }); pares.add(k);
  }
  for (const eq of modelo.equipos) if (!frenteIds.has(eq.frenteId)) errores.push({ hoja: "Equipos", fila: 1, mensaje: `Equipo ${eq.id}: frente inexistente ${eq.frenteId}` });
  if(libro.Sheets["Diseño CATE"]){
    try {
      const fragmentos=XLSX.utils.sheet_to_json<unknown[]>(libro.Sheets["Diseño CATE"],{header:1,defval:"",raw:true}).slice(1);
      if(fragmentos.some((r,i)=>Number(r[0])!==i+1))throw Error("Orden incompleto");
      const fuente=JSON.parse(fragmentos.map(r=>r[1]).join(""));
      const orig=aCRM13({...calcular13(fuente.entrada),datos14:fuente.datos14});
      modelo.proyecto13=orig.proyecto13;
      modelo.periodo={...orig.periodo,...modelo.periodo};
      modelo.frentes=modelo.frentes.map(x=>({...orig.frentes.find(y=>y.id===x.id),...x}));
      modelo.cargos=modelo.cargos.map(x=>({...orig.cargos.find(y=>y.id===x.id),...x}));
      modelo.equipos=modelo.equipos.map(x=>({...orig.equipos.find(y=>y.id===x.id&&y.frenteId===x.frenteId&&y.tipo===x.tipo),...x}));
      advertencias.push("Se recuperó la configuración del diseño. La maestra refleja las ediciones de las hojas.");
    }catch{
      errores.push({hoja:"Diseño CATE",fila:1,mensaje:"El diseño asociado está incompleto. Restaurá su hoja original antes de importar."});
    }
  }
  if(errores.length)return {hojas,modelo,tablas,errores,advertencias};
  const resultado = evaluarModelo(modelo);
  if (!Number.isFinite(resultado.total.costo) || !Number.isFinite(resultado.total.margen)) advertencias.push("El modelo contiene resultados no finitos; revisa horas y rendimiento.");
  if (Object.values(tablas).every(t => !t.length)) advertencias.push("No hay registros de ejecución en el archivo. Las hojas maestras actualizan el modelo.");
  advertencias.push("Los movimientos se agregan mediante upsert. Para volver a importar el mismo archivo, elimina antes los movimientos duplicados en Operación o Finanzas.");
  return { hojas, modelo, tablas, errores, advertencias };
}
