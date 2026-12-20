import { useMemo, useState } from "react";
import { trpc } from "@/lib/trpc";
import { useModelo } from "@/contexts/ModeloContext";
import { Kpi, PageHeader, Seccion, Vacio } from "@/components/cate/ui";
import { cop, hoy, mm, mmS, pct, t, tono } from "@/components/cate/format";
import { evaluarModelo } from "@shared/cate/engine";
import type { Control as ControlData } from "@shared/cate/engine";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertTriangle,
  Target,
  Sprout,
  TrendingDown,
  RefreshCw,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

function Semáforo({
  desviacion,
  presupuesto,
}: {
  desviacion: number;
  presupuesto: number;
}) {
  if (presupuesto <= 0) return <Badge variant="outline">Sin presupuesto</Badge>;
  const relativa = Math.abs(desviacion / presupuesto);
  const nivel =
    relativa <= 0.05
      ? "Dentro de ±5 %"
      : relativa <= 0.1
        ? "Desviación ≤10 %"
        : "Fuera de control";
  return (
    <Badge
      variant="outline"
      className={
        relativa <= 0.05
          ? "border-green-300 bg-green-50 text-green-800"
          : relativa <= 0.1
            ? "border-amber-300 bg-amber-50 text-amber-800"
            : "border-red-300 bg-red-50 text-red-800"
      }
    >
      <span
        className={`mr-1.5 size-2 rounded-full ${relativa <= 0.05 ? "bg-green-600" : relativa <= 0.1 ? "bg-amber-500" : "bg-red-600"}`}
      />
      {nivel}
    </Badge>
  );
}
function colorDesviacion(desviacion: number, presupuesto: number): string {
  if (presupuesto <= 0) return "var(--muted-foreground)";
  const r = Math.abs(desviacion / presupuesto);
  return r <= 0.05 ? "#1F5B3A" : r <= 0.1 ? "#D98324" : "#B23A2E";
}
function Accion({
  titulo,
  valor,
  children,
}: {
  titulo: string;
  valor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-md border bg-background p-4">
      <p className="placa text-muted-foreground">{titulo}</p>
      <p className="num mt-2 text-2xl font-semibold text-[oklch(0.27_0.05_155)]">
        {valor}
      </p>
      <p className="mt-2 text-sm text-muted-foreground">{children}</p>
    </div>
  );
}

