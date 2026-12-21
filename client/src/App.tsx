import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { lazy, Suspense, useEffect } from "react";
import { toast } from "sonner";
import { Route, Switch } from "wouter";
import { Shell } from "./components/cate/Shell";
import ErrorBoundary from "./components/ErrorBoundary";
import { loginErrorMessage } from "./const";
import { ModeloProvider } from "./contexts/ModeloContext";
import { ThemeProvider } from "./contexts/ThemeContext";

const Home = lazy(() => import("./pages/cate/Home"));
const Centro14 = lazy(() => import("./pages/cate/Centro14"));
const Proyecto13 = lazy(() => import("./pages/cate/Proyecto13"));
const NuevoProyecto = lazy(() => import("./pages/cate/NuevoProyecto"));
const ConfigPeriodo = lazy(() => import("./pages/cate/ConfigPeriodo"));
const ConfigFrentes = lazy(() => import("./pages/cate/ConfigFrentes"));
const ConfigCargos = lazy(() => import("./pages/cate/ConfigCargos"));
const ConfigEquipos = lazy(() => import("./pages/cate/ConfigEquipos"));
const Simulador = lazy(() => import("./pages/cate/Simulador"));
const Operacion = lazy(() => import("./pages/cate/Operacion"));
const Mantenimiento = lazy(() => import("./pages/cate/Mantenimiento"));
const Finanzas = lazy(() => import("./pages/cate/Finanzas"));
const Presupuesto = lazy(() => import("./pages/cate/Presupuesto"));
const Importar = lazy(() => import("./pages/cate/Importar"));
const Escenarios = lazy(() => import("./pages/cate/Escenarios"));
const Pruebas = lazy(() => import("./pages/cate/Pruebas"));
const Turnos = lazy(() => import("./pages/cate/Turnos"));
const Guardavias = lazy(() => import("./pages/cate/Guardavias"));
const Capacidad = lazy(() => import("./pages/cate/Capacidad"));
const Activos = lazy(() => import("./pages/cate/Activos"));
const Ofertas = lazy(() => import("./pages/cate/Ofertas"));
const Campo = lazy(() => import("./pages/cate/Campo"));

function Router() {
  return (
    <Shell>
      <Suspense fallback={<div className="py-20 text-center text-sm text-muted-foreground">Cargando módulo…</div>}>
        <Switch>
          <Route path="/" component={Proyecto13} />
          <Route path="/nuevo" component={Proyecto13} />
          <Route path="/clasico" component={NuevoProyecto} />
          <Route path="/datos" component={Centro14} />
          <Route path="/panel" component={Home} />
          <Route path="/config/periodo" component={ConfigPeriodo} />
          <Route path="/config/frentes" component={ConfigFrentes} />
          <Route path="/config/cargos" component={ConfigCargos} />
          <Route path="/config/equipos" component={ConfigEquipos} />
          <Route path="/turnos" component={Turnos} />
          <Route path="/capacidad" component={Capacidad} />
          <Route path="/activos" component={Activos} />
          <Route path="/ofertas" component={Ofertas} />
          <Route path="/simulador" component={Simulador} />
          <Route path="/operacion" component={Operacion} />
          <Route path="/guardavias" component={Guardavias} />
          <Route path="/campo" component={Campo} />
          <Route path="/mantenimiento" component={Mantenimiento} />
          <Route path="/finanzas" component={Finanzas} />
          <Route path="/presupuesto" component={Presupuesto} />
          <Route path="/importar" component={Importar} />
          <Route path="/escenarios" component={Escenarios} />
          <Route path="/pruebas" component={Pruebas} />
          <Route path="/404" component={NotFound} />
          <Route component={NotFound} />
        </Switch>
      </Suspense>
    </Shell>
  );
}

function App() {
  useEffect(() => {
    const message = loginErrorMessage();
    if (message) toast.error(message);
  }, []);

  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <ModeloProvider>
            <Router />
          </ModeloProvider>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
