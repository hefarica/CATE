import { useEffect, useMemo, useState } from "react";
import { PageHeader, Kpi, Seccion, CampoNum } from "@/components/cate/ui";
import { cop, h, hoy, mm, t } from "@/components/cate/format";
import { useModelo } from "@/contexts/ModeloContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  calcularJornalLegal,
  garantiaMensual,
  semanaISO,
  validarSemanaJornales,
} from "@shared/cate/plan";
import { toast } from "sonner";

interface Cruce {
  id: string;
  frente: string;
  puestos: number;
  inicio: string;
  duracion: number;
  operador: string;
  proveedor: string;
  tarifaJornal: number;
}
interface Jornal {
  id: string;
  persona: string;
  fecha: string;
  turno: string;
  inicioTurno: string;
  horas: number;
  baseDiaria: number;
  soporte: string;
  frenteId: string;
  festivo: boolean;
  festivoSiguiente: boolean;
}
function leer<T>(clave: string, inicial: T): T {
  if (typeof window === "undefined") return inicial;
  try {
    return JSON.parse(localStorage.getItem(clave) ?? "") as T;
  } catch {
    return inicial;
  }
}
const campo =
  "w-full rounded border border-input bg-background px-2 py-1.5 text-sm";
const numero =
  "num w-24 rounded border border-input bg-background px-2 py-1.5 text-sm";
