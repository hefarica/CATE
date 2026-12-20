import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageHeader, Kpi, Seccion, Vacio } from "@/components/cate/ui";
import { mm, mmS, pct, t, tono } from "@/components/cate/format";
import { useModelo } from "@/contexts/ModeloContext";
import { trpc } from "@/lib/trpc";
import type { cateEscenarios } from "../../../../drizzle/schema";
import { evaluarModelo, validarEscenario } from "@shared/cate/engine";
import type { ModeloInput } from "@shared/cate/types";
import { ArchiveRestore, Check, CheckCircle2, Clock3, Loader2, Plus, RotateCcw, ShieldCheck, Trash2, X } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";

type Escenario = typeof cateEscenarios.$inferSelect;
interface Resumen {
  margen?: number; margenPct?: number; costo?: number; ingreso?: number; toneladas?: number;
  frentes?: { frenteId: string; nombre: string; margen: number; ingreso: number; costo: number }[];
}
const motivosDe = (value: unknown): string[] => Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
const resumenDe = (value: unknown): Resumen => value && typeof value === "object" ? value as Resumen : {};
const ESTADOS: Record<Escenario["estado"], { texto: string; clase: string }> = {
  borrador: { texto: "Borrador", clase: "border-[oklch(0.66_0.14_60)] bg-[oklch(0.96_0.04_80)] text-[oklch(0.45_0.10_65)]" },
  aceptado: { texto: "Aceptado", clase: "border-[oklch(0.70_0.08_155)] bg-[oklch(0.96_0.03_155)] text-[oklch(0.36_0.08_155)]" },
  cancelado: { texto: "Cancelado", clase: "border-border bg-muted text-muted-foreground" },
  inviable: { texto: "Inviable", clase: "border-[oklch(0.82_0.07_30)] bg-[oklch(0.97_0.03_30)] text-[oklch(0.52_0.16_30)]" },
};
type Accion = "aceptar" | "cancelar" | "restaurar" | "eliminar";
function snapshot(valor: unknown): ModeloInput | null {
  if (!valor || typeof valor !== "object" || !("periodo" in valor) || !("frentes" in valor)) return null;
  return valor as ModeloInput;
}
function cambiaTurnos(a: ModeloInput, b: ModeloInput) {
  return a.periodo.turno !== b.periodo.turno || a.periodo.horasPorDia !== b.periodo.horasPorDia ||
    a.frentes.length !== b.frentes.length || b.frentes.some(f => a.frentes.find(x => x.id === f.id)?.turno !== f.turno) ||
    a.frentes.some(f => b.frentes.find(x => x.id === f.id)?.turno !== f.turno);
}

