import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { PageHeader, Seccion, Vacio } from "@/components/cate/ui";
import { useModelo } from "@/contexts/ModeloContext";
import { trpc } from "@/lib/trpc";
import {
  descargarPlantillaExcel, HOJAS_IMPORTACION, leerLibroExcel, parseImportacionExcel,
  type ImportacionExcel, type TablasImportacion,
} from "@/lib/cate/excel";
import type { ModeloInput, RegistroDiario, RegistroHoras, Factura, Gasto, Pago } from "@shared/cate/types";
import { AlertCircle, CheckCircle2, Download, FileSpreadsheet, Loader2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

type AccionUpsert =
  | { tabla: "registros"; item: RegistroDiario }
  | { tabla: "horas"; item: RegistroHoras }
  | { tabla: "facturas"; item: Factura }
  | { tabla: "gastos"; item: Gasto }
  | { tabla: "pagos"; item: Pago };
const NOMBRE_TABLAS: Record<keyof TablasImportacion, string> = {
  registros: "Registros de caña", horas: "Horas", facturas: "Facturas", gastos: "Gastos", pagos: "Pagos",
};
const accionTabla = (tablas: TablasImportacion): AccionUpsert[] => [
  ...tablas.registros.map(item => ({ tabla: "registros" as const, item })),
  ...tablas.horas.map(item => ({ tabla: "horas" as const, item })),
  ...tablas.facturas.map(item => ({ tabla: "facturas" as const, item })),
  ...tablas.gastos.map(item => ({ tabla: "gastos" as const, item })),
  ...tablas.pagos.map(item => ({ tabla: "pagos" as const, item })),
];

export default function Importar() {
  const { modelo, setModelo, workspaceId, recargar } = useModelo();
  const utils = trpc.useUtils();
  const importar = trpc.cate.modelo.importar.useMutation();
  const registros = trpc.cate.registros.upsert.useMutation();
  const horas = trpc.cate.horas.upsert.useMutation();
  const facturas = trpc.cate.facturas.upsert.useMutation();
  const gastos = trpc.cate.gastos.upsert.useMutation();
  const pagos = trpc.cate.pagos.upsert.useMutation();
  const inputRef = useRef<HTMLInputElement>(null);
  const [archivo, setArchivo] = useState("");
  const [lectura, setLectura] = useState(false);
  const [resultado, setResultado] = useState<ImportacionExcel | null>(null);
  const [aplicando, setAplicando] = useState(false);
  const [progreso, setProgreso] = useState(0);
  const [aplicados, setAplicados] = useState<Record<string, number> | null>(null);
  const [errorServidor, setErrorServidor] = useState("");

  const ocupado = lectura || aplicando;
  const totalMovimientos = resultado ? accionTabla(resultado.tablas).length : 0;
  const preparado = !!resultado && !resultado.errores.length && !aplicados && !!workspaceId && !ocupado;

  async function cargar(file: File) {
    if (ocupado) return;
    setArchivo(file.name); setResultado(null); setAplicados(null); setErrorServidor(""); setProgreso(0); setLectura(true);
    try {
      const libro = leerLibroExcel(await file.arrayBuffer());
      setResultado(parseImportacionExcel(libro, modelo));
    } catch (error) {
      toast.error("No pudimos leer el Excel", { description: error instanceof Error ? error.message : "Revisa que sea un archivo .xlsx o .xls." });
      setArchivo("");
    } finally {
      setLectura(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function descargar() {
    try {
      descargarPlantillaExcel(modelo);
      toast.success("Plantilla descargada", { description: "Los maestros incluyen tu modelo actual. Las hojas de movimientos están vacías." });
    } catch (error) {
      toast.error("No se pudo generar la plantilla", { description: error instanceof Error ? error.message : "Intenta de nuevo." });
    }
  }

  async function aplicar() {
    if (!preparado || !resultado || !workspaceId) return;
    const instantanea = resultado;
    setAplicando(true); setProgreso(0); setErrorServidor("");
    const conteo: Record<string, number> = Object.fromEntries(Object.keys(NOMBRE_TABLAS).map(k => [k, 0]));
    const actualizar = async ({ tabla, item }: AccionUpsert) => {
      const input = { workspaceId, item };
      switch (tabla) {
        case "registros": await registros.mutateAsync(input); break;
        case "horas": await horas.mutateAsync(input); break;
        case "facturas": await facturas.mutateAsync(input); break;
        case "gastos": await gastos.mutateAsync(input); break;
        case "pagos": await pagos.mutateAsync(input); break;
      }
      conteo[tabla]++;
      setAplicados({ ...conteo });
      setProgreso(Math.round((Object.values(conteo).reduce((s, n) => s + n, 0) / Math.max(1, totalMovimientos + 1)) * 100));
    };
    try {
      // Importar es la vía explícita para un reemplazo maestro. Guardar bloquearía
      // modelos históricos inviables antes de que el usuario pueda corregirlos.
      await importar.mutateAsync({ workspaceId, modelo: instantanea.modelo as unknown as Record<string, unknown> });
      setModelo(instantanea.modelo as ModeloInput);
      setProgreso(totalMovimientos ? Math.round(100 / (totalMovimientos + 1)) : 100);
      for (const accion of accionTabla(instantanea.tablas)) await actualizar(accion);
      setProgreso(100);
      await Promise.all([recargar(), utils.cate.invalidate()]);
      toast.success("Excel aplicado", { description: `${totalMovimientos} movimiento(s) agregado(s). Revisa las pruebas del modelo.` });
    } catch (error) {
      setErrorServidor(error instanceof Error ? error.message : "La aplicación se interrumpió.");
      await recargar().catch(() => undefined);
      utils.cate.invalidate().catch(() => undefined);
      toast.error("La importación no terminó", { description: "Revisa las filas aplicadas antes de volver a importar. El servidor guarda cada fila por separado." });
    } finally {
      setAplicando(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader paso="PASO 00 · Datos maestros" titulo="Excel maestro" descripcion="Lleva tu configuración y la ejecución de la cosecha en un solo libro. Descarga el formato base, completa las hojas y revisa cada fila antes de aplicar."
        actions={<Button variant="outline" onClick={descargar} disabled={ocupado}><Download className="size-4" />Descargar plantilla</Button>} />

      <div className="grid gap-5 lg:grid-cols-3">
        <Seccion titulo="1. Prepara el libro" className="lg:col-span-1">
          <p className="text-sm text-muted-foreground">La plantilla conserva tus frentes, tarifas, personal y equipos actuales. Para dar de baja un frente, marca <code>activo</code> como <b>no</b>; no elimines su fila porque puede tener movimientos asociados.</p>
          <p className="mt-3 text-xs text-muted-foreground">Fechas: AAAA-MM-DD o dd/mm/aaaa. Porcentajes: fracción, por ejemplo 8 % se escribe <b>0.08</b>. Sí/no también se acepta como true/false.</p>
        </Seccion>
        <Seccion titulo="2. Carga y revisa" className="lg:col-span-2">
          <input ref={inputRef} id="excel-maestro" type="file" accept=".xlsx,.xls" className="sr-only" disabled={ocupado} onChange={event => { const file = event.target.files?.[0]; if (file) void cargar(file); }} />
          <div className="flex flex-col items-start gap-3 rounded border border-dashed border-border bg-muted/20 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3"><FileSpreadsheet className="mt-0.5 size-7 text-[oklch(0.58_0.13_65)]" /><div><p className="text-sm font-medium">{archivo || "Selecciona tu Excel maestro"}</p><p className="text-xs text-muted-foreground">Máximo recomendado: 10 MB. Las hojas desconocidas se ignoran.</p></div></div>
            <Button variant="secondary" onClick={() => inputRef.current?.click()} disabled={ocupado}>{lectura ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}{lectura ? "Validando…" : "Seleccionar archivo"}</Button>
          </div>
          {!resultado && !lectura && <p className="mt-3 text-xs text-muted-foreground">Todavía no se modifican tus datos. La vista previa valida el archivo completo antes de aplicar.</p>}
        </Seccion>
      </div>

      {resultado && (
        <div className="space-y-5">
          <Seccion titulo="Vista previa del archivo" extra={<Badge variant="outline">{resultado.errores.length ? `${resultado.errores.length} error(es)` : "Listo para revisar"}</Badge>}>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
              {HOJAS_IMPORTACION.map(nombre => {
                const hoja = resultado.hojas.find(h => h.nombre === nombre);
                return <div key={nombre} className="rounded border border-border/70 bg-background p-3"><div className="placa text-muted-foreground">{nombre}</div><div className="num mt-1 text-xl font-semibold">{hoja ? hoja.filas : "—"}</div><div className="text-[11px] text-muted-foreground">{hoja ? `${hoja.filas} fila(s) de datos` : "Hoja no incluida"}</div></div>;
              })}
            </div>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground"><span>Modelo: actualización de maestros</span><span>Movimientos: {totalMovimientos} fila(s) para agregar</span><span>ID original: no se conserva en movimientos; el router inserta cada fila.</span></div>
          </Seccion>
          {resultado.errores.length > 0 ? (
            <Alert variant="destructive"><AlertCircle /><AlertTitle>Corrige el Excel antes de aplicar</AlertTitle><AlertDescription>No se aplicará ninguna fila mientras haya errores. Los números corresponden a las filas del Excel, incluyendo la cabecera.</AlertDescription></Alert>
          ) : <Alert className="border-[oklch(0.70_0.07_155)]"><CheckCircle2 /><AlertTitle>Validación completada</AlertTitle><AlertDescription>Campos, IDs y relaciones correctos. Aplicar actualizará los maestros y agregará los movimientos; no borra filas existentes ni aplica escenarios.</AlertDescription></Alert>}
          {resultado.errores.length > 0 && <Seccion titulo="Errores por fila"><div className="max-h-80 overflow-y-auto divide-y divide-border">{[...resultado.errores].sort((a, b) => a.hoja.localeCompare(b.hoja) || a.fila - b.fila).map((error, i) => <div key={`${error.hoja}-${error.fila}-${i}`} className="flex items-start gap-3 py-2 text-sm"><Badge variant="outline" className="shrink-0">{error.hoja} · fila {error.fila}</Badge><span className="text-[oklch(0.52_0.16_30)]">{error.mensaje}</span></div>)}</div></Seccion>}
          <Seccion titulo="Movimientos a agregar"><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{Object.entries(NOMBRE_TABLAS).map(([tabla, nombre]) => <div key={tabla} className="rounded border border-border p-3"><div className="placa text-muted-foreground">{nombre}</div><div className="num mt-1 text-2xl">{resultado.tablas[tabla as keyof TablasImportacion].length}</div></div>)}</div>{resultado.advertencias.map((a, i) => <p key={i} className="mt-3 text-xs text-muted-foreground">{a}</p>)}</Seccion>
          {aplicando && <div className="space-y-2" role="status"><div className="flex justify-between text-xs"><span>Aplicando filas, por favor espera…</span><span>{progreso} %</span></div><Progress value={progreso} /></div>}
          {errorServidor && <Alert variant="destructive"><AlertCircle /><AlertTitle>Importación parcial o interrumpida</AlertTitle><AlertDescription>{errorServidor}</AlertDescription></Alert>}
          {aplicados && <Alert><CheckCircle2 /><AlertTitle>{errorServidor ? "Filas guardadas antes del error" : "Excel aplicado"}</AlertTitle><AlertDescription>{Object.entries(aplicados).map(([tabla, n]) => `${NOMBRE_TABLAS[tabla as keyof TablasImportacion]}: ${n}`).join(" · ")}. Descarga una plantilla nueva para importar otro lote.</AlertDescription></Alert>}
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4"><Button variant="outline" onClick={() => inputRef.current?.click()} disabled={ocupado}>Seleccionar otro archivo</Button><Button onClick={() => void aplicar()} disabled={!preparado}>{aplicando ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />}{aplicados ? "Importación aplicada" : "Aplicar al espacio de trabajo"}</Button></div>
        </div>
      )}
      {!resultado && !lectura && <Vacio titulo="Tus datos actuales quedan intactos">Descarga la plantilla, completa las hojas y selecciona el archivo para ver cuántas filas se importarán.</Vacio>}
    </div>
  );
}
