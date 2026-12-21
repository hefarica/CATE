import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Activity,
  Calculator,
  FileText,
  Route,
  Users,
  ClipboardList,
  FileSpreadsheet,
  Gauge,
  Landmark,
  LogOut,
  Menu,
  Settings2,
  ShieldCheck,
  Sprout,
  Sparkles,
  Truck,
  Wallet,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useModelo } from "@/contexts/ModeloContext";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

const NAV = [
  { grupo: "Modelo", items: [
    { path: "/", label: "Nuevo proyecto", icon: Sparkles },
    { path: "/panel", label: "Panel de la zafra", icon: Gauge },
    { path: "/config/periodo", label: "1 · Periodo y ley", icon: Settings2 },
    { path: "/config/frentes", label: "2 · Frentes e ingenios", icon: Sprout },
    { path: "/config/cargos", label: "3 · Personal y cargos", icon: ClipboardList },
    { path: "/config/equipos", label: "4 · Equipos y paquetes", icon: Truck },
    { path: "/turnos", label: "5 · Turnos y dotación", icon: Users },
    { path: "/capacidad", label: "6 · Capacidad y guía diaria", icon: Gauge },
    { path: "/activos", label: "7 · Activos, alquiler justo y crédito", icon: Truck },
    { path: "/ofertas", label: "8 · Ofertas y cotización de paquetes", icon: FileText },
    { path: "/simulador", label: "9 · Simulador y optimizador", icon: Calculator },
  ] },
  { grupo: "Ejecución", items: [
    { path: "/operacion", label: "Diario y horas", icon: ClipboardList },
    { path: "/guardavias", label: "Guardavías y jornales", icon: Route },
    { path: "/campo", label: "Datos de campo y sensibilidad", icon: Activity },
    { path: "/mantenimiento", label: "Mantenimiento y combustible", icon: Truck },
    { path: "/finanzas", label: "Facturas, gastos y caja", icon: Wallet },
    { path: "/presupuesto", label: "Control presupuestal", icon: Landmark },
  ] },
  { grupo: "Datos", items: [
    { path: "/datos", label: "Simulaciones y datos", icon: Activity },
    { path: "/importar", label: "Excel maestro", icon: FileSpreadsheet },
    { path: "/escenarios", label: "Escenarios y decisiones", icon: ShieldCheck },
    { path: "/pruebas", label: "Pruebas del modelo", icon: ShieldCheck },
  ] },
];

