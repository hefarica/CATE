import { useEffect, useMemo, useState, type ReactNode } from "react";
import { trpc } from "@/lib/trpc";
import { useModelo } from "@/contexts/ModeloContext";
import {
  CampoNum,
  Kpi,
  PageHeader,
  Seccion,
  Vacio,
} from "@/components/cate/ui";
import { cop, h, hoy, mmS, t } from "@/components/cate/format";
import type { Control as ControlData } from "@shared/cate/engine";
import { evaluarModelo } from "@shared/cate/engine";
import type {
  Labor,
  ModeloInput,
  RegistroDiario,
  RegistroHoras,
} from "@shared/cate/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AlertTriangle, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface RegistroRow extends RegistroDiario {
  id: number;
}
type HoraRow = Omit<RegistroHoras, "equipoId"> & {
  id: number;
  equipoId?: string | null;
};
type RegistroDraft = RegistroDiario;
type HoraDraft = Omit<RegistroHoras, "equipoId"> & { equipoId?: string | null };
const labores: Labor[] = [
  "Corte manual",
  "Corte mecanico",
  "Alce",
  "Cadeneo",
  "Transporte",
  "Todas",
  "Mantenimiento",
];
function CampoTexto({
  etiqueta,
  valor,
  onChange,
  tipo = "text",
  requerido = false,
}: {
  etiqueta: string;
  valor: string;
  onChange: (v: string) => void;
  tipo?: string;
  requerido?: boolean;
}) {
  return (
    <label className="space-y-1.5 text-sm">
      <span className="placa text-muted-foreground">{etiqueta}</span>
      <Input
        type={tipo}
        required={requerido}
        value={valor}
        onChange={e => onChange(e.target.value)}
      />
    </label>
  );
}
function CampoSelect({
  etiqueta,
  valor,
  onChange,
  children,
}: {
  etiqueta: string;
  valor: string;
  onChange: (v: string) => void;
  children: ReactNode;
}) {
  return (
    <label className="space-y-1.5 text-sm">
      <span className="placa text-muted-foreground">{etiqueta}</span>
      <select
        className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
        value={valor}
        onChange={e => onChange(e.target.value)}
      >
        {children}
      </select>
    </label>
  );
}

