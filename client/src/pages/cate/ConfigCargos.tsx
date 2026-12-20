import { useModelo } from "@/contexts/ModeloContext";
import { PageHeader, Kpi, Seccion, Vacio } from "@/components/cate/ui";
import { cop, mm, pct, t } from "@/components/cate/format";
import { costoCargo } from "@shared/cate/engine";
import type { Cargo, Labor, Propietario } from "@shared/cate/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Plus, Trash2, AlertTriangle } from "lucide-react";
import { nanoid } from "nanoid";

const LABORES: Labor[] = ["Corte manual", "Corte mecanico", "Alce", "Cadeneo", "Transporte", "Todas", "Mantenimiento"];
const claseNumero = "num h-9 w-full min-w-28 rounded border border-input bg-background px-2 text-sm";
const celdaNumero = "num px-3 py-3 text-right text-sm whitespace-nowrap";
const personasTotal = (c: Cargo) => Object.values(c.personasPorFrente).reduce((s, n) => s + n, 0);

export default function ConfigCargos() {
  const { modelo, setModelo, resultado } = useModelo();
  const p = modelo.periodo;
  const cambiar = <K extends keyof Cargo>(id: string, campo: K, valor: Cargo[K]) => setModelo(prev => ({ ...prev, cargos: prev.cargos.map(c => c.id === id ? { ...c, [campo]: valor } : c) }));
  const personas = (id: string, frenteId: string, valor: number) => setModelo(prev => ({ ...prev, cargos: prev.cargos.map(c => c.id === id ? { ...c, personasPorFrente: { ...c.personasPorFrente, [frenteId]: valor } } : c) }));
  const agregar = () => {
    const cargo: Cargo = { id: `cargo-${nanoid(8)}`, nombre: "Nuevo cargo", labor: "Todas", salarioBase: p.smmlv, auxilio: true, propietario: "Propio", recargoTercero: 0, personasPorFrente: Object.fromEntries(modelo.frentes.map(f => [f.id, 0])) };
    setModelo(prev => ({ ...prev, cargos: [...prev.cargos, cargo] }));
  };
  const eliminar = (id: string) => setModelo(prev => ({ ...prev, cargos: prev.cargos.filter(c => c.id !== id) }));
  const bajaSalario = modelo.cargos.filter(c => c.salarioBase < p.smmlv);
  const propios = modelo.cargos.filter(c => c.propietario === "Propio").reduce((s, c) => s + personasTotal(c), 0);
  const terceros = modelo.cargos.filter(c => c.propietario === "Tercero").reduce((s, c) => s + personasTotal(c), 0);
  const invalidas = modelo.cargos.flatMap(c => Object.entries(c.personasPorFrente).filter(([frenteId, n]) => n > 0 && !modelo.frentes.some(f => f.id === frenteId)).map(([frenteId]) => `${c.nombre} → ${frenteId}`));
  return (
    <div className="space-y-6">
      <PageHeader paso="PASO 3 · PERSONAL Y CARGOS" titulo="Personal y cargos" descripcion="Carga el salario, la relación laboral y las personas de cada frente. El costo empresa incluye auxilio, prestaciones, seguridad social y dotación según el motor." actions={<Button onClick={agregar}><Plus className="h-4 w-4" />Agregar cargo</Button>} />
      <div className="grid gap-3 md:grid-cols-3"><Kpi etiqueta="Personas en todos los frentes" valor={modelo.cargos.reduce((s, c) => s + personasTotal(c), 0)} nota={`${propios} propios · ${terceros} terceros`} /><Kpi etiqueta="Nómina cargada · todos los frentes" valor={mm(modelo.cargos.reduce((s, c) => s + personasTotal(c) * costoCargo(c, p).totalMes, 0))} unidad="MM COP/mes" /><Kpi etiqueta="Nómina en frentes activos" valor={mm(resultado.frentes.reduce((s, f) => s + f.costoPersonal, 0))} unidad="MM COP/mes" nota="Solo frentes activos con caña, antes de prorrateo y liberaciones." /></div>
      {(bajaSalario.length > 0 || invalidas.length > 0) && <div role="alert" className="flex items-start gap-3 rounded-md border border-amber-500/40 bg-amber-500/10 p-4"><AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" /><div className="text-sm"><div className="font-semibold">Revisa estas alertas antes de guardar</div>{bajaSalario.length > 0 && <p className="mt-1">{bajaSalario.length} cargo(s) tienen salario base por debajo del SMMLV de {cop(p.smmlv)} COP: {bajaSalario.map(c => c.nombre).join(", ")}. Ajusta el salario; no se corrige automáticamente.</p>}{invalidas.length > 0 && <p className="mt-1">Hay personas asignadas a frentes eliminados: {invalidas.join(", ")}. Reasigna o pone en cero estas personas.</p>}</div></div>}
      <Seccion titulo="Cargos y personas por frente"><div className="mb-4 text-xs text-muted-foreground">Recargo tercero en fracción: 0,1 = 10 %. Cifras de costo empresa, no de liquidación legal. COP/día = total / días pagados. Hora efectiva = total / (días operación × horas/día × factor de uso), con la protección del motor.</div>
        {modelo.cargos.length === 0 ? <Vacio titulo="Sin cargos">Agrega el primer cargo para cargar el personal.</Vacio> : <div className="overflow-x-auto"><table className="w-full text-sm"><thead className="border-b bg-muted/40"><tr>{["Cargo / labor", "Salario COP", "Auxilio", "Propietario", "Recargo tercero", "Total empresa COP/mes", "COP/día", "COP/hora", "Hora efectiva", ...modelo.frentes.map(f => f.nombre), "Total personas", "Acción"].map((h, i) => <th key={`${i}-${h}`} className="px-3 py-3 text-left text-xs font-medium text-muted-foreground whitespace-nowrap">{h}</th>)}</tr></thead><tbody className="divide-y divide-border">{modelo.cargos.map(c => {
          const cc = costoCargo(c, p);
          const total = personasTotal(c);
          return <tr key={c.id}><td className="min-w-64 px-3 py-3"><input aria-label={`Nombre ${c.nombre}`} className="mb-2 h-9 w-full rounded border border-input bg-background px-2 text-sm" value={c.nombre} onChange={e => cambiar(c.id, "nombre", e.target.value)} /><Select value={c.labor} onValueChange={v => cambiar(c.id, "labor", v as Labor)}><SelectTrigger className="w-44"><SelectValue /></SelectTrigger><SelectContent>{LABORES.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent></Select><div className="mt-1 text-[10px] text-muted-foreground">{c.id}</div></td>
            <td className={`px-3 py-3 ${c.salarioBase < p.smmlv ? "bg-amber-500/10" : ""}`}><input aria-label={`Salario ${c.nombre}`} type="number" min="0" step="any" className={`${claseNumero} ${c.salarioBase < p.smmlv ? "border-amber-600" : ""}`} value={c.salarioBase} onChange={e => cambiar(c.id, "salarioBase", Math.max(0, Number(e.target.value) || 0))} />{c.salarioBase < p.smmlv && <div className="mt-1 max-w-32 text-xs text-destructive">Debajo del SMMLV</div>}</td>
            <td className="px-3 py-3"><Switch aria-label={`Auxilio ${c.nombre}`} checked={c.auxilio} onCheckedChange={v => cambiar(c.id, "auxilio", v)} /></td>
            <td className="px-3 py-3"><Select value={c.propietario} onValueChange={v => cambiar(c.id, "propietario", v as Propietario)}><SelectTrigger className="w-28"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Propio">Propio</SelectItem><SelectItem value="Tercero">Tercero</SelectItem></SelectContent></Select></td>
            <td className="px-3 py-3"><input aria-label={`Recargo tercero ${c.nombre}`} type="number" min="0" step="0.01" disabled={c.propietario !== "Tercero"} className={`${claseNumero} disabled:opacity-50`} value={c.recargoTercero} onChange={e => cambiar(c.id, "recargoTercero", Math.max(0, Number(e.target.value) || 0))} /><div className="mt-1 text-[10px] text-muted-foreground">{pct(c.recargoTercero)}</div></td>
            <td className={celdaNumero}>{cop(cc.totalMes)}<div className="text-[10px] text-muted-foreground">Factor {cc.factorCarga.toFixed(3)}</div></td>
            <td className={celdaNumero}>{cop(cc.dia)}</td><td className={celdaNumero}>{cop(cc.hora)}</td><td className={`${celdaNumero} text-primary`}>{cop(cc.horaEfectiva)}</td>
            {modelo.frentes.map(f => <td key={f.id} className={`px-3 py-3 ${!f.activo ? "bg-muted/30" : ""}`}><input aria-label={`Personas ${c.nombre} en ${f.nombre}`} type="number" min="0" step="1" className="num h-9 w-20 rounded border border-input bg-background px-2 text-right text-sm" value={c.personasPorFrente[f.id] ?? 0} onChange={e => personas(c.id, f.id, Math.max(0, Math.round(Number(e.target.value) || 0)))} /><div className="mt-1 text-[10px] text-muted-foreground">{!f.activo ? "Inactivo" : `Total ${mm((c.personasPorFrente[f.id] ?? 0) * cc.totalMes, 3)} MM`}</div></td>)}
            <td className={celdaNumero}><Badge variant="outline">{total}</Badge></td><td className="px-3 py-3"><AlertDialog><AlertDialogTrigger asChild><Button size="icon" variant="ghost" className="text-destructive" aria-label={`Eliminar cargo ${c.nombre}`}><Trash2 className="h-4 w-4" /></Button></AlertDialogTrigger><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>¿Eliminar el cargo {c.nombre}?</AlertDialogTitle><AlertDialogDescription>Se eliminarán el cargo y sus {total} persona(s) asignadas. Las horas operativas ya registradas por este cargo se conservarán, pero quedarán sin referencia al costo.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Conservar cargo</AlertDialogCancel><AlertDialogAction onClick={() => eliminar(c.id)}>Sí, eliminar</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog></td>
          </tr>;
        })}</tbody></table></div>}
      </Seccion>
      <Seccion titulo="Nómina por frente"><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{modelo.frentes.map(f => { const r = resultado.frentes.find(r => r.frente.id === f.id); const cargado = modelo.cargos.reduce((s, c) => s + (c.personasPorFrente[f.id] ?? 0) * costoCargo(c, p).totalMes, 0); return <div key={f.id} className="rounded-md border border-border p-4"><div className="flex items-center justify-between gap-2"><h3 className="font-semibold">{f.nombre}</h3><Badge variant="outline">{f.activo ? "Activo" : "Inactivo"}</Badge></div><div className="num mt-3 text-2xl font-semibold">{mm(cargado)}<span className="ml-1 text-xs font-normal">MM COP/mes</span></div><div className="mt-1 text-xs text-muted-foreground">{r?.personas ?? 0} personas en nómina activa · {cop(r?.costoPersonal ?? 0)} COP</div>{r && <div className="num mt-2 text-xs text-muted-foreground">Margen {mm(r.margen)} MM COP · {pct(r.margenPct)}</div>}<div className="num mt-2 text-[11px] text-muted-foreground">{t(modelo.periodo.diasPagados)} días pagados</div></div>; })}</div></Seccion>
    </div>
  );
}
