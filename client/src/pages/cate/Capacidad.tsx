import { useMemo, useState } from "react";
import { PageHeader, Kpi, Seccion, CampoNum } from "@/components/cate/ui";
import { cop, mm, pct, t, h } from "@/components/cate/format";
import { useModelo } from "@/contexts/ModeloContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  calcularCapacidadFrente,
  capacidadLabor,
  PARAMS_PLAN,
  PARAMS_TRANSPORTE,
  reasignarFlota,
  type FrenteFlota,
  type OpcionesCapacidad,
} from "@shared/cate/plan";
import { tarifaFrente } from "@shared/cate/engine";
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

export default function Capacidad() {
  const { modelo, resultado } = useModelo();
  const p = modelo.periodo;
  const [frenteId, setFrenteId] = useState("todos");
  const [opciones, setOpciones] = useState<
    Record<string, Partial<OpcionesCapacidad>>
  >({});
  const [minutosTraslado,setMinutosTraslado]=useState(0);
  const [verReasignacion, setVerReasignacion] = useState(false);
  const capacidades = useMemo(
    () =>
      modelo.frentes
        .filter(
          f =>
            f.activo &&
            f.tDia > 0 &&
            (frenteId === "todos" || f.id === frenteId)
        )
        .map(f => {
          const ing = modelo.ingenios.find(i => i.nombre === f.ingenio);
          const km =
            modelo.distancias.find(
              d => d.frenteId === f.id && d.ingenioId === ing?.id
            )?.km ?? 0;
          const personas = (
            labor:
              | "Corte manual"
              | "Corte mecanico"
              | "Alce"
              | "Cadeneo"
              | "Transporte"
          ) =>
            modelo.cargos
              .filter(c => c.labor === labor)
              .reduce((s, c) => s + (c.personasPorFrente[f.id] ?? 0), 0);
          const opts = {
            km,
            tarifaCOP: tarifaFrente(f, modelo.ingenios, modelo.distancias),
            manualCutTH: PARAMS_PLAN.corteManualTHPersona,
            personasCorte: personas(
              f.modalidad === "Mecanizado" ? "Corte mecanico" : "Corte manual"
            ),
            personasAlce: personas("Alce"),
            personasCadeneo: personas("Cadeneo"),
            personasTransporte: personas("Transporte"),
            ...opciones[f.id],
          };
          return {
            frente: f,
            opciones: opts,
            capacidad: calcularCapacidadFrente(f, modelo.equipos, p, opts),
          };
        }),
    [modelo, frenteId, p, opciones]
  );
  const reasignacion = useMemo(() => {
    const frentes: FrenteFlota[] = capacidades
      .map(f => ({
        frenteId: f.frente.id,
        nombre: f.frente.nombre,
        cuotaTDia: f.frente.tDia,
        grupo: f.opciones.km > 0 ? [f.frente.ingenio,f.frente.modalidad,p.tViaje].join("|") : "",
        ciclo: f.capacidad.transporte,
        flota: f.capacidad.transporte.flotaAsignada,
        horasDisponiblesDia: f.capacidad.transporte.horasUtiles ?? PARAMS_TRANSPORTE.horasDisponiblesDia,
        toneladasPorViaje: p.tViaje,
      }));
    return reasignarFlota(frentes,minutosTraslado);
  }, [capacidades, p.tViaje,minutosTraslado]);
  const totalCuota = capacidades.reduce((s, f) => s + f.capacidad.cuotaTDia, 0);
  const totalDemanda = capacidades.reduce(
    (s, f) => s + f.capacidad.demandaTDia,
    0
  );
  const grafica = capacidades.flatMap(f =>
    f.capacidad.labores.map(l => ({
      frente: f.frente.nombre,
      labor: l.labor,
      efectiva: l.efectivaTHDia,
      nominal: l.nominalTHDia,
    }))
  );
  const equiposDetalle = capacidades.flatMap(f =>
    modelo.equipos
      .filter(
        e =>
          e.frenteId === f.frente.id &&
          e.unidades > 0 &&
          e.labor !== "Mantenimiento" &&
          e.labor !== "Todas"
      )
      .map(e => ({
        e,
        plan: capacidadLabor(e, p, f.capacidad.cuotaTDia, f.opciones),
        costo: resultado.equipos.find(r => r.equipo.id === e.id),
      }))
  );
  return (
    <div className="space-y-6">
      <PageHeader
        paso="19_EQUIPOS_CAPACIDAD · 20_HORAS_OPERACION · 25_GUIA_DIARIA"
        titulo="Capacidad, cuello de botella y guía diaria"
        descripcion="La capacidad nominal es unidades × t/h × horas/día; la efectiva descuenta uso, disponibilidad mecánica y eficiencia operacional. La entrega del frente es el MIN entre corte/alce, cadeneo y transporte, y la cuota es el MIN entre demanda y esa entrega; no sumes producciones de labores consecutivas."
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
          etiqueta="Demanda seleccionada"
          valor={t(totalDemanda, 0)}
          unidad="t/día"
        />
        <Kpi
          etiqueta="Cuota facturable"
          valor={t(totalCuota, 0)}
          unidad="t/día"
          destacado
          tono={totalCuota < totalDemanda ? "alerta" : "ok"}
        />
        <Kpi
          etiqueta="Facturación diaria"
          valor={mm(
            capacidades.reduce((s, f) => s + f.capacidad.facturacionDia, 0)
          )}
          unidad="MM"
          nota="Cuota × tarifa del frente, no ingreso real de báscula"
        />
        <Kpi
          etiqueta="Diésel previsto"
          valor={t(
            equiposDetalle.reduce((s, x) => s + x.plan.dieselGalDia, 0),
            1
          )}
          unidad="gal/día"
          nota={`Uso ${pct(p.factorUso, 0)} · disp. ${pct(p.disponibilidadMecanica, 0)} · efic. ${pct(p.eficienciaOperacional, 0)}`}
        />
      </div>
      <Seccion
        titulo="Reasignación diaria de flota (libro V11: ociosas → frentes con déficit)"
        extra={
          <Button
            size="sm"
            variant="outline"
            onClick={() => setVerReasignacion(v => !v)}
          >
            {verReasignacion ? "Ocultar" : "Ver propuesta"}
          </Button>
        }
      >
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Kpi
            etiqueta="Déficit antes"
            valor={t(reasignacion.deficitAntesTDia, 0)}
            unidad="t/día"
            tono={reasignacion.deficitAntesTDia > 0 ? "alerta" : "ok"}
          />
          <Kpi
            etiqueta="Déficit después"
            valor={t(reasignacion.deficitDespuesTDia, 0)}
            unidad="t/día"
            destacado
            tono={reasignacion.deficitDespuesTDia > 0 ? "alerta" : "ok"}
          />
          <Kpi
            etiqueta="Toneladas recuperadas"
            valor={t(reasignacion.toneladasRecuperadas, 0)}
            unidad="t/día"
            nota="sin comprar ni alquilar flota adicional"
          />
          <Kpi
            etiqueta="Traslados propuestos"
            valor={t(reasignacion.movimientos.length, 0)}
            unidad="TM"
            nota={`ociosas antes ${t(reasignacion.ociosasAntes, 0)} · después ${t(reasignacion.ociosasDespues, 0)}`}
          />
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Se protege la cuota del donante con viajes completos y se priorizan las toneladas recuperables entre frentes del mismo ingenio y modalidad. Confirmá trenes, permisos y capacidad de campo antes del despacho. Con cero minutos se muestra el máximo teórico.
        </p>
        <CampoNum etiqueta="Tiempo perdido por traslado" valor={minutosTraslado} step={1} sufijo="min" onChange={v=>setMinutosTraslado(Math.min(1440,Math.max(0,v||0)))}/>
        {verReasignacion && (
          <div className="mt-3 grid gap-4 lg:grid-cols-2">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="placa text-left text-muted-foreground">
                  <tr>
                    <th>Frente</th>
                    <th className="text-right">TM antes</th>
                    <th className="text-right">Cede</th>
                    <th className="text-right">Recibe</th>
                    <th className="text-right">Déficit antes</th>
                    <th className="text-right">Déficit después</th>
                  </tr>
                </thead>
                <tbody>
                  {reasignacion.frentes
                    .filter(f => f.cedidas > 0 || f.recibidas > 0)
                    .map(f => (
                      <tr key={f.frenteId} className="border-t border-border">
                        <td className="py-2">{f.nombre}</td>
                        <td className="num text-right">{t(f.flotaInicial, 0)}</td>
                        <td className="num text-right">{t(f.cedidas, 0)}</td>
                        <td className="num text-right">{t(f.recibidas, 0)}</td>
                        <td className="num text-right">{t(f.deficitAntes, 0)}</td>
                        <td className="num text-right">{t(f.deficitTDia, 0)}</td>
                      </tr>
                    ))}
                  {reasignacion.movimientos.length === 0 && (
                    <tr>
                      <td className="py-2 text-muted-foreground" colSpan={6}>
                        No hay tractomulas ociosas que se puedan ceder hoy.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="space-y-1 text-sm">
              {reasignacion.alertas.length === 0 ? (
                <p className="text-emerald-700">
                  Todos los frentes quedan cubiertos después de la
                  reasignación.
                </p>
              ) : (
                reasignacion.alertas.map(a => (
                  <p key={a} className="text-destructive">
                    {a}
                  </p>
                ))
              )}
            </div>
          </div>
        )}
      </Seccion>
      <Seccion titulo="Comparar capacidad de cada labor (t/día)">
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={grafica}
              margin={{ top: 8, right: 8, left: -10, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="labor" fontSize={11} />
              <YAxis fontSize={11} tickFormatter={v => t(v, 0)} />
              <Tooltip formatter={v => `${t(Number(v), 1)} t/día`} />
              <Legend />
              <ReferenceLine
                y={totalDemanda / Math.max(1, capacidades.length)}
                stroke="oklch(0.66 0.14 60)"
                strokeDasharray="5 4"
              />
              <Bar
                dataKey="nominal"
                name="Nominal"
                fill="oklch(0.76 0.06 95)"
                radius={[2, 2, 0, 0]}
              />
              <Bar
                dataKey="efectiva"
                name="Efectiva"
                fill="oklch(0.40 0.09 155)"
                radius={[2, 2, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          La línea de demanda es promedio de los frentes seleccionados. El
          detalle por frente compara su demanda propia. Los rendimientos de
          cuadrillas manuales se estiman con una hipótesis editable y no
          sustituyen la ficha certificada de equipo.
        </p>
      </Seccion>
      {capacidades.map(({ frente, capacidad, opciones: opts }) => (
        <div key={frente.id} className="space-y-4">
          <Seccion
            titulo={`${frente.nombre} · ${frente.modalidad}`}
            extra={<Badge variant="outline">{capacidad.cuello}</Badge>}
          >
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <Kpi
                etiqueta="Demanda"
                valor={t(capacidad.demandaTDia, 0)}
                unidad="t/día"
              />
              <Kpi
                etiqueta="Entrega mínima"
                valor={t(capacidad.entregaTHDia, 0)}
                unidad="t/día"
                tono={
                  capacidad.cuotaTDia < capacidad.demandaTDia ? "alerta" : "ok"
                }
              />
              <Kpi
                etiqueta="Cuota"
                valor={t(capacidad.cuotaTDia, 0)}
                unidad="t/día"
                destacado
              />
              <Kpi
                etiqueta="Ciclo por viaje"
                valor={t(capacidad.cicloH, 2)}
                unidad="h"
                nota={`${t(opts.km, 0)} km · ${p.tViaje} t/viaje × 90 %`}
              />
            </div>
            {capacidad.alerta && (
              <p className="mt-3 text-sm text-destructive">
                {capacidad.alerta}
              </p>
            )}
            <div className="mt-4 rounded-md border border-border p-3">
              <p className="placa text-xs text-muted-foreground">
                Transporte · libro CapacidadFrentes V11 · {capacidad.transporte.perfil} · {capacidad.transporte.horasUtiles} h
              </p>
              <div className="mt-2 grid grid-cols-2 gap-3 md:grid-cols-5">
                <Kpi
                  etiqueta="Ciclo V11"
                  valor={t(capacidad.transporte.cicloMin, 1)}
                  unidad="min"
                  nota={`${t(capacidad.transporte.viajesEquipoDia, 2)} viajes/TM/día · ${t(capacidad.transporte.toneladasEquipoDia, 0)} t/TM`}
                />
                <Kpi
                  etiqueta="Flota media"
                  valor={t(capacidad.transporte.equiposRequeridos, 2)}
                  unidad="TM"
                  nota={`Enteras ${capacidad.transporte.mulasEnteras ?? "sin ciclo"} · asignadas ${capacidad.transporte.flotaAsignada}`}
                />
                <Kpi
                  etiqueta="Capacidad media"
                  valor={t(capacidad.transporte.capacidadTDia, 0)}
                  unidad="t/día"
                  nota={`${t(capacidad.transporte.tHTractomula, 1)} t/h por TM`}
                />
                <Kpi
                  etiqueta="Cubrimiento"
                  valor={t(capacidad.transporte.cubrimiento, 2)}
                  unidad="×"
                  tono={
                    capacidad.transporte.flotaAsignada > 0 &&
                    capacidad.transporte.cubrimiento < 1
                      ? "alerta"
                      : "ok"
                  }
                />
                <Kpi
                  etiqueta="Faltante con viajes completos"
                  valor={t(capacidad.transporte.deficitEntero, 0)}
                  unidad="t/día"
                  tono={
                    capacidad.transporte.deficitEntero > 0 || capacidad.transporte.equiposOciosos > 0 ? "alerta" : "ok"
                  }
                  nota={`${t(capacidad.transporte.equiposOciosos, 0)} TM a revisar`}
                />
              </div>
            </div>
            <p className="my-2 text-sm">{capacidad.transporte.viajesCompletos} ciclos por mula · {capacidad.transporte.viajesNecesarios} viajes de flota para la cuota · {t(capacidad.transporte.capacidadEntera,1)} t/día en viajes completos.</p>
            {capacidad.transporte.umbralCiclo && capacidad.transporte.umbralCiclo.recuperar > 1e-6 && (
              <p className="my-2 text-sm font-medium">
                Con {capacidad.transporte.umbralCiclo.porTiempo} tractomulas se necesitan {capacidad.transporte.umbralCiclo.vueltas} viajes por unidad en el pico.
                El ciclo debe bajar a {t(capacidad.transporte.umbralCiclo.limite, 2)} min.
                Validá que se puedan recuperar {t(capacidad.transporte.umbralCiclo.recuperar, 2)} min por ciclo antes de descontar equipos.
              </p>
            )}
            <div className="mt-4 grid gap-3 md:grid-cols-3">
              <label>Referencia del ciclo
                <select className="block w-full border p-2" value={opts.perfilTransporte??"Mensual"} onChange={ev=>{
                  const perfilTransporte=ev.target.value as OpcionesCapacidad["perfilTransporte"];
                  setOpciones(x=>({...x,[frente.id]:{...x[frente.id],perfilTransporte,minutosManiobraFrente:undefined,minutosEsperaIngenio:undefined,horasTransporte:undefined}}));
                }}>
                  <option value="Mensual">Mes · 70 min en total y 21,9 km/h</option>
                  <option value="Diario">Día · 60 min más maniobra</option>
                  <option value="Distancia">Sensibilidad · 45 min a más de 10 km</option>
                </select>
              </label>
              <CampoNum etiqueta="Horas útiles" valor={capacidad.transporte.horasUtiles??17} step={0.5} sufijo="h" onChange={v=>setOpciones(x=>({...x,[frente.id]:{...x[frente.id],perfilTransporte:opts.perfilTransporte??"Mensual",horasTransporte:Math.min(24,Math.max(0,v))}}))}/>
              <CampoNum etiqueta={(opts.perfilTransporte??'Mensual')==='Mensual'?'Fijos totales, incluye cargue':'Estancia en el ingenio'} valor={opts.minutosEsperaIngenio??((opts.perfilTransporte??'Mensual')==='Mensual'?70:60)} step={1} sufijo="min" onChange={v=>setOpciones(x=>({...x,[frente.id]:{...x[frente.id],perfilTransporte:opts.perfilTransporte??"Mensual",minutosEsperaIngenio:Math.max(0,v)}}))}/>
              {opts.perfilTransporte&&opts.perfilTransporte!=="Mensual"&&<CampoNum etiqueta="Maniobra en el frente" valor={capacidad.transporte.minutosManiobraFrente} step={1} sufijo="min" onChange={v=>setOpciones(x=>({...x,[frente.id]:{...x[frente.id],minutosManiobraFrente:Math.max(0,v)}}))}/>}
              <CampoNum
                etiqueta="Distancia frente → ingenio"
                valor={opts.km}
                step={0.1}
                sufijo="km"
                onChange={v =>
                  setOpciones(x => ({
                    ...x,
                    [frente.id]: { ...x[frente.id], km: Math.max(0, v) },
                  }))
                }
              />
              <CampoNum
                etiqueta="Rendimiento manual hipotético"
                valor={opts.manualCutTH}
                step={0.1}
                sufijo="t/h-persona"
                onChange={v =>
                  setOpciones(x => ({
                    ...x,
                    [frente.id]: {
                      ...x[frente.id],
                      manualCutTH: Math.max(0, v),
                    },
                  }))
                }
              />
              <CampoNum
                etiqueta="Tarifa para facturar"
                valor={opts.tarifaCOP}
                step={100}
                sufijo="COP/t"
                onChange={v =>
                  setOpciones(x => ({
                    ...x,
                    [frente.id]: { ...x[frente.id], tarifaCOP: Math.max(0, v) },
                  }))
                }
              />
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[780px] text-sm">
                <thead className="placa text-left text-muted-foreground">
                  <tr>
                    <th>Labor / origen</th>
                    <th className="text-right">Unidades</th>
                    <th className="text-right">t/h unidad</th>
                    <th className="text-right">Nominal t/día</th>
                    <th className="text-right">Efectiva t/día</th>
                    <th className="text-right">h/unidad/día</th>
                    <th className="text-right">h equipo/día</th>
                    <th className="text-right">Diésel gal/día</th>
                  </tr>
                </thead>
                <tbody>
                  {capacidad.labores.map(l => (
                    <tr
                      key={`${l.labor}:${l.origen}`}
                      className="border-t border-border"
                    >
                      <td className="py-2">
                        <b>{l.labor}</b>
                        <span className="block text-xs text-muted-foreground">
                          {l.origen}
                        </span>
                      </td>
                      <td className="num text-right">{t(l.unidades, 0)}</td>
                      <td className="num text-right">{t(l.rendTH, 2)}</td>
                      <td className="num text-right">{t(l.nominalTHDia, 1)}</td>
                      <td
                        className={`num text-right ${l.efectivaTHDia === capacidad.entregaTHDia ? "font-semibold text-destructive" : ""}`}
                      >
                        {t(l.efectivaTHDia, 1)}
                      </td>
                      <td className="num text-right">
                        {t(l.horasUnidadDia, 2)}
                      </td>
                      <td className="num text-right">
                        {t(l.horasEquipoDia, 2)}
                      </td>
                      <td className="num text-right">{t(l.dieselGalDia, 2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Seccion>
          <Seccion titulo="Guía diaria del jefe de frente">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-sm">
                <thead className="placa text-left text-muted-foreground">
                  <tr>
                    <th>Cuota t/día</th>
                    <th>Viajes/día</th>
                    <th>Operadores requeridos</th>
                    <th>t a facturar del día</th>
                    <th>Tarifa COP/t</th>
                    <th>Cuota diaria en dinero</th>
                    <th>Días con caña</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t border-border">
                    <td className="num py-3 text-lg font-semibold">
                      {t(capacidad.cuotaTDia, 1)}
                    </td>
                    <td className="num">{t(capacidad.viajesDia, 0)}</td>
                    <td className="num">
                      {t(
                        modelo.equipos
                          .filter(
                            e =>
                              e.frenteId === frente.id &&
                              e.unidades > 0 &&
                              e.labor !== "Mantenimiento" &&
                              e.labor !== "Todas" &&
                              e.rendTH > 0
                          )
                          .reduce((s, e) => s + e.unidades, 0),
                        0
                      )}
                    </td>
                    <td className="num">{t(capacidad.cuotaTDia, 1)} t</td>
                    <td className="num">{cop(capacidad.tarifaCOP)}</td>
                    <td className="num">{cop(capacidad.facturacionDia)} COP</td>
                    <td className="num">{p.diasConCaña}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Operadores requeridos = unidades activas por jornada de las clases
              cargadas; no incluye una segunda dotación de relevos. Viajes =
              ROUNDDOWN(cuota / (t/viaje × 90 %)); reserva operativa{" "}
              {pct(PARAMS_PLAN.reservaOperativaViajes, 0)}. Ciclo =
              carga/descarga/espera + 2 × km / velocidad. La guía planifica
              caña, no certifica ingreso ni recaudo.
            </p>
          </Seccion>
        </div>
      ))}
      <Seccion titulo="Horas y combustible por equipo cargado">
        <div className="max-h-[460px] overflow-auto">
          <table className="w-full min-w-[1100px] text-sm">
            <thead className="placa text-left text-muted-foreground">
              <tr>
                <th>Equipo / frente</th>
                <th className="text-right">Unidades</th>
                <th className="text-right">h/unidad día</th>
                <th className="text-right">Equipo día</th>
                <th className="text-right">Semana</th>
                <th className="text-right">Periodo</th>
                <th className="text-right">Año</th>
                <th className="text-right">Diésel día</th>
                <th className="text-right">COP/gal</th>
                <th className="text-right">Diésel día COP</th>
              </tr>
            </thead>
            <tbody>
              {equiposDetalle.map(({ e, plan, costo }) => (
                <tr key={e.id} className="border-t border-border">
                  <td className="py-2">
                    {e.tipo}
                    <span className="block text-xs text-muted-foreground">
                      {e.id} ·{" "}
                      {modelo.frentes.find(f => f.id === e.frenteId)?.nombre}
                    </span>
                  </td>
                  <td className="num text-right">{e.unidades}</td>
                  <td className="num text-right">
                    {t(plan.horasUnidadDia, 2)}
                  </td>
                  <td className="num text-right">
                    {t(plan.horasEquipoDia, 2)}
                  </td>
                  <td className="num text-right">
                    {t(plan.horasEquipoSemana, 1)}
                  </td>
                  <td className="num text-right">
                    {t(plan.horasEquipoPeriodo, 1)}
                  </td>
                  <td className="num text-right">
                    {t(plan.horasEquipoAnio, 0)}
                  </td>
                  <td className="num text-right">{t(plan.dieselGalDia, 2)}</td>
                  <td className="num text-right">{cop(e.precioGal)}</td>
                  <td className="num text-right">
                    {cop(plan.dieselGalDia * e.precioGal)}
                  </td>
                  <td className="hidden">{costo?.totalMes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Las horas son totales del equipo, incluida su cantidad de unidades, y
          las de cada unidad se muestran por separado. Semana = 7 días de
          operación; año = 365/30 periodos de la configuración. Combustible = h
          × gal/h; esta guía no suma una segunda inversión de propiedad al
          motor. Si falta una labor, la entrega queda en cero.
        </p>
      </Seccion>
    </div>
  );
}