const nuevoCruce = (frente = ""): Cruce => ({
  id: `cruce-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  frente,
  puestos: 2,
  inicio: hoy(),
  duracion: 7,
  operador: "",
  proveedor: "",
  tarifaJornal: 0,
});
const nuevoJornal = (frenteId = ""): Jornal => ({
  id: "",
  persona: "",
  fecha: hoy(),
  turno: "1",
  inicioTurno: "06:00",
  horas: 8,
  baseDiaria: 0,
  soporte: "",
  frenteId,
  festivo: false,
  festivoSiguiente: false,
});
export default function Guardavias() {
  const { modelo, workspaceId } = useModelo();
  const p = modelo.periodo;
  const prefijo = `cate.plan.guardavias.${workspaceId ?? "base"}`;
  const [cruces, setCruces] = useState<Cruce[]>(() =>
    leer(`${prefijo}.cruces`, [])
  );
  const [jornales, setJornales] = useState<Jornal[]>(() =>
    leer(`${prefijo}.jornales`, [])
  );
  const [almacen, setAlmacen] = useState(prefijo);
  const [borrador, setBorrador] = useState<Jornal>(() =>
    nuevoJornal(modelo.frentes.find(f => f.activo)?.id)
  );
  useEffect(() => {
    setAlmacen(prefijo);
    setCruces(leer(`${prefijo}.cruces`, []));
    setJornales(leer(`${prefijo}.jornales`, []));
  }, [prefijo]);
  useEffect(() => {
    if (almacen === prefijo) {
      localStorage.setItem(`${prefijo}.cruces`, JSON.stringify(cruces));
      localStorage.setItem(`${prefijo}.jornales`, JSON.stringify(jornales));
    }
  }, [prefijo, almacen, cruces, jornales]);
  const totalCruces = useMemo(
    () =>
      cruces.map(c => {
        const frente = modelo.frentes.find(f => f.id === c.frente);
        const turnos = frente?.turno === "3x8" ? 3 : 2;
        const jornales = c.puestos * turnos * c.duracion;
        return {
          ...c,
          turnos,
          jornales,
          costo: jornales * c.tarifaJornal,
          valido:
            !!frente &&
            c.puestos >= 1 &&
            c.puestos <= 4 &&
            c.duracion > 0 &&
            c.tarifaJornal > 0 &&
            !!c.proveedor.trim() &&
            !!c.operador.trim(),
        };
      }),
    [cruces, modelo.frentes]
  );
  const detalle = useMemo(
    () =>
      jornales.map(j => ({
        ...j,
        resultado: calcularJornalLegal(
          {
            salario: p.smmlv,
            fecha: j.fecha,
            horas: j.horas,
            inicioTurno: j.inicioTurno,
            baseDiaria: j.baseDiaria,
            diaFestivo: j.festivo,
            diaFestivoSiguiente: j.festivoSiguiente,
          },
          p
        ),
      })),
    [jornales, p]
  );
  const personas = useMemo(
    () =>
      Array.from(
        new Set(detalle.map(j => `${j.fecha.slice(0, 7)}:${j.persona}`))
      ).map(clave => {
        const persona = clave.slice(8);
        const mes = clave.slice(0, 7);
        const filas = detalle.filter(
          j => j.persona === persona && j.fecha.slice(0, 7) === mes
        );
        const ordinario = filas.reduce((s, j) => s + j.resultado.base, 0);
        const complemento = garantiaMensual(p.smmlv, ordinario);
        return {
          persona,
          mes,
          ordinario,
          complemento,
          bruto: filas.reduce((s, j) => s + j.resultado.bruto, 0) + complemento,
          registros: filas.length,
        };
      }),
    [detalle, p.smmlv]
  );
  const draft = calcularJornalLegal(
    {
      salario: p.smmlv,
      fecha: borrador.fecha,
      horas: borrador.horas,
      inicioTurno: borrador.inicioTurno,
      baseDiaria: borrador.baseDiaria,
      diaFestivo: borrador.festivo,
      diaFestivoSiguiente: borrador.festivoSiguiente,
    },
    p
  );
  const anteriores = [
    ...jornales.filter(
      j =>
        j.persona.trim().toLowerCase() ===
          borrador.persona.trim().toLowerCase() &&
        semanaISO(j.fecha) === semanaISO(borrador.fecha)
    ),
    { fecha: borrador.fecha, horas: borrador.horas },
  ];
  const semana = validarSemanaJornales(anteriores, p);
  const clave = `${borrador.persona.trim().toLowerCase()}:${borrador.fecha}:${borrador.turno}`;
  const registrar = () => {
    if (
      !borrador.persona.trim() ||
      !borrador.fecha ||
      !borrador.soporte.trim() ||
      borrador.horas <= 0 ||
      borrador.horas > 24 ||
      !modelo.frentes.some(f => f.id === borrador.frenteId)
    ) {
      toast.error(
        "Completa persona, fecha, frente, soporte, horas > 0 y ≤ 24."
      );
      return;
    }
    if (jornales.some(j => j.id === clave)) {
      toast.error("Ya registraste esa persona/fecha/turno.");
      return;
    }
    setJornales(x => [
      ...x,
      {
        ...borrador,
        persona: borrador.persona.trim(),
        soporte: borrador.soporte.trim(),
        id: clave,
      },
    ]);
    toast.success(
      draft.excedeExtraDia || semana.alertas.length
        ? "Jornal guardado con alerta legal; no está autorizado el exceso."
        : "Jornal guardado; conserva el soporte para cerrar el mes."
    );
    setBorrador(nuevoJornal(borrador.frenteId));
  };
  const cambiarCruce = (id: string, cambio: Partial<Cruce>) =>
    setCruces(x => x.map(c => (c.id === id ? { ...c, ...cambio } : c)));
  return (
    <div className="space-y-6">
      <PageHeader
        paso="Guardavías V9 · Cruces por día · Jornales V9"
        titulo="Guardavías, cruces y jornales"
        descripcion="Cada cruce tiene puestos simultáneos por turno; su dotación se planea con puestos × turnos × duración, no multiplicando otro frente por el mismo operador. Los jornales distinguen ordinario, extras y franja nocturna; el complemento mensual es MAX(0, SMMLV − ordinario acumulado), una política interna con soporte, no un pago legal automático."
      />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi
          etiqueta="Cruces registrados"
          valor={cruces.length}
          nota="Programación local de este espacio"
        />
        <Kpi
          etiqueta="Jornales del plan"
          valor={t(
            totalCruces
              .filter(c => c.valido)
              .reduce((s, c) => s + c.jornales, 0),
            0
          )}
          nota={`${totalCruces.filter(c => !c.valido).length} cruce(s) por completar`}
        />
        <Kpi
          etiqueta="Costo planificado"
          valor={mm(
            totalCruces.filter(c => c.valido).reduce((s, c) => s + c.costo, 0)
          )}
          unidad="MM"
          destacado
        />
        <Kpi
          etiqueta="Garantía mensual"
          valor={mm(personas.reduce((s, x) => s + x.complemento, 0))}
          unidad="MM"
          nota="Solo por trabajador; no duplicar en la misma nómina"
        />
      </div>
      <Seccion
        titulo="Cruces y cobertura vial"
        extra={
          <Button
            size="sm"
            onClick={() =>
              setCruces(x => [
                ...x,
                nuevoCruce(modelo.frentes.find(f => f.activo)?.id),
              ])
            }
          >
            Agregar cruce
          </Button>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1180px] text-sm">
            <thead className="placa text-left text-muted-foreground">
              <tr>
                <th>ID / frente</th>
                <th>
                  Puestos/turno
                  <br />
                  1–4
                </th>
                <th>Inicio</th>
                <th>Días</th>
                <th>Operador</th>
                <th>Proveedor</th>
                <th>Tarifa/jornal</th>
                <th>Turnos</th>
                <th className="text-right">Jornales</th>
                <th className="text-right">Costo</th>
                <th>Estado</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {totalCruces.map(c => (
                <tr key={c.id} className="border-t border-border">
                  <td className="py-2">
                    <span className="num block text-xs">{c.id}</span>
                    <select
                      className={campo}
                      value={c.frente}
                      onChange={e =>
                        cambiarCruce(c.id, { frente: e.target.value })
                      }
                    >
                      <option value="">Elige frente</option>
                      {modelo.frentes
                        .filter(f => f.activo)
                        .map(f => (
                          <option key={f.id} value={f.id}>
                            {f.nombre}
                          </option>
                        ))}
                    </select>
                  </td>
                  <td>
                    <input
                      className={numero}
                      type="number"
                      min={1}
                      max={4}
                      step={1}
                      value={c.puestos}
                      onChange={e =>
                        cambiarCruce(c.id, {
                          puestos: Math.max(
                            1,
                            Math.min(4, Math.round(Number(e.target.value)))
                          ),
                        })
                      }
                    />
                  </td>
                  <td>
                    <input
                      type="date"
                      className={campo}
                      value={c.inicio}
                      onChange={e =>
                        cambiarCruce(c.id, { inicio: e.target.value })
                      }
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      className={numero}
                      min={1}
                      value={c.duracion}
                      onChange={e =>
                        cambiarCruce(c.id, {
                          duracion: Math.max(1, Number(e.target.value)),
                        })
                      }
                    />
                  </td>
                  <td>
                    <input
                      className={campo}
                      value={c.operador}
                      placeholder="Nombre o ID"
                      onChange={e =>
                        cambiarCruce(c.id, { operador: e.target.value })
                      }
                    />
                  </td>
                  <td>
                    <input
                      className={campo}
                      value={c.proveedor}
                      placeholder="Razón social"
                      onChange={e =>
                        cambiarCruce(c.id, { proveedor: e.target.value })
                      }
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      className={numero}
                      min={0}
                      value={c.tarifaJornal}
                      onChange={e =>
                        cambiarCruce(c.id, {
                          tarifaJornal: Math.max(0, Number(e.target.value)),
                        })
                      }
                    />
                  </td>
                  <td className="num">{c.turnos}</td>
                  <td className="num text-right">{t(c.jornales, 0)}</td>
                  <td className="num text-right">{cop(c.costo)}</td>
                  <td>
                    <Badge variant={c.valido ? "default" : "outline"}>
                      {c.valido ? "Listo" : "Falta soporte/datos"}
                    </Badge>
                  </td>
                  <td>
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Eliminar cruce ${c.id}`}
                      onClick={() =>
                        setCruces(x => x.filter(y => y.id !== c.id))
                      }
                    >
                      Eliminar
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {cruces.length === 0 && (
          <p className="mt-3 text-sm text-muted-foreground">
            Agrega un cruce; no se inventan puntos de vía. Los turnos salen de
            la programación del frente (2×12 o 3×8).
          </p>
        )}
        <p className="mt-3 text-xs text-muted-foreground">
          Un cruce es un punto simultáneo; no convierte cada puesto simulado en
          un vínculo laboral. Conserva identidad única entre frentes y pago
          mensual por trabajador.
        </p>
      </Seccion>
      <Seccion
        titulo="Registrar jornal diario"
        extra={
          <span className="text-xs text-muted-foreground">
            Base guía: SMMLV / {p.horasOrdinariasMes} × MIN(8, horas)
          </span>
        }
      >
        <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-6">
          <label className="text-xs">
            Persona
            <input
              className={`${campo} mt-1`}
              value={borrador.persona}
              placeholder="ID o documento"
              onChange={e =>
                setBorrador(x => ({ ...x, persona: e.target.value }))
              }
            />
          </label>
          <label className="text-xs">
            Fecha
            <input
              type="date"
              className={`${campo} mt-1`}
              value={borrador.fecha}
              onChange={e =>
                setBorrador(x => ({ ...x, fecha: e.target.value }))
              }
            />
          </label>
          <label className="text-xs">
            Frente
            <select
              className={`${campo} mt-1`}
              value={borrador.frenteId}
              onChange={e =>
                setBorrador(x => ({ ...x, frenteId: e.target.value }))
              }
            >
              {modelo.frentes.map(f => (
                <option key={f.id} value={f.id}>
                  {f.nombre}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs">
            Turno
            <select
              className={`${campo} mt-1`}
              value={borrador.turno}
              onChange={e =>
                setBorrador(x => ({ ...x, turno: e.target.value }))
              }
            >
              <option value="1">1</option>
              <option value="2">2</option>
              <option value="3">3</option>
            </select>
          </label>
          <CampoNum
            etiqueta="Horas capturadas"
            valor={borrador.horas}
            step={0.25}
            onChange={v => setBorrador(x => ({ ...x, horas: v }))}
          />
          <CampoNum
            etiqueta="Base diaria COP"
            valor={borrador.baseDiaria}
            step={1000}
            onChange={v => setBorrador(x => ({ ...x, baseDiaria: v }))}
          />
          <label className="text-xs">
            Inicio de turno
            <input
              type="time"
              className={`${campo} mt-1`}
              value={borrador.inicioTurno}
              onChange={e =>
                setBorrador(x => ({ ...x, inicioTurno: e.target.value }))
              }
            />
          </label>
          <label className="text-xs">
            Soporte único
            <input
              className={`${campo} mt-1`}
              value={borrador.soporte}
              placeholder="Acta, plan vial o referencia"
              onChange={e =>
                setBorrador(x => ({ ...x, soporte: e.target.value }))
              }
            />
          </label>
          <label className="flex items-center gap-2 self-end text-xs">
            <input
              type="checkbox"
              checked={borrador.festivo}
              onChange={e =>
                setBorrador(x => ({ ...x, festivo: e.target.checked }))
              }
            />
            Domingo/festivo
          </label>
          <label className="flex items-center gap-2 self-end text-xs">
            <input
              type="checkbox"
              checked={borrador.festivoSiguiente}
              onChange={e =>
                setBorrador(x => ({ ...x, festivoSiguiente: e.target.checked }))
              }
            />
            Festivo del día siguiente
          </label>
          <Button className="self-end" onClick={registrar}>
            Guardar jornal
          </Button>
        </div>
        <div className="mt-4 grid gap-3 rounded border border-border p-3 text-sm md:grid-cols-5">
          <div>
            Base guía <b className="num block">{cop(draft.baseGuia)} COP</b>
          </div>
          <div>
            Base aplicada <b className="num block">{cop(draft.base)} COP</b>
          </div>
          <div>
            Nivelación <b className="num block">{cop(draft.nivelacion)} COP</b>
          </div>
          <div>
            Extra D/N{" "}
            <b className="num block">
              {h(draft.horasExtraDiurnas)} / {h(draft.horasExtraNocturnas)}
            </b>
          </div>
          <div>
            Bruto estimado <b className="num block">{cop(draft.bruto)} COP</b>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {draft.excedeExtraDia && (
            <Badge variant="outline" className="text-destructive">
              {draft.alertas.join(" ")}
            </Badge>
          )}
          {semana.alertas.map(a => (
            <Badge key={a} variant="outline" className="text-destructive">
              {a}
            </Badge>
          ))}
          {!draft.excedeExtraDia && !semana.alertas.length && (
            <Badge>Extras dentro de los máximos diario/semanal</Badge>
          )}
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Recargos: nocturno {draft.recargos.nocturno.toLocaleString("es-CO")} ·
          extra diurna {draft.recargos.extraDiurno.toLocaleString("es-CO")} ·
          extra nocturna {draft.recargos.extraNocturno.toLocaleString("es-CO")}{" "}
          · festivo {draft.recargos.festivo.toLocaleString("es-CO")} ·
          nocturno-festivo{" "}
          {draft.recargos.nocturnoFestivo.toLocaleString("es-CO")} COP. Extra
          nocturna reemplaza nocturnidad; no se duplica. Capturar más de 2 h
          extra/día o 12 h extra/semana deja alerta, no autorización.
        </p>
      </Seccion>
      <Seccion titulo="Jornales guardados y recargos">
        <div className="max-h-[420px] overflow-auto">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="placa text-left text-muted-foreground">
              <tr>
                <th>Persona / fecha</th>
                <th>Turno / inicio</th>
                <th>Horas</th>
                <th className="text-right">Base COP</th>
                <th className="text-right">HE D/N h</th>
                <th className="text-right">Recargos COP</th>
                <th className="text-right">Bruto COP</th>
                <th>Soporte</th>
                <th>Control</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {detalle.map(j => (
                <tr
                  key={j.id}
                  className={`border-t border-border ${!j.resultado.admitido ? "bg-[oklch(0.96_0.04_30)]" : ""}`}
                >
                  <td className="py-2">
                    {j.persona}
                    <span className="block text-xs text-muted-foreground">
                      {j.fecha} ·{" "}
                      {modelo.frentes.find(f => f.id === j.frenteId)?.nombre}
                    </span>
                  </td>
                  <td className="num">
                    {j.turno} · {j.inicioTurno}
                  </td>
                  <td className="num">{h(j.horas)}</td>
                  <td className="num text-right">{cop(j.resultado.base)}</td>
                  <td className="num text-right">
                    {h(j.resultado.horasExtraDiurnas)} /{" "}
                    {h(j.resultado.horasExtraNocturnas)}
                  </td>
                  <td className="num text-right">
                    {cop(j.resultado.bruto - j.resultado.base)}
                  </td>
                  <td className="num text-right">{cop(j.resultado.bruto)}</td>
                  <td className="max-w-48 truncate text-xs" title={j.soporte}>
                    {j.soporte}
                  </td>
                  <td>
                    {j.resultado.admitido ? (
                      <Badge>OK</Badge>
                    ) : (
                      <Badge
                        variant="outline"
                        className="text-destructive"
                        title={j.resultado.alertas.join(" ")}
                      >
                        Revisar
                      </Badge>
                    )}
                  </td>
                  <td>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setJornales(x => x.filter(y => y.id !== j.id))
                      }
                    >
                      Eliminar
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {jornales.length === 0 && (
          <p className="mt-3 text-sm text-muted-foreground">
            No hay jornales medidos. Completa el formulario y conserva un
            soporte único.
          </p>
        )}
      </Seccion>
      <Seccion
        titulo="Garantía mensual por trabajador"
        extra={
          <span className="text-xs text-muted-foreground">
            Máximo mensual: {cop(p.smmlv)} COP
          </span>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-sm">
            <thead className="placa text-left text-muted-foreground">
              <tr>
                <th>Persona</th>
                <th>Mes</th>
                <th>Jornales</th>
                <th className="text-right">Ordinario acumulado</th>
                <th className="text-right">Complemento</th>
                <th className="text-right">Bruto garantizado</th>
              </tr>
            </thead>
            <tbody>
              {personas.map(x => (
                <tr
                  key={`${x.persona}:${x.mes}`}
                  className="border-t border-border"
                >
                  <td className="py-2">{x.persona}</td>
                  <td className="num">{x.mes}</td>
                  <td className="num">{x.registros}</td>
                  <td className="num text-right">{cop(x.ordinario)}</td>
                  <td className="num text-right">{cop(x.complemento)}</td>
                  <td className="num text-right">{cop(x.bruto)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          El complemento y los extras se suman una sola vez. Esta pantalla
          guarda programación y soportes de campo localmente en este espacio; no
          los trata como jornales medidos ni los incorpora automáticamente al
          costo causado.
        </p>
      </Seccion>
    </div>
  );
}
