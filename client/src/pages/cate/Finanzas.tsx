import { useEffect, useState, type ReactNode } from "react";
import { trpc } from "@/lib/trpc";
import { useModelo } from "@/contexts/ModeloContext";
import {
  CampoNum,
  Kpi,
  PageHeader,
  Seccion,
  Vacio,
} from "@/components/cate/ui";
import { cop, hoy, mm, mmS, t, tono } from "@/components/cate/format";
import type { Control as ControlData } from "@shared/cate/engine";
import type {
  Factura,
  Gasto,
  Pago,
  ModeloInput,
  Labor,
} from "@shared/cate/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Save, Plus, Trash2, Wallet, AlertTriangle } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";

interface FacturaRow extends Factura {
  id: number;
}
interface GastoRow extends Gasto {
  id: number;
}
interface PagoRow extends Pago {
  id: number;
}
const categorias: Gasto["categoria"][] = [
  "Nomina",
  "Combustible",
  "Repuestos",
  "Mantenimiento",
  "GG",
  "Otros",
];
const etiquetasCategoria: Record<Gasto["categoria"], string> = {
  Nomina: "Nómina",
  Combustible: "Combustible",
  Repuestos: "Repuestos",
  Mantenimiento: "Mantenimiento",
  GG: "Gastos generales",
  Otros: "Otros",
};
function CampoTexto({
  etiqueta,
  valor,
  onChange,
  tipo = "text",
  requerido = false,
  maxLength,
}: {
  etiqueta: string;
  valor: string;
  onChange: (v: string) => void;
  tipo?: string;
  requerido?: boolean;
  maxLength?: number;
}) {
  return (
    <label className="space-y-1.5 text-sm">
      <span className="placa text-muted-foreground">{etiqueta}</span>
      <Input
        type={tipo}
        value={valor}
        required={requerido}
        maxLength={maxLength}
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
        value={valor}
        onChange={e => onChange(e.target.value)}
        className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
      >
        {children}
      </select>
    </label>
  );
}
function Dato({
  titulo,
  valor,
  nota,
}: {
  titulo: string;
  valor: number;
  nota?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-border py-2 last:border-0">
      <span className="text-sm">
        {titulo}
        {nota && (
          <span className="block text-xs text-muted-foreground">{nota}</span>
        )}
      </span>
      <span className={`num text-right font-semibold ${tono(valor)}`}>
        {mmS(valor)}{" "}
        <span className="text-[10px] font-sans text-muted-foreground">
          MM COP
        </span>
      </span>
    </div>
  );
}