export default function Presupuesto() {
  const { workspaceId, modelo, loading } = useModelo();
  const wid = workspaceId ?? 0;
  const listo = !!workspaceId && !loading;
  const [corte, setCorte] = useState(hoy());
  const fechaCorte = /^\d{4}-\d{2}-\d{2}$/.test(corte) ? corte : hoy();
  const utils = trpc.useUtils();
  const controlQ = trpc.cate.control.useQuery(
    { workspaceId: wid, fechaCorte },
    { enabled: listo }
  );
  const c: ControlData | undefined = controlQ.data;
  const resultado = useMemo(() => evaluarModelo(modelo), [modelo]);
  const meta = modelo.periodo.metaMargen;
  const rentabilidad =
    c && c.ingresoDevengado > 0 ? c.utilidadAlDia / c.ingresoDevengado : 0;
  const sinEjecucion = (c?.toneladasIngresadas ?? 0) === 0;
  const enMeta =
    !!c &&
    c.ingresoDevengado > 0 &&
    rentabilidad >= meta &&
    c.utilidadAlDia >= 0;
  const barras = (c?.labores ?? []).map(l => ({
    nombre: l.labor,
    presupuesto: l.presupuesto,
    causado: l.causado,
    desviacion: l.desviacion,
  }));

  if (!workspaceId)
    return (
      <Vacio titulo="Selecciona tu espacio de trabajo">
        Elige un contratista para comparar su presupuesto con la ejecución real.
      </Vacio>
    );
  if (loading || controlQ.isLoading)
    return (
      <p role="status" className="p-8 text-muted-foreground">
        Calculando presupuesto y desviaciones…
      </p>
    );
  if (controlQ.error || !c)
    return (
      <Vacio titulo="No pudimos cargar el presupuesto">
        {controlQ.error?.message ??
          "El control no devolvió datos. Intenta nuevamente."}
      </Vacio>
    );

  const faltanCubrir = c.tFaltantesParaCubrir;
  const faltanMeta = c.tParaMeta;
  const costoMeta = c.costoABajar;

  return (
    <div className="space-y-6">
      <PageHeader
        paso="PASO 06 · CONTROL"
        titulo="Control presupuestal"
        descripcion="Compara el presupuesto aceptado del periodo con lo causado hasta hoy. Verde: dentro de ±5 %; ámbar: hasta 10 %; rojo: por encima de 10 %. Los semáforos miden desvío, no si el costo es barato."
        actions={
          <div className="flex items-end gap-2">
            <label className="space-y-1 text-sm">
              <span className="placa text-muted-foreground">
                Fecha de corte
              </span>
              <Input
                type="date"
                value={corte}
                onChange={e => setCorte(e.target.value)}
                className="w-44"
              />
            </label>
            <Button
              variant="outline"
              disabled={controlQ.isFetching}
              onClick={() => void utils.cate.control.invalidate()}
            >
              <RefreshCw className="size-4" />
              Actualizar
            </Button>
          </div>
        }
      />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <Kpi
          etiqueta="PRESUPUESTO DEL PERIODO"
          valor={mm(resultado.total.costo)}
          unidad="MM COP"
          nota={`${t(resultado.total.toneladas)} t programadas · ${modelo.periodo.diasConCaña} días con caña`}
        />
        <Kpi
          etiqueta="CAUSADO ACUMULADO"
          valor={mm(c.costoCausado)}
          unidad="MM COP"
          nota="Nómina u horas + operación + GG + otros gastos cargados"
        />
        <Kpi
          destacado
          etiqueta="DESVIACIÓN / TOTAL"
          valor={mmS(c.desviacionCosto)}
          unidad="MM COP"
          nota={
            resultado.total.costo > 0
              ? `${pct(c.desviacionCosto / resultado.total.costo)} sobre presupuesto del periodo`
              : "Configura un presupuesto mayor que cero"
          }
          tono={c.desviacionCosto > 0 ? "alerta" : "ok"}
        />
        <Kpi
          etiqueta="MARGEN PRESUPUESTADO"
          valor={pct(resultado.total.margenPct)}
          nota={`Utilidad ${mmS(resultado.total.margen)} MM · meta ${pct(meta)}`}
          tono={resultado.total.margenPct < meta ? "alerta" : "ok"}
        />
        <Kpi
          etiqueta="MARGEN AL DÍA"
          valor={c.ingresoDevengado > 0 ? pct(rentabilidad) : "—"}
          nota={`Utilidad real ${mmS(c.utilidadAlDia)} MM · ${t(c.toneladasIngresadas)} t ingresadas`}
          tono={c.ingresoDevengado > 0 && rentabilidad < meta ? "alerta" : "ok"}
        />
      </div>
      <p className="rounded-md border border-dashed border-border p-3 text-xs text-muted-foreground">
        El presupuesto cubre el periodo completo; causado y utilidad al día
        acumulan lo cargado hasta el corte. No compares un avance parcial con el
        total sin considerar los días ejecutados. La fecha se usa en el motor
        para clasificar la cartera vencida; el resumen de costos incluye los
        movimientos cargados.
      </p>
      {sinEjecucion && (
        <Vacio titulo="Todavía no puedes evaluar la ejecución">
          Carga caña en Ejecución diaria y gastos u horas en Finanzas. El
          presupuesto del modelo ya está calculado, pero faltan datos reales
          para comprobar su cumplimiento.
        </Vacio>
      )}

      <Seccion
        titulo="Presupuesto vs causado por labor"
        extra={
          <div className="flex flex-wrap gap-2 text-xs">
            <Badge variant="outline">Verde ±5 %</Badge>
            <Badge variant="outline">Ámbar ≤10 %</Badge>
            <Badge variant="outline">Rojo &gt;10 %</Badge>
          </div>
        }
      >
        {!barras.length ? (
          <Vacio titulo="Sin labores presupuestadas o ejecutadas">
            Configura las labores del frente y carga sus horas y costos para
            comparar el desvío. No se generan filas ficticias.
          </Vacio>
        ) : (
          <>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Labor</TableHead>
                    <TableHead className="text-right">Presupuesto</TableHead>
                    <TableHead className="text-right">Causado</TableHead>
                    <TableHead className="text-right">Desviación</TableHead>
                    <TableHead className="text-right">
                      Variación relativa
                    </TableHead>
                    <TableHead>Control</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {c.labores.map(l => (
                    <TableRow key={l.labor}>
                      <TableCell className="font-medium">{l.labor}</TableCell>
                      <TableCell className="num text-right">
                        ${cop(l.presupuesto)}
                      </TableCell>
                      <TableCell className="num text-right">
                        ${cop(l.causado)}
                      </TableCell>
                      <TableCell
                        className={`num text-right font-semibold ${tono(l.desviacion)}`}
                      >
                        ${cop(l.desviacion)}
                      </TableCell>
                      <TableCell
                        className={`num text-right ${tono(l.desviacion)}`}
                      >
                        {l.presupuesto > 0
                          ? pct(l.desviacion / l.presupuesto)
                          : "—"}
                      </TableCell>
                      <TableCell>
                        <Semáforo
                          desviacion={l.desviacion}
                          presupuesto={l.presupuesto}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Desviación = causado − presupuesto; la variación divide por el
              presupuesto de cada labor. Los valores son COP del periodo, no
              millones. El motor distribuye nómina por horas y operación por
              presupuesto de la labor; sin horas, la asignación de nómina queda
              incompleta.
            </p>
            <div className="mt-4 h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={barras}
                  margin={{ left: 12, right: 12, top: 12, bottom: 30 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="nombre"
                    tick={{ fontSize: 11 }}
                    interval={0}
                    angle={-12}
                    textAnchor="end"
                    height={60}
                  />
                  <YAxis
                    tickFormatter={v => mm(v, 0)}
                    tick={{ fontSize: 11 }}
                  />
                  <Tooltip
                    formatter={v => [`$${cop(Number(v))}`, "Desviación"]}
                    labelFormatter={v => `Labor: ${v}`}
                    contentStyle={{ borderRadius: 6, fontSize: 12 }}
                  />
                  <ReferenceLine y={0} stroke="#aaa" />
                  <Bar
                    dataKey="desviacion"
                    name="Causado − presupuesto"
                    radius={[3, 3, 0, 0]}
                  >
                    {barras.map(l => (
                      <Cell
                        key={l.nombre}
                        fill={colorDesviacion(l.desviacion, l.presupuesto)}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </Seccion>

      <Seccion
        titulo="Presupuesto por frente"
        extra={<Badge variant="outline">Total del periodo vs acumulado</Badge>}
      >
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Frente</TableHead>
                <TableHead className="text-right">Plan toneladas</TableHead>
                <TableHead className="text-right">Ingresadas</TableHead>
                <TableHead className="text-right">Presupuesto</TableHead>
                <TableHead className="text-right">Causado</TableHead>
                <TableHead className="text-right">Desviación</TableHead>
                <TableHead>Semáforo</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {resultado.frentes.map(f => {
                const real = c.porFrente.find(x => x.frenteId === f.frente.id);
                const causado = real?.causado ?? 0;
                const desviacion = causado - f.costo;
                return (
                  <TableRow key={f.frente.id}>
                    <TableCell className="font-medium">
                      {f.frente.nombre}
                      <p className="text-xs text-muted-foreground">
                        {f.frente.modalidad}
                      </p>
                    </TableCell>
                    <TableCell className="num text-right">
                      {t(f.toneladas)}
                    </TableCell>
                    <TableCell className="num text-right">
                      {t(real?.tIngresadas ?? 0)}
                    </TableCell>
                    <TableCell className="num text-right">
                      ${cop(f.costo)}
                    </TableCell>
                    <TableCell className="num text-right">
                      ${cop(causado)}
                    </TableCell>
                    <TableCell
                      className={`num text-right font-semibold ${tono(desviacion)}`}
                    >
                      ${cop(desviacion)}
                      <p className="text-[11px]">
                        {f.costo > 0 ? pct(desviacion / f.costo) : "—"}
                      </p>
                    </TableCell>
                    <TableCell>
                      <Semáforo desviacion={desviacion} presupuesto={f.costo} />
                    </TableCell>
                  </TableRow>
                );
              })}
              {!resultado.frentes.length && (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="py-8 text-center text-muted-foreground"
                  >
                    Configura frentes activos con toneladas/día para generar el
                    presupuesto por frente.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Causado por frente es la asignación del motor según personal y equipo.
          Los gastos generales y una parte del costo de operación no se imputan
          totalmente a un frente, por lo que la suma de filas no necesariamente
          coincide con el total causado.
        </p>
      </Seccion>

      <Seccion
        titulo="¿Qué hacer?"
        extra={
          <Badge variant="outline">
            {enMeta ? "Meta alcanzada" : "Brecha contra rentabilidad mínima"}
          </Badge>
        }
      >
        <div className="mb-4 rounded-md bg-muted/50 p-4 text-sm">
          <p className="flex items-center gap-2 font-medium">
            <Target className="size-4 text-[oklch(0.58_0.13_65)]" />
            Tu meta es {pct(meta)} de margen sobre lo devengado.
          </p>
          <p className="mt-2 text-muted-foreground">
            {sinEjecucion
              ? "Primero ingresa caña y costos reales: todavía no hay una base para decidir cuánto producir o ahorrar."
              : enMeta
                ? `Con ${t(c.toneladasIngresadas)} t ingresadas y ${mmS(c.utilidadAlDia)} MM de utilidad, ya cumples la rentabilidad mínima. Protege el costo de operación y la cobrabilidad.`
                : `La brecha de margen es ${mm(c.brechaMargen)} MM COP. Estas son alternativas independientes para alcanzar la meta, no acciones que debas sumar todas.`}
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <Accion
            titulo="1 · CAÑA PARA CUBRIR EL SALDO"
            valor={
              isFinite(faltanCubrir)
                ? `${t(faltanCubrir)} t`
                : "Tarifa insuficiente"
            }
          >
            {faltanCubrir <= 0
              ? "El ingreso devengado ya cubre el costo causado. No necesitas más caña solo para eliminar la pérdida."
              : isFinite(faltanCubrir)
                ? `Son toneladas adicionales a la tarifa promedio, no totales del periodo. Cubren la pérdida al día, pero no por sí solas el margen objetivo.`
                : "La tarifa promedio es cero. Valida tarifas del ingenio y registros de ingreso; no es posible resolver la pérdida únicamente agregando toneladas sin tarifa."}
          </Accion>
          <Accion
            titulo="2 · CAÑA PARA LLEGAR A LA META"
            valor={
              isFinite(faltanMeta)
                ? `${t(faltanMeta)} t`
                : "No se puede calcular"
            }
          >
            {faltanMeta <= 0
              ? "La utilidad ya supera la meta de rentabilidad."
              : isFinite(faltanMeta)
                ? `Toneladas adicionales al margen de contribución del modelo, después del costo por tonelada estimado. Contrasta capacidad y contratos antes de programarlas.`
                : "La contribución por tonelada no es positiva. Más caña con el mismo costo variable no alcanza la meta: primero cambia precio, rendimiento o estructura de costos."}
          </Accion>
          <Accion
            titulo="3 · COSTO A REDUCIR"
            valor={
              costoMeta <= 0 ? "Ya dentro de meta" : `$${mm(costoMeta)} MM`
            }
          >
            {costoMeta <= 0
              ? "No hace falta bajar costos para cumplir la rentabilidad mínima con la caña ya ingresada."
              : "Monto máximo a recortar del costo causado para cumplir la meta sin ingresar más caña. Ataca primero gastos no esenciales y revisa horas extra, consumo y proveedores."}
          </Accion>
        </div>
        <div className="mt-4 grid gap-3 border-t border-dashed pt-4 text-sm md:grid-cols-3">
          <p>
            <span className="placa text-muted-foreground">Caña actual</span>
            <span className="num mt-1 block text-lg font-semibold">
              {t(c.toneladasIngresadas)} t
            </span>
          </p>
          <p>
            <span className="placa text-muted-foreground">
              Utilidad devengada − causada
            </span>
            <span
              className={`num mt-1 block text-lg font-semibold ${tono(c.utilidadAlDia)}`}
            >
              {mmS(c.utilidadAlDia)} MM COP
            </span>
          </p>
          <p>
            <span className="placa text-muted-foreground">
              Objetivo de margen
            </span>
            <span className="num mt-1 block text-lg font-semibold">
              {mm(c.brechaMargen)} MM COP
            </span>
          </p>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Las alternativas usan la tarifa promedio, el costo estimado por
          tonelada y la meta del periodo. El recorte no autoriza incumplir
          obligaciones laborales o legales. No se suman las toneladas para
          cubrir pérdida y para alcanzar la meta: la meta ya incorpora cubrir el
          saldo.
        </p>
      </Seccion>
      <Seccion titulo="Alertas y datos faltantes">
        <div className="space-y-2">
          {c.alertas.map((a, i) => (
            <p key={i} className="flex items-start gap-2 text-sm">
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-[oklch(0.58_0.13_65)]" />
              {a}
            </p>
          ))}
          {!c.alertas.length && (
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Sprout className="size-4" />
              Sin alertas del motor. Sigue cargando horas y gastos para mantener
              el control al día.
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            Configura las labores desde el modelo. El cumplimiento presupuestal
            no reemplaza la revisión de jornada, seguridad y calidad de los
            equipos.
          </p>
        </div>
      </Seccion>
    </div>
  );
}