export default function Escenarios() {
  const { modelo, resultado, workspaceId, recargar } = useModelo();
  const utils = trpc.useUtils();
  const lista = trpc.cate.escenarios.list.useQuery({ workspaceId: workspaceId ?? 0 }, { enabled: !!workspaceId });
  const crear = trpc.cate.escenarios.crear.useMutation();
  const aceptar = trpc.cate.escenarios.aceptar.useMutation();
  const cancelar = trpc.cate.escenarios.cancelar.useMutation();
  const restaurar = trpc.cate.escenarios.restaurar.useMutation();
  const eliminar = trpc.cate.escenarios.remove.useMutation();
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [decisionCreada, setDecisionCreada] = useState<ReturnType<typeof validarEscenario> | null>(null);
  const [decisionMargen, setDecisionMargen] = useState(0);
  const [guardado, setGuardado] = useState<Escenario | null>(null);
  const [detalle, setDetalle] = useState<Escenario | null>(null);
  const [confirmacion, setConfirmacion] = useState<{ escenario: Escenario; accion: Accion } | null>(null);
  const [ocupando, setOcupando] = useState<number | null>(null);
  const escenarios = lista.data ?? [];
  const nuevoResumen = useMemo(() => evaluarModelo(modelo).total, [modelo]);
  const decisionActual = useMemo(() => validarEscenario(modelo, modelo), [modelo]);
  const pendientes = escenarios.filter(e => e.estado === "borrador").length;

  async function refrescar() {
    await Promise.all([recargar(), utils.cate.invalidate()]);
  }
  async function guardar(event: FormEvent) {
    event.preventDefault();
    if (!workspaceId || !nombre.trim() || crear.isPending) return;
    const decision = validarEscenario(modelo, modelo);
    setDecisionCreada(decision); setDecisionMargen(nuevoResumen.margen);
    try {
      const res = await crear.mutateAsync({ workspaceId, nombre: nombre.trim(), descripcion: descripcion.trim(), modelo: modelo as unknown as Record<string, unknown> });
      const e: Escenario = {
        id: res.id, workspaceId, nombre: nombre.trim(), descripcion: descripcion.trim(), modelo, resultado: res.resultado,
        motivos: res.decision.motivos, viable: res.decision.viable, estado: res.decision.viable ? "borrador" : "inviable", createdAt: new Date(), decididoEn: null,
      };
      setGuardado(e); setNombre(""); setDescripcion("");
      toast.success("Escenario guardado", { description: res.decision.viable ? "Puedes aceptarlo desde la tabla." : "Está bloqueado porque no cumple las reglas." });
      await utils.cate.escenarios.list.invalidate({ workspaceId });
    } catch (error) { toast.error("No se pudo guardar el escenario", { description: error instanceof Error ? error.message : "Intenta de nuevo." }); }
  }

  function solicitar(escenario: Escenario, accion: Accion) {
    setConfirmacion({ escenario, accion });
  }
  async function confirmar() {
    if (!confirmacion || !workspaceId || ocupando !== null) return;
    const { escenario, accion } = confirmacion;
    setConfirmacion(null); setOcupando(escenario.id);
    try {
      if (accion === "aceptar") {
        const res = await aceptar.mutateAsync({ workspaceId, id: escenario.id });
        await refrescar();
        toast.success("Escenario aceptado", { description: `Presupuesto vigente recalculado: ${mmS(res.margen)} MM COP.` });
      } else if (accion === "cancelar") {
        await cancelar.mutateAsync({ workspaceId, id: escenario.id });
        await utils.cate.escenarios.list.invalidate({ workspaceId });
        toast.success("Escenario cancelado", { description: "El presupuesto anterior sigue vigente." });
      } else if (accion === "restaurar") {
        await restaurar.mutateAsync({ workspaceId, id: escenario.id });
        await refrescar();
        toast.success("Versión restaurada", { description: "El snapshot vuelve a ser el modelo vigente." });
      } else {
        await eliminar.mutateAsync({ workspaceId, id: escenario.id });
        await utils.cate.escenarios.list.invalidate({ workspaceId });
        toast.success("Escenario eliminado", { description: "El modelo vigente no cambia." });
      }
    } catch (error) { toast.error("Decisión no aplicada", { description: error instanceof Error ? error.message : "Revisa la decisión y vuelve a intentar." }); }
    finally { setOcupando(null); }
  }

  const ultimaAceptada = escenarios.find(e => e.estado === "aceptado");
  const versionActual = snapshot(ultimaAceptada?.modelo);
  const cambioTurnos = !!versionActual && cambiaTurnos(versionActual, modelo);
  const confirmacionViable = confirmacion?.accion === "restaurar" ? confirmacion.escenario.viable : confirmacion?.escenario.viable || confirmacion?.accion === "cancelar" || confirmacion?.accion === "eliminar";

  return (
    <div className="space-y-6">
      <PageHeader paso="PASO 12 · Decisiones" titulo="Escenarios y decisiones" descripcion="Guarda una versión, compara su rentabilidad y decide con trazabilidad. Un escenario no mueve tu presupuesto hasta que lo aceptas." actions={<Button variant="outline" onClick={() => setDetalle(escenarios.find(e => e.estado === "aceptado") ?? null)} disabled={!escenarios.length}><Clock3 className="size-4" />Ver escenario aceptado</Button>} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi etiqueta="Margen vigente" valor={mm(resultado.total.margen)} unidad="MM" nota={pct(resultado.total.margenPct)} tono={resultado.total.margen >= 0 ? "ok" : "alerta"} destacado />
        <Kpi etiqueta="Rentabilidad mínima" valor={pct(modelo.periodo.metaMargen)} nota="Meta de la decisión vigente" />
        <Kpi etiqueta="Por aceptar" valor={pendientes} unidad="escenario(s)" nota={`${escenarios.length} versión(es) guardada(s)`} />
        <Kpi etiqueta="Turno actual" valor={modelo.periodo.turno} nota={`${modelo.periodo.horasPorDia} h por turno`} />
      </div>
      {cambioTurnos && <Alert className="border-[oklch(0.66_0.14_60)] bg-[oklch(0.97_0.03_80)]"><Clock3 /><AlertTitle>Cambiaron los turnos desde la última aceptación</AlertTitle><AlertDescription>Este modelo necesita una nueva aceptación. Guarda el cambio como escenario y acéptalo para actualizar el presupuesto.</AlertDescription></Alert>}
      <Seccion titulo="Guardar modelo actual como escenario">
        <form onSubmit={e => void guardar(e)} className="grid gap-4 md:grid-cols-[1fr_1.4fr_auto] md:items-end">
          <div className="space-y-1.5"><Label htmlFor="escenario-nombre">Nombre del escenario</Label><Input id="escenario-nombre" value={nombre} maxLength={160} placeholder="Por ejemplo: 3 × 8 h en Frente 1" onChange={e => setNombre(e.target.value)} disabled={crear.isPending} /></div>
          <div className="space-y-1.5"><Label htmlFor="escenario-descripcion">Descripción</Label><Textarea id="escenario-descripcion" value={descripcion} rows={2} placeholder="Qué cambiaste y por qué" onChange={e => setDescripcion(e.target.value)} disabled={crear.isPending} /></div>
          <Button type="submit" disabled={!workspaceId || !nombre.trim() || crear.isPending}>{crear.isPending ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}Guardar escenario</Button>
        </form>
        <p className="mt-3 text-xs text-muted-foreground">El servidor compara este snapshot con el modelo vigente. La decisión inicial se muestra al guardar.</p>
      </Seccion>
      {decisionCreada && <Alert variant={decisionCreada.viable ? "default" : "destructive"}><ShieldCheck /><AlertTitle>{decisionCreada.viable ? "Decisión viable · borrador guardado" : "Decisión inviable · aceptación bloqueada"}</AlertTitle><AlertDescription><span className="num block">{mmS(decisionMargen)} MM COP · {pct(nuevoResumen.margenPct)}</span>{decisionCreada.motivos.length ? <ul className="mt-2 list-disc space-y-1 pl-5">{decisionCreada.motivos.map((m, i) => <li key={i}>{m}</li>)}</ul> : <span>Margen y jornada cumplen las reglas. Puedes aceptar el borrador en la tabla.</span>}{guardado && <button type="button" className="mt-3 block text-xs underline underline-offset-4" onClick={() => setDetalle(guardado)}>Ver el snapshot guardado</button>}</AlertDescription></Alert>}
      <Seccion titulo="Historial de versiones" extra={<Badge variant="outline">{escenarios.length} escenario(s)</Badge>}>
        {lista.isLoading ? <div className="flex items-center gap-2 p-6 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" />Cargando decisiones…</div> : lista.error ? <Alert variant="destructive"><AlertTitle>No se pudo cargar el historial</AlertTitle><AlertDescription>{lista.error.message}<Button variant="outline" size="sm" className="mt-3 block" onClick={() => void lista.refetch()}>Volver a cargar</Button></AlertDescription></Alert> : !escenarios.length ? <Vacio titulo="Aún no hay escenarios guardados">Guarda tu modelo actual para conservar esta versión y tomar una decisión.</Vacio> : <div className="overflow-x-auto"><table className="w-full min-w-[1050px] text-sm">
          <thead className="placa text-left text-muted-foreground"><tr><th className="py-2 pr-4">Escenario</th><th className="pr-4">Estado</th><th className="pr-4">Guardado</th><th className="pr-4 text-right">Margen MM</th><th className="pr-4 text-right">Margen %</th><th className="pr-4">Decisión / motivos</th><th className="text-right">Acciones</th></tr></thead>
          <tbody>{escenarios.map(e => {
            const r = resumenDe(e.resultado); const motivos = motivosDe(e.motivos);
            return <tr key={e.id} className="border-t border-border align-top">
              <td className="max-w-56 py-4 pr-4"><button type="button" className="text-left font-semibold hover:underline" onClick={() => setDetalle(e)}>{e.nombre}</button>{e.descripcion && <p className="mt-1 text-xs text-muted-foreground">{e.descripcion}</p>}</td>
              <td className="py-4 pr-4"><Badge variant="outline" className={ESTADOS[e.estado].clase}>{ESTADOS[e.estado].texto}</Badge></td>
              <td className="num py-4 pr-4 text-xs text-muted-foreground">{new Date(e.createdAt).toLocaleDateString("es-CO")}</td>
              <td className={`num py-4 pr-4 text-right font-medium ${tono(r.margen ?? 0)}`}>{mm(r.margen)}</td>
              <td className="num py-4 pr-4 text-right">{pct(r.margenPct)}</td>
              <td className="max-w-md py-4 pr-4 text-xs">{motivos.length ? <ul className="list-disc space-y-1 pl-4 text-[oklch(0.52_0.16_30)]">{motivos.map((m, i) => <li key={i}>{m}</li>)}</ul> : <span className="text-[oklch(0.40_0.09_155)]">Cumple rentabilidad y jornada.</span>}</td>
              <td className="py-4"><div className="flex flex-wrap justify-end gap-1.5">
                <Button size="sm" variant="secondary" disabled={!e.viable || e.estado === "aceptado" || ocupando !== null} onClick={() => solicitar(e, "aceptar")} title={!e.viable ? "Decisión inviable: corrígela y crea otro escenario" : e.estado === "aceptado" ? "Ya es el modelo vigente" : "Aplicar y recalcular margen"}><Check className="size-3.5" />Aceptar</Button>
                <Button size="sm" variant="outline" disabled={e.estado === "cancelado" || ocupando !== null} onClick={() => solicitar(e, "cancelar")}><X className="size-3.5" />Cancelar</Button>
                <Button size="sm" variant="outline" disabled={!e.viable || ocupando !== null} onClick={() => solicitar(e, "restaurar")} title="Volver a esta versión sin eliminar el historial"><RotateCcw className="size-3.5" />Restaurar</Button>
                <Button size="icon" variant="ghost" className="size-8" disabled={ocupando !== null} aria-label={`Eliminar escenario ${e.nombre}`} onClick={() => solicitar(e, "eliminar")}><Trash2 className="size-3.5 text-muted-foreground" /></Button>
              </div>{ocupando === e.id && <span className="mt-2 flex items-center justify-end gap-1 text-xs text-muted-foreground"><Loader2 className="size-3 animate-spin" />Aplicando decisión…</span>}</td>
            </tr>;
          })}</tbody>
        </table></div>}
      </Seccion>
      <Seccion titulo="Reglas que protegen el presupuesto"><div className="grid gap-5 text-sm md:grid-cols-2">
        <div className="flex gap-3"><X className="mt-0.5 size-4 shrink-0 text-[oklch(0.58_0.13_65)]" /><p><b>Cancelar conserva el presupuesto anterior.</b> Solo archiva la decisión; no reemplaza el modelo ni borra movimientos.</p></div>
        <div className="flex gap-3"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[oklch(0.40_0.09_155)]" /><p><b>Aceptar recalcula y aplica.</b> El servidor evalúa el snapshot completo y lo vuelve a calcular antes de dejarlo vigente.</p></div>
        <div className="flex gap-3"><Clock3 className="mt-0.5 size-4 shrink-0 text-[oklch(0.58_0.13_65)]" /><p><b>Cambiar turnos exige nueva aceptación.</b> El historial no se reescribe: guarda otro escenario con el turno nuevo.</p></div>
        <div className="flex gap-3"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-[oklch(0.52_0.16_30)]" /><p><b>Una decisión inviable queda bloqueada.</b> Margen menor a {pct(modelo.periodo.metaMargen)} o jornada mayor a {modelo.periodo.jornadaMaxSemanal} h/sem impiden aceptarla y restaurarla.</p></div>
      </div><p className="mt-4 text-xs text-muted-foreground">El modelo que estás editando puede diferir del aceptado. La alerta de turnos detecta ese cambio. Restaurar o eliminar tampoco borra escenarios, salvo que pulses Eliminar sobre esa fila.</p></Seccion>
      {decisionActual.motivos.length > 0 && <p className="text-xs text-muted-foreground">El modelo en edición tiene {decisionActual.motivos.length} motivo(s) de inviabilidad. Puedes corregirlo antes de guardar una nueva versión.</p>}
      <Dialog open={!!detalle} onOpenChange={open => { if (!open) setDetalle(null); }}><DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl"><DialogHeader><DialogTitle>{detalle?.nombre ?? "Detalle del escenario"}</DialogTitle><DialogDescription>Snapshot congelado al guardar; no cambia cuando editas el modelo vigente.</DialogDescription></DialogHeader>{detalle && (() => {
        const m = snapshot(detalle.modelo); const r = resumenDe(detalle.resultado);
        return <div className="space-y-4 text-sm">{detalle.descripcion && <p className="text-muted-foreground">{detalle.descripcion}</p>}{m ? <><div className="grid grid-cols-2 gap-3"><Kpi etiqueta="Margen del snapshot" valor={mm(r.margen)} unidad="MM" nota={pct(r.margenPct)} tono={(r.margen ?? 0) >= 0 ? "ok" : "alerta"} /><Kpi etiqueta="Producción" valor={t(r.toneladas)} unidad="t" nota={`${m.periodo.diasConCaña} días con caña`} /></div><div className="rounded border border-border p-3"><p><b>{m.periodo.nombre}</b> · {m.periodo.turno} ({m.periodo.horasPorDia} h por turno)</p><p className="mt-2 text-xs text-muted-foreground">{m.frentes.length} frentes · {m.ingenios.length} ingenios · {m.equipos.length} equipos</p><ul className="mt-3 space-y-1 text-xs">{m.frentes.map(f => <li key={f.id}>{f.nombre} · {f.activo ? "activo" : "inactivo"} · {t(f.tDia, 1)} t/día · {f.turno}</li>)}</ul></div></> : <Alert variant="destructive"><AlertTitle>Snapshot sin formato válido</AlertTitle><AlertDescription>No se puede aplicar esta versión. Vuelve a crear el escenario desde un modelo válido.</AlertDescription></Alert>}{detalle.estado === "aceptado" && <p className="text-xs text-[oklch(0.40_0.09_155)]">Esta versión fue aceptada el {detalle.decididoEn ? new Date(detalle.decididoEn).toLocaleString("es-CO") : "—"}.</p>}</div>;
      })()}<DialogFooter><Button variant="outline" onClick={() => setDetalle(null)}>Cerrar</Button>{detalle && detalle.viable && <Button disabled={detalle.estado === "aceptado" || ocupando !== null} onClick={() => { setDetalle(null); solicitar(detalle, "aceptar"); }}><Check className="size-4" />Aceptar snapshot</Button>}</DialogFooter></DialogContent></Dialog>
      <AlertDialog open={!!confirmacion} onOpenChange={open => { if (!open) setConfirmacion(null); }}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>{confirmacion?.accion === "aceptar" ? "¿Aceptar y aplicar esta versión?" : confirmacion?.accion === "cancelar" ? "¿Cancelar este escenario?" : confirmacion?.accion === "restaurar" ? "¿Restaurar esta versión?" : "¿Eliminar este escenario?"}</AlertDialogTitle><AlertDialogDescription>{confirmacion?.accion === "aceptar" ? "El modelo vigente será reemplazado. El margen se recalculará y verás el resultado al aceptar. Los registros de ejecución no se borran." : confirmacion?.accion === "cancelar" ? "El presupuesto anterior se conserva. Este escenario quedará cancelado en el historial." : confirmacion?.accion === "restaurar" ? "El snapshot reemplazará el modelo vigente. Revisa sus turnos: necesitarás volver a aceptar cualquier cambio posterior." : "Se eliminará esta fila del historial. El modelo vigente no se modifica."}</AlertDialogDescription></AlertDialogHeader>{confirmacion && <div className="rounded border border-border bg-muted/30 p-3 text-sm"><b>{confirmacion.escenario.nombre}</b><p className={`num mt-1 ${tono(resumenDe(confirmacion.escenario.resultado).margen ?? 0)}`}>{mm(resumenDe(confirmacion.escenario.resultado).margen)} MM · {pct(resumenDe(confirmacion.escenario.resultado).margenPct)}</p>{!confirmacion.escenario.viable && motivosDe(confirmacion.escenario.motivos).map((m, i) => <p key={i} className="mt-2 text-xs text-[oklch(0.52_0.16_30)]">{m}</p>)}</div>}<AlertDialogFooter><AlertDialogCancel>Volver</AlertDialogCancel><AlertDialogAction disabled={!confirmacionViable || ocupando !== null} className={confirmacion?.accion === "eliminar" ? "bg-destructive text-white hover:bg-destructive/90" : ""} onClick={event => { event.preventDefault(); void confirmar(); }}>{confirmacion?.accion === "aceptar" ? "Aceptar y recalcular" : confirmacion?.accion === "restaurar" ? "Restaurar versión" : confirmacion?.accion === "eliminar" ? "Eliminar del historial" : "Conservar presupuesto y cancelar"}</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
    </div>
  );
}
