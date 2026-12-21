import { Kpi, PageHeader, Seccion } from "@/components/cate/ui";
import { cop, mm, mmS, pct, t, tono } from "@/components/cate/format";
import { useModelo } from "@/contexts/ModeloContext";
import { paqueteById } from "@shared/cate/paquetes";
import { Link } from "wouter";
import { ArrowRight, AlertTriangle, CheckCircle2 } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function Home() {
  const { modelo, resultado, optimo, equilibrio } = useModelo();
  const p = modelo.periodo;
  const d = modelo.proyecto13;
  const franjas = d?.frentes?.some(f => f.turno === '12x24' || f.turno === '12/24');
  const rutas = d?.frentes?.some(f => f.rutas?.length > 1);
  const limitado = d?.frentes?.some(f => f.flota?.factible === false);
  const alcanzan = optimo.paquetesGlobales.filter(g => g.ingreso > 0 && g.margenPct >= p.metaMargen).length;
  const T = resultado.total;
  const cumpleMeta = T.margenPct >= p.metaMargen;
  const margenPorFrente = Math.max(1, ...resultado.frentes.map(f => Math.abs(f.margen)));
  const alertas = resultado.frentes.flatMap(f => f.alertas.map(a => `${f.frente.nombre}: ${a}`));
  const labores = resultado.frentes.flatMap(f =>
    f.labores.map(l => ({ frente: f.frente.nombre, ...l })),
  );
  const eqConMejora = optimo.equipos.filter(e => e.ahorro > 1);
  const datoPkg = optimo.paquetesGlobales.map(s => ({
    id: s.paquete.id,
    nombre: s.paquete.id,
    margen: s.margen / 1e6,
    actual: optimo.actual?.paquete.id === s.paquete.id,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        paso={`Periodo de ${p.diasOperacion} días · turno ${p.turno}`}
        titulo="Tablero del contratista"
        descripcion={`Modelo CATE multifrente. Función objetivo: margen ≥ ${pct(p.metaMargen)} del ingreso, con cobertura mínima de ${p.coberturaMin}/5 componentes por equipo. Configura, simula y luego controla la ejecución real.`}
        actions={
          <Link href="/" className="inline-flex items-center gap-2 rounded bg-[oklch(0.27_0.05_155)] px-4 py-2 text-sm text-[oklch(0.96_0.02_90)] hover:opacity-90">
            + Crear nuevo frente de cosecha
          </Link>
        }
      />

      {d && (
        <section className="rounded-xl border border-emerald-900/20 bg-emerald-50/70 px-5 py-4 text-emerald-950">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-1">
            <h2 className="font-semibold">Diseño inicial · meta de {pct(d.entrada?.meta)} sobre ventas</h2>
            <span className="text-xs font-medium">Propuesta sin aprobar · millones de COP</span>
          </div>
          <dl className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            {[
              ["Costo del periodo", mm(d.costo, 2)],
              ["Ingreso de referencia", mm(d.ingreso, 2)],
              ["Tarifa propuesta · COP/t", cop(d.tarifa, 2)],
              ["Venta a la propuesta", mm(d.ingresoMeta, 2)],
              ["Utilidad proyectada", mmS(d.utilidadMeta, 2)],
            ].map(([label, value]) => (
              <div key={label}><dt className="text-xs opacity-80">{label}</dt><dd className="mt-1 font-mono text-lg font-semibold">{value}</dd></div>
            ))}
          </dl>
          <p className="mt-3 text-sm">
            {limitado ? "La capacidad no cubre lo solicitado. Revisá las restricciones antes de cotizar. " : ""}
            {franjas ? "La rotación 12/24 distribuye dos turnos diarios entre tres grupos. Validá los relevos y descansos. " : ""}
            {rutas ? "El diseño conserva los ciclos por municipio. El simulador clásico usa kilómetros ponderados por frente. " : ""}
            La propuesta conserva el cálculo original. El simulador clásico que sigue usa las tarifas de referencia y recalcula la jornada, los jornales y los equipos con sus propias reglas.
          </p>
        </section>
      )}
      {d && <h2 className="font-semibold">Simulador clásico · escenario independiente</h2>}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Kpi etiqueta="Caña del periodo" valor={t(T.toneladas)} unidad="t" nota={`${t(modelo.frentes.filter(f => f.activo).reduce((s, f) => s + f.tDia, 0))} t/día × ${p.diasConCaña} días`} />
        <Kpi etiqueta="Ingreso por tarifa" valor={mm(T.ingreso)} unidad="MM" nota={`${cop(T.toneladas ? T.ingreso / T.toneladas : 0)} COP/t`} />
        <Kpi etiqueta="Costo total" valor={mm(T.costo)} unidad="MM" nota={`${cop(T.copT)} COP/t`} />
        <Kpi destacado etiqueta="Margen del periodo" valor={mm(T.margen)} unidad="MM" tono={T.margen >= 0 ? "ok" : "alerta"} nota={<span className={tono(T.margen)}>{pct(T.margenPct)} del ingreso</span>} />
        <Kpi etiqueta="Meta rentabilidad" valor={cumpleMeta ? "Cumple" : "No cumple"} tono={cumpleMeta ? "ok" : "alerta"} nota={`${pct(p.metaMargen)} mínimo`} />
        <Kpi etiqueta="Personas en nómina" valor={t(T.personas)} nota={`MO ${mm(T.manoObra)} MM · equipos ${mm(T.equipos)} MM`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Seccion titulo="Frentes activos" className="lg:col-span-3" extra={<Link href="/config/frentes" className="text-xs underline">Configurar</Link>}>
          <div className="space-y-4">
            {resultado.frentes.map(f => (
              <div key={f.frente.id}>
                <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                  <div>
                    <span className="font-semibold">{f.frente.nombre}</span>
                    <span className="ml-2 text-muted-foreground">
                      {f.frente.modalidad} · {t(f.frente.tDia, 1)} t/día · {f.frente.ingenio}
                    </span>
                  </div>
                  <div className="num">
                    ingreso {mm(f.ingreso)} · costo {mm(f.costo)} ·{" "}
                    <span className={tono(f.margen)}>margen {mm(f.margen)} MM ({pct(f.margenPct)})</span>
                  </div>
                </div>
                {f.servicioGuardavias && (
                  <p className="text-xs text-muted-foreground">
                    Guardavías por demanda · {t(f.servicioGuardavias.jornales)} jornales · {mm(f.servicioGuardavias.valor, 2)} MM incluidos en mano de obra, fuera de nómina.
                  </p>
                )}
                <div className="mt-1 flex h-2 overflow-hidden rounded bg-muted">
                  <div className="h-full bg-[oklch(0.62_0.10_155)]" style={{ width: `${(f.costo / margenPorFrente) * 100}%` }} />
                  <div className={f.margen >= 0 ? "h-full bg-[oklch(0.66_0.14_60)]" : "h-full bg-[oklch(0.62_0.16_30)]"} style={{ width: `${(Math.abs(f.margen) / margenPorFrente) * 100}%` }} />
                </div>
              </div>
            ))}
            {resultado.frentes.length === 0 && <p className="text-sm text-muted-foreground">No hay frentes activos con toneladas.</p>}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-muted-foreground md:grid-cols-5">
            <div>Costo máquina<br /><b className="num text-foreground">{mm(resultado.componentes.maquina)} MM</b></div>
            <div>Operador<br /><b className="num text-foreground">{mm(resultado.componentes.operador)} MM</b></div>
            <div>Diésel<br /><b className="num text-foreground">{mm(resultado.componentes.diesel)} MM</b></div>
            <div>Mantenimiento<br /><b className="num text-foreground">{mm(resultado.componentes.mtto)} MM</b></div>
            <div>Llantas / seguros<br /><b className="num text-foreground">{mm(resultado.componentes.llantas)} MM</b></div>
          </div>
        </Seccion>

        <div className="space-y-6 lg:col-span-2">
          <Seccion titulo="Rentabilidad mínima" extra={<Link href="/simulador" className="text-xs underline">Simulador</Link>}>
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={datoPkg} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="nombre" fontSize={11} />
                  <YAxis fontSize={11} />
                  <Tooltip formatter={(v: number) => `${mm(v * 1e6)} MM`} />
                  <ReferenceLine y={0} stroke="#444" />
                  <Bar dataKey="margen" radius={[2, 2, 0, 0]}>
                    {datoPkg.map(d => (
                      <Cell key={d.id} fill={d.margen >= 0 ? "oklch(0.62 0.10 155)" : "oklch(0.62 0.14 30)"} opacity={d.actual ? 1 : 0.75} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Al aplicar un solo paquete a toda la flota, {alcanzan} de {optimo.paquetesGlobales.length} alcanzan la meta de {pct(p.metaMargen)}. La mezcla por equipo genera un cambio de{" "}
              <span className={tono(optimo.ahorroMezcla)}>{mmS(optimo.ahorroMezcla)} MM</span> frente al vigente.
            </p>
          </Seccion>

          <Seccion titulo="Alertas">
            {alertas.length === 0 ? (
              <p className="flex items-center gap-2 text-sm"><CheckCircle2 className="size-4 text-[oklch(0.45_0.10_155)]" /> Sin alertas.</p>
            ) : (
              <ul className="space-y-1.5 text-sm">
                {alertas.slice(0, 6).map((a, i) => (
                  <li key={i} className="flex gap-2"><AlertTriangle className="mt-0.5 size-4 shrink-0 text-[oklch(0.66_0.14_60)]" />{a}</li>
                ))}
              </ul>
            )}
          </Seccion>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Seccion titulo="Punto de equilibrio por frente" extra={<Link href="/simulador" className="text-xs underline">Sensibilidad</Link>}>
          <table className="w-full text-sm">
            <thead className="placa text-left text-muted-foreground">
              <tr><th className="py-1">Frente</th><th className="text-right">Opera</th><th className="text-right">Equilibrio</th><th className="text-right">Para meta</th><th>Labor más resentida</th></tr>
            </thead>
            <tbody>
              {equilibrio.map(e => (
                <tr key={e.frenteId} className="border-t border-border">
                  <td className="py-1.5">{e.frente}</td>
                  <td className="num text-right">{t(e.tActualDia, 1)}</td>
                  <td className="num text-right">{isFinite(e.tEquilibrioDia) ? t(e.tEquilibrioDia, 0) : "—"}</td>
                  <td className="num text-right">{isFinite(e.tMetaDia) ? t(e.tMetaDia, 0) : "—"}</td>
                  <td className="text-xs">{e.laborMasResiente} <span className="num">({pct(e.laborResientePct)})</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-xs text-muted-foreground">t/día necesarias. El costo fijo (nómina) se reparte entre menos toneladas: por eso bajar toneladas encarece la tonelada.</p>
        </Seccion>

        <Seccion titulo="Optimizador por equipo" extra={<Link href="/simulador" className="text-xs underline">Detalle</Link>}>
          {eqConMejora.length === 0 ? (
            <p className="text-sm">Cada equipo ya usa su paquete más económico.</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="placa text-left text-muted-foreground">
                <tr><th className="py-1">Equipo</th><th>Actual</th><th>Óptimo</th><th className="text-right">Ahorro MM</th></tr>
              </thead>
              <tbody>
                {eqConMejora.map(e => (
                  <tr key={e.equipoId} className="border-t border-border">
                    <td className="py-1.5">{e.tipo}</td>
                    <td title={paqueteById(e.paqueteActual).nombre}>{e.paqueteActual}</td>
                    <td>{e.paqueteOptimo}</td>
                    <td className="num text-right text-[oklch(0.40_0.09_155)]">{mm(e.ahorro)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {optimo.motivosMezcla.length > 0 && (
            <p className="mt-2 text-xs text-muted-foreground">Aun con la mezcla óptima: {optimo.motivosMezcla.join("; ")}.</p>
          )}
        </Seccion>
      </div>

      <Seccion titulo="Labores del periodo" extra={<Link href="/presupuesto" className="text-xs underline">Control presupuestal <ArrowRight className="inline size-3" /></Link>}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="placa text-left text-muted-foreground">
              <tr>
                <th className="py-1">Frente</th><th>Labor</th><th className="text-right">t</th><th className="text-right">Tarifa COP/t</th>
                <th className="text-right">Ingreso MM</th><th className="text-right">MO MM</th><th className="text-right">Equipos MM</th>
                <th className="text-right">Mat. MM</th><th className="text-right">Costo COP/t</th><th className="text-right">Margen MM</th>
              </tr>
            </thead>
            <tbody>
              {labores.map((l, i) => (
                <tr key={i} className="border-t border-border">
                  <td className="py-1.5">{l.frente}</td>
                  <td>{l.labor}</td>
                  <td className="num text-right">{t(l.toneladas)}</td>
                  <td className="num text-right">{cop(l.tarifa)}</td>
                  <td className="num text-right">{mm(l.ingreso)}</td>
                  <td className="num text-right">{mm(l.manoObra)}</td>
                  <td className="num text-right">{mm(l.equipos)}</td>
                  <td className="num text-right">{mm(l.materiales)}</td>
                  <td className="num text-right">{cop(l.copT)}</td>
                  <td className={`num text-right ${tono(l.margen)}`}>{mm(l.margen)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Seccion>
    </div>
  );
}