export default function Finanzas() {
  const {
    workspaceId,
    workspaceId: widModel,
    modelo,
    capitalInicial,
    actualizarCapital,
    loading,
  } = useModelo();
  const wid = workspaceId ?? 0;
  const listo = !!workspaceId && !loading;
  const [corte, setCorte] = useState(hoy());
  const [capital, setCapital] = useState(capitalInicial);
  const [guardandoCapital, setGuardandoCapital] = useState(false);
  const fechaCorte = /^\d{4}-\d{2}-\d{2}$/.test(corte) ? corte : hoy();
  const utils = trpc.useUtils();
  const facturasQ = trpc.cate.facturas.list.useQuery(
    { workspaceId: wid },
    { enabled: listo }
  );
  const gastosQ = trpc.cate.gastos.list.useQuery(
    { workspaceId: wid },
    { enabled: listo }
  );
  const pagosQ = trpc.cate.pagos.list.useQuery(
    { workspaceId: wid },
    { enabled: listo }
  );
  const controlQ = trpc.cate.control.useQuery(
    { workspaceId: wid, fechaCorte },
    { enabled: listo }
  );
  const facturas = (facturasQ.data ?? []) as FacturaRow[];
  const gastos = (gastosQ.data ?? []) as GastoRow[];
  const pagos = (pagosQ.data ?? []) as PagoRow[];
  const c: ControlData | undefined = controlQ.data;
  const [nuevaFactura, setNuevaFactura] = useState<Factura>({
    fecha: hoy(),
    frenteId: "",
    ingenioId: "",
    numero: "",
    toneladas: 0,
    valor: 0,
    diasCredito: 30,
  });
  const [nuevoGasto, setNuevoGasto] = useState<Gasto>({
    fecha: hoy(),
    categoria: "Nomina",
    frenteId: "",
    labor: "",
    proveedor: "",
    descripcion: "",
    valor: 0,
  });
  const [nuevoPago, setNuevoPago] = useState<Pago>({
    fecha: hoy(),
    tipo: "Cobro",
    contraparte: "",
    concepto: "",
    valor: 0,
  });
  const facturasUpsert = trpc.cate.facturas.upsert.useMutation();
  const facturasRemove = trpc.cate.facturas.remove.useMutation();
  const gastosUpsert = trpc.cate.gastos.upsert.useMutation();
  const gastosRemove = trpc.cate.gastos.remove.useMutation();
  const pagosUpsert = trpc.cate.pagos.upsert.useMutation();
  const pagosRemove = trpc.cate.pagos.remove.useMutation();
  const ocupado =
    facturasUpsert.isPending ||
    facturasRemove.isPending ||
    gastosUpsert.isPending ||
    gastosRemove.isPending ||
    pagosUpsert.isPending ||
    pagosRemove.isPending;
  useEffect(() => {
    setCapital(capitalInicial);
  }, [capitalInicial, wid]);
  useEffect(() => {
    if (!nuevaFactura.frenteId && modelo.frentes[0]) {
      const f = modelo.frentes.find(x => x.activo) ?? modelo.frentes[0];
      setNuevaFactura(v => ({
        ...v,
        frenteId: f.id,
        ingenioId:
          modelo.ingenios.find(i => i.nombre === f.ingenio)?.id ??
          modelo.ingenios[0]?.id ??
          "",
      }));
    }
  }, [modelo, nuevaFactura.frenteId]);

  async function guardarFactura(item: Factura, id?: number) {
    if (!workspaceId) return;
    if (
      !item.fecha ||
      !item.frenteId ||
      !item.ingenioId ||
      !item.numero.trim() ||
      item.toneladas < 0 ||
      item.valor < 0 ||
      !Number.isInteger(item.diasCredito) ||
      item.diasCredito < 0
    ) {
      toast.error(
        "Completa fecha, frente, ingenio y número; revisa valores y días de crédito"
      );
      return;
    }
    try {
      await facturasUpsert.mutateAsync({
        workspaceId,
        id,
        item: { ...item, numero: item.numero.trim() },
      });
      await Promise.all([
        utils.cate.facturas.list.invalidate({ workspaceId }),
        utils.cate.control.invalidate(),
      ]);
      toast.success("Factura guardada");
      setNuevaFactura(v => ({ ...v, numero: "", toneladas: 0, valor: 0 }));
    } catch (e) {
      toast.error("No se pudo guardar la factura", {
        description: e instanceof Error ? e.message : "Intenta de nuevo",
      });
    }
  }
  async function guardarGasto(item: Gasto, id?: number) {
    if (!workspaceId) return;
    if (
      !item.fecha ||
      !categorias.includes(item.categoria) ||
      !Number.isFinite(item.valor) ||
      item.valor < 0
    ) {
      toast.error("Completa fecha y categoría; el valor no puede ser negativo");
      return;
    }
    try {
      await gastosUpsert.mutateAsync({
        workspaceId,
        id,
        item: { ...item, frenteId: item.frenteId ?? "" },
      });
      await Promise.all([
        utils.cate.gastos.list.invalidate({ workspaceId }),
        utils.cate.control.invalidate(),
      ]);
      toast.success("Gasto guardado");
      setNuevoGasto(v => ({ ...v, descripcion: "", valor: 0 }));
    } catch (e) {
      toast.error("No se pudo guardar el gasto", {
        description: e instanceof Error ? e.message : "Intenta de nuevo",
      });
    }
  }
  async function guardarPago(item: Pago, id?: number) {
    if (!workspaceId) return;
    if (
      !item.fecha ||
      !item.contraparte.trim() ||
      !["Cobro", "Pago"].includes(item.tipo) ||
      item.valor < 0
    ) {
      toast.error(
        "Completa fecha y contraparte; el valor no puede ser negativo"
      );
      return;
    }
    try {
      await pagosUpsert.mutateAsync({
        workspaceId,
        id,
        item: { ...item, contraparte: item.contraparte.trim() },
      });
      await Promise.all([
        utils.cate.pagos.list.invalidate({ workspaceId }),
        utils.cate.control.invalidate(),
      ]);
      toast.success("Movimiento de caja guardado");
      setNuevoPago(v => ({ ...v, contraparte: "", concepto: "", valor: 0 }));
    } catch (e) {
      toast.error("No se pudo guardar el movimiento", {
        description: e instanceof Error ? e.message : "Intenta de nuevo",
      });
    }
  }
  async function eliminar(tabla: "facturas" | "gastos" | "pagos", id: number) {
    if (
      !workspaceId ||
      !window.confirm(
        "¿Eliminar este movimiento? El control financiero se recalculará."
      )
    )
      return;
    try {
      if (tabla === "facturas")
        await facturasRemove.mutateAsync({ workspaceId, id });
      else if (tabla === "gastos")
        await gastosRemove.mutateAsync({ workspaceId, id });
      else await pagosRemove.mutateAsync({ workspaceId, id });
      await Promise.all([
        utils.cate[tabla].list.invalidate({ workspaceId }),
        utils.cate.control.invalidate(),
      ]);
      toast.success("Movimiento eliminado");
    } catch (e) {
      toast.error("No se pudo eliminar", {
        description: e instanceof Error ? e.message : "Intenta de nuevo",
      });
    }
  }
  async function guardarCapital() {
    if (!workspaceId) return;
    if (!Number.isFinite(capital) || capital < 0) {
      toast.error("El capital inicial debe ser mayor o igual a cero");
      return;
    }
    setGuardandoCapital(true);
    try {
      await actualizarCapital(capital);
      await utils.cate.control.invalidate();
      toast.success("Capital de trabajo actualizado");
    } catch (e) {
      toast.error("No se pudo actualizar el capital", {
        description: e instanceof Error ? e.message : "Intenta de nuevo",
      });
    } finally {
      setGuardandoCapital(false);
    }
  }

  if (!workspaceId)
    return (
      <Vacio titulo="Selecciona tu espacio de trabajo">
        Crea o selecciona un contratista antes de registrar facturas, gastos y
        pagos.
      </Vacio>
    );
  if (
    loading ||
    facturasQ.isLoading ||
    gastosQ.isLoading ||
    pagosQ.isLoading ||
    controlQ.isLoading
  )
    return (
      <p role="status" className="p-8 text-muted-foreground">
        Calculando cuentas del contratista…
      </p>
    );
  if (facturasQ.error || gastosQ.error || pagosQ.error || controlQ.error)
    return (
      <Vacio titulo="No pudimos cargar las finanzas">
        {facturasQ.error?.message ??
          gastosQ.error?.message ??
          pagosQ.error?.message ??
          controlQ.error?.message}
      </Vacio>
    );

  return (
    <div className="space-y-6">
      <PageHeader
        paso="PASO 05 · CONTABILIDAD"
        titulo="Facturas, gastos y caja"
        descripcion="Cruza lo ejecutado con lo facturado y lo efectivamente causado. Los gastos de nómina reemplazan la causación estimada por horas para evitar doble conteo."
        actions={
          <label className="flex items-center gap-2 text-sm">
            Fecha de corte
            <Input
              type="date"
              value={corte}
              onChange={e => setCorte(e.target.value)}
              className="w-44"
            />
          </label>
        }
      />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          destacado
          etiqueta="DEVENGADO / FACTURADO"
          valor={`${mm(c?.ingresoDevengado ?? 0)} / ${mm(c?.facturado ?? 0)}`}
          unidad="MM COP"
          nota={`${t(c?.toneladasIngresadas ?? 0)} t ingresadas · ${t(c?.toneladasFacturadas ?? 0)} t facturadas`}
        />
        <Kpi
          etiqueta="UTILIDAD ESTIMADA / AL DÍA"
          valor={`${mmS(c?.utilidadEstimada ?? 0)} / ${mmS(c?.utilidadAlDia ?? 0)}`}
          unidad="MM COP"
          nota="Presupuesto del modelo vs ingreso devengado − costo causado"
          tono={(c?.utilidadAlDia ?? 0) < 0 ? "alerta" : "ok"}
        />
        <Kpi
          etiqueta="CARTERA / VENCIDA"
          valor={`${mm(c?.carteraPorCobrar ?? 0)} / ${mm(c?.carteraVencida ?? 0)}`}
          unidad="MM COP"
          nota="Saldo neto de facturas y cobros · vencimiento según crédito"
          tono={(c?.carteraVencida ?? 0) > 0 ? "alerta" : "neutro"}
        />
        <Kpi
          etiqueta="SALDO FINAL PROYECTADO"
          valor={mm(c?.saldoFinal ?? 0)}
          unidad="MM COP"
          nota={`Caja ${mm(c?.saldoCaja ?? 0)} MM + cartera − cuentas por pagar`}
          tono={(c?.saldoFinal ?? 0) < 0 ? "alerta" : "ok"}
        />
      </div>

      <Tabs defaultValue="facturas">
        <TabsList className="h-auto flex-wrap">
          <TabsTrigger value="facturas">Facturas</TabsTrigger>
          <TabsTrigger value="gastos">Gastos</TabsTrigger>
          <TabsTrigger value="pagos">Pagos y cobros</TabsTrigger>
          <TabsTrigger value="cuentas">Estado de cuentas</TabsTrigger>
        </TabsList>
        <TabsContent value="facturas" className="mt-4 space-y-4">
          <Seccion titulo="Registrar factura a ingenio">
            <form
              onSubmit={e => {
                e.preventDefault();
                void guardarFactura(nuevaFactura);
              }}
              className="grid items-end gap-3 md:grid-cols-3 xl:grid-cols-8"
            >
              <CampoTexto
                etiqueta="Fecha"
                tipo="date"
                requerido
                valor={nuevaFactura.fecha}
                onChange={fecha => setNuevaFactura(v => ({ ...v, fecha }))}
              />
              <CampoSelect
                etiqueta="Frente"
                valor={nuevaFactura.frenteId}
                onChange={frenteId =>
                  setNuevaFactura(v => ({ ...v, frenteId }))
                }
              >
                {modelo.frentes.map(f => (
                  <option key={f.id} value={f.id}>
                    {f.nombre}
                  </option>
                ))}
              </CampoSelect>
              <CampoSelect
                etiqueta="Ingenio"
                valor={nuevaFactura.ingenioId}
                onChange={ingenioId =>
                  setNuevaFactura(v => ({ ...v, ingenioId }))
                }
              >
                {modelo.ingenios.map(i => (
                  <option key={i.id} value={i.id}>
                    {i.nombre}
                  </option>
                ))}
              </CampoSelect>
              <CampoTexto
                etiqueta="Número"
                requerido
                maxLength={160}
                valor={nuevaFactura.numero}
                onChange={numero => setNuevaFactura(v => ({ ...v, numero }))}
              />
              <CampoNum
                etiqueta="Toneladas"
                sufijo="t"
                valor={nuevaFactura.toneladas}
                onChange={toneladas =>
                  setNuevaFactura(v => ({
                    ...v,
                    toneladas: Math.max(0, toneladas),
                  }))
                }
              />
              <CampoNum
                etiqueta="Valor total"
                sufijo="COP"
                valor={nuevaFactura.valor}
                onChange={valor =>
                  setNuevaFactura(v => ({ ...v, valor: Math.max(0, valor) }))
                }
              />
              <div className="flex items-end gap-2">
                <CampoNum
                  etiqueta="Días de crédito"
                  valor={nuevaFactura.diasCredito}
                  step={1}
                  onChange={diasCredito =>
                    setNuevaFactura(v => ({
                      ...v,
                      diasCredito: Math.max(0, Math.round(diasCredito)),
                    }))
                  }
                />
                <Button type="submit" disabled={ocupado}>
                  <Plus className="size-4" />
                  Agregar
                </Button>
              </div>
            </form>
          </Seccion>
          <Seccion titulo={`Facturas registradas · ${facturas.length}`}>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Número</TableHead>
                    <TableHead>Frente / ingenio</TableHead>
                    <TableHead>Toneladas</TableHead>
                    <TableHead>Valor</TableHead>
                    <TableHead>COP / t facturado</TableHead>
                    <TableHead>Crédito</TableHead>
                    <TableHead>Guardar / eliminar</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {facturas.map(row => (
                    <FacturaEditable
                      key={row.id}
                      row={row}
                      modelo={modelo}
                      ocupado={ocupado}
                      onSave={guardarFactura}
                      onDelete={() => void eliminar("facturas", row.id)}
                    />
                  ))}
                  {!facturas.length && (
                    <TableRow>
                      <TableCell
                        colSpan={8}
                        className="py-8 text-center text-muted-foreground"
                      >
                        Registra el valor facturado al ingenio. Puedes facturar
                        una caña ingresada en una pestaña anterior.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </Seccion>
        </TabsContent>
        <TabsContent value="gastos" className="mt-4 space-y-4">
          <Seccion titulo="Registrar costo o gasto">
            <form
              onSubmit={e => {
                e.preventDefault();
                void guardarGasto(nuevoGasto);
              }}
              className="grid items-end gap-3 md:grid-cols-3 xl:grid-cols-8"
            >
              <CampoTexto
                etiqueta="Fecha"
                tipo="date"
                requerido
                valor={nuevoGasto.fecha}
                onChange={fecha => setNuevoGasto(v => ({ ...v, fecha }))}
              />
              <CampoSelect
                etiqueta="Categoría"
                valor={nuevoGasto.categoria}
                onChange={categoria =>
                  setNuevoGasto(v => ({
                    ...v,
                    categoria: categoria as Gasto["categoria"],
                  }))
                }
              >
                {categorias.map(categoria => (
                  <option key={categoria} value={categoria}>
                    {etiquetasCategoria[categoria]}
                  </option>
                ))}
              </CampoSelect>
              <CampoSelect
                etiqueta="Frente (opcional)"
                valor={nuevoGasto.frenteId}
                onChange={frenteId => setNuevoGasto(v => ({ ...v, frenteId }))}
              >
                <option value="">General / no asignado</option>
                {modelo.frentes.map(f => (
                  <option key={f.id} value={f.id}>
                    {f.nombre}
                  </option>
                ))}
              </CampoSelect>
              <CampoTexto
                etiqueta="Proveedor (opcional)"
                maxLength={160}
                valor={nuevoGasto.proveedor ?? ""}
                onChange={proveedor =>
                  setNuevoGasto(v => ({ ...v, proveedor }))
                }
              />
              <CampoTexto
                etiqueta="Descripción"
                maxLength={500}
                valor={nuevoGasto.descripcion ?? ""}
                onChange={descripcion =>
                  setNuevoGasto(v => ({ ...v, descripcion }))
                }
              />
              <CampoNum
                etiqueta="Valor"
                sufijo="COP"
                valor={nuevoGasto.valor}
                onChange={valor =>
                  setNuevoGasto(v => ({ ...v, valor: Math.max(0, valor) }))
                }
              />
              <Button type="submit" disabled={ocupado}>
                <Plus className="size-4" />
                Agregar gasto
              </Button>
            </form>
            <p className="mt-2 text-xs text-muted-foreground">
              Si cargas nómina en gastos, el motor usa ese costo en vez de
              valorar nuevamente las horas. Para talleres y paquetes de
              terceros, concilia el gasto para no sumar dos veces el mismo
              costo.
            </p>
          </Seccion>
          <Seccion titulo={`Gastos registrados · ${gastos.length}`}>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Categoría</TableHead>
                    <TableHead>Frente</TableHead>
                    <TableHead>Proveedor / descripción</TableHead>
                    <TableHead>Valor</TableHead>
                    <TableHead>Guardar / eliminar</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {gastos.map(row => (
                    <GastoEditable
                      key={row.id}
                      row={row}
                      modelo={modelo}
                      ocupado={ocupado}
                      onSave={guardarGasto}
                      onDelete={() => void eliminar("gastos", row.id)}
                    />
                  ))}
                  {!gastos.length && (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="py-8 text-center text-muted-foreground"
                      >
                        Carga nómina, diésel, repuestos, mantenimiento y gastos
                        generales para medir el costo causado.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </Seccion>
        </TabsContent>
        <TabsContent value="pagos" className="mt-4 space-y-4">
          <Seccion titulo="Registrar movimiento de caja">
            <form
              onSubmit={e => {
                e.preventDefault();
                void guardarPago(nuevoPago);
              }}
              className="grid items-end gap-3 md:grid-cols-3 xl:grid-cols-6"
            >
              <CampoTexto
                etiqueta="Fecha"
                tipo="date"
                requerido
                valor={nuevoPago.fecha}
                onChange={fecha => setNuevoPago(v => ({ ...v, fecha }))}
              />
              <CampoSelect
                etiqueta="Tipo"
                valor={nuevoPago.tipo}
                onChange={tipo =>
                  setNuevoPago(v => ({ ...v, tipo: tipo as Pago["tipo"] }))
                }
              >
                <option value="Cobro">Cobro de ingenio</option>
                <option value="Pago">Pago a proveedor</option>
              </CampoSelect>
              <CampoTexto
                etiqueta="Contraparte"
                requerido
                maxLength={160}
                valor={nuevoPago.contraparte}
                onChange={contraparte =>
                  setNuevoPago(v => ({ ...v, contraparte }))
                }
              />
              <CampoTexto
                etiqueta="Concepto"
                maxLength={500}
                valor={nuevoPago.concepto ?? ""}
                onChange={concepto => setNuevoPago(v => ({ ...v, concepto }))}
              />
              <CampoNum
                etiqueta="Valor"
                sufijo="COP"
                valor={nuevoPago.valor}
                onChange={valor =>
                  setNuevoPago(v => ({ ...v, valor: Math.max(0, valor) }))
                }
              />
              <Button type="submit" disabled={ocupado}>
                <Plus className="size-4" />
                Registrar
              </Button>
            </form>
            <p className="mt-2 text-xs text-muted-foreground">
              Los cobros reducen la cartera por cobrar; los pagos reducen las
              cuentas por pagar. No cargues un mismo gasto aquí y en la pestaña
              Gastos: son movimientos de caja, no costos adicionales.
            </p>
          </Seccion>
          <Seccion titulo={`Movimientos de caja · ${pagos.length}`}>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Contraparte</TableHead>
                    <TableHead>Concepto</TableHead>
                    <TableHead>Valor</TableHead>
                    <TableHead>Guardar / eliminar</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pagos.map(row => (
                    <PagoEditable
                      key={row.id}
                      row={row}
                      ocupado={ocupado}
                      onSave={guardarPago}
                      onDelete={() => void eliminar("pagos", row.id)}
                    />
                  ))}
                  {!pagos.length && (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="py-8 text-center text-muted-foreground"
                      >
                        Registra cobros de ingenios y pagos a proveedores para
                        conocer la liquidez.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </Seccion>
        </TabsContent>
        <TabsContent value="cuentas" className="mt-4 space-y-5">
          <p className="rounded-md border border-dashed border-border p-3 text-xs text-muted-foreground">
            Resumen de todos los movimientos cargados. La fecha de corte
            clasifica la antigüedad de las facturas; para un cierre con
            movimientos limitados a una fecha, registra solo ese periodo. Una
            utilidad presupuestada no significa que ya tengas el dinero en caja.
          </p>
          {!c?.toneladasIngresadas &&
            !facturas.length &&
            !gastos.length &&
            !pagos.length && (
              <Vacio titulo="Aún no hay movimientos financieros">
                Carga caña en Ejecución diaria y, en estas pestañas, facturas,
                costos y pagos. Sin datos no puedes calcular utilidad ni
                liquidez real.
              </Vacio>
            )}
          <div className="grid gap-4 xl:grid-cols-3">
            <Seccion titulo="Ingreso y facturación">
              <Dato
                titulo="Ingreso devengado"
                valor={c?.ingresoDevengado ?? 0}
                nota="Caña ingresada × tarifas del modelo"
              />
              <Dato
                titulo="Facturado"
                valor={c?.facturado ?? 0}
                nota="Valor de las facturas cargadas"
              />
              <Dato
                titulo="Pendiente por facturar"
                valor={c?.valorPendienteFacturar ?? 0}
                nota={`${t(c?.toneladasPendientes ?? 0)} t pendientes · valor a tarifa promedio`}
              />
              <Dato
                titulo="Cobrado"
                valor={pagos
                  .filter(x => x.tipo === "Cobro")
                  .reduce((s, x) => s + x.valor, 0)}
              />
            </Seccion>
            <Seccion titulo="Costo y utilidad">
              <Dato
                titulo="Costo estimado"
                valor={c?.costoEstimado ?? 0}
                nota="Modelo proporcional a los días de operación cargados"
              />
              <Dato
                titulo="Costo causado"
                valor={c?.costoCausado ?? 0}
                nota="Nómina u horas + operación + GG + otros"
              />
              <Dato
                titulo="Desviación causado − estimado"
                valor={c?.desviacionCosto ?? 0}
                nota="Negativa: ahorro; positiva: sobrecosto"
              />
              <Dato
                titulo="Utilidad al día"
                valor={c?.utilidadAlDia ?? 0}
                nota="Ingreso devengado − costo causado"
              />
            </Seccion>
            <Seccion titulo="Liquidez y capital de trabajo">
              <Dato
                titulo="Capital inicial"
                valor={c?.capitalInicial ?? capitalInicial}
              />
              <Dato
                titulo="Cobros de caja"
                valor={pagos
                  .filter(x => x.tipo === "Cobro")
                  .reduce((s, x) => s + x.valor, 0)}
              />
              <Dato
                titulo="Pagos realizados"
                valor={pagos
                  .filter(x => x.tipo === "Pago")
                  .reduce((s, x) => s + x.valor, 0)}
              />
              <Dato
                titulo="Saldo final proyectado"
                valor={c?.saldoFinal ?? 0}
                nota="Capital + cobros − pagos + cartera − cuentas por pagar"
              />
            </Seccion>
          </div>
          <Seccion
            titulo="Cartera y obligaciones"
            extra={<Badge variant="outline">Fórmulas del motor CATE</Badge>}
          >
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
              <Kpi
                etiqueta="POR COBRAR"
                valor={mm(c?.carteraPorCobrar ?? 0)}
                unidad="MM COP"
              />
              <Kpi
                etiqueta="VENCIDA"
                valor={mm(c?.carteraVencida ?? 0)}
                unidad="MM COP"
                tono={(c?.carteraVencida ?? 0) > 0 ? "alerta" : "ok"}
              />
              <Kpi
                etiqueta="CUENTAS POR PAGAR"
                valor={mm(c?.cuentasPorPagar ?? 0)}
                unidad="MM COP"
              />
              <Kpi
                etiqueta="SALDO EN CAJA"
                valor={mm(c?.saldoCaja ?? 0)}
                unidad="MM COP"
                tono={(c?.saldoCaja ?? 0) < 0 ? "alerta" : "ok"}
              />
              <Kpi
                destacado
                etiqueta="SALDO FINAL PROYECTADO"
                valor={mmS(c?.saldoFinal ?? 0)}
                unidad="MM COP"
                tono={(c?.saldoFinal ?? 0) < 0 ? "alerta" : "ok"}
              />
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Cartera = facturado − cobros. Cuentas por pagar = máximo entre 0 y
              costo causado − pagos. Vencida: facturas con crédito superado al
              corte. Si hay abonos parciales, el motor no los asigna factura por
              factura.
            </p>
          </Seccion>
          <div className="grid gap-4 xl:grid-cols-[1fr_2fr]">
            <Seccion titulo="Cartera por edad">
              {!facturas.length ? (
                <p className="py-8 text-sm text-muted-foreground">
                  Carga facturas con fecha y días de crédito para ver la
                  antigüedad.
                </p>
              ) : (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={c?.carteraEdad ?? []}
                      margin={{ left: 8, right: 8, top: 10, bottom: 4 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="tramo" tick={{ fontSize: 11 }} />
                      <YAxis
                        tickFormatter={v => mm(v, 0)}
                        tick={{ fontSize: 11 }}
                      />
                      <Tooltip
                        formatter={v => [`$${cop(Number(v))}`, "Facturas"]}
                        labelFormatter={v => `Edad: ${v}`}
                      />
                      <Bar
                        dataKey="valor"
                        fill="#D98324"
                        radius={[3, 3, 0, 0]}
                        maxBarSize={70}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
              <p className="mt-2 text-xs text-muted-foreground">
                Clasificación por emisión de facturas. Es la base del control,
                no una conciliación factura por factura con los cobros.
              </p>
            </Seccion>
            <Seccion titulo="Capital de trabajo inicial">
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <CampoNum
                    etiqueta="Capital inicial"
                    sufijo="COP"
                    valor={capital}
                    onChange={v => setCapital(Math.max(0, v))}
                  />
                </div>
                <Button
                  disabled={guardandoCapital || !workspaceId}
                  onClick={() => void guardarCapital()}
                >
                  <Wallet className="size-4" />
                  {guardandoCapital ? "Guardando…" : "Guardar capital"}
                </Button>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">
                Actualiza el dinero con el que empiezas el periodo. El saldo
                final incluye cobros, pagos, cartera y obligaciones pendientes.
              </p>
              <div className="mt-4 border-t pt-3">
                <Dato titulo="Capital inicial actual" valor={capitalInicial} />
                <Dato
                  titulo="Saldo final proyectado"
                  valor={c?.saldoFinal ?? 0}
                />
              </div>
            </Seccion>
          </div>
          <Seccion titulo="Estado de cuentas por frente">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Frente</TableHead>
                    <TableHead className="text-right">Ingresadas</TableHead>
                    <TableHead className="text-right">Pendientes</TableHead>
                    <TableHead className="text-right">Facturadas</TableHead>
                    <TableHead className="text-right">Ingreso</TableHead>
                    <TableHead className="text-right">Costo causado</TableHead>
                    <TableHead className="text-right">Utilidad</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {c?.porFrente.map(f => (
                    <TableRow key={f.frenteId}>
                      <TableCell className="font-medium">{f.nombre}</TableCell>
                      <TableCell className="num text-right">
                        {t(f.tIngresadas)}
                      </TableCell>
                      <TableCell className="num text-right">
                        {t(f.tPendientes)}
                      </TableCell>
                      <TableCell className="num text-right">
                        {t(
                          facturas
                            .filter(x => x.frenteId === f.frenteId)
                            .reduce((s, x) => s + x.toneladas, 0)
                        )}
                      </TableCell>
                      <TableCell className="num text-right">
                        {mm(f.ingreso)} MM
                      </TableCell>
                      <TableCell className="num text-right">
                        {mm(f.causado)} MM
                      </TableCell>
                      <TableCell
                        className={`num text-right font-semibold ${tono(f.utilidad)}`}
                      >
                        {mmS(f.utilidad)} MM
                      </TableCell>
                    </TableRow>
                  ))}
                  {!c?.porFrente.length && (
                    <TableRow>
                      <TableCell
                        colSpan={7}
                        className="py-6 text-center text-muted-foreground"
                      >
                        Sin ingresos por frente para el resumen.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              El ingreso por frente se prorratea por toneladas; el costo
              causado, por personal y equipo. Facturadas corresponde a las
              facturas de ese frente.
            </p>
          </Seccion>
          <Seccion titulo="Alertas financieras">
            <div className="space-y-2">
              {(c?.alertas ?? []).map((a, i) => (
                <p key={i} className="flex items-start gap-2 text-sm">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0 text-[oklch(0.58_0.13_65)]" />
                  {a}
                </p>
              ))}
              {!c?.alertas.length && (
                <p className="text-sm text-muted-foreground">
                  Sin alertas del motor con los movimientos cargados.
                </p>
              )}
            </div>
          </Seccion>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function BotonesFila({
  ocupado,
  onSave,
  onDelete,
}: {
  ocupado: boolean;
  onSave: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex gap-1">
      <Button
        size="icon"
        variant="outline"
        disabled={ocupado}
        title="Guardar fila"
        onClick={onSave}
      >
        <Save className="size-4" />
      </Button>
      <Button
        size="icon"
        variant="ghost"
        disabled={ocupado}
        title="Eliminar fila"
        onClick={onDelete}
      >
        <Trash2 className="size-4 text-destructive" />
      </Button>
    </div>
  );
}
function FacturaEditable({
  row,
  modelo,
  ocupado,
  onSave,
  onDelete,
}: {
  row: FacturaRow;
  modelo: ModeloInput;
  ocupado: boolean;
  onSave: (item: Factura, id?: number) => Promise<void>;
  onDelete: () => void;
}) {
  const [draft, setDraft] = useState<Factura>({ ...row });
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
        <Input
          className="min-w-28"
          maxLength={160}
          value={draft.numero}
          onChange={e => setDraft(v => ({ ...v, numero: e.target.value }))}
        />
      </TableCell>
      <TableCell>
        <div className="min-w-40 space-y-1">
          <select
            className="w-full rounded border bg-background p-1.5 text-xs"
            value={draft.frenteId}
            onChange={e => setDraft(v => ({ ...v, frenteId: e.target.value }))}
          >
            {modelo.frentes.map(f => (
              <option key={f.id} value={f.id}>
                {f.nombre}
              </option>
            ))}
          </select>
          <select
            className="w-full rounded border bg-background p-1.5 text-xs"
            value={draft.ingenioId}
            onChange={e => setDraft(v => ({ ...v, ingenioId: e.target.value }))}
          >
            {modelo.ingenios.map(i => (
              <option key={i.id} value={i.id}>
                {i.nombre}
              </option>
            ))}
          </select>
        </div>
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
          etiqueta="Valor"
          valor={draft.valor}
          onChange={v => setDraft(x => ({ ...x, valor: Math.max(0, v) }))}
        />
      </TableCell>
      <TableCell className="num text-right">
        ${cop(draft.toneladas > 0 ? draft.valor / draft.toneladas : 0)}
      </TableCell>
      <TableCell>
        <Input
          type="number"
          min="0"
          step="1"
          className="num w-20"
          value={draft.diasCredito}
          onChange={e =>
            setDraft(v => ({
              ...v,
              diasCredito: Math.max(0, Math.round(Number(e.target.value))),
            }))
          }
        />
      </TableCell>
      <TableCell>
        <BotonesFila
          ocupado={ocupado}
          onSave={() => void onSave(draft, row.id)}
          onDelete={onDelete}
        />
      </TableCell>
    </TableRow>
  );
}
function GastoEditable({
  row,
  modelo,
  ocupado,
  onSave,
  onDelete,
}: {
  row: GastoRow;
  modelo: ModeloInput;
  ocupado: boolean;
  onSave: (item: Gasto, id?: number) => Promise<void>;
  onDelete: () => void;
}) {
  const [draft, setDraft] = useState<Gasto>({ ...row });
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
          value={draft.categoria}
          onChange={e =>
            setDraft(v => ({
              ...v,
              categoria: e.target.value as Gasto["categoria"],
            }))
          }
        >
          {categorias.map(categoria => (
            <option key={categoria} value={categoria}>
              {etiquetasCategoria[categoria]}
            </option>
          ))}
        </select>
      </TableCell>
      <TableCell>
        <select
          className="min-w-36 rounded border bg-background p-1.5 text-sm"
          value={draft.frenteId ?? ""}
          onChange={e => setDraft(v => ({ ...v, frenteId: e.target.value }))}
        >
          <option value="">General</option>
          {modelo.frentes.map(f => (
            <option key={f.id} value={f.id}>
              {f.nombre}
            </option>
          ))}
        </select>
      </TableCell>
      <TableCell>
        <div className="min-w-48 space-y-1">
          <Input
            maxLength={160}
            placeholder="Proveedor"
            value={draft.proveedor ?? ""}
            onChange={e => setDraft(v => ({ ...v, proveedor: e.target.value }))}
          />
          <Input
            maxLength={500}
            placeholder="Descripción"
            value={draft.descripcion ?? ""}
            onChange={e =>
              setDraft(v => ({ ...v, descripcion: e.target.value }))
            }
          />
        </div>
      </TableCell>
      <TableCell>
        <CampoNum
          etiqueta="Valor"
          valor={draft.valor}
          onChange={v => setDraft(x => ({ ...x, valor: Math.max(0, v) }))}
        />
      </TableCell>
      <TableCell>
        <BotonesFila
          ocupado={ocupado}
          onSave={() => void onSave(draft, row.id)}
          onDelete={onDelete}
        />
      </TableCell>
    </TableRow>
  );
}
function PagoEditable({
  row,
  ocupado,
  onSave,
  onDelete,
}: {
  row: PagoRow;
  ocupado: boolean;
  onSave: (item: Pago, id?: number) => Promise<void>;
  onDelete: () => void;
}) {
  const [draft, setDraft] = useState<Pago>({ ...row });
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
          className="min-w-24 rounded border bg-background p-1.5 text-sm"
          value={draft.tipo}
          onChange={e =>
            setDraft(v => ({ ...v, tipo: e.target.value as Pago["tipo"] }))
          }
        >
          <option value="Cobro">Cobro</option>
          <option value="Pago">Pago</option>
        </select>
      </TableCell>
      <TableCell>
        <Input
          maxLength={160}
          value={draft.contraparte}
          onChange={e => setDraft(v => ({ ...v, contraparte: e.target.value }))}
        />
      </TableCell>
      <TableCell>
        <Input
          maxLength={500}
          value={draft.concepto ?? ""}
          onChange={e => setDraft(v => ({ ...v, concepto: e.target.value }))}
        />
      </TableCell>
      <TableCell>
        <CampoNum
          etiqueta="Valor"
          valor={draft.valor}
          onChange={v => setDraft(x => ({ ...x, valor: Math.max(0, v) }))}
        />
      </TableCell>
      <TableCell>
        <BotonesFila
          ocupado={ocupado}
          onSave={() => void onSave(draft, row.id)}
          onDelete={onDelete}
        />
      </TableCell>
    </TableRow>
  );
}
