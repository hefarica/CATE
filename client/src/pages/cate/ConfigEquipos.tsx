import { useState, useEffect } from "react";
import { useModelo } from "@/contexts/ModeloContext";
import { PageHeader, Kpi, Seccion, Vacio } from "@/components/cate/ui";
import { cop, mm, t, tono } from "@/components/cate/format";
import { costoEquipo, eqPaquete, canonAHora, type CostoEquipo } from "@shared/cate/engine";
import { PAQUETES, coberturaPaquete } from "@shared/cate/paquetes";
import type { Equipo, Labor, MixEquipo } from "@shared/cate/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Plus, Trash2, Crosshair } from "lucide-react";
import { nanoid } from "nanoid";

const LABORES: Labor[] = ["Corte manual", "Corte mecanico", "Alce", "Cadeneo", "Transporte", "Todas", "Mantenimiento"];
const CAMPOS: { k: Exclude<keyof Equipo, "id" | "frenteId" | "tipo" | "labor">; l: string; unidad: string }[] = [
  { k: "unidades", l: "Unidades", unidad: "u" }, { k: "rendTH", l: "Rendimiento", unidad: "t/h" },
  { k: "costoPropioH", l: "Costo propio", unidad: "COP/h" }, { k: "alquilerH", l: "Alquiler", unidad: "COP/h" },
  { k: "canonMes", l: "Canon", unidad: "COP/mes" }, { k: "precioOfertaT", l: "Precio oferta", unidad: "COP/t" },
  { k: "diarioGalH", l: "Diésel", unidad: "gal/h" }, { k: "precioGal", l: "Precio galón", unidad: "COP/gal" },
  { k: "pmH", l: "PM", unidad: "COP/h" }, { k: "correctivoH", l: "Correctivo", unidad: "COP/h" },
  { k: "mttoTerceroH", l: "Mtto tercero", unidad: "COP/h" }, { k: "llantasPct", l: "Llantas", unidad: "fracción" },
  { k: "valorEquipo", l: "Valor del activo", unidad: "COP" },
];
const tituloColumna = "px-3 py-3 text-left text-xs font-medium text-muted-foreground whitespace-nowrap";
const claseCelda = "px-3 py-3 whitespace-nowrap";
const claseNumero = "num h-9 w-full min-w-32 rounded border border-input bg-background px-2 text-right text-sm";
const baseMix = (equipoId: string): MixEquipo => ({ equipoId, modoMaquina: "Propio", modoOperador: "Propio", modoMtto: "Propio", dieselIncluido: false, operadorPropioH: 0, operadorTerceroH: 0 });