export default function Operacion() {
  const { workspaceId, modelo, loading } = useModelo();
  const wid = workspaceId ?? 0;
  const listo = !!workspaceId && !loading;
  const [corte, setCorte] = useState(hoy());
  const fechaCorte = /^\d{4}-\d{2}-\d{2}$/.test(corte) ? corte : hoy();
  const utils = trpc.useUtils();
  const registrosQ = trpc.cate.registros.list.useQuery(
    { workspaceId: wid },
    { enabled: listo }
  );
  const horasQ = trpc.cate.horas.list.useQuery(
    { workspaceId: wid },
    { enabled: listo }
  );
  const controlQ = trpc.cate.control.useQuery(
    { workspaceId: wid, fechaCorte },
    { enabled: listo }
  );
  const registros = (registrosQ.data ?? []) as RegistroRow[];
  const horas = (horasQ.data ?? []) as HoraRow[];
  const c: ControlData | undefined = controlQ.data;
  const [nuevoRegistro, setNuevoRegistro] = useState<RegistroDraft>({
    fecha: hoy(),
    frenteId: "",
    ingenioId: "",
    toneladas: 0,
    galones: 0,
  });
  const [nuevaHora, setNuevaHora] = useState<HoraDraft>({
    fecha: hoy(),
    frenteId: "",
    cargoId: "",
    labor: "Corte manual",
    horasOrdinarias: 0,
    horasExtraDiurnas: 0,
    horasExtraNocturnas: 0,
    horasDominicales: 0,
  });
  const registrosUpsert = trpc.cate.registros.upsert.useMutation();
  const registrosRemove = trpc.cate.registros.remove.useMutation();
  const horasUpsert = trpc.cate.horas.upsert.useMutation();
  const horasRemove = trpc.cate.horas.remove.useMutation();
  const ocupado =
    registrosUpsert.isPending ||
    registrosRemove.isPending ||
    horasUpsert.isPending ||
    horasRemove.isPending;

  useEffect(() => {
    if (!nuevoRegistro.frenteId && modelo.frentes[0]) {
      const f = modelo.frentes.find(x => x.activo) ?? modelo.frentes[0];
      const ing = modelo.ingenios.find(i => i.nombre === f.ingenio);
      setNuevoRegistro(v => ({
        ...v,
        frenteId: f.id,
        ingenioId: ing?.id ?? modelo.ingenios[0]?.id ?? "",
      }));
    }
  }, [modelo, nuevoRegistro.frenteId]);
  useEffect(() => {
    if (!nuevaHora.frenteId && modelo.frentes[0]) {
      const f = modelo.frentes.find(x => x.activo) ?? modelo.frentes[0];
      const cargo =
        modelo.cargos.find(x => (x.personasPorFrente[f.id] ?? 0) > 0) ??
        modelo.cargos[0];
      setNuevaHora(v => ({
        ...v,
        frenteId: f.id,
        cargoId: cargo?.id ?? "",
        labor: cargo?.labor ?? "Corte manual",
      }));
    }
  }, [modelo, nuevaHora.frenteId]);

  const planDias = new Set(registros.map(r => r.fecha)).size;
  const tDiaProgramada = useMemo(
    () => modelo.frentes.filter(f => f.activo).reduce((s, f) => s + f.tDia, 0),
    [modelo]
  );
  const planTotal = tDiaProgramada * modelo.periodo.diasConCaña;
  const planCargado = tDiaProgramada * planDias;
  const acumuladoHoras = useMemo(
    () =>
      evaluarModelo(modelo).frentes.reduce(
        (s, f) => s + f.horasExtraEstimadas,
        0
      ),
    [modelo]
  );
  const dominicales = horas.reduce((s, x) => s + x.horasDominicales, 0);
  const extraPct =
    c && c.horasOrdinarias > 0 ? c.horasExtra / c.horasOrdinarias : 0;

  async function guardarRegistro(item: RegistroDraft, id?: number) {
    if (!workspaceId) return;
    if (
      !item.fecha ||
      !item.frenteId ||
      !item.ingenioId ||
      item.toneladas < 0 ||
      item.galones < 0
    ) {
      toast.error("Completa fecha, frente e ingenio; revisa las cantidades");
      return;
    }
    try {
      await registrosUpsert.mutateAsync({ workspaceId, id, item });
      await Promise.all([
        utils.cate.registros.list.invalidate({ workspaceId }),
        utils.cate.control.invalidate(),
      ]);
      toast.success("Caña registrada");
      setNuevoRegistro(v => ({ ...v, toneladas: 0, galones: 0 }));
    } catch (e) {
      toast.error("No se pudo guardar el registro", {
        description: e instanceof Error ? e.message : "Intenta de nuevo",
      });
    }
  }
  async function guardarHora(item: HoraDraft, id?: number) {
    if (!workspaceId) return;
    if (
      !item.fecha ||
      !item.frenteId ||
      !item.cargoId ||
      !item.labor ||
      [
        item.horasOrdinarias,
        item.horasExtraDiurnas,
        item.horasExtraNocturnas,
        item.horasDominicales,
      ].some(v => !Number.isFinite(v) || v < 0)
    ) {
      toast.error("Completa fecha, frente, cargo y labor; verifica las horas");
      return;
    }
    try {
      await horasUpsert.mutateAsync({ workspaceId, id, item });
      await Promise.all([
        utils.cate.horas.list.invalidate({ workspaceId }),
        utils.cate.control.invalidate(),
      ]);
      toast.success("Horas registradas");
      setNuevaHora(v => ({
        ...v,
        horasOrdinarias: 0,
        horasExtraDiurnas: 0,
        horasExtraNocturnas: 0,
        horasDominicales: 0,
      }));
    } catch (e) {
      toast.error("No se pudieron guardar las horas", {
        description: e instanceof Error ? e.message : "Intenta de nuevo",
      });
    }
  }
  async function eliminar(tabla: "registros" | "horas", id: number) {
    if (
      !workspaceId ||
      !window.confirm(
        "¿Eliminar este registro? Esta acción no se puede deshacer."
      )
    )
      return;
    try {
      if (tabla === "registros")
        await registrosRemove.mutateAsync({ workspaceId, id });
      else await horasRemove.mutateAsync({ workspaceId, id });
      await Promise.all([
        utils.cate[tabla].list.invalidate({ workspaceId }),
        utils.cate.control.invalidate(),
      ]);
      toast.success("Registro eliminado");
    } catch (e) {
      toast.error("No se pudo eliminar", {
        description: e instanceof Error ? e.message : "Intenta de nuevo",
      });
    }
  }

  if (!workspaceId)
    return (
      <Vacio titulo="Selecciona un espacio de trabajo">
        Primero crea o selecciona tu contratista para cargar la ejecución
        diaria.
      </Vacio>
    );
  if (loading || registrosQ.isLoading || horasQ.isLoading || controlQ.isLoading)
    return (
      <p role="status" className="p-8 text-muted-foreground">
        Calculando ejecución diaria…
      </p>
    );
  if (registrosQ.error || horasQ.error || controlQ.error)
    return (
      <Vacio titulo="No pudimos cargar la ejecución">
        {registrosQ.error?.message ??
          horasQ.error?.message ??
          controlQ.error?.message}
        . Recarga la página para volver a intentar.
      </Vacio>
    );

  const gruposHoras = [
    {
      titulo: "Por cargo",
      datos: Object.entries(c?.horasPorCargo ?? {}).map(([id, v]) => ({
        id,
        nombre: modelo.cargos.find(x => x.id === id)?.nombre ?? id,
        horas: v.horas,
        extra: v.horasExtra,
        valor: v.valor,
      })),
    },
    {
      titulo: "Por labor",
      datos: Object.entries(c?.horasPorLabor ?? {}).map(([id, v]) => ({
        id,
        nombre: id,
        horas: v,
        extra: null,
        valor: null,
      })),
    },
    {
      titulo: "Por frente",
      datos: Object.entries(c?.horasPorFrente ?? {}).map(([id, v]) => ({
        id,
        nombre: modelo.frentes.find(x => x.id === id)?.nombre ?? id,
        horas: v,
        extra: null,
        valor: null,
      })),
    },
    {
      titulo: "Por equipo",
      datos: Object.entries(c?.horasPorEquipo ?? {}).map(([id, v]) => ({
        id,
        nombre: `${modelo.equipos.find(x => x.id === id)?.tipo ?? id} · ${id}`,
        horas: v,
        extra: null,
        valor: null,
      })),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        paso="PASO 04 · EJECUCIÓN"
        titulo="Ejecución diaria"
        descripcion="Carga la caña que entró al ingenio y las horas trabajadas. Puedes corregir una fila y guardar sus cambios."
        actions={
          <label className="flex items-center gap-2 text-sm">
            Corte para indicadores
            <Input
              type="date"
              value={corte}
              onChange={e => setCorte(e.target.value)}
              className="w-44"
            />
          </label>
        }
      />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <Kpi
          destacado
          etiqueta="CAÑA / PLAN CARGADO"
          valor={`${t(c?.toneladasIngresadas ?? 0)} / ${t(planCargado)}`}
          unidad="t"
          nota={`${planDias} de ${modelo.periodo.diasConCaña} días · ${t(tDiaProgramada)} t/día · plan ${t(planTotal)} t del periodo`}
          tono={
            planCargado > 0 && (c?.toneladasIngresadas ?? 0) < planCargado
              ? "alerta"
              : "ok"
          }
        />
        <Kpi
          etiqueta="HORAS ORDINARIAS"
          valor={h(c?.horasOrdinarias ?? 0)}
          nota="Horas cargadas, sin incluir dominicales"
        />
        <Kpi
          etiqueta="HORAS EXTRA"
          valor={h(c?.horasExtra ?? 0)}
          nota={`${h(dominicales)} dominicales adicionales · ${extraPct.toLocaleString("es-CO", { style: "percent", maximumFractionDigits: 1 })} sobre ordinarias`}
          tono={c && c.horasExtra > acumuladoHoras ? "alerta" : "neutro"}
        />
        <Kpi
          etiqueta="COMBUSTIBLE REAL"
          valor={(c?.galPorT ?? 0).toLocaleString("es-CO", {
            maximumFractionDigits: 2,
          })}
          unidad="gal/t"
          nota={`${t(c?.galones ?? 0)} galones ingresados`}
        />
        <Kpi
          etiqueta="UTILIDAD AL DÍA"
          valor={mmS(c ? c.utilidadAlDia / Math.max(1, planDias) : 0)}
          unidad="MM COP/día"
          nota={
            c
              ? `Acumulada ${mmS(c.utilidadAlDia)} MM · devengada − costo causado`
              : "Sin ingresos ni costos cargados"
          }
          tono={(c?.utilidadAlDia ?? 0) < 0 ? "alerta" : "ok"}
        />
      </div>
      {!registros.length && (
        <Vacio titulo="Aún no hay caña ingresada">
          Registra las toneladas recibidas y los galones consumidos por fecha,
          frente e ingenio. Las horas se cargan en la siguiente pestaña.
        </Vacio>
      )}
      <Seccion titulo="Alertas de ejecución">
        <div className="space-y-2 text-sm">
          {(c?.alertas ?? []).map((a, i) => (
            <p key={i} className="flex gap-2 text-[oklch(0.52_0.16_30)]">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              {a}
            </p>
          ))}
          {planCargado > (c?.toneladasIngresadas ?? 0) && (
            <p className="flex gap-2">
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-[oklch(0.58_0.13_65)]" />
              Faltan {t(planCargado - (c?.toneladasIngresadas ?? 0))} t frente
              al plan acumulado de los {planDias} días con registros.
            </p>
          )}
          {c && c.horasExtra > acumuladoHoras && (
            <p className="flex gap-2">
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-[oklch(0.58_0.13_65)]" />
              Las horas extra cargadas superan la estimación del modelo. Revisa
              turnos y permisos de horas extra.
            </p>
          )}
          {!horas.length && (
            <p className="text-muted-foreground">
              Sin horas cargadas: no hay evidencia para evaluar exceso de
              jornada.
            </p>
          )}
          {c &&
            !c.alertas.length &&
            planCargado <= (c?.toneladasIngresadas ?? 0) &&
            horas.length > 0 &&
            c.horasExtra <= acumuladoHoras && (
              <p className="text-[oklch(0.40_0.09_155)]">
                Sin alertas de ejecución con los registros disponibles.
              </p>
            )}
        </div>
      </Seccion>

      <Tabs defaultValue="caña">
        <TabsList className="h-auto flex-wrap">
          <TabsTrigger value="caña">Caña ingresada</TabsTrigger>
          <TabsTrigger value="horas">Horas laboradas</TabsTrigger>
        </TabsList>
        <TabsContent value="caña" className="mt-4 space-y-4">
          <Seccion titulo="Registrar entrada de caña">
            <form
              onSubmit={e => {
                e.preventDefault();
                void guardarRegistro(nuevoRegistro);
              }}
              className="grid items-end gap-3 md:grid-cols-3 xl:grid-cols-6"
            >
              <CampoTexto
                etiqueta="Fecha"
                tipo="date"
                requerido
                valor={nuevoRegistro.fecha}
                onChange={fecha => setNuevoRegistro(v => ({ ...v, fecha }))}
              />
              <CampoSelect
                etiqueta="Frente"
                valor={nuevoRegistro.frenteId}
                onChange={frenteId =>
                  setNuevoRegistro(v => ({ ...v, frenteId }))
                }
              >
                {modelo.frentes.map(f => (
                  <option key={f.id} value={f.id}>
                    {f.nombre}
                    {f.activo ? "" : " · inactivo"}
                  </option>
                ))}
              </CampoSelect>
              <CampoSelect
                etiqueta="Ingenio"
                valor={nuevoRegistro.ingenioId}
                onChange={ingenioId =>
                  setNuevoRegistro(v => ({ ...v, ingenioId }))
                }
              >
                {modelo.ingenios.map(i => (
                  <option key={i.id} value={i.id}>
                    {i.nombre}
                  </option>
                ))}
              </CampoSelect>
              <CampoNum
                etiqueta="Toneladas"
                sufijo="t"
                valor={nuevoRegistro.toneladas}
                onChange={toneladas =>
                  setNuevoRegistro(v => ({
                    ...v,
                    toneladas: Math.max(0, toneladas),
                  }))
                }
              />
              <CampoNum
                etiqueta="Galones"
                sufijo="gal"
                valor={nuevoRegistro.galones}
                onChange={galones =>
                  setNuevoRegistro(v => ({
                    ...v,
                    galones: Math.max(0, galones),
                  }))
                }
              />
              <Button type="submit" disabled={ocupado}>
                <Plus className="size-4" />
                Agregar
              </Button>
            </form>
          </Seccion>
          <Seccion titulo={`Registros diarios · ${registros.length}`}>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Frente</TableHead>
                    <TableHead>Ingenio</TableHead>
                    <TableHead>Toneladas</TableHead>
                    <TableHead>Galones</TableHead>
                    <TableHead>Guardar / eliminar</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {registros.map(row => (
                    <RegistroEditable
                      key={row.id}
                      row={row}
                      modelo={modelo}
                      ocupado={ocupado}
                      onSave={guardarRegistro}
                      onDelete={() => void eliminar("registros", row.id)}
                    />
                  ))}
                  {!registros.length && (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="py-8 text-center text-muted-foreground"
                      >
                        Agrega el primer viaje recibido para iniciar el
                        seguimiento.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </Seccion>
        </TabsContent>
        <TabsContent value="horas" className="mt-4 space-y-4">
          <Seccion titulo="Registrar horas">
            <form
              onSubmit={e => {
                e.preventDefault();
                void guardarHora(nuevaHora);
              }}
              className="grid items-end gap-3 md:grid-cols-3 xl:grid-cols-5"
            >
              <CampoTexto
                etiqueta="Fecha"
                tipo="date"
                requerido
                valor={nuevaHora.fecha}
                onChange={fecha => setNuevaHora(v => ({ ...v, fecha }))}
              />
              <CampoSelect
                etiqueta="Frente"
                valor={nuevaHora.frenteId}
                onChange={frenteId =>
                  setNuevaHora(v => ({ ...v, frenteId, equipoId: null }))
                }
              >
                {modelo.frentes.map(f => (
                  <option key={f.id} value={f.id}>
                    {f.nombre}
                    {f.activo ? "" : " · inactivo"}
                  </option>
                ))}
              </CampoSelect>
              <CampoSelect
                etiqueta="Cargo"
                valor={nuevaHora.cargoId}
                onChange={cargoId => {
                  const cargo = modelo.cargos.find(x => x.id === cargoId);
                  setNuevaHora(v => ({
                    ...v,
                    cargoId,
                    labor: cargo?.labor ?? v.labor,
                  }));
                }}
              >
                {modelo.cargos.map(cargo => (
                  <option key={cargo.id} value={cargo.id}>
                    {cargo.nombre} ·{" "}
                    {cargo.personasPorFrente[nuevaHora.frenteId] ?? 0}{" "}
                    programados
                  </option>
                ))}
              </CampoSelect>
              <CampoSelect
                etiqueta="Equipo (opcional)"
                valor={nuevaHora.equipoId ?? ""}
                onChange={equipoId =>
                  setNuevaHora(v => ({ ...v, equipoId: equipoId || null }))
                }
              >
                <option value="">Sin equipo / personal terrestre</option>
                {modelo.equipos
                  .filter(eq => eq.frenteId === nuevaHora.frenteId)
                  .map(eq => (
                    <option key={eq.id} value={eq.id}>
                      {eq.tipo} · {eq.id}
                    </option>
                  ))}
              </CampoSelect>
              <CampoSelect
                etiqueta="Labor"
                valor={nuevaHora.labor}
                onChange={labor =>
                  setNuevaHora(v => ({ ...v, labor: labor as Labor }))
                }
              >
                {labores.map(l => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </CampoSelect>
              <CampoNum
                etiqueta="Ordinarias"
                sufijo="h"
                valor={nuevaHora.horasOrdinarias}
                onChange={v =>
                  setNuevaHora(x => ({ ...x, horasOrdinarias: Math.max(0, v) }))
                }
              />
              <CampoNum
                etiqueta="Extra diurnas"
                sufijo="h"
                valor={nuevaHora.horasExtraDiurnas}
                onChange={v =>
                  setNuevaHora(x => ({
                    ...x,
                    horasExtraDiurnas: Math.max(0, v),
                  }))
                }
              />
              <CampoNum
                etiqueta="Extra nocturnas"
                sufijo="h"
                valor={nuevaHora.horasExtraNocturnas}
                onChange={v =>
                  setNuevaHora(x => ({
                    ...x,
                    horasExtraNocturnas: Math.max(0, v),
                  }))
                }
              />
              <CampoNum
                etiqueta="Dominicales"
                sufijo="h"
                valor={nuevaHora.horasDominicales}
                onChange={v =>
                  setNuevaHora(x => ({
                    ...x,
                    horasDominicales: Math.max(0, v),
                  }))
                }
              />
              <Button type="submit" disabled={ocupado}>
                <Plus className="size-4" />
                Agregar horas
              </Button>
            </form>
            <p className="mt-2 text-xs text-muted-foreground">
              Carga horas totales del corte. La labor se toma del cargo y puedes
              ajustarla si hace otra tarea.
            </p>
          </Seccion>
          <Seccion titulo={`Horas cargadas · ${horas.length}`}>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Frente</TableHead>
                    <TableHead>Cargo</TableHead>
                    <TableHead>Equipo / labor</TableHead>
                    <TableHead>Ord.</TableHead>
                    <TableHead>Extra día</TableHead>
                    <TableHead>Extra noche</TableHead>
                    <TableHead>Dominical</TableHead>
                    <TableHead>Guardar / eliminar</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {horas.map(row => (
                    <HoraEditable
                      key={row.id}
                      row={row}
                      modelo={modelo}
                      ocupado={ocupado}
                      onSave={guardarHora}
                      onDelete={() => void eliminar("horas", row.id)}
                    />
                  ))}
                  {!horas.length && (
                    <TableRow>
                      <TableCell
                        colSpan={9}
                        className="py-8 text-center text-muted-foreground"
                      >
                        Carga las horas del personal para costear nómina y
                        controlar las extras.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </Seccion>
          <div className="grid gap-4 xl:grid-cols-2">
            {gruposHoras.map(g => (
              <Seccion key={g.titulo} titulo={g.titulo}>
                {!g.datos.length ? (
                  <p className="py-4 text-sm text-muted-foreground">
                    Sin horas cargadas para este desglose.
                  </p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{g.titulo.replace("Por ", "")}</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                        <TableHead className="text-right">Extra</TableHead>
                        <TableHead className="text-right">Valor</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {g.datos.map(d => (
                        <TableRow key={d.id}>
                          <TableCell className="max-w-56 whitespace-normal">
                            {d.nombre}
                          </TableCell>
                          <TableCell className="num text-right">
                            {h(d.horas)}
                          </TableCell>
                          <TableCell className="num text-right">
                            {d.extra == null ? "—" : h(d.extra)}
                          </TableCell>
                          <TableCell className="num text-right">
                            {d.valor == null ? "—" : `$${cop(d.valor)}`}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </Seccion>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function RegistroEditable({
  row,
  modelo,
  ocupado,
  onSave,
  onDelete,
}: {
  row: RegistroRow;
  modelo: ModeloInput;
  ocupado: boolean;
  onSave: (item: RegistroDraft, id?: number) => Promise<void>;
  onDelete: () => void;
}) {
  const [draft, setDraft] = useState<RegistroDraft>({ ...row });
  useEffect(() => {
    setDraft({ ...row });
  }, [row]);
  return (
    <TableRow>
      <TableCell>
        <Input
          type="date"
          className="min-w-36"
          value={draft.fecha}
          onChange={e => setDraft(v => ({ ...v, fecha: e.target.value }))}
        />
      </TableCell>
      <TableCell>
        <select
          className="min-w-32 rounded border bg-background p-1.5 text-sm"
          value={draft.frenteId}
          onChange={e => setDraft(v => ({ ...v, frenteId: e.target.value }))}
        >
          {modelo.frentes.map(f => (
            <option key={f.id} value={f.id}>
              {f.nombre}
            </option>
          ))}
        </select>
      </TableCell>
      <TableCell>
        <select
          className="min-w-32 rounded border bg-background p-1.5 text-sm"
          value={draft.ingenioId}
          onChange={e => setDraft(v => ({ ...v, ingenioId: e.target.value }))}
        >
          {modelo.ingenios.map(i => (
            <option key={i.id} value={i.id}>
              {i.nombre}
            </option>
          ))}
        </select>
      </TableCell>
      <TableCell>
        <CampoNum
          etiqueta="Toneladas"
          valor={draft.toneladas}
          onChange={v => setDraft(x => ({ ...x, toneladas: Math.max(0, v) }))}
        />
      </TableCell>
      <TableCell>
        <CampoNum
          etiqueta="Galones"
          valor={draft.galones}
          onChange={v => setDraft(x => ({ ...x, galones: Math.max(0, v) }))}
        />
      </TableCell>
      <TableCell>
        <div className="flex gap-1">
          <Button
            size="icon"
            variant="outline"
            title="Guardar fila"
            disabled={ocupado}
            onClick={() => void onSave(draft, row.id)}
          >
            <Save className="size-4" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            title="Eliminar fila"
            disabled={ocupado}
            onClick={onDelete}
          >
            <Trash2 className="size-4 text-destructive" />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}
function HoraEditable({
  row,
  modelo,
  ocupado,
  onSave,
  onDelete,
}: {
  row: HoraRow;
  modelo: ModeloInput;
  ocupado: boolean;
  onSave: (item: HoraDraft, id?: number) => Promise<void>;
  onDelete: () => void;
}) {
  const [draft, setDraft] = useState<HoraDraft>({ ...row });
  useEffect(() => {
    setDraft({ ...row });
  }, [row]);
  const setH = (
    key:
      | "horasOrdinarias"
      | "horasExtraDiurnas"
      | "horasExtraNocturnas"
      | "horasDominicales",
    v: number
  ) => setDraft(d => ({ ...d, [key]: Math.max(0, v) }));
  return (
    <TableRow>
      <TableCell>
        <Input
          type="date"
          className="min-w-36"
          value={draft.fecha}
          onChange={e => setDraft(v => ({ ...v, fecha: e.target.value }))}
        />
      </TableCell>
      <TableCell>
        <select
          className="min-w-32 rounded border bg-background p-1.5 text-sm"
          value={draft.frenteId}
          onChange={e => setDraft(v => ({ ...v, frenteId: e.target.value }))}
        >
          {modelo.frentes.map(f => (
            <option key={f.id} value={f.id}>
              {f.nombre}
            </option>
          ))}
        </select>
      </TableCell>
      <TableCell>
        <select
          className="min-w-40 rounded border bg-background p-1.5 text-sm"
          value={draft.cargoId}
          onChange={e => setDraft(v => ({ ...v, cargoId: e.target.value }))}
        >
          {modelo.cargos.map(cargo => (
            <option key={cargo.id} value={cargo.id}>
              {cargo.nombre}
            </option>
          ))}
        </select>
      </TableCell>
      <TableCell>
        <div className="min-w-44 space-y-1">
          <select
            className="w-full rounded border bg-background p-1.5 text-xs"
            value={draft.equipoId ?? ""}
            onChange={e =>
              setDraft(v => ({ ...v, equipoId: e.target.value || null }))
            }
          >
            <option value="">Sin equipo</option>
            {modelo.equipos
              .filter(eq => eq.frenteId === draft.frenteId)
              .map(eq => (
                <option key={eq.id} value={eq.id}>
                  {eq.tipo}
                </option>
              ))}
          </select>
          <select
            className="w-full rounded border bg-background p-1.5 text-xs"
            value={draft.labor}
            onChange={e =>
              setDraft(v => ({ ...v, labor: e.target.value as Labor }))
            }
          >
            {labores.map(l => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </div>
      </TableCell>
      {(
        [
          "horasOrdinarias",
          "horasExtraDiurnas",
          "horasExtraNocturnas",
          "horasDominicales",
        ] as const
      ).map(k => (
        <TableCell key={k}>
          <Input
            type="number"
            min="0"
            step="0.1"
            className="num w-24"
            value={draft[k]}
            onChange={e => setH(k, Number(e.target.value))}
          />
        </TableCell>
      ))}
      <TableCell>
        <div className="flex gap-1">
          <Button
            size="icon"
            variant="outline"
            title="Guardar fila"
            disabled={ocupado}
            onClick={() => void onSave(draft, row.id)}
          >
            <Save className="size-4" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            title="Eliminar fila"
            disabled={ocupado}
            onClick={onDelete}
          >
            <Trash2 className="size-4 text-destructive" />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}
