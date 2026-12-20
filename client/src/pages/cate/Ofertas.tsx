import { useEffect, useMemo, useState } from "react";
import { PageHeader, Kpi, Seccion, CampoNum } from "@/components/cate/ui";
import { cop, tono } from "@/components/cate/format";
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
import { costoEquipo } from "@shared/cate/engine";
import { PAQUETES, coberturaPaquete, paqueteById } from "@shared/cate/paquetes";
import { toast } from "sonner";

type ModoOferta = "hora" | "tonelada" | "canon mensual" | "todo incluido";
interface Oferta {
  id: string;
  proveedor: string;
  equipoId: string;
  modo: ModoOferta;
  precio: number;
  cobertura: number;
  soporte: string;
  frente?: string;
  adminIncluido: boolean;
}
const nombres = ["Máquina", "Operador", "Taller", "ACPM", "Llantas"];
const campo =
  "w-full rounded border border-input bg-background px-2 py-1.5 text-sm";
function leer(clave: string): Oferta[] {
  if (typeof window === "undefined") return [];
  try {
    const r: unknown = JSON.parse(localStorage.getItem(clave) ?? "[]");
    return Array.isArray(r) ? (r as Oferta[]) : [];
  } catch {
    return [];
  }
}
export default function Ofertas() {
  const { modelo, setModelo, workspaceId } = useModelo();
  const p = modelo.periodo;
  const prefijo = `cate.plan.ofertas.${workspaceId ?? "base"}`;
  const [ofertas, setOfertas] = useState<Oferta[]>(() => leer(prefijo));
  const [almacen, setAlmacen] = useState(prefijo);
  const [equipoId, setEquipoId] = useState(modelo.equipos[0]?.id ?? "");
  const [frenteId, setFrenteId] = useState("todos");
  const [nueva, setNueva] = useState<Oferta>({
    id: "",
    proveedor: "",
    equipoId: modelo.equipos[0]?.id ?? "",
    modo: "hora",
    precio: 0,
    cobertura: 4,
    soporte: "",
    adminIncluido: false,
  });
  useEffect(() => {
    setAlmacen(prefijo);
    setOfertas(leer(prefijo));
  }, [prefijo]);
  useEffect(() => {
    if (almacen === prefijo)
      localStorage.setItem(prefijo, JSON.stringify(ofertas));
  }, [prefijo, almacen, ofertas]);
  const eq = modelo.equipos.find(e => e.id === equipoId);
  const frente =
    modelo.frentes.find(f => f.id === eq?.frenteId) ?? modelo.frentes[0];
  const comparacion = useMemo(() => {
    if (!eq || !frente) return [];
    const mix = modelo.mix.find(m => m.equipoId === eq.id);
    return ofertas
      .filter(
        o => o.equipoId === eq.id && (!o.frente || o.frente === eq.frenteId)
      )
      .map(o => {
        const precioH =
          o.modo === "tonelada"
            ? o.precio * eq.rendTH
            : o.modo === "canon mensual"
              ? o.precio / Math.max(1, p.horasMesCanon)
              : o.precio;
        const paquete = PAQUETES.filter(
          pq => coberturaPaquete(pq) >= o.cobertura
        )
          .map(pq => ({
            pq,
            costo: costoEquipo(eq, mix, pq.id, p, frente, modelo.equipos),
          }))
          .sort((a, b) => a.costo.totalH - b.costo.totalH)[0];
        const admisible =
          Number.isFinite(precioH) &&
          precioH > 0 &&
          o.cobertura >= p.coberturaMin &&
          !!o.soporte.trim() &&
          !!o.proveedor.trim() &&
          !!paquete;
        return {
          oferta: o,
          precioH,
          costo: paquete?.costo,
          paquete: paquete?.pq,
          admisible,
          diferenciaH: paquete ? precioH - paquete.costo.totalH : 0,
        };
      })
      .sort((a, b) => a.precioH - b.precioH);
  }, [eq, frente, ofertas, modelo, p]);
  const admisibles = comparacion.filter(o => o.admisible);
  const guardar = () => {
    if (
      !nueva.proveedor.trim() ||
      !nueva.equipoId ||
      nueva.precio <= 0 ||
      !nueva.soporte.trim() ||
      nueva.cobertura < 0 ||
      nueva.cobertura > 5
    ) {
      toast.error(
        "Cotiza precio > 0, proveedor, equipo y soporte; cobertura 0–5."
      );
      return;
    }
    const oferta = {
      ...nueva,
      proveedor: nueva.proveedor.trim(),
      soporte: nueva.soporte.trim(),
      id: `O-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      frente: nueva.frente || undefined,
    };
    setOfertas(x => [...x, oferta]);
    setEquipoId(oferta.equipoId);
    setNueva(x => ({ ...x, proveedor: "", soporte: "", precio: 0, id: "" }));
    toast.success("Cotización guardada localmente en este espacio.");
  };
  const aplicar = (c: (typeof comparacion)[number]) => {
    const e = modelo.equipos.find(x => x.id === c.oferta.equipoId);
    if (!e || !c.admisible) return;
    setModelo(m => ({
      ...m,
      equipos: m.equipos.map(x =>
        x.id !== e.id
          ? x
          : {
              ...x,
              ...(c.oferta.modo === "tonelada"
                ? { precioOfertaT: c.oferta.precio }
                : c.oferta.modo === "canon mensual"
                  ? { canonMes: c.oferta.precio }
                  : { alquilerH: c.precioH }),
            }
      ),
    }));
    toast.success("Precio aplicado al equipo", {
      description: `${c.oferta.proveedor}: ${c.oferta.modo}. Es un borrador del modelo; guardar exige la validación de Escenarios. El mix de componentes no se sobrescribe.`,
    });
  };
  const actualizar = (id: string, cambio: Partial<Oferta>) =>
    setOfertas(x => x.map(o => (o.id === id ? { ...o, ...cambio } : o)));
  const opcionesEquipo = modelo.equipos.filter(
    e => frenteId === "todos" || e.frenteId === frenteId
  );
  return (
    <div className="space-y-6">
      <PageHeader
        paso="Ofertas · MX_ALTERNATIVAS · CotizarPaquete"
        titulo="Ofertas y cotización de paquetes"
        descripcion="Normaliza cada oferta a COP/h: hora se conserva, tonelada multiplica por rendimiento t/h y canon se divide entre las horas/mes del contrato; todo incluido debe expresar su equivalente por hora. Compara contra el costo del mismo paquete con costoEquipo, conservando operador, taller, diésel y llantas que no están incluidos, y solo aplica ofertas con precio positivo, soporte y cobertura mínima."
        actions={
          <div className="flex flex-wrap gap-2">
            <Select value={frenteId} onValueChange={setFrenteId}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos los frentes</SelectItem>
                {modelo.frentes.map(f => (
                  <SelectItem key={f.id} value={f.id}>
                    {f.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={
                opcionesEquipo.some(e => e.id === equipoId)
                  ? equipoId
                  : (opcionesEquipo[0]?.id ?? "")
              }
              onValueChange={setEquipoId}
            >
              <SelectTrigger className="w-52">
                <SelectValue placeholder="Equipo" />
              </SelectTrigger>
              <SelectContent>
                {opcionesEquipo.map(e => (
                  <SelectItem key={e.id} value={e.id}>
                    {e.tipo} · {e.id}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        }
      />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi
          etiqueta="Ofertas locales"
          valor={ofertas.length}
          nota={`${ofertas.filter(o => !o.frente).length} comunes · ${ofertas.filter(o => !!o.frente).length} específicas`}
        />
        <Kpi
          etiqueta="Admisibles en la selección"
          valor={admisibles.length}
          tono={admisibles.length > 0 ? "ok" : "alerta"}
          nota={`Cobertura ≥ ${p.coberturaMin}/5`}
        />
        <Kpi
          etiqueta="Menor precio admisible"
          valor={cop(admisibles[0]?.precioH ?? 0)}
          unidad="COP/h"
          destacado
        />
        <Kpi
          etiqueta="Ahorro/h vs paquete"
          valor={cop(-(admisibles[0]?.diferenciaH ?? 0))}
          unidad="COP/h"
          tono={(admisibles[0]?.diferenciaH ?? 0) <= 0 ? "ok" : "alerta"}
          nota="La oferta más barata, no necesariamente la rentable"
        />
      </div>
      <div className="rounded border border-dashed border-[oklch(0.66_0.14_60)] bg-[oklch(0.97_0.03_80)] p-3 text-sm">
        <b>Menor precio no garantiza la meta.</b> La cobertura mínima no
        sustituye la comprobación de margen: el ranking solo muestra ofertas
        admisibles, y el costo del paquete conserva cada componente incluido una
        sola vez. Aplicar una tarifa no cambia el paquete seleccionado ni
        aprueba el presupuesto.
      </div>
      <Seccion titulo="Agregar oferta por proveedor">
        <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-6">
          <label className="text-xs">
            Proveedor
            <input
              className={`${campo} mt-1`}
              value={nueva.proveedor}
              placeholder="Razón social"
              onChange={e =>
                setNueva(x => ({ ...x, proveedor: e.target.value }))
              }
            />
          </label>
          <label className="text-xs">
            Equipo
            <select
              className={`${campo} mt-1`}
              value={nueva.equipoId}
              onChange={e =>
                setNueva(x => ({ ...x, equipoId: e.target.value }))
              }
            >
              <option value="">Elige equipo</option>
              {modelo.equipos.map(e => (
                <option key={e.id} value={e.id}>
                  {e.tipo} · {e.id}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs">
            Modo
            <select
              className={`${campo} mt-1`}
              value={nueva.modo}
              onChange={e =>
                setNueva(x => ({ ...x, modo: e.target.value as ModoOferta }))
              }
            >
              <option value="hora">Hora · COP/h</option>
              <option value="tonelada">Tonelada · COP/t</option>
              <option value="canon mensual">Canon mensual · COP/mes</option>
              <option value="todo incluido">Todo incluido · COP/h</option>
            </select>
          </label>
          <CampoNum
            etiqueta="Precio cotizado"
            valor={nueva.precio}
            step={1000}
            sufijo={
              nueva.modo === "tonelada"
                ? "COP/t"
                : nueva.modo === "canon mensual"
                  ? "COP/mes"
                  : "COP/h"
            }
            onChange={v => setNueva(x => ({ ...x, precio: Math.max(0, v) }))}
          />
          <label className="text-xs">
            Cobertura · 0–5
            <select
              className={`${campo} mt-1`}
              value={nueva.cobertura}
              onChange={e =>
                setNueva(x => ({ ...x, cobertura: Number(e.target.value) }))
              }
            >
              {[0, 1, 2, 3, 4, 5].map(n => (
                <option key={n} value={n}>
                  {n} / 5 · {nombres.slice(0, n).join(", ")}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs">
            Frente de la oferta
            <select
              className={`${campo} mt-1`}
              value={nueva.frente ?? ""}
              onChange={e =>
                setNueva(x => ({ ...x, frente: e.target.value || undefined }))
              }
            >
              <option value="">Común a todos</option>
              {modelo.frentes
                .filter(f => f.activo)
                .map(f => (
                  <option key={f.id} value={f.id}>
                    {f.nombre}
                  </option>
                ))}
            </select>
          </label>
          <label className="text-xs md:col-span-2 xl:col-span-3">
            Soporte / referencia
            <input
              className={`${campo} mt-1`}
              value={nueva.soporte}
              placeholder="Cotización, vigencia, condiciones y soporte"
              onChange={e => setNueva(x => ({ ...x, soporte: e.target.value }))}
            />
          </label>
          <label className="flex items-center gap-2 self-end text-xs">
            <input
              type="checkbox"
              checked={nueva.adminIncluido}
              onChange={e =>
                setNueva(x => ({ ...x, adminIncluido: e.target.checked }))
              }
            />
            Admin incluida
          </label>
          <Button className="self-end" onClick={guardar}>
            Agregar oferta
          </Button>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Cobertura estándar: 1 máquina, 2 +operador, 3 +taller, 4 +ACPM, 5
          +llantas. «Todo incluido» se compara como COP/h normalizado y se
          aplica al precio de alquiler por hora; canon se divide por{" "}
          {p.horasMesCanon} h/mes y tonelada por{" "}
          {eq?.rendTH.toLocaleString("es-CO") ?? "—"} t/h del equipo. La admin
          incluida es informativa y no se suma al paquete estándar.
        </p>
      </Seccion>
      <Seccion
        titulo={`Ranking admisible · ${eq?.tipo ?? "sin equipo"} · ${frente?.nombre ?? ""}`}
        extra={
          <span className="text-xs text-muted-foreground">
            Ordenado por precio/h, no por margen
          </span>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1080px] text-sm">
            <thead className="placa text-left text-muted-foreground">
              <tr>
                <th>Proveedor / frente</th>
                <th>Modo / precio</th>
                <th className="text-right">COP/h equivalente</th>
                <th>Cobertura</th>
                <th>Paquete comparable</th>
                <th className="text-right">Costo/h</th>
                <th className="text-right">Ahorro/h COP</th>
                <th>Soporte</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {comparacion.map((c, i) => (
                <tr
                  key={c.oferta.id}
                  className={`border-t border-border ${c.admisible && i === admisibles.findIndex(x => x.oferta.id === c.oferta.id) ? "bg-[oklch(0.93_0.06_120)]" : ""}`}
                >
                  <td className="py-2">
                    <b>{c.oferta.proveedor}</b>
                    <span className="block text-xs text-muted-foreground">
                      {c.oferta.frente
                        ? modelo.frentes.find(f => f.id === c.oferta.frente)
                            ?.nombre
                        : "Común"}{" "}
                      ·{" "}
                      {c.oferta.adminIncluido ? "Admin incl." : "Admin aparte"}
                    </span>
                  </td>
                  <td className="text-xs">
                    {c.oferta.modo}
                    <span className="num block">{cop(c.oferta.precio)}</span>
                  </td>
                  <td className="num text-right">{cop(c.precioH)}</td>
                  <td>
                    <span className="num">{c.oferta.cobertura}/5</span>
                    <span className="block text-xs text-muted-foreground">
                      {nombres.slice(0, c.oferta.cobertura).join(", ") ||
                        "Sin cobertura"}
                    </span>
                  </td>
                  <td className="text-xs" title={c.paquete?.descripcion}>
                    {c.paquete?.id ?? "—"}{" "}
                    {c.paquete ? paqueteById(c.paquete.id).corto : ""}
                  </td>
                  <td className="num text-right">{cop(c.costo?.totalH)}</td>
                  <td className={`num text-right ${tono(-c.diferenciaH)}`}>
                    {cop(-c.diferenciaH)}
                  </td>
                  <td>
                    <span title={c.oferta.soporte}>
                      {c.admisible ? (
                        <Badge>Admisible</Badge>
                      ) : (
                        <Badge variant="outline">No admisible</Badge>
                      )}
                    </span>
                  </td>
                  <td>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={!c.admisible}
                      onClick={() => aplicar(c)}
                    >
                      Aplicar al equipo
                    </Button>
                  </td>
                </tr>
              ))}
              {comparacion.length === 0 && (
                <tr>
                  <td
                    colSpan={9}
                    className="py-5 text-center text-muted-foreground"
                  >
                    Agrega una oferta para el equipo/frente seleccionado; no hay
                    cotizaciones simuladas.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          La fila verde es la más barata admisible. Si no hay admisibles, el
          ahorro se muestra sobre el primer precio ordenado como referencia, no
          como recomendación. Un precio cero, soporte vacío, proveedor vacío o
          cobertura inferior a {p.coberturaMin}/5 no es aplicable.
        </p>
      </Seccion>
      <Seccion titulo="Biblioteca de ofertas del espacio">
        <div className="max-h-[500px] overflow-auto">
          <table className="w-full min-w-[1120px] text-sm">
            <thead className="placa text-left text-muted-foreground">
              <tr>
                <th>Proveedor</th>
                <th>Equipo</th>
                <th>Modo</th>
                <th>Precio</th>
                <th>Cobertura</th>
                <th>Soporte</th>
                <th>Frente / alcance</th>
                <th>Admin</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {ofertas.map(o => (
                <tr key={o.id} className="border-t border-border">
                  <td className="py-2">
                    <input
                      className={campo}
                      value={o.proveedor}
                      onChange={e =>
                        actualizar(o.id, { proveedor: e.target.value })
                      }
                    />
                  </td>
                  <td>
                    <select
                      className={campo}
                      value={o.equipoId}
                      onChange={e =>
                        actualizar(o.id, { equipoId: e.target.value })
                      }
                    >
                      {modelo.equipos.map(e => (
                        <option key={e.id} value={e.id}>
                          {e.id}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <select
                      className={campo}
                      value={o.modo}
                      onChange={e =>
                        actualizar(o.id, { modo: e.target.value as ModoOferta })
                      }
                    >
                      <option value="hora">Hora</option>
                      <option value="tonelada">Tonelada</option>
                      <option value="canon mensual">Canon mensual</option>
                      <option value="todo incluido">Todo incluido</option>
                    </select>
                  </td>
                  <td>
                    <input
                      type="number"
                      min={0}
                      className="num w-28 rounded border px-2 py-1.5"
                      value={o.precio}
                      onChange={e =>
                        actualizar(o.id, {
                          precio: Math.max(0, Number(e.target.value)),
                        })
                      }
                    />
                  </td>
                  <td>
                    <select
                      className={campo}
                      value={o.cobertura}
                      onChange={e =>
                        actualizar(o.id, { cobertura: Number(e.target.value) })
                      }
                    >
                      {[0, 1, 2, 3, 4, 5].map(n => (
                        <option key={n} value={n}>
                          {n}/5
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <input
                      className={campo}
                      value={o.soporte}
                      onChange={e =>
                        actualizar(o.id, { soporte: e.target.value })
                      }
                    />
                  </td>
                  <td>
                    <select
                      className={campo}
                      value={o.frente ?? ""}
                      onChange={e =>
                        actualizar(o.id, {
                          frente: e.target.value || undefined,
                        })
                      }
                    >
                      <option value="">Común</option>
                      {modelo.frentes.map(f => (
                        <option key={f.id} value={f.id}>
                          {f.nombre}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <input
                      type="checkbox"
                      aria-label={`Admin incluida ${o.id}`}
                      checked={o.adminIncluido}
                      onChange={e =>
                        actualizar(o.id, { adminIncluido: e.target.checked })
                      }
                    />
                  </td>
                  <td>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setOfertas(x => x.filter(y => y.id !== o.id))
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
        <p className="mt-3 text-xs text-muted-foreground">
          Ofertas comunes aplican a cualquier frente; específicas solo a su
          frente. El ranking excluye las específicas de otros frentes. Los
          soportes y tarifas quedan locales al espacio hasta su exportación o
          inclusión en el flujo de aprobación.
        </p>
      </Seccion>
    </div>
  );
}
