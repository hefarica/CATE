import { useMemo, useState } from "react";
import { PageHeader, Kpi, Seccion, CampoNum } from "@/components/cate/ui";
import { cop, mmS, pct, t } from "@/components/cate/format";
import { useModelo } from "@/contexts/ModeloContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  alquilerJusto,
  alquilerLimiteH,
  calcularCapacidadFrente,
  calcularCredito,
  costoPropioMensual,
  evaluarZonaAlquiler,
  tarifaObjetivo,
  PARAMS_PLAN,
} from "@shared/cate/plan";
import { canonAHora } from "@shared/cate/engine";

interface ConfigActivo {
  valor: number;
  vidaH: number;
  vidaMeses: number;
  residual: number;
  preventivo: number;
  correctivo: number;
  galH: number;
  precioGal: number;
  operadorH: number;
  seguroAnual: number;
  recargo: number;
  precioCredito: number;
  inicialPct: number;
  tasaAnual: number;
  plazoMeses: number;
}
export default function Activos() {
  const { modelo, resultado } = useModelo();
  const p = modelo.periodo;
  const [cambios, setCambios] = useState<Record<string, Partial<ConfigActivo>>>(
    {}
  );
  const [creditoId, setCreditoId] = useState<string | null>(null);
  const activos = useMemo(
    () =>
      modelo.equipos.map(eq => {
        const mix = modelo.mix.find(m => m.equipoId === eq.id);
        const base: ConfigActivo = {
          valor: eq.valorEquipo,
          vidaH: PARAMS_PLAN.vidaH,
          vidaMeses: Math.ceil(
            PARAMS_PLAN.vidaH / Math.max(1, p.horasMesCanon)
          ),
          residual: PARAMS_PLAN.residual,
          preventivo: eq.pmH,
          correctivo: eq.correctivoH,
          galH: eq.diarioGalH,
          precioGal: eq.precioGal,
          operadorH:
            mix?.modoOperador === "Tercero hora"
              ? mix.operadorTerceroH
              : (mix?.operadorPropioH ?? 0),
          seguroAnual: p.seguroAdminPctAnual,
          recargo: 0,
          precioCredito: eq.valorEquipo,
          inicialPct: 0.2,
          tasaAnual: 0.12,
          plazoMeses: 60,
        };
        const c = { ...base, ...cambios[eq.id] };
        const justo = alquilerJusto(
          {
            valor: c.valor,
            residual: c.residual,
            vidaH: c.vidaH,
            preventivoH: c.preventivo,
            correctivoH: c.correctivo,
            galH: c.galH,
            precioGal: c.precioGal,
            operadorH: c.operadorH,
            seguroAdminAnual: c.seguroAnual,
            recargo: c.recargo,
          },
          p.horasMesCanon
        );
        const zona = evaluarZonaAlquiler(eq.alquilerH, justo.justoH);
        const credito = calcularCredito(
          c.precioCredito,
          c.inicialPct,
          c.tasaAnual,
          c.plazoMeses
        );
        const propio = costoPropioMensual(c.valor, c.residual, c.vidaMeses);
        const frente = modelo.frentes.find(f => f.id === eq.frenteId)!;
        const cap = calcularCapacidadFrente(frente, modelo.equipos, p, {
          tarifaCOP:
            resultado.frentes.find(f => f.frente.id === frente.id)?.tarifa ?? 0,
        });
        const fResult = resultado.frentes.find(
          f => f.frente.id === eq.frenteId
        );
        const otherEquipos = resultado.equipos
          .filter(
            x => x.equipo.frenteId === eq.frenteId && x.equipo.id !== eq.id
          )
          .reduce((s, x) => s + x.totalMes, 0);
        const fijos =
          (fResult?.manoObra ?? 0) + otherEquipos + (fResult?.materiales ?? 0);
        const horasPeriodo = cap.labores
          .filter(l => l.origen !== "Cuadrilla manual")
          .reduce((s, l) => s + l.horasEquipoPeriodo, 0);
        const ingresoEquivalente = fResult
          ? (fResult.ingreso * (1 - p.metaMargen) + fResult.manoObraLiberada) /
            (1 - p.metaMargen)
          : 0;
        const limiteH = alquilerLimiteH(
          ingresoEquivalente,
          p.metaMargen,
          p.ggPct,
          fijos,
          0,
          horasPeriodo
        );
        const labor = resultado.frentes
          .find(f => f.frente.id === eq.frenteId)
          ?.labores.find(l => l.labor === eq.labor);
        const objetivo = labor
          ? tarifaObjetivo(
              labor.manoObra + labor.equipos,
              fResult!.toneladas,
              p.metaMargen
            )
          : 0;
        return {
          eq,
          config: c,
          justo,
          zona,
          credito,
          propio,
          limiteH,
          objetivo,
          costo: resultado.equipos.find(x => x.equipo.id === eq.id),
          capacidad: cap,
        };
      }),
    [modelo, p, cambios, resultado]
  );
  const actualizar = (id: string, cambio: Partial<ConfigActivo>) =>
    setCambios(x => ({ ...x, [id]: { ...x[id], ...cambio } }));
  const creditoActivo = activos.find(a => a.eq.id === creditoId);
  return (
    <div className="space-y-6">
      <PageHeader
        paso="29_ALQUILER_EQUIPOS · PASO14_ALQUILER_JUSTO · Compra y cuota · Tabla de crédito"
        titulo="Activos: propio vs alquiler, alquiler justo y crédito"
        descripcion="El alquiler justo incluye posesión, mantenimiento preventivo/correctivo, diésel, operador y seguro/admin; se compara con la cotización por hora dentro de una zona ±10 %, sin sumar dos veces el mismo paquete. La posesión de caja es valor × (1 − residual) / vida meses; el pago del principal y los intereses del crédito se analizan por separado, no como un gasto extra junto a la depreciación."
      />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi
          etiqueta="Activos en la flota"
          valor={modelo.equipos.length}
          nota={`${modelo.equipos.reduce((s, e) => s + e.unidades, 0)} unidades cargadas`}
        />
        <Kpi
          etiqueta="Cotizaciones dentro de zona"
          valor={
            activos.filter(
              a => a.eq.alquilerH > 0 && a.zona.estado === "dentro"
            ).length
          }
          nota="Solo precio/h, no otros componentes contratados"
        />
        <Kpi
          etiqueta="Cotizaciones fuera de zona"
          valor={
            activos.filter(
              a => a.eq.alquilerH > 0 && a.zona.estado !== "dentro"
            ).length
          }
          tono="alerta"
          nota="Revisa qué cubre y si el servicio está incluido"
        />
        <Kpi
          etiqueta="Horas/mes canon"
          valor={p.horasMesCanon}
          unidad="h"
          nota="Vida h y residual son hipótesis editables"
        />
      </div>
      <div className="rounded border border-dashed border-[oklch(0.66_0.14_60)] bg-[oklch(0.97_0.03_80)] p-3 text-sm">
        Todo incluido debe cotizarse por hora con sus componentes descritos. Una
        hora barata no garantiza la meta: el límite de alquiler se deriva del
        margen de todo el frente, sus horas y los demás costos, mientras la
        tarifa objetivo divide el costo/t por (1 − meta). Las fichas y supuestos
        son locales a esta pantalla hasta que apliques una decisión en
        Escenarios.
      </div>
      {activos.map(
        ({
          eq,
          config: c,
          justo,
          zona,
          credito,
          propio,
          limiteH,
          objetivo,
          costo,
          capacidad,
        }) => (
          <Seccion
            key={eq.id}
            titulo={`${eq.tipo} · ${eq.id}`}
            extra={
              <Badge variant="outline">
                {modelo.frentes.find(f => f.id === eq.frenteId)?.nombre} ·{" "}
                {eq.unidades} unidad(es)
              </Badge>
            }
          >
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
              <CampoNum
                etiqueta="Valor activo"
                valor={c.valor}
                step={1000000}
                sufijo="COP"
                onChange={v =>
                  actualizar(eq.id, {
                    valor: Math.max(0, v),
                    precioCredito:
                      c.precioCredito === eq.valorEquipo
                        ? Math.max(0, v)
                        : c.precioCredito,
                  })
                }
              />
              <CampoNum
                etiqueta="Vida útil"
                valor={c.vidaH}
                step={500}
                sufijo="h"
                onChange={v => actualizar(eq.id, { vidaH: Math.max(1, v) })}
              />
              <CampoNum
                etiqueta="Vida posesión"
                valor={c.vidaMeses}
                step={1}
                sufijo="meses"
                onChange={v => actualizar(eq.id, { vidaMeses: Math.max(1, v) })}
              />
              <CampoNum
                etiqueta="Residual"
                valor={c.residual * 100}
                step={1}
                sufijo="%"
                onChange={v =>
                  actualizar(eq.id, {
                    residual: Math.max(0, Math.min(100, v)) / 100,
                  })
                }
              />
              <CampoNum
                etiqueta="Preventivo"
                valor={c.preventivo}
                step={1000}
                sufijo="COP/h"
                onChange={v =>
                  actualizar(eq.id, { preventivo: Math.max(0, v) })
                }
              />
              <CampoNum
                etiqueta="Correctivo"
                valor={c.correctivo}
                step={1000}
                sufijo="COP/h"
                onChange={v =>
                  actualizar(eq.id, { correctivo: Math.max(0, v) })
                }
              />
              <CampoNum
                etiqueta="Consumo"
                valor={c.galH}
                step={0.1}
                sufijo="gal/h"
                onChange={v => actualizar(eq.id, { galH: Math.max(0, v) })}
              />
              <CampoNum
                etiqueta="Precio galón"
                valor={c.precioGal}
                step={100}
                sufijo="COP/gal"
                onChange={v => actualizar(eq.id, { precioGal: Math.max(0, v) })}
              />
              <CampoNum
                etiqueta="Operador"
                valor={c.operadorH}
                step={1000}
                sufijo="COP/h"
                onChange={v => actualizar(eq.id, { operadorH: Math.max(0, v) })}
              />
              <CampoNum
                etiqueta="Seguro/admin anual"
                valor={c.seguroAnual * 100}
                step={1}
                sufijo="%"
                onChange={v =>
                  actualizar(eq.id, { seguroAnual: Math.max(0, v) / 100 })
                }
              />
              <CampoNum
                etiqueta="Recargo alquiler"
                valor={c.recargo * 100}
                step={1}
                sufijo="%"
                onChange={v =>
                  actualizar(eq.id, { recargo: Math.max(0, v) / 100 })
                }
              />
              <Kpi
                etiqueta="Precio cotizado"
                valor={cop(eq.alquilerH)}
                unidad="COP/h"
                nota={`Canon equivalente ${cop(canonAHora(eq.canonMes, p))} COP/h`}
              />
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-5">
              <Kpi
                etiqueta="Alquiler justo"
                valor={cop(justo.justoH)}
                unidad="COP/h"
              />
              <Kpi
                etiqueta="Alquiler justo mensual"
                valor={mmS(justo.justoMes)}
                unidad="MM"
              />
              <Kpi
                etiqueta="Zona de negociación"
                valor={eq.alquilerH > 0 ? zona.estado : "sin cotización"}
                nota={
                  eq.alquilerH > 0
                    ? zona.alerta
                    : "Carga una cotización en Equipos"
                }
                tono={
                  eq.alquilerH <= 0 || zona.estado === "dentro"
                    ? "neutro"
                    : "alerta"
                }
              />
              <Kpi
                etiqueta="Límite alquiler frente"
                valor={cop(limiteH)}
                unidad="COP/h"
                nota="Total de máquinas alquiladas; no asignar el límite completo a cada unidad"
                tono={limiteH < 0 ? "alerta" : "neutro"}
              />
              <Kpi
                etiqueta="Tarifa objetivo labor"
                valor={cop(objetivo)}
                unidad="COP/t"
                nota="Costo de esa labor / (1 − meta), no cuota de máquina aislada"
              />
            </div>
            {eq.alquilerH > 0 && (
              <p className="mt-2 text-xs text-muted-foreground">
                Rango justo: {cop(zona.inferior)}–{cop(zona.superior)} COP/h.
                Barato para el arrendador significa negociar a la baja;
                sobreprecio exige revisar servicios y soportes antes de
                descartar. Recargo {pct(c.recargo, 0)} explícito;{" "}
                {PARAMS_PLAN.nota}.
              </p>
            )}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded border border-border p-3">
              <div>
                <b className="text-sm">Compra a crédito vs posesión de caja</b>
                <p className="mt-1 text-xs text-muted-foreground">
                  Costo vigente del paquete: {mmS(costo?.totalMes ?? 0)}{" "}
                  MM/periodo · h efectivas{" "}
                  {t(
                    capacidad.labores.reduce(
                      (s, l) => s + l.horasEquipoPeriodo,
                      0
                    ),
                    1
                  )}{" "}
                  en el periodo.
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCreditoId(creditoId === eq.id ? null : eq.id)}
              >
                {creditoId === eq.id ? "Ocultar crédito" : "Ver crédito"}
              </Button>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-3 xl:grid-cols-6">
              <CampoNum
                etiqueta="Precio crédito"
                valor={c.precioCredito}
                step={1000000}
                sufijo="COP"
                onChange={v =>
                  actualizar(eq.id, { precioCredito: Math.max(0, v) })
                }
              />
              <CampoNum
                etiqueta="Inicial"
                valor={c.inicialPct * 100}
                step={1}
                sufijo="%"
                onChange={v =>
                  actualizar(eq.id, {
                    inicialPct: Math.max(0, Math.min(100, v)) / 100,
                  })
                }
              />
              <CampoNum
                etiqueta="Tasa anual"
                valor={c.tasaAnual * 100}
                step={0.1}
                sufijo="%"
                onChange={v =>
                  actualizar(eq.id, { tasaAnual: Math.max(0, v) / 100 })
                }
              />
              <CampoNum
                etiqueta="Plazo"
                valor={c.plazoMeses}
                step={1}
                sufijo="meses"
                onChange={v =>
                  actualizar(eq.id, { plazoMeses: Math.max(1, Math.round(v)) })
                }
              />
              <Kpi
                etiqueta="Cuota mensual"
                valor={mmS(credito.cuota)}
                unidad="MM"
              />
              <Kpi
                etiqueta="Posesión caja mensual"
                valor={mmS(propio.posesionCaja)}
                unidad="MM"
                nota={`Cuota − posesión: ${mmS(credito.cuota - propio.posesionCaja)} MM`}
                tono={credito.cuota - propio.posesionCaja < 0 ? "ok" : "alerta"}
              />
            </div>
            {creditoId === eq.id && (
              <div className="mt-4 max-h-[420px] overflow-auto">
                <table className="w-full min-w-[700px] text-sm">
                  <thead className="placa text-left text-muted-foreground">
                    <tr>
                      <th>Mes</th>
                      <th className="text-right">Saldo inicial</th>
                      <th className="text-right">Cuota</th>
                      <th className="text-right">Interés</th>
                      <th className="text-right">Principal</th>
                      <th className="text-right">Saldo final</th>
                    </tr>
                  </thead>
                  <tbody>
                    {credito.tabla.map(f => (
                      <tr key={f.mes} className="border-t border-border">
                        <td className="num py-1">{f.mes}</td>
                        <td className="num text-right">
                          {cop(f.saldoInicial)}
                        </td>
                        <td className="num text-right">{cop(f.cuota)}</td>
                        <td className="num text-right">{cop(f.interes)}</td>
                        <td className="num text-right">{cop(f.capital)}</td>
                        <td className="num text-right">{cop(f.saldoFinal)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-3 text-xs text-muted-foreground">
                  Principal financiado {mmS(credito.principal)} MM · intereses{" "}
                  {mmS(credito.totalIntereses)} MM. Depreciación separada:{" "}
                  {mmS(propio.depreciacion)} MM/mes · residual{" "}
                  {mmS(propio.residualCOP)} MM. La amortización es de caja; la
                  depreciación es contable y no debe sumarse otra vez como
                  salida de efectivo.
                </p>
              </div>
            )}
            <p className="mt-3 text-xs text-muted-foreground">
              El límite se calcula con evaluarModelo: ingreso × (1 − meta) / (1
              + GG), menos nómina y demás costos, dividido entre horas totales
              del frente. Incluye la liberación autorizada si existe; no
              multiplica el límite por unidades ni trata una máquina como fuente
              exclusiva del ingreso del frente.
            </p>
          </Seccion>
        )
      )}
      {activos.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Carga equipos en Configuración › Equipos para crear sus fichas.
        </p>
      )}
    </div>
  );
}
