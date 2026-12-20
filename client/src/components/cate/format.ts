/** Formato de cifras CATE: COP, MM COP, toneladas, porcentajes. */

const cop0 = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 });
const cop2 = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 2 });

export function cop(v: number | null | undefined, dec = 0): string {
  if (v == null || !isFinite(v)) return "—";
  return (dec ? cop2 : cop0).format(v);
}

/** Millones de pesos con signo: "+342,7" / "−254,3". */
export function mm(v: number | null | undefined, dec = 1): string {
  if (v == null || !isFinite(v)) return "—";
  const x = v / 1e6;
  const s = Math.abs(x).toLocaleString("es-CO", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  return x < 0 ? `−${s}` : s;
}

export function mmS(v: number | null | undefined, dec = 1): string {
  if (v == null || !isFinite(v)) return "—";
  const x = v / 1e6;
  return (x > 0 ? "+" : "") + mm(v, dec);
}

export function pct(v: number | null | undefined, dec = 1): string {
  if (v == null || !isFinite(v)) return "—";
  return `${(v * 100).toLocaleString("es-CO", { minimumFractionDigits: dec, maximumFractionDigits: dec })} %`;
}

export function t(v: number | null | undefined, dec = 0): string {
  if (v == null || !isFinite(v)) return "—";
  return v.toLocaleString("es-CO", { minimumFractionDigits: dec, maximumFractionDigits: dec });
}

export function h(v: number | null | undefined, dec = 1): string {
  if (v == null || !isFinite(v)) return "—";
  return `${v.toLocaleString("es-CO", { minimumFractionDigits: dec, maximumFractionDigits: dec })} h`;
}

export function hoy(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Clase de color para cifras con signo: verde ganancia, ladrillo pérdida. */
export function tono(v: number): string {
  if (v < 0) return "text-[oklch(0.52_0.16_30)]";
  if (v > 0) return "text-[oklch(0.40_0.09_155)]";
  return "text-muted-foreground";
}
