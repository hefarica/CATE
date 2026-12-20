import { useMemo, useState } from "react";
import { trpc } from "@/lib/trpc";
import { useModelo } from "@/contexts/ModeloContext";
import { Kpi, PageHeader, Seccion, Vacio } from "@/components/cate/ui";
import { cop, h, hoy, mm, t } from "@/components/cate/format";
import { costoCargo, costoEquipo, evaluarModelo } from "@shared/cate/engine";
import type { Control as ControlData } from "@shared/cate/engine";
import type { RegistroDiario } from "@shared/cate/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Wrench, Fuel, AlertTriangle, RefreshCw } from "lucide-react";

interface RegistroRow extends RegistroDiario {
  id: number;
}
const PM_SUGERIDO = 250;

export default function Mantenimiento() {
  const { workspaceId, modelo, loading } = useModelo();
  const wid = workspaceId ?? 0;
  const listo = !!workspaceId && !loading;
  const [corte, setCorte] = useState(hoy());
  const fechaCorte = /^\d{4}-\d{2}-\d{2}$/.test(corte) ? corte : hoy();
  const [intervalo, setIntervalo] = useState(PM_SUGERIDO);
  const registrosQ = trpc.cate.registros.list.useQuery(
    { workspaceId: wid },
    { enabled: listo }
  );
  const controlQ = trpc.cate.control.useQuery(
    { workspaceId: wid, fechaCorte },
    { enabled: listo }
  );
  const utils = trpc.useUtils();
  const c: ControlData | undefined = controlQ.data;
  const registros = ((registrosQ.data ?? []) as RegistroRow[]).filter(
    r => r.fecha <= fechaCorte
  );
  const p = modelo.periodo;
  const diasCargados = Math.max(1, new Set(registros.map(r => r.fecha)).size);
  const evaluacion = useMemo(() => evaluarModelo(modelo), [modelo]);
  const activos = useMemo(
    () => modelo.equipos.filter(eq => eq.unidades > 0),
    [modelo]
  );
  const mecanico = modelo.cargos.find(cargo =>
    cargo.nombre.toLowerCase().includes("mecánico")
  );
  const horaPropia = mecanico ? costoCargo(mecanico, p).hora : 0;
  const intervaloValido = Math.max(1, intervalo || PM_SUGERIDO);
  const horasTecnico = (intervaloValido / 1000) * p.horasTecnicoPM;
  const costoPMPropio = horaPropia * horasTecnico;
  const costoPMTercero =
    horasTecnico * p.precioHoraTecnicoTercero + p.precioRutinaTercero;
  const planes = activos.map(eq => {
    const frente =
      modelo.frentes.find(f => f.id === eq.frenteId) ?? modelo.frentes[0];
    const costo = costoEquipo(
      eq,
      modelo.mix.find(m => m.equipoId === eq.id),
      evaluacion.equipos.find(x => x.equipo.id === eq.id)?.paquete.id ?? "P1",
      p,
      frente,
      modelo.equipos
    );
    const horasControl = c?.horasPorEquipo[eq.id] ?? 0;
    const horas = horasControl > 0 ? horasControl : costo.hMes;
    const restante =
      intervaloValido -
      (horas % intervaloValido || (horas > 0 ? intervaloValido : 0));
    const vencido = horas > 0 && restante >= intervaloValido - 0.01;
    const proximo = (Math.floor(horas / intervaloValido) + 1) * intervaloValido;
    return {
      eq,
      costo,
      horas,
      fuente: horasControl > 0 ? "Cargadas" : "Estimadas del modelo",
      restante: vencido ? 0 : restante,
      proximo,
      vencido,
    };
  });
  const vencidos = planes.filter(x => x.vencido).length;
  const combustible = modelo.frentes
    .filter(f => f.activo)
    .map(f => {
      const eqs = activos.filter(eq => eq.frenteId === f.id);
      const costos = evaluacion.equipos.filter(x => x.equipo.frenteId === f.id);
      const galones = registros
        .filter(r => r.frenteId === f.id)
        .reduce((s, r) => s + r.galones, 0);
      const toneladas = registros
        .filter(r => r.frenteId === f.id)
        .reduce((s, r) => s + r.toneladas, 0);
      const galH = eqs.reduce(
        (s, eq) =>
          s +
          eq.diarioGalH *
            (evaluacion.equipos.find(x => x.equipo.id === eq.id)?.hDia ?? 0) *
            eq.unidades,
        0
      );
      const galTModelo = f.tDia > 0 ? (galH * p.horasPorDia) / f.tDia : 0;
      const precioH = costos.reduce(
        (s, x) => s + x.dieselH * x.hMes * x.unidades,
        0
      );
      const galModelo = galH * p.horasPorDia;
      const precioPromedio = galModelo > 0 ? precioH / galModelo : 0;
      const galT = toneladas > 0 ? galones / toneladas : galTModelo;
      return {
        frente: f,
        galones,
        toneladas,
        galH,
        galTModelo,
        galT,
        precioPromedio,
        copT:
          toneladas > 0 && galones > 0
            ? galT * precioPromedio
            : galTModelo * precioPromedio,
        real: toneladas > 0 && galones > 0,
        galHModelo: galModelo,
      };
    });
  const galonesReales = combustible.reduce((s, x) => s + x.galones, 0);
  const toneladasReales = combustible.reduce((s, x) => s + x.toneladas, 0);
  const presupuestoPM =
    (costoPMPropio * planes.reduce((s, x) => s + x.horas * x.eq.unidades, 0)) /
    Math.max(1, intervaloValido);

  if (!workspaceId)
    return (
      <Vacio titulo="Selecciona tu espacio de trabajo">
        Configura tu contratista para planificar mantenimiento y combustible.
      </Vacio>
    );
  if (loading || registrosQ.isLoading || controlQ.isLoading)
    return (
      <p role="status" className="p-8 text-muted-foreground">
        Calculando horas y combustible…
      </p>
    );
  if (registrosQ.error || controlQ.error)
    return (
      <Vacio titulo="No se pudo cargar el control">
        {registrosQ.error?.message ?? controlQ.error?.message}
      </Vacio>
    );

  return (
    <div className="space-y-6">
      <PageHeader
        paso="PASO 04 · TALLER Y CAMPO"
        titulo="Mantenimiento y combustible"
        descripcion="Programa las rutinas por horas de uso y contrasta el diésel real con la demanda del modelo. La planeación no marca una rutina como ejecutada."
        actions={
          <div className="flex flex-wrap items-end gap-2">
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
              onClick={() =>
                void Promise.all([
                  registrosQ.refetch(),
                  controlQ.refetch(),
                  utils.cate.control.invalidate(),
                ])
              }
              disabled={registrosQ.isFetching || controlQ.isFetching}
            >
              <RefreshCw className="size-4" />
              Actualizar
            </Button>
          </div>
        }
      />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          etiqueta="EQUIPOS ACTIVOS"
          valor={activos.length}
          nota={`${vencidos} con rutina PM vencida al corte`}
          tono={vencidos > 0 ? "alerta" : "ok"}
        />
        <Kpi
          etiqueta="HORAS DEL PERIODO"
          valor={h(planes.reduce((s, x) => s + x.horas, 0))}
          nota="Horas cargadas; si faltan, se usa la proyección del modelo"
        />
        <Kpi
          etiqueta="CONSUMO REAL"
          valor={
            toneladasReales > 0
              ? (galonesReales / toneladasReales).toLocaleString("es-CO", {
                  maximumFractionDigits: 2,
                })
              : "—"
          }
          unidad="gal/t"
          nota={
            toneladasReales > 0
              ? `${t(galonesReales)} galones · ${diasCargados} días con registros`
              : "Carga galones y toneladas para medir el consumo real"
          }
        />
        <Kpi
          etiqueta="PM DEL PERIODO (PROPIO)"
          valor={`$${mm(presupuestoPM)}`}
          unidad="MM COP"
          nota={`${h(horasTecnico)} técnico por cada ${h(intervaloValido)} de rutina`}
        />
      </div>
      <Seccion
        titulo="Parámetros de la planeación"
        extra={
          <Badge variant="outline">Edición local · no guarda el modelo</Badge>
        }
      >
        <div className="grid gap-4 text-sm md:grid-cols-3">
          <label className="space-y-2">
            <span className="placa text-muted-foreground">
              Intervalo de rutina · sugerido {PM_SUGERIDO} h
            </span>
            <Input
              type="number"
              min="1"
              step="10"
              value={intervalo}
              onChange={e => setIntervalo(Math.max(1, Number(e.target.value)))}
              className="num"
            />
          </label>
          <div>
            <p className="placa text-muted-foreground">
              Horas de técnico por 1.000 h
            </p>
            <p className="num mt-2 font-semibold">
              {h(p.horasTecnicoPM)} PM + {h(p.horasCorrectivo)} correctivo
            </p>
          </div>
          <div>
            <p className="placa text-muted-foreground">
              Mano de obra por rutina PM
            </p>
            <p className="num mt-2 font-semibold">{h(horasTecnico)}</p>
            <p className="text-xs text-muted-foreground">
              La rutina de {h(intervaloValido)} no es la totalidad del ciclo de
              1.000 h.
            </p>
          </div>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Ajusta el intervalo y compara propios con terceros. La programación
          parte del inicio del periodo: cuando se realice una rutina, actualiza
          su horómetro o fecha de referencia para no acumular alertas obsoletas.
          No existe aquí un registro persistente de PM ejecutado.
        </p>
      </Seccion>
      <Seccion
        titulo="Programa de mantenimiento preventivo"
        extra={
          <Badge variant="outline">
            {horasTecnico.toLocaleString("es-CO", { maximumFractionDigits: 2 })}{" "}
            h técnico / rutina
          </Badge>
        }
      >
        {!activos.length ? (
          <Vacio titulo="No hay equipos activos">
            Configura unidades mayores que cero en Equipos y paquetes para
            generar el programa PM.
          </Vacio>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Equipo / frente</TableHead>
                  <TableHead className="text-right">Horas acumuladas</TableHead>
                  <TableHead className="text-right">Próximo PM</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">PM propio</TableHead>
                  <TableHead className="text-right">Tercero + rutina</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {planes.map(
                  ({
                    eq,
                    costo,
                    horas,
                    fuente,
                    restante,
                    proximo,
                    vencido,
                  }) => (
                    <TableRow key={eq.id}>
                      <TableCell>
                        <p className="font-medium">{eq.tipo}</p>
                        <p className="text-xs text-muted-foreground">
                          {modelo.frentes.find(f => f.id === eq.frenteId)
                            ?.nombre ?? eq.frenteId}{" "}
                          · {eq.unidades} ud. · {eq.id}
                        </p>
                      </TableCell>
                      <TableCell className="num text-right">
                        {h(horas)}
                        <p className="text-[11px] font-sans text-muted-foreground">
                          {fuente}
                        </p>
                      </TableCell>
                      <TableCell className="num text-right">
                        {h(proximo)}
                        <p className="text-[11px] font-sans text-muted-foreground">
                          Faltan {h(restante)}
                        </p>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={vencido ? "destructive" : "outline"}
                          className={
                            !vencido
                              ? "border-[oklch(0.58_0.13_65)] text-[oklch(0.52_0.12_65)]"
                              : ""
                          }
                        >
                          {vencido ? "PM vencido" : "Próximo PM"}
                        </Badge>
                        <p className="mt-1 text-[11px] text-muted-foreground">
                          Rutina sugerida cada {h(intervaloValido)}
                        </p>
                      </TableCell>
                      <TableCell className="num text-right">
                        ${cop(costoPMPropio)}
                        <p className="text-[11px] font-sans text-muted-foreground">
                          {mecanico?.nombre ?? "Sin mecánico propio"} · $
                          {cop(horaPropia)}/h
                        </p>
                      </TableCell>
                      <TableCell className="num text-right">
                        ${cop(costoPMTercero)}
                        <p className="text-[11px] font-sans text-muted-foreground">
                          ${cop(p.precioHoraTecnicoTercero)}/h + $
                          {cop(p.precioRutinaTercero)} rutina
                        </p>
                      </TableCell>
                    </TableRow>
                  )
                )}
              </TableBody>
            </Table>
          </div>
        )}
        <div className="mt-4 grid gap-3 rounded-md bg-muted/50 p-4 text-sm md:grid-cols-3">
          <div>
            <p className="placa text-muted-foreground">
              Correctivo reservado / 1.000 h
            </p>
            <p className="num mt-1 font-semibold">{h(p.horasCorrectivo)}</p>
          </div>
          <div>
            <p className="placa text-muted-foreground">
              Costo correctivo propio / 1.000 h
            </p>
            <p className="num mt-1 font-semibold">
              ${cop(horaPropia * p.horasCorrectivo)}
            </p>
          </div>
          <div>
            <p className="placa text-muted-foreground">
              Camioneta taller del periodo
            </p>
            <p className="num mt-1 font-semibold">
              ${cop(p.camionetaTallerMes)}
            </p>
          </div>
        </div>
        {!mecanico && (
          <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
            <AlertTriangle className="size-4" />
            No hay cargo Mecánico en el modelo: configura su salario para
            valorar la rutina propia. Se muestra COP 0, no un costo supuesto.
          </p>
        )}
        {planes.some(x => x.fuente === "Estimadas del modelo") && (
          <p className="mt-2 text-xs text-muted-foreground">
            Sin horas por equipo cargadas: la proyección usa rendimiento,
            disponibilidad, eficiencia y factor de uso. Carga horas de taller
            para reemplazarla con evidencia.
          </p>
        )}
      </Seccion>
      <Seccion
        titulo="Combustible por frente"
        extra={
          !toneladasReales && (
            <Badge variant="outline">Valores reales pendientes</Badge>
          )
        }
      >
        {!registros.length ? (
          <Vacio titulo="Sin caña ni combustible registrados">
            En Ejecución diaria, carga las toneladas y los galones por frente.
            Hasta entonces las cifras de consumo son proyecciones del modelo, no
            lecturas reales.
          </Vacio>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Frente</TableHead>
                  <TableHead className="text-right">Galones</TableHead>
                  <TableHead className="text-right">Gal / h estimado</TableHead>
                  <TableHead className="text-right">Gal / t modelo</TableHead>
                  <TableHead className="text-right">Gal / t real</TableHead>
                  <TableHead className="text-right">
                    COP / t combustible
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {combustible.map(x => (
                  <TableRow key={x.frente.id}>
                    <TableCell>
                      <p className="font-medium">{x.frente.nombre}</p>
                      <p className="text-xs text-muted-foreground">
                        {x.real
                          ? `${t(x.toneladas)} t con registro`
                          : "Pendiente de galones o toneladas"}
                      </p>
                    </TableCell>
                    <TableCell className="num text-right">
                      {t(x.galones)}
                      <p className="text-[11px] font-sans text-muted-foreground">
                        {cop(x.galHModelo)} gal/día modelo
                      </p>
                    </TableCell>
                    <TableCell className="num text-right">
                      {x.galH.toLocaleString("es-CO", {
                        maximumFractionDigits: 2,
                      })}
                    </TableCell>
                    <TableCell className="num text-right">
                      {x.galTModelo.toLocaleString("es-CO", {
                        maximumFractionDigits: 2,
                      })}
                    </TableCell>
                    <TableCell className="num text-right">
                      {x.real
                        ? x.galT.toLocaleString("es-CO", {
                            maximumFractionDigits: 2,
                          })
                        : "—"}
                    </TableCell>
                    <TableCell className="num text-right">
                      ${cop(x.copT)}
                      <p className="text-[11px] font-sans text-muted-foreground">
                        {x.real
                          ? `$${cop(x.precioPromedio)}/gal ponderado`
                          : "Proyección · precio ponderado"}
                      </p>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
        <p className="mt-3 text-xs text-muted-foreground">
          Gal/h suma los equipos activos del frente con sus horas-día del
          modelo. El COP/t real usa galones reales × precio ponderado del modelo
          ÷ toneladas reales. Si un equipo trae diésel incluido en un paquete,
          se respeta el componente de combustible del motor.
        </p>
        <div className="mt-4 space-y-2 text-sm">
          {combustible
            .filter(x => x.real && x.galT > x.galTModelo * 1.1)
            .map(x => (
              <p
                key={x.frente.id}
                className="flex items-center gap-2 text-[oklch(0.52_0.16_30)]"
              >
                <Fuel className="size-4" />
                {x.frente.nombre}: consumo real{" "}
                {x.galT.toLocaleString("es-CO", { maximumFractionDigits: 2 })}{" "}
                gal/t, más de 10 % sobre el modelo (
                {x.galTModelo.toLocaleString("es-CO", {
                  maximumFractionDigits: 2,
                })}
                ).
              </p>
            ))}
          {planes
            .filter(x => x.vencido)
            .map(x => (
              <p
                key={x.eq.id}
                className="flex items-center gap-2 text-[oklch(0.52_0.16_30)]"
              >
                <Wrench className="size-4" />
                {x.eq.tipo} · {x.eq.id}: revisa el PM y actualiza el horómetro
                de referencia.
              </p>
            ))}
        </div>
      </Seccion>
    </div>
  );
}