export function Shell({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const [location] = useLocation();
  const [open, setOpen] = useState(false);

  if (loading) {
    return <div className="grid min-h-screen place-items-center text-sm text-muted-foreground">Cargando…</div>;
  }
  if (!user && location !== "/" && location !== "/nuevo") return <Login />;

  return (
    <div className="min-h-screen md:grid md:grid-cols-[260px_1fr]">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-[260px] overflow-y-auto bg-sidebar text-sidebar-foreground transition-transform md:static md:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <Marca />
        <WorkspaceSelector />
        <nav className="px-3 pb-6">
          {NAV.map(g => (
            <div key={g.grupo} className="mt-4">
              <div className="placa px-2 text-sidebar-foreground/50">{g.grupo}</div>
              {g.items.map(it => {
                const active = location === it.path;
                return (
                  <Link key={it.path} href={it.path} onClick={() => setOpen(false)}>
                    <span
                      className={cn(
                        "mt-1 flex items-center gap-2 rounded px-2 py-1.5 text-sm",
                        active ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-[inset_3px_0_0_oklch(0.66_0.14_60)]" : "hover:bg-sidebar-accent/60",
                      )}
                    >
                      <it.icon className="h-4 w-4 opacity-80" />
                      {it.label}
                    </span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
        <Usuario />
      </aside>
      {open && <div className="fixed inset-0 z-30 bg-black/40 md:hidden" onClick={() => setOpen(false)} />}
      <div className="min-w-0">
        <GuardarBarra />
        <button className="fixed right-3 top-3 z-20 rounded bg-sidebar p-2 text-sidebar-foreground md:hidden" onClick={() => setOpen(o => !o)} aria-label="Menú">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
        <main className="mx-auto max-w-[1400px] px-4 pb-16 pt-6 md:px-8 md:pt-8">{children}</main>
      </div>
    </div>
  );
}

function Marca() {
  return (
    <div className="flex items-center gap-2 px-4 pt-5">
      <div className="relative grid h-9 w-9 place-items-center rounded bg-[oklch(0.66_0.14_60)] font-display text-lg font-extrabold text-[oklch(0.22_0.05_155)]">
        C
        <span className="absolute -right-0.5 bottom-1 h-3 w-1 rotate-[28deg] rounded-sm bg-sidebar" />
      </div>
      <div>
        <div className="font-display text-lg font-bold leading-none">CATE</div>
        <div className="placa text-sidebar-foreground/60">control de costos</div>
      </div>
    </div>
  );
}

function WorkspaceSelector() {
  const { workspaceId, setWorkspaceId, nombreWs } = useModelo();
  const utils = trpc.useUtils();
  const { user: viewer } = useAuth();
  const list = trpc.cate.workspaces.list.useQuery(undefined, {enabled: !!viewer});
  const crear = trpc.cate.workspaces.create.useMutation();
  const [dialog, setDialog] = useState(false);
  const [nombre, setNombre] = useState("Mi contratista CATE");

  return (
    <div className="mx-3 mt-4 rounded border border-sidebar-border bg-sidebar-accent/40 p-2">
      <div className="placa text-sidebar-foreground/60">Espacio de trabajo</div>
      <select
        className="mt-1 w-full rounded bg-sidebar px-2 py-1.5 text-sm"
        value={workspaceId ?? ""}
        onChange={e => setWorkspaceId(Number(e.target.value) || null)}
      >
        {(list.data ?? []).length === 0 && <option value="">Sin espacios</option>}
        {(list.data ?? []).map(w => (
          <option key={w.id} value={w.id}>{w.nombre}</option>
        ))}
      </select>
      {workspaceId && <div className="mt-1 truncate text-[11px] text-sidebar-foreground/60">{nombreWs}</div>}
      <button className="mt-2 w-full rounded border border-dashed border-sidebar-border px-2 py-1 text-xs hover:bg-sidebar-accent" onClick={() => setDialog(true)}>
        + Nuevo contratista / operación
      </button>
      <Dialog open={dialog} onOpenChange={setDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Nuevo espacio de trabajo</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">Se configura con los datos base CATE 2026 (Frentes 1 y 3, tarifas de ingenios, cargos y equipos). Luego lo ajustas paso a paso.</p>
          <Input value={nombre} onChange={e => setNombre(e.target.value)} placeholder="Nombre" />
          <DialogFooter>
            <Button
              onClick={async () => {
                const r = await crear.mutateAsync({ nombre: nombre || "Contratista CATE", conDatosBase: true, capitalInicial: 0 });
                await utils.cate.workspaces.list.invalidate();
                setWorkspaceId(r.id);
                setDialog(false);
                toast.success("Espacio creado con datos base CATE");
              }}
            >
              Crear desde cero
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Usuario() {
  const { user } = useAuth();
  const { logout } = useAuth();
  return (
    <div className="mt-6 flex items-center justify-between gap-2 border-t border-sidebar-border px-4 py-4">
      <div className="min-w-0">
        <div className="truncate text-sm">{user?.name ?? "Usuario"}</div>
        <div className="truncate text-[11px] text-sidebar-foreground/60">{user?.email ?? ""}</div>
      </div>
      <button className="rounded p-1.5 hover:bg-sidebar-accent" onClick={() => logout()} aria-label="Salir">
        <LogOut className="h-4 w-4" />
      </button>
    </div>
  );
}

/** Barra superior: estado del modelo (sin guardar / guardado) y botón guardar. */
function GuardarBarra() {
  const { workspaceId, dirty, guardar, guardando } = useModelo();
  if (!workspaceId) return null;
  return (
    <div className={cn("flex h-11 items-center justify-end gap-3 border-b px-4 md:px-8", dirty ? "border-[oklch(0.66_0.14_60)] bg-[oklch(0.95_0.05_80)]" : "border-border bg-card")}>
      <span className="placa text-muted-foreground">{dirty ? "Cambios sin guardar" : "Modelo vigente"}</span>
      <Button size="sm" disabled={!dirty || guardando} onClick={() => guardar()}>
        {guardando ? "Guardando…" : "Guardar modelo"}
      </Button>
    </div>
  );
}

function Login() {
  return (
    <div className="grid min-h-screen md:grid-cols-[1.2fr_1fr]">
      <div className="textura-cana relative flex flex-col justify-between bg-[oklch(0.27_0.05_155)] p-10 text-[oklch(0.95_0.02_95)]">
        <div className="font-display text-2xl font-extrabold">CATE</div>
        <div>
          <h1 className="font-display max-w-xl text-5xl font-extrabold leading-[1.05]">La zafra se gana con números al día.</h1>
          <p className="mt-4 max-w-lg text-[oklch(0.85_0.03_120)]">
            Configura tus frentes desde cero, encuentra el paquete de terceros más rentable con una rentabilidad mínima exigida, y sigue cada tonelada: horas, combustible, facturas, cartera y capital de trabajo.
          </p>
        </div>
        <div className="placa text-[oklch(0.66_0.14_60)]">Valle del Cauca · Zafra 2026</div>
      </div>
      <div className="flex flex-col items-center justify-center gap-4 p-10">
        <h2 className="font-display text-2xl font-semibold">Ingresa a tu operación</h2>
        <Button size="lg" onClick={() => startLogin()}>Iniciar sesión</Button>
        <p className="max-w-sm text-center text-xs text-muted-foreground">Tus datos quedan en tu espacio de trabajo privado.</p>
      </div>
    </div>
  );
}
