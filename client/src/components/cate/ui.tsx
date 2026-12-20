import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

/** Encabezado de módulo con numeración tipo PASO del Excel. */
export function PageHeader({ paso, titulo, descripcion, actions }: { paso?: string; titulo: string; descripcion?: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 border-b border-dashed border-[oklch(0.80_0.04_90)] pb-5 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        {paso && <div className="placa mb-1 text-[oklch(0.58_0.13_65)]">{paso}</div>}
        <h1 className="font-display text-3xl font-bold leading-tight text-[oklch(0.27_0.05_155)] md:text-4xl">{titulo}</h1>
        {descripcion && <p className="mt-2 max-w-3xl text-sm text-muted-foreground">{descripcion}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

/** Franja de KPI (cinta de cuota diaria). */
export function Kpi({ etiqueta, valor, unidad, nota, tono, destacado }: { etiqueta: string; valor: ReactNode; unidad?: string; nota?: ReactNode; tono?: "ok" | "alerta" | "neutro"; destacado?: boolean }) {
  return (
    <div className={cn("relative overflow-hidden rounded-md border bg-card px-4 py-3", destacado ? "border-[oklch(0.58_0.13_65)] shadow-[inset_4px_0_0_oklch(0.66_0.14_60)]" : "border-border")}>
      <div className="placa text-muted-foreground">{etiqueta}</div>
      <div className={cn("num mt-1 text-2xl font-semibold", tono === "ok" ? "text-[oklch(0.40_0.09_155)]" : tono === "alerta" ? "text-[oklch(0.52_0.16_30)]" : "text-foreground")}>
        {valor}
        {unidad && <span className="ml-1 text-sm font-normal text-muted-foreground">{unidad}</span>}
      </div>
      {nota && <div className="mt-1 text-xs text-muted-foreground">{nota}</div>}
    </div>
  );
}

export function Seccion({ titulo, extra, children, className }: { titulo?: string; extra?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-md border border-border bg-card", className)}>
      {(titulo || extra) && (
        <header className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
          {titulo && <h2 className="font-display text-lg font-semibold text-[oklch(0.27_0.05_155)]">{titulo}</h2>}
          {extra}
        </header>
      )}
      <div className="p-4">{children}</div>
    </section>
  );
}

export function Vacio({ titulo, children }: { titulo: string; children?: ReactNode }) {
  return (
    <div className="rounded-md border border-dashed border-border p-8 text-center">
      <div className="font-display text-lg font-semibold">{titulo}</div>
      {children && <div className="mt-2 text-sm text-muted-foreground">{children}</div>}
    </div>
  );
}

/** Campo numérico etiquetado para formularios de configuración. */
export function CampoNum({ etiqueta, valor, onChange, ayuda, sufijo, step }: { etiqueta: string; valor: number; onChange: (v: number) => void; ayuda?: string; sufijo?: string; step?: number }) {
  return (
    <label className="block">
      <span className="placa text-muted-foreground">{etiqueta}</span>
      <div className="mt-1 flex items-center rounded border border-input bg-background focus-within:ring-2 focus-within:ring-ring">
        <input
          type="number"
          step={step ?? "any"}
          className="num w-full bg-transparent px-2 py-1.5 text-sm outline-none"
          value={Number.isFinite(valor) ? valor : 0}
          onChange={e => onChange(e.target.value === "" ? 0 : Number(e.target.value))}
        />
        {sufijo && <span className="pr-2 text-xs text-muted-foreground">{sufijo}</span>}
      </div>
      {ayuda && <span className="mt-1 block text-[11px] text-muted-foreground">{ayuda}</span>}
    </label>
  );
}
