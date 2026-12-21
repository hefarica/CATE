import { Link } from "wouter";
import { useMemo, useState } from "react";
import { PageHeader, Kpi, Seccion, CampoNum } from "@/components/cate/ui";
import { cop, mm, pct, t, h } from "@/components/cate/format";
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
  calcularAlzadores,
  calcularDotacion,
  PARAMS_PLAN,
  type EsquemaTurnos,
  type AlzadoraDotacion,
} from "@shared/cate/plan";

const esquemas: EsquemaTurnos[] = [
  { id: "12/24", turnos: 2, horasTurno: 12, diasTrabajoSemana: 7, jornadaMaxSemanal: 42, relevos: 3 },
  {
    id: "2x12",
    turnos: 2,
    horasTurno: 12,
    diasTrabajoSemana: 7,
    jornadaMaxSemanal: 42,
  },
  {
    id: "3x8",
    turnos: 3,
    horasTurno: 8,
    diasTrabajoSemana: 7,
    jornadaMaxSemanal: 42,
  },
];

export default function Turnos() {
  const { modelo } = useModelo();
  const p = modelo.periodo;
  const [frente, setFrente] = useState("todos");
  const [puestos, setPuestos] = useState<Record<string, number>>({});
  const [alzadoras, setAlzadoras] = useState<
    Record<string, Partial<AlzadoraDotacion>>
  >({});
  const frentes = modelo.frentes.filter(
    f => f.activo && f.tDia > 0 && (frente === "todos" || f.id === frente)
  );
  const alz = useMemo(() => modelo.equipos
    .filter(e => frentes.some(f => f.id === e.frenteId && f.modalidad === "Manual")
      && e.labor === "Alce" && e.tipo.toLowerCase().includes("alzadora") && e.unidades > 0)
    .map(e => {
      const f = frentes.find(f => f.id === e.frenteId)!;
      const mix = modelo.mix.find(x => x.equipoId === e.id);
      const externo = modelo.cargos.find(c => c.id.startsWith("C16-") && c.jornalRecogedor && c.personasPorFrente[f.id] > 0);
      const pauta = (externo ?? modelo.cargos.find(c => c.id.split("-")[0] === "C16" && c.personasPorFrente[f.id] !== undefined))?.personasPorFrente[f.id];
      const plan = (modelo.proyecto13?.frentes as { id?: string; dotacion?: number }[] | undefined)?.find(x => x.id === f.id);
      const grupos = f.turno === "2x12" ? 2 : 3;
      const maq = modelo.equipos.filter(eq => eq.frenteId === f.id && eq.tipo.toLowerCase().includes("alzadora")).reduce((n, x) => n + x.unidades, 0);
      const valor = plan?.dotacion ?? (pauta === undefined ? -1 : pauta / (maq * (externo ? (f.turno === "3x8" ? 3 : 2) : grupos)));
      return {
        ...calcularAlzadores([{ id: e.id, nombre: e.tipo, unidades: e.unidades,
          utilizacion: p.factorUso, turno: f.turno, incluido: !!mix && mix.modoOperador !== "Propio",
          pautaAuto: ![0,1,2,3].includes(valor), pautaManual: valor,
          ...alzadoras[e.id],
        }])[0],
        equipo: e, proveedor: mix?.modoOperador ?? "Propio", frente: f.nombre,
      };
    }), [modelo, frentes, p.factorUso, alzadoras]);
  const porFrente = (id: string, cargo: string) => alz.filter(a => a.equipo.frenteId === id)
    .reduce((total, a) => total + (cargo === "C2" ? (a.alzadoresPropios > 0 ? a.alzadoresPorTurno : 0) : a.recogedoresPorTurno), 0);
  const filas = useMemo(
    () =>
      frentes.flatMap(f =>
        modelo.cargos
          .filter(
            c => ["C16", "C2"].includes(c.id.split("-")[0]) ? c.personasPorFrente[f.id] !== undefined && !(c.id === "C16" && modelo.cargos.some(x => !!x.jornalRecogedor && x.personasPorFrente[f.id] > 0)) && porFrente(f.id, c.id.split("-")[0]) > 0 :
              (c.personasPorFrente[f.id] ?? 0) > 0 ||
              puestos[`${f.id}:${c.id}`] !== undefined
          )
          .map(c => {
            const clave = `${f.id}:${c.id}`;
            const planta = c.personasPorFrente[f.id] ?? 0;
            const actual = f.turno === "3x8" ? 3 : 2;
            return {
              clave,
              frente: f,
              cargo: c,
              planta,
              puesto: {
                id: clave,
                nombre: `${f.nombre} · ${c.nombre}`,
                disponibles: planta,
                puestosPorTurno: ["C16","C2"].includes(c.id.split("-")[0]) ? porFrente(f.id, c.id.split("-")[0]) : puestos[clave] ?? Math.ceil(planta / actual),
              },
            };
          })
      ),
    [modelo, frentes, puestos, alz]
  );
  const resultados = useMemo(
    () =>
      esquemas.map(e => ({
        esquema: e,
        frente: filas.map(r => ({
          ...r,
          resultado: calcularDotacion([r.puesto], r.cargo, p, e),
        })),
      })),
    [filas, p]
  );
  const sumar = (
    id: string,
    k:
      | "necesarios"
      | "faltantes"
      | "reserva"
      | "costoPeriodo"
      | "horasExtraPeriodo"
  ) =>
    resultados
      .find(r => r.esquema.id === id)!
      .frente.reduce((s, f) => s + f.resultado.filas[0][k], 0);
  const costoBase = (id: string) =>
    resultados
      .find(r => r.esquema.id === id)!
      .frente.reduce(
        (s, f) => s + f.resultado.filas[0].costoPeriodoSinExtras,
        0
      );
  const costoExtra = (id: string) =>
    resultados
      .find(r => r.esquema.id === id)!
      .frente.reduce(
        (s, f) => s + f.resultado.filas[0].costoHorasExtraPeriodo,
        0
      );
  const menor = [...resultados].sort(
    (a, b) =>
      sumar(a.esquema.id, "costoPeriodo") - sumar(b.esquema.id, "costoPeriodo")
  )[0];
  const actual = p.turno;
  return (
    <div className="space-y-6">
      <PageHeader
        paso="16_PLAN_CONFIG · Turnos y alce"
        titulo="Turnos y dotación"
        descripcion="La dotación necesaria se redondea hacia arriba por puesto y semana; la planta disponible puede ser mayor y su reserva se paga aunque esté libre. Compara 2×12, 3×8 y 12/24 sin cambiar el modelo; rotar turnos no autoriza jornadas ni elimina el exceso semanal."
        actions={
          <Select value={frente} onValueChange={setFrente}>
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
          etiqueta="Dotación vigente"
          valor={t(sumar(actual, "necesarios"), 0)}
          unidad="necesarios"
          nota={`${t(sumar(actual, "reserva"), 0)} de reserva en planta`}
        />
        <Kpi
          etiqueta="Faltantes vigentes"
          valor={t(sumar(actual, "faltantes"), 0)}
          unidad="personas"
          tono={sumar(actual, "faltantes") > 0 ? "alerta" : "ok"}
        />
        <Kpi
          etiqueta="Menor costo presupuestal"
          valor={menor.esquema.id}
          nota={`${mm(sumar(menor.esquema.id, "costoPeriodo"))} MM por periodo`}
        />
        <Kpi
          etiqueta="Jornada máxima"
          valor={p.jornadaMaxSemanal}
          unidad="h/sem"
          nota={`Días de pago ${p.diasPagados} · operación ${p.diasOperacion}`}
        />
      </div>
      <div className="rounded border border-dashed border-[oklch(0.66_0.14_60)] bg-[oklch(0.97_0.03_80)] p-3 text-sm">
        La dotación de alce se calcula a partir de las alzadoras. Podés ajustar los recogedores
        debajo de las tablas. Cada esquema muestra la plantilla base y el costo de las
        personas disponibles antes de cubrir vacantes. Para cambiar la dotación,{" "}
        <Link className="font-semibold underline" href="/escenarios">
          revisá Escenarios
        </Link>
        . El presupuesto conserva la decisión vigente.
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        {resultados.map(r => (
          <Seccion
            key={r.esquema.id}
            titulo={`${r.esquema.id === "12/24" ? "Rotación 12/24 · " : ""}${r.esquema.turnos} turnos × ${r.esquema.horasTurno} h · ${r.esquema.diasTrabajoSemana} días/semana`}
            extra={
              r.frente.some(f => f.resultado.alertaJornada) ? (
                <Badge variant="outline" className="text-[oklch(0.52_0.16_30)]">
                  Exceso semanal
                </Badge>
              ) : (
                <Badge>Dentro de jornada</Badge>
              )
            }
          >
            <div className="mb-3 grid grid-cols-3 gap-2 text-xs">
              <div>
                Necesarios{" "}
                <b className="num block text-base">
                  {t(sumar(r.esquema.id, "necesarios"), 0)}
                </b>
              </div>
              <div>
                Reserva{" "}
                <b className="num block text-base">
                  {t(sumar(r.esquema.id, "reserva"), 0)}
                </b>
              </div>
              <div>
                Costo periodo{" "}
                <b className="num block text-base">
                  {mm(sumar(r.esquema.id, "costoPeriodo"))} MM
                </b>
              </div>
            </div>
            <div className="max-h-[520px] overflow-auto">
              <table className="w-full min-w-[580px] text-xs">
                <thead className="placa text-left text-muted-foreground">
                  <tr>
                    <th className="py-2">Frente / clase</th>
                    <th>Puestos/turno</th>
                    <th>Planta</th>
                    <th className="text-right">Necesarios</th>
                    <th className="text-right">Reserva</th>
                    <th className="text-right">Faltantes</th>
                    <th className="text-right">h/persona/sem</th>
                    <th className="text-right">HE periodo</th>
                    <th className="text-right">Semana COP</th>
                    <th className="text-right">Periodo COP</th>
                  </tr>
                </thead>
                <tbody>
                  {r.frente.map(f => {
                    const d = f.resultado.filas[0];
                    return (
                      <tr
                        key={f.clave}
                        className={`border-t border-border ${d.alertaJornada ? "bg-[oklch(0.96_0.04_30)]" : ""}`}
                      >
                        <td className="py-2">
                          <b>{f.cargo.nombre}</b>
                          <span className="block text-muted-foreground">
                            {f.frente.nombre}
                          </span>
                        </td>
                        <td className="w-24">
                          {["C16","C2"].includes(f.cargo.id.split("-")[0]) ? <b>{f.puesto.puestosPorTurno}</b> : <CampoNum
                            etiqueta="Puestos"
                            valor={f.puesto.puestosPorTurno}
                            step={1}
                            onChange={v =>
                              setPuestos(x => ({
                                ...x,
                                [f.clave]: Math.max(0, Math.round(v)),
                              }))
                            }
                          />}
                        </td>
                        <td className="num">{t(f.planta, 0)}</td>
                        <td className="num text-right">{t(d.necesarios, 0)}</td>
                        <td className="num text-right">{t(d.reserva, 0)}</td>
                        <td
                          className={`num text-right ${d.faltantes > 0 ? "text-destructive" : ""}`}
                        >
                          {t(d.faltantes, 0)}
                        </td>
                        <td
                          className={`num text-right ${d.alertaJornada ? "font-semibold text-destructive" : ""}`}
                        >
                          {h(d.horasPersonaSemana)}
                        </td>
                        <td className="num text-right">
                          {h(d.horasExtraPeriodo)}
                        </td>
                        <td className="num text-right">
                          {cop(d.costoSemanal)}
                        </td>
                        <td className="num text-right">
                          {cop(d.costoPeriodo)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Grupos: {r.esquema.relevos ?? r.esquema.turnos} · semanas operativas del periodo:{" "}
              {r.frente[0]?.resultado.semanasPeriodo.toLocaleString("es-CO", {
                maximumFractionDigits: 2,
              }) ?? "—"}
              . Base {mm(costoBase(r.esquema.id))} MM + HE{" "}
              {mm(costoExtra(r.esquema.id))} MM. La base usa costoCargo; la
              reserva disponible ya está incluida. Los tres esquemas cubren las
              mismas 24 horas: rotar no elimina por sí solo la dotación
              requerida.
            </p>
          </Seccion>
        ))}
      </div>
      <Seccion
        titulo="Alce manual · operador y recogedores"
        extra={<span className="text-xs text-muted-foreground">Umbral automático de recogedores {pct(PARAMS_PLAN.umbralRecogedores, 0)}</span>}
      >
        <p className="mb-3 text-xs text-muted-foreground">
          Cada alzadora exige un alzador por turno, propio o cubierto por el proveedor.
          Los recogedores van detrás de la máquina. La pauta automática propone dos o tres según utilización.
          Simular cero requiere validar la recuperación de caña en campo.
        </p>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {alz.map(a => (
            <div key={a.id} className="rounded border border-border p-3">
              <b>{a.frente} · {a.equipo.unidades} alzadora(s)</b>
              <p className="mt-1 text-sm">C2 · {a.alzadoresPorTurno} alzador(es) por turno · {a.cantidad} en {a.grupos} grupos · {a.proveedor}</p>
              <p className="mt-1 text-sm">C16 · {a.recogedoresPorTurno} recogedores por turno · {a.recogedores} en {a.grupos} grupos</p>
              <p className="mt-1 text-xs text-muted-foreground">{a.turnos} turnos activos al día. Los operadores externos se incluyen en el contrato y se excluyen de la nómina.</p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <CampoNum etiqueta="Utilización" valor={alzadoras[a.id]?.utilizacion ?? p.factorUso} step={0.01}
                  onChange={v => setAlzadoras(x => ({ ...x, [a.id]: { ...x[a.id], utilizacion: Math.min(1,Math.max(0,v)) } }))} />
                <label className="text-xs">Recogedores por alzadora y turno
                  <select className="mt-1 w-full rounded border bg-background p-1.5"
                    value={alzadoras[a.id]?.pautaAuto === true ? "auto" : String(a.pautaAplicada)}
                    onChange={ev => {
                      const v = ev.currentTarget.value;
                      setAlzadoras(x => ({...x, [a.id]: {...x[a.id], pautaAuto: v === "auto", pautaManual: v === "auto" ? undefined : Number(v)}}));
                    }}>
                    <option value="auto">Auto · {a.pautaAuto}</option>
                    <option value="0">0</option><option value="1">1</option><option value="2">2</option><option value="3">3</option>
                  </select>
                </label>
              </div>
            </div>
          ))}
          {alz.length === 0 && (
            <p className="text-sm text-muted-foreground">
              No hay alzadoras activas con ese filtro. Revisa Equipos para
              cargar unidades.
            </p>
          )}
        </div>
      </Seccion>
      <p className="text-xs text-muted-foreground">
        V11: {PARAMS_PLAN.nota}. Este comparativo no suma una segunda nómina al
        motor: los costos ya comprometidos se conservan y la adopción exige
        aceptación explícita.
      </p>
    </div>
  );
}
