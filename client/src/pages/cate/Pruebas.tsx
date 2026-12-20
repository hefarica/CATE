import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader, Kpi, Seccion } from "@/components/cate/ui";
import { mm, pct, tono } from "@/components/cate/format";
import { useModelo } from "@/contexts/ModeloContext";
import { trpc } from "@/lib/trpc";
import { probarModelo, type ChequeoQA } from "@shared/cate/engine";
import { AlertCircle, CheckCircle2, FlaskConical, Loader2, RefreshCw, XCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "wouter";
import { toast } from "sonner";

function paginaPara(chequeo: ChequeoQA): { href: string; nombre: string } {
  const n = chequeo.nombre.toLowerCase();
  if (n.includes("salario")) return { href: "/config/cargos", nombre: "Configurar cargos" };
  if (n.includes("tarifa")) return { href: "/config/frentes", nombre: "Configurar frentes e ingenios" };
  if (n.includes("distancia")) return { href: "/config/frentes", nombre: "Configurar distancias" };
  if (n.includes("frente activo")) return { href: "/config/frentes", nombre: "Configurar frentes" };
  if (n.includes("jornada") || n.includes("turnos")) return { href: "/turnos", nombre: "Revisar turnos" };
  if (n.includes("capacidad")) return { href: "/capacidad", nombre: "Revisar capacidad" };
  if (n.includes("mix") || n.includes("rendimiento") || n.includes("costo por tonelada")) return { href: "/config/equipos", nombre: "Configurar equipos y paquetes" };
  return { href: "/config/periodo", nombre: "Configurar periodo" };
}
function TablaChequeos({ chequeos }: { chequeos: ChequeoQA[] }) {
  return <div className="overflow-x-auto"><table className="w-full min-w-[700px] text-sm"><thead className="placa text-left text-muted-foreground"><tr><th className="w-24 py-2 pr-4">Resultado</th><th className="pr-4">Chequeo</th><th className="pr-4">Detalle del motor</th><th className="text-right">Dónde corregir</th></tr></thead><tbody>{chequeos.map((c, i) => {
    const destino = paginaPara(c);
    return <tr key={`${i}-${c.nombre}`} className="border-t border-border"><td className="py-3 pr-4">{c.ok ? <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[oklch(0.40_0.09_155)]"><CheckCircle2 className="size-4" />Superada</span> : <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[oklch(0.52_0.16_30)]"><XCircle className="size-4" />Falla</span>}</td><td className="py-3 pr-4 font-medium">{c.nombre}</td><td className="py-3 pr-4 text-xs text-muted-foreground">{c.detalle}</td><td className="py-3 text-right">{!c.ok && <Link href={destino.href} className="text-xs font-medium text-[oklch(0.40_0.09_155)] underline underline-offset-4">{destino.nombre}</Link>}</td></tr>;
  })}</tbody></table></div>;
}

export default function Pruebas() {
  const { modelo, resultado, workspaceId, dirty } = useModelo();
  const qaServidor = trpc.cate.qa.useQuery({ workspaceId: workspaceId ?? 0 }, { enabled: !!workspaceId });
  const [version, setVersion] = useState(0);
  const local = useMemo(() => probarModelo(modelo), [modelo, version]);
  const superadas = local.chequeos.filter(c => c.ok).length;
  const fallos = local.chequeos.filter(c => !c.ok);
  const qa = qaServidor.data;

  async function volverAProbar() {
    setVersion(v => v + 1);
    try {
      const res = await qaServidor.refetch();
      const chequeos = res.data?.chequeos ?? [];
      toast.success(res.data?.ok ? "Todo superado" : "Pruebas completadas", { description: res.data ? `${chequeos.filter(c => c.ok).length} de ${chequeos.length} superadas en el modelo vigente.` : res.error?.message ?? "Revisa la conexión con el servidor." });
    } catch (error) { toast.error("No se pudo probar el modelo vigente", { description: error instanceof Error ? error.message : "Revisa la conexión." }); }
  }

  return (
    <div className="space-y-6">
      <PageHeader paso="PASO 13 · Control del modelo" titulo="Pruebas del modelo (ProbarCATE)" descripcion="Revisa la configuración con el mismo motor que calcula tus costos. El modelo en edición se prueba en este navegador, sin esperar al guardado." actions={<Button onClick={() => void volverAProbar()} disabled={qaServidor.isFetching}><RefreshCw className={`size-4 ${qaServidor.isFetching ? "animate-spin" : ""}`} />Volver a probar</Button>} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi etiqueta="Pruebas superadas" valor={`${superadas} de ${local.chequeos.length}`} tono={local.ok ? "ok" : "alerta"} destacado nota="Modelo en edición" />
        <Kpi etiqueta="Rentabilidad del modelo" valor={pct(resultado.total.margenPct)} tono={resultado.total.margen >= 0 ? "ok" : "alerta"} nota={`${mm(resultado.total.margen)} MM COP`} />
        <Kpi etiqueta="QA vigente" valor={qa ? `${qa.chequeos.filter(c => c.ok).length} de ${qa.chequeos.length}` : "—"} nota="Servidor · último modelo guardado" tono={qa?.ok ? "ok" : "neutro"} />
        <Kpi etiqueta="Condición de uso" valor={local.ok ? "Listo" : "Revisar"} nota={dirty ? "Hay cambios locales por guardar" : "Modelo guardado y vigente"} tono={local.ok ? "ok" : "alerta"} />
      </div>
      {local.ok ? <Alert className="border-[oklch(0.70_0.08_155)] bg-[oklch(0.96_0.03_155)]"><CheckCircle2 className="text-[oklch(0.40_0.09_155)]" /><AlertTitle className="text-[oklch(0.36_0.08_155)]">Las {local.chequeos.length} pruebas fueron superadas</AlertTitle><AlertDescription>El modelo cumple la rentabilidad mínima, la jornada y las validaciones de datos. {dirty ? "Guarda los cambios para conservar esta versión." : "La configuración vigente está validada."}</AlertDescription></Alert> : <Alert variant="destructive"><AlertCircle /><AlertTitle>Hay {fallos.length} chequeo(s) por corregir</AlertTitle><AlertDescription>Corrige los fallos antes de aceptar decisiones. Cada enlace te lleva al módulo correspondiente; vuelve aquí después de cambiar la configuración.</AlertDescription></Alert>}
      {!local.ok && <Seccion titulo="Fallos por corregir"><ul className="space-y-4">{fallos.map((fallo, i) => {
        const destino = paginaPara(fallo);
        return <li key={`${i}-${fallo.nombre}`} className="flex flex-col gap-2 border-b border-border pb-4 last:border-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between"><div><p className="flex items-start gap-2 text-sm font-semibold"><XCircle className="mt-0.5 size-4 shrink-0 text-[oklch(0.52_0.16_30)]" />{fallo.nombre}</p><p className="ml-6 mt-1 text-xs text-muted-foreground">{fallo.detalle}</p></div><Link href={destino.href} className="ml-6 shrink-0 rounded border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted sm:ml-0">{destino.nombre} →</Link></li>;
      })}</ul></Seccion>}
      <Seccion titulo="Chequeos automáticos del modelo en edición" extra={<Badge variant="outline">{superadas} de {local.chequeos.length} superadas</Badge>}><TablaChequeos chequeos={local.chequeos} /><p className="mt-3 text-xs text-muted-foreground">Ejecución del {new Date().toLocaleString("es-CO")} · margen mínimo {pct(modelo.periodo.metaMargen)} · jornada máxima {modelo.periodo.jornadaMaxSemanal} h/sem.</p></Seccion>
      <Seccion titulo="QA del modelo vigente en el servidor" extra={<span className="flex items-center gap-2 text-xs text-muted-foreground">{qaServidor.isFetching && <Loader2 className="size-3.5 animate-spin" />}Snapshot guardado</span>}>
        {!workspaceId ? <Alert><AlertTitle>Selecciona un espacio de trabajo</AlertTitle><AlertDescription>Las pruebas del servidor se ejecutan por contratista.</AlertDescription></Alert> : qaServidor.isLoading ? <div className="flex items-center gap-2 p-5 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" />Ejecutando pruebas del modelo vigente…</div> : qaServidor.error ? <Alert variant="destructive"><AlertCircle /><AlertTitle>No se pudo consultar el servidor</AlertTitle><AlertDescription>{qaServidor.error.message}<Button variant="outline" size="sm" className="mt-3 block" onClick={() => void volverAProbar()}>Volver a conectar y probar</Button></AlertDescription></Alert> : qa ? <>
          <div className="mb-4 flex flex-wrap items-center gap-3"><Badge variant="outline" className={qa.ok ? "bg-[oklch(0.96_0.03_155)] text-[oklch(0.36_0.08_155)]" : "bg-[oklch(0.97_0.03_30)] text-[oklch(0.52_0.16_30)]"}>{qa.ok ? "Vigente: todo superado" : "Vigente: requiere revisión"}</Badge><span className="text-xs text-muted-foreground">{qa.chequeos.filter(c => c.ok).length} de {qa.chequeos.length} superadas · modelo de la base de datos</span></div>
          <TablaChequeos chequeos={qa.chequeos} /><p className="mt-3 text-xs text-muted-foreground">Esta tabla puede diferir del modelo local si aún no has guardado los cambios. El QA no bloquea automáticamente el guardado: conserva un escenario inviable como historial y revisa sus decisiones.</p>
        </> : <Alert><FlaskConical /><AlertTitle>Sin resultados</AlertTitle><AlertDescription>Pulsa Volver a probar para ejecutar los chequeos vigentes.</AlertDescription></Alert>}
      </Seccion>
    </div>
  );
}
