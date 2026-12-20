import { Kpi, PageHeader, Seccion } from "@/components/cate/ui";
import { cop, mm, mmS, pct, t, tono } from "@/components/cate/format";
import { useModelo } from "@/contexts/ModeloContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { simularPaquetes, sensibilidadToneladas } from "@shared/cate/engine";
import { PAQUETES } from "@shared/cate/paquetes";
import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const escenariosTurno = [
  { id: "actual", label: "Turno actual" },
  { id: "2x12", label: "2 turnos × 12 h" },
  { id: "3x8", label: "3 turnos × 8 h" },
] as const;

export default function Simulador() {
  const { modelo, resultado, optimo, equilibrio } = useModelo();
  const p = modelo.periodo;
  const [turno, setTurno] = useState<string>("actual");
  const [frente, setFrente] = useState<string>("todos");

  const periodoSim = useMemo(() => {
    if (turno === "actual") return undefined;
    return { turno: turno as "2x12" | "3x8", horasPorDia: turno === "2x12" ? 12 : 8 };
  }, [turno]);

  const sim = useMemo(() => simularPaquetes(modelo, periodoSim), [modelo, periodoSim]);
  const mejor = [...sim].filter(s => s.viable).sort((a, b) => b.margen - a.margen)[0];
  const mejorCosto = [...sim].sort((a, b) => b.margen - a.margen)[0];
  const p1 = sim.find(s => s.paquete.id === "P1")!;
  const p10 = sim.find(s => s.paquete.id === "P10")!;

  const sens = useMemo(
    () => sensibilidadToneladas(modelo, frente === "todos" ? undefined : frente, [0.75, 1, 1.5]),
    [modelo, frente],
  );
  const sensPkg = useMemo(
    () => sim.map(s => ({ id: s.paquete.id, margen: s.margen / 1e6, costo: s.costo / 1e6, viable: s.viable })),
    [sim],
  );
  const frentesSim = modelo.frentes.filter(f => f.activo && f.tDia > 0);

  return (
    <div className="space-y-6">
      <PageHeader
        paso="PASOS 5 a 11 · Simulación"
        titulo="Simulador de paquetes y sensibilidad"
        descripcion="Aplica cada paquete de contratación (máquina × operador × mantenimiento) a todos los equipos, compara contra la rentabilidad mínima, prueba escenarios de turno y mide cómo se mueve el costo al cambiar las toneladas."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Select value={turno} onValueChange={setTurno}>
              <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
              <SelectContent>
                {escenariosTurno.map(e => <SelectItem key={e.id} value={e.id}>{e.label}</SelectItem>)}
              </SelectContent>
            </Select>
            {turno !== "actual" && (
              <Button variant="outline" size="sm" onClick={() => setTurno("actual")}>Volver al turno vigente</Button>
            )}
          </div>
        }
      />
      {turno !== "actual" && (
        <div className="rounded border border-dashed border-[oklch(0.66_0.14_60)] bg-[oklch(0.97_0.03_80)] px-4 py-2 text-sm">
          Escenario de prueba <b>{periodoSim?.turno}</b> ({periodoSim?.horasPorDia} h por turno). No modifica el modelo vigente. Si lo adoptas, cámbialo en Periodo y vuelve a aceptar el escenario.
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Kpi etiqueta="Margen vigente" valor={mm(resultado.total.margen)} unidad="MM" tono={resultado.total.margen >= 0 ? "ok" : "alerta"} nota={pct(resultado.total.margenPct)} />
        <Kpi etiqueta="Mejor paquete global" valor={mejorCosto.paquete.id} nota={mejorCosto.viable ? "Cumple meta y cobertura" : "Ninguno cumple; el de mayor margen"} />
        <Kpi etiqueta="Margen de ese paquete" valor={mm(mejorCosto.margen)} unidad="MM" tono={mejorCosto.margen >= 0 ? "ok" : "alerta"} nota={pct(mejorCosto.margenPct)} />
        <Kpi etiqueta="P1 frente a P10" valor={mmS(p1.margen - p10.margen)} unidad="MM" tono={p1.margen >= p10.margen ? "ok" : "alerta"} nota="Ventaja de P1 sobre P10" />
        <Kpi etiqueta="Mezcla óptima" valor={mm(optimo.margenMezcla)} unidad="MM" tono={optimo.margenMezcla >= 0 ? "ok" : "alerta"} nota={`${mmS(optimo.ahorroMezcla)} vs vigente`} />
        <Kpi etiqueta="Cobertura mínima" valor={`${p.coberturaMin}/5`} nota={`Meta margen ${pct(p.metaMargen)}`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Seccion titulo="Los 10 paquetes aplicados a todos los equipos" className="lg:col-span-3">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sensPkg} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="id" fontSize={11} />
                <YAxis fontSize={11} />
                <Tooltip formatter={(v: number) => `${mm(v * 1e6)} MM`} />
                <ReferenceLine y={0} stroke="#444" />
                <Bar dataKey="margen" radius={[2, 2, 0, 0]}>
                  {sensPkg.map(d => (
                    <Cell key={d.id} fill={d.margen >= 0 ? "oklch(0.62 0.10 155)" : d.viable ? "oklch(0.66 0.14 60)" : "oklch(0.62 0.14 30)"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Seccion>
        <Seccion titulo="Veredicto" className="lg:col-span-2">
          {mejor ? (
            <p className="text-sm">
              El mejor paquete viable es <b>{mejor.paquete.nombre}</b> con margen de{" "}
              <span className={tono(mejor.margen)}>{mm(mejor.margen)} MM ({pct(mejor.margenPct)})</span>.
            </p>
          ) : (
            <p className="text-sm">
              <b>Ningún paquete global cumple la rentabilidad mínima de {pct(p.metaMargen)}.</b> Hay que actuar en la causa: jornada,
              toneladas por frente o nómina fija. El mayor margen lo da {mejorCosto.paquete.id} ({mm(mejorCosto.margen)} MM).
            </p>
          )}
          <p className="mt-2 text-sm">
            P10 (pago por tonelada) deja {mm(p10.margen)} MM y P1 {mm(p1.margen)} MM: diferencia{" "}
            <b className={tono(p1.margen - p10.margen)}>{mm(p1.margen - p10.margen)} MM</b>. En P10 el tercero cobra su margen
            sobre cada tonelada; con bajo rendimiento ese precio por tonelada sube el costo unitario.
          </p>
        </Seccion>
      </div>

      <Seccion titulo="Comparativo de paquetes">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="placa text-left text-muted-foreground">
              <tr>
                <th className="py-1">Paquete</th><th>Máquina</th><th>Operador</th><th>Mtto</th>
                <th className="text-right">Costo MM</th><th className="text-right">Margen MM</th><th className="text-right">Margen %</th>
                <th className="text-right">Nómina liberada</th><th className="text-right">Cob.</th><th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {sim.map(s => (
                <tr key={s.paquete.id} className={`border-t border-border ${optimo.actual?.paquete.id === s.paquete.id ? "bg-[oklch(0.96_0.03_90)]" : ""}`}>
                  <td className="py-1.5" title={s.paquete.descripcion}>
                    <b>{s.paquete.id}</b> <span className="text-xs text-muted-foreground">{s.paquete.corto}</span>
                  </td>
                  <td className="text-xs">{s.paquete.maquina}</td>
                  <td className="text-xs">{s.paquete.operador}</td>
                  <td className="text-xs">{s.paquete.mtto}</td>
                  <td className="num text-right">{mm(s.costo)}</td>
                  <td className={`num text-right ${tono(s.margen)}`}>{mm(s.margen)}</td>
                  <td className="num text-right">{pct(s.margenPct)}</td>
                  <td className="num text-right">{mm(s.nominaLiberada)}</td>
                  <td className="num text-right">{s.cobertura}/5</td>
                  <td>
                    {s.viable ? <Badge className="bg-[oklch(0.62_0.10_155)]">Viable</Badge> : <Badge variant="outline" className="text-[oklch(0.52_0.16_30)]">{s.motivos[0]}</Badge>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">Fila resaltada: paquete vigente del primer equipo. Función objetivo: margen ≥ {pct(p.metaMargen)} y cobertura ≥ {p.coberturaMin}/5 (máquina, operador, mantenimiento, diésel, llantas).</p>
      </Seccion>

      <Seccion titulo="Optimizador por equipo" extra={<span className="text-xs text-muted-foreground">Maximiza margen con costo mínimo por equipo</span>}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="placa text-left text-muted-foreground">
              <tr><th className="py-1">Equipo</th><th>Frente</th><th>Actual</th><th>Costo actual MM</th><th>Óptimo</th><th>Costo óptimo MM</th><th className="text-right">Ahorro MM</th><th>Ranking (más barato primero)</th></tr>
            </thead>
            <tbody>
              {optimo.equipos.map(e => (
                <tr key={e.equipoId} className="border-t border-border">
                  <td className="py-1.5">{e.tipo}</td>
                  <td className="text-xs">{modelo.frentes.find(f => f.id === e.frenteId)?.nombre}</td>
                  <td>{e.paqueteActual}</td>
                  <td className="num text-right">{mm(e.costoActual)}</td>
                  <td className="font-semibold">{e.paqueteOptimo}</td>
                  <td className="num text-right">{mm(e.costoOptimo)}</td>
                  <td className="num text-right text-[oklch(0.40_0.09_155)]">{mm(e.ahorro)}</td>
                  <td className="text-xs text-muted-foreground">{e.ranking.slice(0, 4).map(r => `${r.paqueteId} ${mm(r.totalMes)}${r.viable ? "" : "*"}`).join(" · ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">* incumple cobertura mínima. Se aplica desde Configuración › Equipos.</p>
      </Seccion>

      <Seccion titulo="Punto de equilibrio por frente">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {equilibrio.map(e => (
            <div key={e.frenteId} className="rounded border border-border p-3">
              <div className="flex items-baseline justify-between">
                <b>{e.frente}</b>
                <span className="text-xs text-muted-foreground">ingreso {cop(e.ingresoPorT)} COP/t</span>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
                <div>Opera<br /><b className="num">{t(e.tActualDia, 1)} t/d</b></div>
                <div>Equilibrio<br /><b className="num">{isFinite(e.tEquilibrioDia) ? `${t(e.tEquilibrioDia, 0)} t/d` : "—"}</b></div>
                <div>Meta {pct(p.metaMargen)}<br /><b className="num">{isFinite(e.tMetaDia) ? `${t(e.tMetaDia, 0)} t/d` : "—"}</b></div>
              </div>
              <div className="mt-2 text-xs text-muted-foreground">
                Fijo {mm(e.costoFijoPeriodo)} MM · variable {cop(e.costoVariablePorT)} COP/t · labor que más se resiente: {e.laborMasResiente}
              </div>
            </div>
          ))}
        </div>
      </Seccion>

      <Seccion
        titulo="Sensibilidad a las toneladas"
        extra={
          <Select value={frente} onValueChange={setFrente}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos los frentes</SelectItem>
              {frentesSim.map(f => <SelectItem key={f.id} value={f.id}>{f.nombre}</SelectItem>)}
            </SelectContent>
          </Select>
        }
      >
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="h-60 lg:col-span-3">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sens.map(s => ({ tDia: s.tDia, costo: s.costo / 1e6, margen: s.margen / 1e6, copT: s.copT }))} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="tDia" fontSize={11} tickFormatter={v => `${t(v, 0)} t/d`} />
                <YAxis yAxisId="l" fontSize={11} />
                <YAxis yAxisId="r" orientation="right" fontSize={11} />
                <Tooltip formatter={(v: number) => `${mm(v * 1e6)} MM`} labelFormatter={v => `${t(Number(v), 0)} t/día`} />
                <Legend />
                <ReferenceLine yAxisId="l" y={0} stroke="#444" />
                <Line yAxisId="l" type="monotone" dataKey="margen" name="Margen MM" stroke="oklch(0.52 0.10 155)" strokeWidth={2} />
                <Line yAxisId="r" type="monotone" dataKey="costo" name="Costo MM" stroke="oklch(0.62 0.14 30)" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="lg:col-span-2">
            <table className="w-full text-sm">
              <thead className="placa text-left text-muted-foreground">
                <tr><th className="py-1">t/día</th><th className="text-right">Costo MM</th><th className="text-right">COP/t</th><th className="text-right">Margen MM</th><th className="text-right">Δ margen</th></tr>
              </thead>
              <tbody>
                {sens.map(s => (
                  <tr key={s.factor} className={`border-t border-border ${s.factor === 1 ? "bg-[oklch(0.96_0.03_90)]" : ""}`}>
                    <td className="num py-1.5">{t(s.tDia, 0)} <span className="text-xs text-muted-foreground">({pct(s.factor - 1, 0)})</span></td>
                    <td className="num text-right">{mm(s.costo)}</td>
                    <td className="num text-right">{cop(s.copT)}</td>
                    <td className={`num text-right ${tono(s.margen)}`}>{mm(s.margen)}</td>
                    <td className={`num text-right ${tono(s.deltaMargen)}`}>{mmS(s.deltaMargen)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 text-xs text-muted-foreground">
              Si bajas toneladas, la nómina fija se reparte entre menos toneladas: el costo por tonelada sube y la labor más resentida
              es la de mayor costo por tonelada. Si subes toneladas, el costo total sube solo por la parte variable (equipos, diésel, mantenimiento).
            </p>
          </div>
        </div>
      </Seccion>

      <Seccion titulo="Margen por frente con cada paquete (MM)">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="placa text-left text-muted-foreground">
              <tr><th className="py-1">Frente</th>{PAQUETES.map(pq => <th key={pq.id} className="text-right">{pq.id}</th>)}</tr>
            </thead>
            <tbody>
              {frentesSim.map(f => (
                <tr key={f.id} className="border-t border-border">
                  <td className="py-1.5">{f.nombre}</td>
                  {sim.map(s => {
                    const m = s.frentes.find(x => x.frenteId === f.id)?.margen ?? 0;
                    return <td key={s.paquete.id} className={`num text-right ${tono(m)}`}>{mm(m)}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Seccion>
    </div>
  );
}
