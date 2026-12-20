import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { evaluarModelo, optimizar, puntoEquilibrio, type ResultadoModelo } from "@shared/cate/engine";
import { modeloBase } from "@shared/cate/seed";
import type { ModeloInput } from "@shared/cate/types";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";

const WS_KEY = "cate.workspaceId";

interface ModeloCtx {
  loading: boolean;
  workspaceId: number | null;
  setWorkspaceId: (id: number | null) => void;
  nombreWs: string;
  capitalInicial: number;
  modelo: ModeloInput;
  /** Edita el modelo en memoria (recalcula todo al instante). */
  setModelo: (m: ModeloInput | ((prev: ModeloInput) => ModeloInput)) => void;
  resultado: ResultadoModelo;
  optimo: ReturnType<typeof optimizar>;
  equilibrio: ReturnType<typeof puntoEquilibrio>;
  dirty: boolean;
  guardando: boolean;
  /** Guarda el modelo vigente (bloquea decisiones inviables). */
  guardar: (forzar?: boolean) => Promise<boolean>;
  recargar: () => Promise<void>;
  actualizarCapital: (v: number) => Promise<void>;
}

const Ctx = createContext<ModeloCtx | null>(null);

export function ModeloProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const [workspaceId, setWs] = useState<number | null>(() => {
    const v = typeof window !== "undefined" ? localStorage.getItem(WS_KEY) : null;
    return v ? Number(v) : null;
  });
  const utils = trpc.useUtils();
  const wsList = trpc.cate.workspaces.list.useQuery(undefined, { enabled: !!user });
  const modeloQ = trpc.cate.modelo.get.useQuery({ workspaceId: workspaceId ?? 0 }, { enabled: !!user && !!workspaceId });
  const save = trpc.cate.modelo.save.useMutation();
  const capitalM = trpc.cate.modelo.capital.useMutation();

  const [modelo, setModeloState] = useState<ModeloInput | null>(null);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (wsList.data && !workspaceId && wsList.data.length > 0) setWs(wsList.data[0].id);
  }, [wsList.data, workspaceId]);

  useEffect(() => {
    if (modeloQ.data) {
      setModeloState((modeloQ.data.modelo as ModeloInput) ?? modeloBase());
      setDirty(false);
    }
  }, [modeloQ.data]);

  const setWorkspaceId = (id: number | null) => {
    setWs(id);
    if (id) localStorage.setItem(WS_KEY, String(id));
    else localStorage.removeItem(WS_KEY);
    setModeloState(null);
  };

  const m = modelo ?? modeloBase();
  const resultado = useMemo(() => evaluarModelo(m), [m]);
  const optimo = useMemo(() => optimizar(m), [m]);
  const equilibrio = useMemo(() => puntoEquilibrio(m, resultado), [m, resultado]);

  const setModelo = (upd: ModeloInput | ((prev: ModeloInput) => ModeloInput)) => {
    setModeloState(prev => {
      const base = prev ?? m;
      return typeof upd === "function" ? upd(base) : upd;
    });
    setDirty(true);
  };

  const guardar = async (forzar = false) => {
    if (!workspaceId) return false;
    try {
      await save.mutateAsync({ workspaceId, modelo: m as unknown as Record<string, unknown>, forzar });
      setDirty(false);
      toast.success("Modelo guardado y vigente");
      await utils.cate.modelo.get.invalidate({ workspaceId });
      return true;
    } catch (e: any) {
      toast.error("Decisión inviable", { description: e?.message ?? "No se pudo guardar" });
      return false;
    }
  };

  const recargar = async () => {
    if (workspaceId) await utils.cate.modelo.get.invalidate({ workspaceId });
  };

  const actualizarCapital = async (v: number) => {
    if (!workspaceId) return;
    await capitalM.mutateAsync({ workspaceId, capitalInicial: v });
    await utils.cate.modelo.get.invalidate({ workspaceId });
    await utils.cate.workspaces.list.invalidate();
  };

  const ws = wsList.data?.find(w => w.id === workspaceId);
  return (
    <Ctx.Provider
      value={{
        loading: authLoading || wsList.isLoading || (!!workspaceId && modeloQ.isLoading),
        workspaceId,
        setWorkspaceId,
        nombreWs: ws?.nombre ?? "",
        capitalInicial: modeloQ.data?.capitalInicial ?? 0,
        modelo: m,
        setModelo,
        resultado,
        optimo,
        equilibrio,
        dirty,
        guardando: save.isPending,
        guardar,
        recargar,
        actualizarCapital,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useModelo() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useModelo debe usarse dentro de ModeloProvider");
  return c;
}
