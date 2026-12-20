import { useModelo } from "@/contexts/ModeloContext";
import { PageHeader, Kpi, Seccion, Vacio } from "@/components/cate/ui";
import { cop, mm, t, tono } from "@/components/cate/format";
import { tarifaFrente } from "@shared/cate/engine";
import type { Frente, Ingenio, Modalidad, Turno } from "@shared/cate/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Trash2, Plus } from "lucide-react";
import { nanoid } from "nanoid";
import { toast } from "sonner";

const claseNumero = "num h-9 w-full min-w-28 rounded border border-input bg-background px-2 text-sm";
const claseTexto = "h-9 w-full min-w-36 rounded border border-input bg-background px-2 text-sm";

export default function ConfigFrentes() {
  const { modelo, setModelo, resultado } = useModelo();
  const { frentes, ingenios, distancias, periodo } = modelo;
  const actualizarFrente = <K extends keyof Frente>(id: string, campo: K, valor: Frente[K]) => setModelo(prev => ({ ...prev, frentes: prev.frentes.map(f => f.id === id ? { ...f, [campo]: valor } : f) }));
  const actualizarIngenio = <K extends keyof Ingenio>(id: string, campo: K, valor: Ingenio[K]) => setModelo(prev => ({ ...prev, ingenios: prev.ingenios.map(i => i.id === id ? { ...i, [campo]: valor } : i) }));
  const agregarFrente = () => {
    const id = `frente-${nanoid(8)}`;
    setModelo(prev => ({ ...prev, frentes: [...prev.frentes, { id, nombre: "Nuevo frente", modalidad: "Manual", activo: true, hectareas: 0, tDia: 0, tHa: 0, turno: prev.periodo.turno, ingenio: prev.ingenios[0]?.nombre ?? "" }], distancias: [...prev.distancias, ...prev.ingenios.map(i => ({ frenteId: id, ingenioId: i.id, km: 0 }))] }));
  };
  const eliminarFrente = (id: string) => {
    setModelo(prev => {
      const referencias = prev.cargos.filter(c => (c.personasPorFrente[id] ?? 0) > 0).length + prev.equipos.filter(e => e.frenteId === id).length;
      if (referencias > 0) toast.warning(`Frente eliminado: revisa ${referencias} asignación(es) de cargos o equipos.`);
      const idsEquipos = prev.equipos.filter(e => e.frenteId === id).map(e => e.id);
      return { ...prev, frentes: prev.frentes.filter(f => f.id !== id), distancias: prev.distancias.filter(d => d.frenteId !== id), equipos: prev.equipos.filter(e => e.frenteId !== id), mix: prev.mix.filter(m => !idsEquipos.includes(m.equipoId)), cargos: prev.cargos.map(c => { const { [id]: omitido, ...personas } = c.personasPorFrente; void omitido; return { ...c, personasPorFrente: personas }; }) };
    });
  };
  const agregarIngenio = () => {
    const id = `ingenio-${nanoid(8)}`;
    setModelo(prev => ({ ...prev, ingenios: [...prev.ingenios, { id, nombre: `Ingenio ${prev.ingenios.length + 1}`, corteManual: 0, corteMecanico: 0, cadeneoManual: 0, cadeneoMecanico: 0, alce: 0, fleteFijo: 0, fleteKm: 0, pagoCaña: 0 }], distancias: [...prev.distancias, ...prev.frentes.map(f => ({ frenteId: f.id, ingenioId: id, km: 0 }))] }));
  };
  const eliminarIngenio = (id: string) => {
    if (frentes.some(f => f.ingenio === ingenios.find(i => i.id === id)?.nombre)) { toast.error("No puedes eliminar un ingenio asignado a un frente. Reasigna el frente primero."); return; }
    setModelo(prev => ({ ...prev, ingenios: prev.ingenios.filter(i => i.id !== id), distancias: prev.distancias.filter(d => d.ingenioId !== id) }));
  };
  const confirmar = (titulo: string, onConfirm: () => void) => <AlertDialog><AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="text-destructive" aria-label={`Eliminar ${titulo}`}><Trash2 className="h-4 w-4" /></Button></AlertDialogTrigger><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>¿Eliminar {titulo}?</AlertDialogTitle><AlertDialogDescription>Se recalcula el modelo; los cambios permanecerán en memoria hasta que guardes el modelo.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Conservar</AlertDialogCancel><AlertDialogAction onClick={onConfirm}>Sí, eliminar</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>;
  const ingresosFrentes = frentes.filter(f => f.activo).map(f => resultado.frentes.find(r => r.frente.id === f.id));
  const ingreso = ingresosFrentes.reduce((s, f) => s + (f?.ingreso ?? 0), 0);
  const costo = ingresosFrentes.reduce((s, f) => s + (f?.costo ?? 0), 0);
  return (
    <div className="space-y-6">
      <PageHeader paso="PASO 2 · FRENTES E INGENIOS" titulo="Frentes e ingenios" descripcion="Define dónde cosechas, adónde despachas y cuánto recibes por tonelada. Las distancias alimentan el flete y la tarifa del frente." actions={<Button onClick={agregarFrente}><Plus className="h-4 w-4" />Agregar frente</Button>} />
      <div className="grid gap-3 md:grid-cols-4"><Kpi etiqueta="Frentes activos" valor={frentes.filter(f => f.activo).length} /><Kpi etiqueta="Ingreso del periodo" valor={mm(ingreso)} unidad="MM COP" /><Kpi etiqueta="Costo de frentes activos" valor={mm(costo)} unidad="MM COP" /><Kpi etiqueta="Margen de frentes activos" valor={mm(ingreso - costo)} unidad="MM COP" tono={ingreso - costo < 0 ? "alerta" : "ok"} /></div>
      <Tabs defaultValue="frentes">
        <TabsList className="mb-4 h-auto flex-wrap"><TabsTrigger value="frentes">Frentes</TabsTrigger><TabsTrigger value="ingenios">Ingenios y tarifas</TabsTrigger><TabsTrigger value="distancias">Distancias</TabsTrigger></TabsList>
        <TabsContent value="frentes"><Seccion titulo="Frentes de cosecha" extra={<span className="text-xs text-muted-foreground">{periodo.diasConCaña} días con caña</span>}>
          {frentes.length === 0 ? <Vacio titulo="Todavía no tienes frentes">Agrega un frente para asignar ingenio y equipos.</Vacio> : <div className="overflow-x-auto"><table className="w-full text-sm"><thead className="border-b bg-muted/40"><tr>{["Frente", "Modalidad", "Activo", "ha", "t/día", "t/ha", "Turno", "Ingenio", "Tarifa COP/t", "Toneladas periodo", "Acción"].map(h => <th key={h} className="px-3 py-3 text-left text-xs font-medium text-muted-foreground whitespace-nowrap">{h}</th>)}</tr></thead><tbody className="divide-y divide-border">{frentes.map(f => {
            const tarifa = tarifaFrente(f, ingenios, distancias);
            const r = resultado.frentes.find(r => r.frente.id === f.id);
            const toneladas = f.tDia * periodo.diasConCaña;
            return <tr key={f.id} className={!f.activo ? "opacity-65" : ""}>
              <td className="min-w-48 px-3 py-2"><Input aria-label={`Nombre ${f.nombre}`} className={claseTexto} value={f.nombre} onChange={e => actualizarFrente(f.id, "nombre", e.target.value)} /><div className="mt-1 text-[10px] text-muted-foreground">{f.id}</div></td>
              <td className="px-3 py-2"><Select value={f.modalidad} onValueChange={v => actualizarFrente(f.id, "modalidad", v as Modalidad)}><SelectTrigger className="w-36"><SelectValue /></SelectTrigger><SelectContent>{(["Manual", "Mecanizado", "Inactivo"] as const).map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}</SelectContent></Select></td>
              <td className="px-3 py-2"><Switch aria-label={`Frente ${f.nombre} activo`} checked={f.activo} onCheckedChange={v => actualizarFrente(f.id, "activo", v)} /></td>
              {(["hectareas", "tDia", "tHa"] as const).map(k => <td key={k} className="px-3 py-2"><input aria-label={`${f.nombre} ${k}`} type="number" min="0" step="any" className={claseNumero} value={f[k]} onChange={e => actualizarFrente(f.id, k, Math.max(0, Number(e.target.value) || 0))} /></td>)}
              <td className="px-3 py-2"><Select value={f.turno} onValueChange={v => actualizarFrente(f.id, "turno", v as Turno)}><SelectTrigger className="w-24"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="2x12">2x12</SelectItem><SelectItem value="3x8">3x8</SelectItem></SelectContent></Select></td>
              <td className="px-3 py-2"><Select value={f.ingenio} onValueChange={v => actualizarFrente(f.id, "ingenio", v)}><SelectTrigger className="w-44"><SelectValue placeholder="Selecciona ingenio" /></SelectTrigger><SelectContent>{ingenios.map(i => <SelectItem key={i.id} value={i.nombre}>{i.nombre}</SelectItem>)}</SelectContent></Select>{!ingenios.some(i => i.nombre === f.ingenio) && <div className="mt-1 text-xs text-destructive">Selecciona un ingenio válido</div>}</td>
              <td className={`num px-3 py-2 text-right ${tono(r?.margen ?? 0)}`}><div className="font-semibold">{cop(tarifa)}</div><div className="text-[10px] text-muted-foreground">Ingreso {mm(r?.ingreso ?? 0)} MM</div></td>
              <td className="num px-3 py-2 text-right"><div className="font-semibold">{t(toneladas)} t</div><div className={`text-[10px] ${tono(r?.margen ?? 0)}`}>Margen {mm(r?.margen ?? 0)} MM</div></td>
              <td className="px-3 py-2 text-center">{confirmar(`el frente ${f.nombre}`, () => eliminarFrente(f.id))}</td>
            </tr>;
          })}</tbody></table></div>}
          <p className="mt-4 text-xs text-muted-foreground">La tarifa incluye corte, cadeneo, alce y flete fijo + km. Eliminar un frente también elimina sus equipos, mixes, distancias y personas asignadas. Los cambios de turno aquí no cambian las horas del periodo.</p>
        </Seccion></TabsContent>
        <TabsContent value="ingenios"><Seccion titulo="Ingenios y tarifas" extra={<Button variant="outline" size="sm" onClick={agregarIngenio}><Plus className="h-4 w-4" />Agregar ingenio</Button>}>
          <p className="mb-4 text-xs text-muted-foreground">Tarifas en COP/t; flete fijo en COP/t y flete por km en COP/t·km. Ingresa los valores contractuales.</p>
          {ingenios.length === 0 ? <Vacio titulo="Sin ingenios" /> : <div className="overflow-x-auto"><table className="w-full text-sm"><thead className="border-b bg-muted/40"><tr>{["Ingenio", "Corte manual", "Corte mecánico", "Cadeneo manual", "Cadeneo mecánico", "Alce", "Flete fijo", "Flete / km", "Pago caña", "Acción"].map(h => <th key={h} className="px-3 py-3 text-left text-xs font-medium text-muted-foreground whitespace-nowrap">{h}</th>)}</tr></thead><tbody className="divide-y divide-border">{ingenios.map(i => <tr key={i.id}>
            <td className="min-w-44 px-3 py-2"><Input aria-label={`Nombre ingenio ${i.id}`} className={claseTexto} value={i.nombre} onChange={e => setModelo(prev => ({ ...prev, ingenios: prev.ingenios.map(x => x.id === i.id ? { ...x, nombre: e.target.value } : x), frentes: prev.frentes.map(f => f.ingenio === i.nombre ? { ...f, ingenio: e.target.value } : f) }))} /><div className="mt-1 text-[10px] text-muted-foreground">{i.id}</div></td>
            {(["corteManual", "corteMecanico", "cadeneoManual", "cadeneoMecanico", "alce", "fleteFijo", "fleteKm", "pagoCaña"] as const).map(k => <td key={k} className="px-3 py-2"><input aria-label={`${i.nombre} ${k}`} type="number" min="0" step="any" className={claseNumero} value={i[k]} onChange={e => actualizarIngenio(i.id, k, Math.max(0, Number(e.target.value) || 0))} /></td>)}
            <td className="px-3 py-2">{confirmar(`el ingenio ${i.nombre}`, () => eliminarIngenio(i.id))}</td>
          </tr>)}</tbody></table></div>}
          <div className="mt-4 flex flex-wrap gap-2">{ingenios.map(i => <Badge key={i.id} variant="outline">{i.nombre}: {frentes.filter(f => f.ingenio === i.nombre).length} frente(s)</Badge>)}</div>
        </Seccion></TabsContent>
        <TabsContent value="distancias"><Seccion titulo="Matriz de distancias" extra={<span className="text-xs text-muted-foreground">km de recorrido por frente e ingenio</span>}>
          {frentes.length === 0 || ingenios.length === 0 ? <Vacio titulo="Configura un frente y un ingenio">La matriz necesita ambos para calcular el flete.</Vacio> : <div className="overflow-x-auto"><table className="w-full text-sm"><thead className="border-b bg-muted/40"><tr><th className="px-3 py-3 text-left">Frente</th>{ingenios.map(i => <th key={i.id} className="px-3 py-3 text-right whitespace-nowrap">{i.nombre}</th>)}</tr></thead><tbody className="divide-y divide-border">{frentes.map(f => <tr key={f.id}><td className="px-3 py-3"><div>{f.nombre}</div>{f.activo && <Badge variant="outline" className="mt-1 text-[10px]">Asignado a: {f.ingenio}</Badge>}</td>{ingenios.map(i => {
            const d = distancias.find(d => d.frenteId === f.id && d.ingenioId === i.id);
            return <td key={i.id} className={`px-3 py-2 ${d?.km === 0 ? "bg-amber-50/30" : ""}`}><input aria-label={`Distancia ${f.nombre} → ${i.nombre}`} type="number" min="0" step="any" className={claseNumero} value={d?.km ?? 0} onChange={e => { const km = Math.max(0, Number(e.target.value) || 0); setModelo(prev => ({ ...prev, distancias: [...prev.distancias.filter(x => !(x.frenteId === f.id && x.ingenioId === i.id)), { frenteId: f.id, ingenioId: i.id, km }] })); }} /></td>;
          })}</tr>)}</tbody></table></div>}
          <p className="mt-4 text-xs text-muted-foreground">Ingresa la distancia real en km. Un cero debe revisarse; el flete por km se aplica al ingenio asignado a cada frente.</p>
        </Seccion></TabsContent>
      </Tabs>
    </div>
  );
}
