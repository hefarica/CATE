import { importar14, plantilla14 } from "@/lib/cate/intercambio14";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { useModelo } from "@/contexts/ModeloContext";
import { trpc } from "@/lib/trpc";
import { montar13 } from "@shared/cate/panel13";
import { aCRM13 } from "@shared/cate/puente13";
import { normalizar13 } from "@shared/cate/diseno13";
import type { tablas13 } from "@shared/cate/export13";
import type { ModeloInput } from "@shared/cate/types";

const borrador = "cate.proyecto13.autenticacion";
type Entrada = NonNullable<ModeloInput["proyecto13"]>["entrada"];
type Plan = Parameters<typeof aCRM13>[0];

function alVolver(): Entrada | undefined {
  try {
    const raw = sessionStorage.getItem(borrador);
    return raw ? normalizar13(JSON.parse(raw)) : undefined;
  } catch {
    return undefined;
  }
}

export async function excel(tablas: ReturnType<typeof tablas13>) {
  try {
    const XLSX = await import("xlsx");
    const libro = XLSX.utils.book_new();
    for (const [nombre, filas] of Object.entries(tablas)) {
      const hoja = XLSX.utils.aoa_to_sheet(filas);
      hoja["!cols"] = filas[0].map((_, col) => ({
        wch: filas.reduce((ancho, fila) =>
          Math.min(62, Math.max(ancho, String(fila[col] ?? "").length + 3)), 14),
      }));
      if (hoja["!ref"] && filas.length > 1) hoja["!autofilter"] = { ref: hoja["!ref"] };
      XLSX.utils.book_append_sheet(libro, hoja, nombre);
    }
    XLSX.writeFile(libro, "CATE-Proyecto-V14.xlsx", { compression: true });
  } catch (error) {
    toast.error(error instanceof Error ? error.message : "No se pudo exportar el Excel.");
  }
}

export default function Proyecto13() {
  const host = useRef<HTMLDivElement>(null);
  const { user, loading } = useAuth();
  const { setWorkspaceId, setModelo, modelo, nombreWs, dirty } = useModelo();
  const [, navigate] = useLocation();
  const create = trpc.cate.workspaces.create.useMutation();
  const utils = trpc.useUtils();
  const adjuntos=useRef<{extra?: unknown;guardados?: unknown[]}>({});
  const [entrada, setEntrada] = useState<Entrada | undefined>(alVolver);
  const ocupado = useRef(false);
  const vigente = useRef(false);

  // La entrada se recupera únicamente al regresar del inicio de sesión solicitado.
  useEffect(() => {
    vigente.current = true;
    try { sessionStorage.removeItem(borrador); } catch { /* Almacenamiento deshabilitado. */ }
    return () => { vigente.current = false; };
  }, []);

  const guardar = async (plan: Plan) => {
    if (ocupado.current) return;
    if (loading) {
      toast.info("Se está validando tu sesión. Volvé a guardar en unos segundos.");
      return;
    }
    if (!user) {
      const datos = JSON.stringify(plan.entrada);
      toast.info("Para guardar necesitás iniciar sesión. Podés seguir simulando y descargar el Excel.", {
        duration: 12000,
        action: {
          label: "Ingresar y volver",
          onClick: () => {
            try {
              sessionStorage.setItem(borrador, datos);
              startLogin();
            } catch {
              toast.error("No se pudo iniciar sesión. Tu propuesta sigue abierta.");
            }
          },
        },
      });
      return;
    }
    if (dirty && !window.confirm("Hay cambios sin guardar en el espacio actual. ¿Querés salir de ese espacio y crear uno nuevo?")) return;
    ocupado.current = true;
    try {
      const preparado = aCRM13(plan);
      const { id } = await create.mutateAsync({
        nombre: plan.entrada.nombre,
        capitalInicial: plan.entrada.capital,
        modelo: preparado as unknown as Record<string, unknown>,
      });
      if (!id) throw new Error("No se recibió el identificador del proyecto.");
      void utils.cate.workspaces.list.invalidate().catch(() => {
        toast.warning("El proyecto se guardó. Actualizá la lista de espacios.");
      });
      if (!vigente.current) return;
      // Sembrar la consulta del espacio recién creado evita que el tablero
      // muestre las cifras de demostración mientras carga la primera lectura.
      utils.cate.modelo.get.setData({ workspaceId: id }, {
        nombre: plan.entrada.nombre, capitalInicial: plan.entrada.capital, modelo: preparado,
      });
      setWorkspaceId(id);
      setModelo(preparado);
      toast.success(plan.aprueba ? "Proyecto creado en un espacio nuevo." : "Borrador creado. Revisá las restricciones antes de operar.");
      navigate("/panel");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo guardar el proyecto.");
    } finally {
      ocupado.current = false;
    }
  };

  // Actualizar la sesión, la caché o una mutación conserva la edición del panel.
  const accion = useRef(guardar);
  useLayoutEffect(() => { accion.current = guardar; });
  useEffect(() => {
    if (!host.current) return;
    return montar13(host.current, { entrada, extra:adjuntos.current.extra, operacion:{guardados:adjuntos.current.guardados},excel, plantilla:plantilla14, importar:importar14, guardar: (plan: Plan) => accion.current(plan) });
  }, [entrada]);

  const base = modelo.proyecto13?.entrada;
  const reabrir = () => {
    if (!base || ocupado.current) return;
    if (!window.confirm("¿Reemplazar el formulario actual por una copia del diseño guardado? El original se conserva.")) return;
    try { adjuntos.current=(modelo.proyecto13?.datos14 as typeof adjuntos.current) || {};setEntrada(normalizar13(base)); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Revisá los datos de ese diseño."); }
  };

  return (
    <div className="min-w-0">
      {user && (
        <div className="mb-3 flex flex-wrap justify-end gap-4 text-sm text-primary print:hidden">
          {base && <button type="button" className="underline underline-offset-4" onClick={reabrir}>Usar diseño de {nombreWs || "este espacio"}</button>}
          <Link href="/clasico" className="underline underline-offset-4">Configurador clásico</Link>
        </div>
      )}
      <div ref={host} />
    </div>
  );
}
