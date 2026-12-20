import { useEffect, useMemo, useState } from "react";
import { PageHeader, Kpi, Seccion, CampoNum } from "@/components/cate/ui";
import { cop, mmS, pct, t, tono } from "@/components/cate/format";
import { useModelo } from "@/contexts/ModeloContext";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  calcularSensibilidad,
  evaluarDatoCampo,
  PARAMS_PLAN,
  type DatoCampo,
  type EstadoDatoCampo,
} from "@shared/cate/plan";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface FilaDato extends DatoCampo {
  id: string;
}
const campo =
  "w-full rounded border border-input bg-background px-2 py-1.5 text-sm";
const medido =
  "num w-28 rounded border border-input bg-background px-2 py-1.5 text-sm";
const colores: Record<EstadoDatoCampo, string> = {
  "SIN MEDIR": "text-muted-foreground",
  "REVISAR DATO": "text-destructive",
  OK: "text-[oklch(0.40_0.09_155)]",
};
function leer(clave: string): Record<string, Partial<DatoCampo>> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(clave) ?? "{}") as Record<
      string,
      Partial<DatoCampo>
    >;
  } catch {
    return {};
  }
}
export default function Campo() {
  const { modelo, resultado, workspaceId } = useModelo();
  const prefijo = `cate.plan.campo.${workspaceId ?? "base"}`;
  const [cambios, setCambios] = useState<Record<string, Partial<DatoCampo>>>(
    () => leer(prefijo)
  );
  const [almacen, setAlmacen] = useState(prefijo);
  const [frenteId, setFrenteId] = useState("todos");
  const [hipotesis, setHipotesis] = useState<{
    vidaH: number;
    residual: number;
  }>({ vidaH: PARAMS_PLAN.vidaH, residual: PARAMS_PLAN.residual });
  useEffect(() => {
    setAlmacen(prefijo);
    setCambios(leer(prefijo));
  }, [prefijo]);
  useEffect(() => {
    if (almacen === prefijo)
      localStorage.setItem(prefijo, JSON.stringify(cambios));
  }, [prefijo, almacen, cambios]);
  const datos = useMemo<FilaDato[]>(() => {
    const vacio = (
      id: string,
      concepto: string,
      valorHipotesis: number
    ): FilaDato => ({
      id,
      concepto,
      valorHipotesis,
      metodo: "",
      fuente: "",
      frecuencia: "",
      responsable: "",
      umbralAlerta: 0.1,
    });
    const filas: FilaDato[] = [
      vacio("uso", "Uso del equipo", modelo.periodo.factorUso),
      vacio(
        "disponibilidad",
        "Disponibilidad mecánica",
        modelo.periodo.disponibilidadMecanica
      ),
      vacio(
        "eficiencia",
        "Eficiencia operacional",
        modelo.periodo.eficienciaOperacional
      ),
    ];
    modelo.equipos.forEach(e => {
      const f =
        modelo.frentes.find(x => x.id === e.frenteId)?.nombre ?? e.frenteId;
      filas.push(
        vacio(`diesel:${e.id}`, `Diésel · ${e.tipo} · ${f}`, e.diarioGalH)
      );
      filas.push(
        vacio(`gal:${e.id}`, `Precio galón · ${e.tipo} · ${f}`, e.precioGal)
      );
      filas.push(
        vacio(`rend:${e.id}`, `Rendimiento · ${e.tipo} · ${f}`, e.rendTH)
      );
    });
    modelo.frentes
      .filter(f => f.activo)
      .forEach(f =>
        resultado.frentes
          .find(r => r.frente.id === f.id)
          ?.labores.forEach(l => {
            if (l.tarifa > 0)
              filas.push(
                vacio(
                  `tarifa:${f.id}:${l.labor}`,
                  `Tarifa ${l.labor} · ${f.nombre}`,
                  l.tarifa
                )
              );
          })
      );
    return filas.map(f => ({ ...f, ...cambios[f.id] }));
  }, [modelo, resultado, cambios]);
  const sensibilidad = useMemo(
    () =>
      calcularSensibilidad(
        modelo,
        frenteId === "todos" ? undefined : frenteId,
        hipotesis
      ),
    [modelo, frenteId, hipotesis]
  );
  const top = useMemo(
    () =>
      [...sensibilidad].sort((a, b) => b.prioridad - a.prioridad).slice(0, 10),
    [sensibilidad]
  );
  const topFactores = useMemo(
    () =>
      Array.from(new Set(sensibilidad.map(f => f.factor)))
        .map(factor => {
          const filas = sensibilidad.filter(f => f.factor === factor);
          return {
            factor,
            etiqueta: filas[0].etiqueta,
            unidades: filas[0].unidades,
            bajo: filas.find(f => f.cambio < 1)!,
            alto: filas.find(f => f.cambio > 1)!,
            prioridad: Math.max(...filas.map(f => f.prioridad)),
          };
        })
        .sort((a, b) => b.prioridad - a.prioridad)
        .slice(0, 10),
    [sensibilidad]
  );
  const tornado = useMemo(
    () =>
      [...topFactores]
        .reverse()
        .map(f => ({
          factor: f.etiqueta,
          bajo: f.bajo.deltaMargen,
          alto: f.alto.deltaMargen,
        })),
    [topFactores]
  );
  const actualizar = (id: string, cambio: Partial<DatoCampo>) =>
    setCambios(x => ({ ...x, [id]: { ...x[id], ...cambio } }));
  const conteos = datos.reduce<Record<string, number>>((s, d) => {
    const estado = evaluarDatoCampo(d).estado;
    s[estado] = (s[estado] ?? 0) + 1;
    return s;
  }, {});
  return (
    <div className="space-y-6">
      <PageHeader
        paso="PASO16_DATOS_CAMPO · Sensibilidad 20 · PASO14_ALQUILER_JUSTO"
        titulo="Datos de campo y sensibilidad"
        descripcion="Cada hipótesis necesita método, fuente, frecuencia, responsable y un umbral para compararla con la medición real; sin medición queda SIN MEDIR, y una desviación superior al umbral exige REVISAR DATO. La sensibilidad prueba −20 % y +20 % de un factor por separado sobre el margen del frente o del modelo total; cada variación es un escenario independiente y no se suma al presupuesto."
        actions={
          <Select value={frenteId} onValueChange={setFrenteId}>
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos los frentes</SelectItem>
              {modelo.frentes
                .filter(f => f.activo)
                .map(f => (
                  <SelectItem key={f.id} value={f.id}>
                    {f.nombre}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        }
      />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi
          etiqueta="Sin medir"
          valor={conteos["SIN MEDIR"] ?? 0}
          nota="Hipótesis, no evidencia de campo"
        />
        <Kpi
          etiqueta="Revisar dato"
          valor={conteos["REVISAR DATO"] ?? 0}
          tono="alerta"
          nota="Medición ausente/inválida o fuera del umbral"
        />
        <Kpi
          etiqueta="Datos dentro del umbral"
          valor={conteos.OK ?? 0}
          tono="ok"
          nota="Solo las filas efectivamente medidas"
        />
        <Kpi
          etiqueta="Escenarios evaluados"
          valor={sensibilidad.length}
          nota="10 factores × 2 variaciones; no se acumulan"
        />
      </div>
      <div className="rounded border border-dashed border-[oklch(0.66_0.14_60)] bg-[oklch(0.97_0.03_80)] p-3 text-sm">
        La base es el modelo vigente; escribe una medición real solo cuando
        tengas soporte. Los cambios de hipótesis y datos se guardan localmente
        en este espacio, no reemplazan el modelo ni un dato de Operación.
        Combina peores supuestos únicamente en otro escenario, con revalidación
        y aceptación explícita.
      </div>
      <Seccion
        titulo="Hipótesis y control de datos de campo"
        extra={
          <span className="text-xs text-muted-foreground">
            Umbral = desviación relativa permitida
          </span>
        }
      >
        <div className="max-h-[560px] overflow-auto">
          <table className="w-full min-w-[1360px] text-sm">
            <thead className="placa text-left text-muted-foreground">
              <tr>
                <th>Concepto</th>
                <th className="text-right">Hipótesis</th>
                <th className="text-right">Medido</th>
                <th className="text-right">Umbral</th>
                <th>Método</th>
                <th>Fuente</th>
                <th>Frecuencia</th>
                <th>Responsable</th>
                <th>Estado / alerta</th>
              </tr>
            </thead>
            <tbody>
              {datos.map(d => {
                const ev = evaluarDatoCampo(d);
                return (
                  <tr
                    key={d.id}
                    className={`border-t border-border ${ev.estado === "REVISAR DATO" ? "bg-[oklch(0.96_0.04_30)]" : ""}`}
                  >
                    <td className="max-w-56 py-2">
                      <b className="text-xs">{d.concepto}</b>
                      <span className="num block text-[10px] text-muted-foreground">
                        {d.id}
                      </span>
                    </td>
                    <td>
                      <input
                        type="number"
                        step="any"
                        className={medido}
                        value={d.valorHipotesis}
                        onChange={e =>
                          actualizar(d.id, {
                            valorHipotesis:
                              e.target.value === ""
                                ? 0
                                : Number(e.target.value),
                          })
                        }
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        step="any"
                        className={medido}
                        placeholder="Sin medir"
                        value={d.valorMedido ?? ""}
                        onChange={e =>
                          actualizar(d.id, {
                            valorMedido:
                              e.target.value === ""
                                ? undefined
                                : Number(e.target.value),
                          })
                        }
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        min={0}
                        step={1}
                        className={medido}
                        value={Math.round((d.umbralAlerta ?? 0.1) * 100)}
                        onChange={e =>
                          actualizar(d.id, {
                            umbralAlerta:
                              Math.max(0, Number(e.target.value)) / 100,
                          })
                        }
                      />
                      <span className="placa ml-1 text-muted-foreground">
                        %
                      </span>
                    </td>
                    {(
                      ["metodo", "fuente", "frecuencia", "responsable"] as const
                    ).map(k => (
                      <td key={k} className="min-w-36">
                        <input
                          className={campo}
                          value={d[k]}
                          placeholder={
                            k === "metodo"
                              ? "Horómetro / acta"
                              : k === "frecuencia"
                                ? "Diaria / semanal"
                                : k === "responsable"
                                  ? "Jefe / técnico"
                                  : "Soporte"
                          }
                          onChange={e =>
                            actualizar(d.id, { [k]: e.target.value })
                          }
                        />
                      </td>
                    ))}
                    <td className="min-w-48">
                      <Badge
                        variant={ev.estado === "OK" ? "default" : "outline"}
                        className={colores[ev.estado]}
                      >
                        {ev.estado}
                      </Badge>
                      <span
                        className={`num mt-1 block text-[10px] ${colores[ev.estado]}`}
                      >
                        Δ {pct(ev.desviacion, 1)}
                      </span>
                      <span
                        className="block text-[10px] text-muted-foreground"
                        title={ev.alerta}
                      >
                        {ev.alerta}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Sin medición no se convierte automáticamente a cero. El umbral compara
          ABS(medido − hipótesis) / ABS(hipótesis); si la hipótesis es cero y el
          medido no lo es, se exige revisar. La hipótesis de las tarifas sale de
          la tarifa efectiva del frente, incluido su flete; conserva separado el
          soporte pactado y el estimado.
        </p>
      </Seccion>
      <Seccion
        titulo="Top 10 · sensibilidad de margen"
        extra={
          <span className="text-xs text-muted-foreground">
            Prioridad = ABS(Δ margen) × unidades activas
          </span>
        }
      >
        <div className="mb-4 grid gap-3 md:grid-cols-2">
          <CampoNum
            etiqueta="Vida útil de referencia para sensibilidad"
            valor={hipotesis.vidaH}
            step={500}
            sufijo="h"
            onChange={v => setHipotesis(x => ({ ...x, vidaH: Math.max(1, v) }))}
          />
          <CampoNum
            etiqueta="Residual de referencia"
            valor={hipotesis.residual * 100}
            step={1}
            sufijo="%"
            onChange={v =>
              setHipotesis(x => ({
                ...x,
                residual: Math.max(0, Math.min(100, v)) / 100,
              }))
            }
          />
        </div>
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="h-80 lg:col-span-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={tornado}
                layout="vertical"
                margin={{ top: 8, right: 15, left: 18, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis
                  type="number"
                  fontSize={10}
                  tickFormatter={v => mmS(v)}
                />
                <YAxis
                  type="category"
                  dataKey="factor"
                  width={105}
                  fontSize={11}
                />
                <Tooltip formatter={(v: number) => `${mmS(v)} MM`} />
                <Legend />
                <ReferenceLine x={0} stroke="oklch(0.40_0.09_155)" />
                <Bar
                  dataKey="bajo"
                  name="−20 % margen MM"
                  fill="oklch(0.55_0.16_30)"
                />
                <Bar
                  dataKey="alto"
                  name="+20 % margen MM"
                  fill="oklch(0.62_0.10_155)"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="lg:col-span-2">
            <table className="w-full text-xs">
              <thead className="placa text-left text-muted-foreground">
                <tr>
                  <th>Factor</th>
                  <th className="text-right">−20 % MM</th>
                  <th className="text-right">+20 % MM</th>
                  <th className="text-right">Unidades</th>
                </tr>
              </thead>
              <tbody>
                {topFactores.map(f => (
                  <tr key={f.factor} className="border-t border-border">
                    <td className="py-1.5">{f.etiqueta}</td>
                    <td
                      className={`num text-right ${tono(f.bajo.deltaMargen)}`}
                    >
                      {mmS(f.bajo.deltaMargen)}
                    </td>
                    <td
                      className={`num text-right ${tono(f.alto.deltaMargen)}`}
                    >
                      {mmS(f.alto.deltaMargen)}
                    </td>
                    <td className="num text-right">{t(f.unidades, 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 text-[11px] text-muted-foreground">
              Orden por mayor impacto absoluto del par; ambos escenarios siguen
              separados.
            </p>
          </div>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Impactos de disponibilidad, utilización, demanda y tarifa se calculan
          con evaluarModelo. Vida útil, residual e inversión ajustan la posesión
          del activo propio desde las hipótesis de referencia; no alteran la
          base ni se suman como ahorros independientes. Un paquete alquilado o
          pago por tonelada puede mostrar impacto cero cuando ese componente no
          rige el costo; revisa el contrato. No se presupuestan de forma
          acumulativa los escenarios.
        </p>
      </Seccion>
    </div>
  );
}