export default function ConfigEquipos() {
  const { modelo, setModelo, resultado } = useModelo();
  const [seleccionado, setSeleccionado] = useState<string | null>(modelo.equipos[0]?.id ?? null);
  const [textos, setTextos] = useState<Record<string, string>>({});
  const p = modelo.periodo;
  const activos = modelo.frentes.filter(f => f.activo);
  const equipoFicha = modelo.equipos.find(e => e.id === seleccionado);
  const frenteFicha = modelo.frentes.find(f => f.id === equipoFicha?.frenteId);
  const mixFicha = modelo.mix.find(m => m.equipoId === equipoFicha?.id);
  const paqueteIdFicha = equipoFicha ? eqPaquete(modelo, equipoFicha, mixFicha) : "P1";
  const costoFicha = equipoFicha && frenteFicha ? costoEquipo(equipoFicha, mixFicha, paqueteIdFicha, p, frenteFicha, modelo.equipos) : null;
  useEffect(() => {
    if (!modelo.equipos.some(e => e.id === seleccionado)) setSeleccionado(modelo.equipos.find(e => modelo.frentes.some(f => f.id === e.frenteId && f.activo))?.id ?? modelo.equipos[0]?.id ?? null);
  }, [modelo.equipos, modelo.frentes, seleccionado]);
  const cambiar = <K extends keyof Equipo>(id: string, campo: K, valor: Equipo[K]) => setModelo(prev => ({ ...prev, equipos: prev.equipos.map(e => e.id === id ? { ...e, [campo]: valor } : e) }));
  const cambiarTexto = (id: string, campo: "rendTH" | "unidades", texto: string) => {
    setTextos(prev => ({ ...prev, [`${id}:${campo}`]: texto }));
    cambiar(id, campo, texto === "" ? 0 : Math.max(0, Number(texto)));
  };
  const seleccionarPaquete = (equipoId: string, id: string) => {
    const paquete = PAQUETES.find(x => x.id === id) ?? PAQUETES[0];
    setModelo(prev => {
      const actual = prev.mix.find(m => m.equipoId === equipoId) ?? baseMix(equipoId);
      const mix: MixEquipo = { ...actual, modoMaquina: paquete.maquina, modoOperador: paquete.operador, modoMtto: paquete.mtto, dieselIncluido: paquete.dieselIncluido };
      return { ...prev, mix: [...prev.mix.filter(m => m.equipoId !== equipoId), mix] };
    });
    setSeleccionado(equipoId);
  };
  const agregar = (frenteId: string) => {
    const id = `equipo-${nanoid(8)}`;
    const frente = modelo.frentes.find(f => f.id === frenteId);
    const labor: Labor = frente?.modalidad === "Mecanizado" ? "Corte mecanico" : "Alce";
    const equipo: Equipo = { id, frenteId, tipo: "Nuevo equipo", labor, unidades: 1, rendTH: 0, costoPropioH: 0, alquilerH: 0, canonMes: 0, precioOfertaT: 0, diarioGalH: 0, precioGal: 0, pmH: 0, correctivoH: 0, mttoTerceroH: 0, llantasPct: 0, valorEquipo: 0 };
    setModelo(prev => ({ ...prev, equipos: [...prev.equipos, equipo], mix: [...prev.mix, baseMix(id)] }));
    setSeleccionado(id);
  };
  const eliminar = (id: string) => setModelo(prev => ({ ...prev, equipos: prev.equipos.filter(e => e.id !== id), mix: prev.mix.filter(m => m.equipoId !== id) }));
  const confirmar = (titulo: string, onConfirm: () => void) => <AlertDialog><AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="text-destructive" aria-label={`Eliminar ${titulo}`}><Trash2 className="h-4 w-4" /></Button></AlertDialogTrigger><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>¿Eliminar el equipo {titulo}?</AlertDialogTitle><AlertDialogDescription>Se eliminará el equipo y su mix. Si ya hay horas de operación con este equipo, se conservarán los registros y quedarán sin referencia al equipo.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Conservar equipo</AlertDialogCancel><AlertDialogAction onClick={onConfirm}>Sí, eliminar</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>;
  const tablero = (frenteId: string) => <div className="overflow-x-auto rounded-md border border-border"><table className="w-full text-sm"><thead className="border-b bg-muted/40"><tr>{["Tipo / labor", ...CAMPOS.map(c => `${c.l} (${c.unidad})`), "Paquete P1–P10", "Horas/día", "Horas/periodo", "COP/h total", "MM periodo", "COP/t", "Cobertura", "Nómina liberada MM", "Acción"].map(h => <th key={h} className={tituloColumna}>{h}</th>)}</tr></thead><tbody className="divide-y divide-border">{modelo.equipos.filter(e => e.frenteId === frenteId).map(eq => {
    const frente = modelo.frentes.find(f => f.id === eq.frenteId)!;
    const mix = modelo.mix.find(m => m.equipoId === eq.id);
    const pid = eqPaquete(modelo, eq, mix);
    const c = costoEquipo(eq, mix, pid, p, frente, modelo.equipos);
    const paquete = PAQUETES.find(x => x.id === pid)!;
    return <tr key={eq.id} className={seleccionado === eq.id ? "bg-primary/5" : ""}>
      <td className={`${claseCelda} min-w-52`}><input aria-label={`Tipo ${eq.tipo}`} className="mb-2 h-9 w-full rounded border border-input bg-background px-2 text-sm" value={eq.tipo} onChange={ev => cambiar(eq.id, "tipo", ev.target.value)} /><Select value={eq.labor} onValueChange={v => cambiar(eq.id, "labor", v as Labor)}><SelectTrigger className="w-44"><SelectValue /></SelectTrigger><SelectContent>{LABORES.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent></Select><div className="mt-1 text-[10px] text-muted-foreground">{eq.id}</div></td>
      {CAMPOS.map(campo => <td key={campo.k} className={claseCelda}><input aria-label={`${eq.tipo} ${campo.l}`} type="number" min="0" max={campo.k === "llantasPct" ? 1 : undefined} step={campo.k === "llantasPct" ? 0.001 : "any"} className={`${claseNumero} ${(campo.k === "rendTH" && eq.rendTH <= 0) || (campo.k === "llantasPct" && eq.llantasPct > 1) ? "border-amber-600" : ""}`} value={textos[`${eq.id}:${campo.k}`] ?? eq[campo.k]} onBlur={() => setTextos(prev => { const { [`${eq.id}:${campo.k}`]: omitido, ...resto } = prev; void omitido; return resto; })} onChange={ev => { if (campo.k === "rendTH" || campo.k === "unidades") cambiarTexto(eq.id, campo.k, ev.target.value); else cambiar(eq.id, campo.k, Math.min(campo.k === "llantasPct" ? 1 : Infinity, Math.max(0, Number(ev.target.value) || 0))); }} />{campo.k === "rendTH" && eq.rendTH <= 0 && <div className="mt-1 text-xs text-destructive">Rendimiento necesario</div>}{campo.k === "canonMes" && <div className="mt-1 text-[10px] text-muted-foreground">{cop(canonAHora(eq.canonMes, p))} COP/h</div>}</td>)}
      <td className="min-w-64 px-3 py-3"><Select value={pid} onValueChange={id => seleccionarPaquete(eq.id, id)}><SelectTrigger className="w-64"><SelectValue /></SelectTrigger><SelectContent>{PAQUETES.map(pk => <SelectItem key={pk.id} value={pk.id}>{pk.id} · {pk.corto}</SelectItem>)}</SelectContent></Select><p className="mt-2 max-w-64 text-xs text-muted-foreground">{paquete.nombre}<br />{paquete.descripcion}</p>{!mix && <Badge variant="outline" className="mt-1 text-amber-700">Mix base a completar</Badge>}</td>
      <td className="num px-3 py-3 text-right">{t(c.hDia, 2)} h</td><td className="num px-3 py-3 text-right">{t(c.hMes, 1)} h</td><td className="num px-3 py-3 text-right">{cop(c.totalH)} COP</td><td className={`num px-3 py-3 text-right font-semibold ${tono(-c.totalMes)}`}>{mm(c.totalMes)} MM</td><td className="num px-3 py-3 text-right">{cop(c.copT)} COP/t</td><td className="px-3 py-3"><Badge variant={c.cobertura >= p.coberturaMin ? "default" : "outline"} className="num">{c.cobertura}/5</Badge></td><td className="num px-3 py-3 text-right">{mm(c.nominaOperadorLiberadaMes)} MM<div className="text-[10px] text-muted-foreground">{paquete.operador !== "Propio" ? (p.liberarNominaOperadores === true ? "Con autorización" : "Pendiente autorización") : "Operador propio"}</div></td><td className="px-3 py-3"><div className="flex items-center gap-1"><Button variant="ghost" size="icon" aria-label={`Seleccionar ficha de ${eq.tipo}`} onClick={() => setSeleccionado(eq.id)}><Crosshair className="h-4 w-4" /></Button>{confirmar(eq.tipo, () => eliminar(eq.id))}</div></td>
    </tr>;
  })}</tbody></table></div>;
  const equiposVisibles = resultado.equipos.filter(c => activos.some(f => f.id === c.equipo.frenteId));
  const totalEquipos = equiposVisibles.reduce((s, c) => s + c.totalMes, 0);
  const alternativas: { pk: (typeof PAQUETES)[number]; c: CostoEquipo }[] = equipoFicha && frenteFicha ? PAQUETES.map(pk => ({ pk, c: costoEquipo(equipoFicha, mixFicha, pk.id, p, frenteFicha, modelo.equipos) })).sort((a, b) => a.c.totalMes - b.c.totalMes) : [];
  const mejor = alternativas[0];
  const editarOperador = (campo: "operadorPropioH" | "operadorTerceroH", texto: string) => {
    setTextos(prev => ({ ...prev, [`mix:${campo}`]: texto }));
    const valor = Math.max(0, Number(texto) || 0);
    setModelo(prev => {
      const actual = prev.mix.find(m => m.equipoId === equipoFicha!.id) ?? baseMix(equipoFicha!.id);
      return { ...prev, mix: [...prev.mix.filter(m => m.equipoId !== equipoFicha!.id), { ...actual, [campo]: valor }] };
    });
  };
  return (
    <div className="space-y-6">
      <PageHeader paso="PASO 4 · EQUIPOS Y PAQUETES" titulo="Equipos y paquetes" descripcion="Configura capacidad, costos y contratación por frente. Selecciona un paquete para actualizar el mix, conservando los operadores propios y terceros por hora. Ingresa los costos y capacidades; los ceros señalan información pendiente." />
      <div className="grid gap-3 md:grid-cols-4"><Kpi etiqueta="Equipos en frentes activos" valor={equiposVisibles.length} nota={`${equiposVisibles.reduce((s, c) => s + c.unidades, 0)} unidades`} /><Kpi etiqueta="Costo equipos del periodo" valor={mm(totalEquipos)} unidad="MM COP" nota="Incluye operadores según mix." /><Kpi etiqueta="Horas de operación" valor={t(equiposVisibles.reduce((s, c) => s + c.hMes * c.unidades, 0), 1)} unidad="h/periodo" /><Kpi etiqueta="Nómina liberada · autorización vigente" valor={mm(equiposVisibles.reduce((s, c) => s + c.nominaOperadorLiberadaMes, 0))} unidad="MM COP" nota={p.liberarNominaOperadores === true ? "Autorización habilitada en PASO 1." : "Sin autorización: no se libera nómina."} /></div>
      {activos.length === 0 ? <Vacio titulo="Activa un frente primero">Configura frentes activos en el PASO 2 para cargar sus equipos.</Vacio> : activos.map(f => <Seccion key={f.id} titulo={`${f.nombre} · ${f.modalidad}`} extra={<div className="flex items-center gap-2"><Badge variant="outline">{t(f.tDia, 2)} t/día</Badge><Button variant="outline" size="sm" onClick={() => agregar(f.id)}><Plus className="h-4 w-4" />Agregar equipo</Button></div>}>
        <div className="mb-3 text-xs text-muted-foreground">{f.ingenio} · {f.turno} · {t(p.diasConCaña)} días con caña. Los campos de costo propio/alquiler/canon/oferta se usan según el paquete; no se suman simultáneamente.</div>
        {modelo.equipos.some(e => e.frenteId === f.id) ? tablero(f.id) : <Vacio titulo="Este frente no tiene equipos">Agrega uno y completa sus costos para calcular el costo por tonelada.</Vacio>}
      </Seccion>)}
      {equipoFicha && frenteFicha && costoFicha && <Seccion titulo={`Ficha de activo · ${equipoFicha.tipo}`} extra={<div className="flex items-center gap-2"><span className="hidden text-xs text-muted-foreground md:block">{frenteFicha.nombre}</span><Select value={equipoFicha.id} onValueChange={setSeleccionado}><SelectTrigger className="w-48"><SelectValue /></SelectTrigger><SelectContent>{modelo.equipos.map(e => <SelectItem key={e.id} value={e.id}>{modelo.frentes.find(f => f.id === e.frenteId)?.nombre} · {e.tipo}</SelectItem>)}</SelectContent></Select></div>}>
        <div className="mb-5 rounded-md border border-primary/20 bg-primary/5 p-4"><h3 className="font-display text-lg font-semibold">{costoFicha.paquete.nombre}</h3><p className="mt-1 text-sm text-muted-foreground">{costoFicha.paquete.descripcion}</p><div className="mt-3 flex flex-wrap gap-2"><Badge variant="outline">{costoFicha.cobertura}/5 componentes</Badge><Badge variant="outline">Operador: {costoFicha.paquete.operador}</Badge><Badge variant="outline">{costoFicha.paquete.dieselIncluido ? "Diésel incluido" : "Diésel del contratista"}</Badge></div></div>
        <div className="mb-5 grid gap-4 xl:grid-cols-2">{[{ k: "operadorPropioH" as const, l: "Operador propio · COP/h", ayuda: "Costo cargado de nómina/h. El motor solo lo suma si el paquete usa operador propio." }, { k: "operadorTerceroH" as const, l: "Operador tercero por hora · COP/h", ayuda: "Se usa con tercero por hora; en P4 alimenta el operador tercero incluido." }].map(campo => <label key={campo.k} className="block rounded-md border border-border p-3"><span className="placa text-muted-foreground">{campo.l}</span><input aria-label={campo.l} type="number" min="0" step="any" className="num mt-2 h-9 w-full rounded border border-input bg-background px-2 text-sm" value={textos[`mix:${campo.k}`] ?? mixFicha?.[campo.k] ?? 0} onBlur={() => setTextos(prev => { const { [`mix:${campo.k}`]: omitido, ...resto } = prev; void omitido; return resto; })} onChange={e => editarOperador(campo.k, e.target.value)} /><span className="mt-1 block text-xs text-muted-foreground">{campo.ayuda}</span></label>)}</div>
        <div className="overflow-x-auto"><table className="w-full text-sm"><thead className="border-b bg-muted/40"><tr>{["Componente", "COP/h", "MM periodo", "MM quincena", "MM semana", "MM día"].map(h => <th key={h} className={tituloColumna}>{h}</th>)}</tr></thead><tbody className="divide-y divide-border">{[{ l: "Máquina / posesión o contratación", v: costoFicha.maquinaH }, { l: "Operador", v: costoFicha.operadorH }, { l: "Diésel", v: costoFicha.dieselH }, { l: "PM + correctivo / mtto", v: costoFicha.mttoH }, { l: "Llantas", v: costoFicha.llantasH }].map(c => <tr key={c.l}><td className="px-3 py-3">{c.l}</td><td className="num px-3 py-3 text-right">{cop(c.v)}</td>{[{ n: 1, l: "periodo" }, { n: p.quincenasMes, l: "quincena" }, { n: p.semanasMes, l: "semana" }, { n: p.diasOperacion, l: "día" }].map(r => <td key={r.l} className="num px-3 py-3 text-right">{mm((c.v * costoFicha.hMes * costoFicha.unidades) / Math.max(1, r.n))} MM</td>)}</tr>)}</tbody><tfoot className="border-t bg-muted/30"><tr className="font-semibold"><td className="px-3 py-3">Total · {costoFicha.unidades} unidad(es)</td><td className="num px-3 py-3 text-right">{cop(costoFicha.totalH)}</td><td className="num px-3 py-3 text-right">{mm(costoFicha.totalMes)} MM</td><td className="num px-3 py-3 text-right">{mm(costoFicha.quincena)} MM</td><td className="num px-3 py-3 text-right">{mm(costoFicha.semana)} MM</td><td className="num px-3 py-3 text-right">{mm(costoFicha.dia)} MM</td></tr></tfoot></table></div>
        <p className="mt-3 text-xs text-muted-foreground">Horas efectivas del activo: {t(costoFicha.hDia, 2)} h/día por unidad × {t(costoFicha.hMes, 1)} h/periodo. Total {cop(costoFicha.copT)} COP/t. Quincena = periodo / {t(p.quincenasMes)}; semana = periodo / {t(p.semanasMes)}; día = periodo / {t(p.diasOperacion)}. No son cuotas proporcionales a días con caña. El paquete controla diésel incluido y llantas; se conservan las fórmulas de P4 del motor.</p>
        <h3 className="mb-3 mt-6 font-display text-lg font-semibold">Alternativas P1–P10</h3><p className="mb-3 text-xs text-muted-foreground">Ordenadas por costo MM del periodo del activo. Solo la alternativa actual aparece en los KPIs del modelo. Selecciona una alternativa para aplicarla a este equipo.</p><div className="overflow-x-auto"><table className="w-full text-sm"><thead className="border-b bg-muted/40"><tr>{["Paquete", "Contratación", "Cobertura", "COP/h", "COP/t", "MM periodo", "MM quincena", "MM semana", "MM día", "Diferencia", "Acción"].map(h => <th key={h} className={tituloColumna}>{h}</th>)}</tr></thead><tbody className="divide-y divide-border">{alternativas.map(({ pk, c }, index) => <tr key={pk.id} className={index === 0 ? "bg-primary/10" : ""}><td className="px-3 py-3"><Badge variant={index === 0 ? "default" : "outline"}>{pk.id}</Badge><div className="mt-1 text-xs">{pk.nombre}</div>{index === 0 && <div className="mt-1 text-xs font-semibold text-primary">Más económica por MM/periodo</div>}</td><td className="min-w-48 px-3 py-3 text-xs">{pk.corto}<div className="mt-1 text-muted-foreground">Operador: {pk.operador}</div></td><td className="num px-3 py-3">{coberturaPaquete(pk)}/5</td><td className="num px-3 py-3">{cop(c.totalH)}</td><td className="num px-3 py-3">{cop(c.copT)}</td><td className="num px-3 py-3 font-semibold">{mm(c.totalMes)} MM</td><td className="num px-3 py-3">{mm(c.quincena)} MM</td><td className="num px-3 py-3">{mm(c.semana)} MM</td><td className="num px-3 py-3">{mm(c.dia)} MM</td><td className={`num px-3 py-3 ${tono(-(c.totalMes - costoFicha.totalMes))}`}>{mm(c.totalMes - costoFicha.totalMes)} MM</td><td className="px-3 py-3">{pk.id === paqueteIdFicha ? <Badge variant="outline">Actual</Badge> : <Button variant="outline" size="sm" onClick={() => seleccionarPaquete(equipoFicha.id, pk.id)}>Aplicar {pk.id}</Button>}</td></tr>)}</tbody></table></div>
        {mejor && <p className="mt-3 text-sm">La menor alternativa de este activo es <strong>{mejor.pk.nombre}</strong>: {mm(mejor.c.totalMes)} MM por periodo, {mm(costoFicha.totalMes - mejor.c.totalMes)} MM menos que la actual. Elegirla no garantiza la rentabilidad global; valida margen, cobertura y jornada antes de guardar.</p>}
      </Seccion>}
    </div>
  );
}
