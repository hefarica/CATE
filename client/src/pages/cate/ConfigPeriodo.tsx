import { useModelo } from "@/contexts/ModeloContext";
import { PageHeader, Kpi, Seccion, CampoNum } from "@/components/cate/ui";
import { cop, mm, pct, t } from "@/components/cate/format";
import type { Periodo, Turno } from "@shared/cate/types";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

type CampoNumero = Exclude<keyof Periodo, "factorHorasPersona" | "operadoresPorEquipo" | "nombre" | "turno" | "liberarNominaOperadores">;

export default function ConfigPeriodo() {
  const { modelo, setModelo, resultado } = useModelo();
  const p = modelo.periodo;
  const editar = (campo: "nombre", valor: string) => setModelo(prev => ({ ...prev, periodo: { ...prev.periodo, [campo]: valor } }));
  const numero = (campo: CampoNumero) => (valor: number) => setModelo(prev => ({ ...prev, periodo: { ...prev.periodo, [campo]: valor } }));
  const turno = (valor: Turno) => setModelo(prev => ({ ...prev, periodo: { ...prev.periodo, turno: valor, horasPorDia: valor === "3x8" ? 8 : 12, factorHorasPersona: valor === "12/24" ? 2 / 3 : 1, operadoresPorEquipo: valor === "2x12" ? 2 : 3 } }));
  const liberar = (valor: boolean) => setModelo(prev => ({ ...prev, periodo: { ...prev.periodo, liberarNominaOperadores: valor } }));
  const grupo = (titulo: string, campos: { k: CampoNumero; l: string; ayuda?: string; sufijo?: string; step?: number }[]) => (
    <Seccion titulo={titulo}><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {campos.map(c => <CampoNum key={c.k} etiqueta={c.l} valor={p[c.k]} onChange={numero(c.k)} ayuda={c.ayuda} sufijo={c.sufijo} step={c.step} />)}
    </div></Seccion>
  );
  const dias = p.diasOperacion;
  const refs = [{ l: "Día de operación", n: dias }, { l: "15 días", n: dias / 2 }, { l: "Semana", n: dias / (dias / 7) }, { l: "Periodo completo", n: 1 }];
  return (
    <div className="space-y-6">
      <PageHeader paso="PASO 1 · PERIODO Y LEY" titulo="Periodo y ley" descripcion="Configura la zafra sin un mes calendario. Cada cambio recalcula el modelo en memoria; usa «Guardar modelo» al terminar." />
      <div className="flex flex-col gap-4 rounded-md border border-border bg-card p-4 md:flex-row md:items-end">
        <label className="flex-1"><span className="placa text-muted-foreground">Nombre del periodo</span><Input className="mt-1" value={p.nombre} onChange={e => editar("nombre", e.target.value)} /></label>
        <label className="w-full md:w-64"><span className="placa text-muted-foreground">Días de operación</span><Select value={String(dias)} onValueChange={v => numero("diasOperacion")(Number(v))}><SelectTrigger className="mt-1 w-full"><SelectValue /></SelectTrigger><SelectContent>{[25, 30].map(v => <SelectItem key={v} value={String(v)}>{v} días · sin mes calendario</SelectItem>)}</SelectContent></Select></label>
        <label className="w-full md:w-64"><span className="placa text-muted-foreground">Turno de operación</span><Select value={p.turno} onValueChange={v => turno(v as Turno)}><SelectTrigger className="mt-1 w-full"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="2x12">2 × 12 h · 12 h/día</SelectItem><SelectItem value="3x8">3 × 8 h · 8 h/día</SelectItem><SelectItem value="12/24">Rotación 12/24 · 3 operadores por equipo</SelectItem></SelectContent></Select></label>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <Kpi etiqueta="Costo total del periodo" valor={mm(resultado.total.costo)} unidad="MM COP" />
        <Kpi etiqueta="Producción del periodo" valor={t(resultado.total.toneladas)} unidad="t" nota={`${t(p.diasConCaña)} días con caña`} />
        <Kpi etiqueta="Rentabilidad mínima" valor={pct(p.metaMargen)} tono="alerta" nota="Fracción del ingreso, no del costo." />
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_290px]">
        <div className="space-y-5">
          {grupo("Calendario operativo", [
            { k: "diasPagados", l: "Días pagados", sufijo: "días" },
            { k: "diasConCaña", l: "Días con caña", sufijo: "días", ayuda: "No superes los días pagados (control QA)." },
            { k: "horasPorDia", l: "Horas por día", sufijo: "h" },
          ])}
          {grupo("Parámetros legales y recargos", [
            { k: "smmlv", l: "SMMLV", sufijo: "COP" }, { k: "auxilioTransporte", l: "Auxilio de transporte", sufijo: "COP/mes" },
            { k: "jornadaMaxSemanal", l: "Jornada máxima semanal", sufijo: "h" }, { k: "horasOrdinariasMes", l: "Horas ordinarias por mes", sufijo: "h" },
            { k: "recargoNocturno", l: "Recargo nocturno", step: 0.01 }, { k: "horaExtraDiurna", l: "Hora extra diurna", step: 0.01 },
            { k: "horaExtraNocturna", l: "Hora extra nocturna", step: 0.01 }, { k: "dominicalFestivo", l: "Dominical / festivo", step: 0.01 },
            { k: "nocturnoDominical", l: "Nocturno dominical", step: 0.01 }, { k: "maxHorasExtraDia", l: "Máximo HE por día", sufijo: "h" },
            { k: "maxHorasExtraSemana", l: "Máximo HE por semana", sufijo: "h" },
          ])}
          {grupo("Prestaciones, seguridad social y dotación", [
            { k: "saludPct", l: "Salud", step: 0.001 }, { k: "pensionPct", l: "Pensión", step: 0.001 },
            { k: "arlPct", l: "ARL", step: 0.001 }, { k: "cajaPct", l: "Caja de compensación", step: 0.001 },
            { k: "icbfPct", l: "ICBF", step: 0.001 }, { k: "senaPct", l: "SENA", step: 0.001 },
            { k: "cesantiasPct", l: "Cesantías", step: 0.001 }, { k: "interesesCesantiasPct", l: "Intereses de cesantías", step: 0.001 },
            { k: "primaPct", l: "Prima", step: 0.001 }, { k: "vacacionesPct", l: "Vacaciones", step: 0.001 },
            { k: "dotacionPct", l: "Dotación · porcentaje", step: 0.001 }, { k: "dotacionMensual", l: "Dotación · valor mensual", sufijo: "COP/mes" },
          ])}
          {grupo("Operación y metas", [
            { k: "factorUso", l: "Factor de uso", step: 0.01 }, { k: "disponibilidadMecanica", l: "Disponibilidad mecánica", step: 0.01 },
            { k: "eficienciaOperacional", l: "Eficiencia operacional", step: 0.01 }, { k: "ggPct", l: "Gastos generales (GG)", step: 0.01 },
            { k: "horasMesCanon", l: "Horas por mes de canon", sufijo: "h" }, { k: "semanasMes", l: "Semanas por mes", sufijo: "sem" },
            { k: "quincenasMes", l: "Quincenas por mes", sufijo: "quincenas" }, { k: "metaMargen", l: "Rentabilidad mínima", step: 0.01, ayuda: "Sobre el ingreso: 0,08 = 8 %." },
            { k: "coberturaMin", l: "Cobertura mínima", sufijo: "componentes", ayuda: "Mínimo de componentes del paquete (0–5)." },
          ])}
          {grupo("Taller, técnico y logística", [
            { k: "horasTecnicoPM", l: "Horas técnico PM", sufijo: "h" }, { k: "horasCorrectivo", l: "Horas correctivo", sufijo: "h" },
            { k: "camionetaTallerMes", l: "Camioneta taller", sufijo: "COP/mes" }, { k: "precioHoraTecnicoTercero", l: "Técnico tercero por hora", sufijo: "COP/h" },
            { k: "precioRutinaTercero", l: "Rutina tercero", sufijo: "COP" }, { k: "llantasPctAnual", l: "Llantas · porcentaje anual", step: 0.001 },
            { k: "seguroAdminPctAnual", l: "Seguro / administración · anual", step: 0.001 }, { k: "velKmh", l: "Velocidad promedio", sufijo: "km/h" },
            { k: "tViaje", l: "Toneladas por viaje", sufijo: "t" }, { k: "tCargaDescarga", l: "Tiempo de carga y descarga", sufijo: "h" },
          ])}
        </div>
        <aside className="space-y-4 xl:sticky xl:top-6">
          <Seccion titulo="Vistas del periodo"><p className="text-xs text-muted-foreground">Referencia: costo total estimado del modelo.</p>
            <div className="mt-4 space-y-4">{refs.map(r => <div key={r.l} className="border-b border-dashed border-border pb-3 last:border-0 last:pb-0"><div className="placa text-muted-foreground">{r.l}</div><div className="num mt-1 text-2xl font-semibold">{mm(resultado.total.costo / r.n)}<span className="ml-1 text-xs font-normal">MM COP</span></div><div className="num mt-1 text-xs text-muted-foreground">{cop(resultado.total.costo / r.n)} COP · {t(r.n, 2)} día(s)</div></div>)}</div>
            <p className="mt-4 text-xs text-muted-foreground">Semana = {t(dias, 2)} / ({t(dias, 2)} / 7). La quincena es la mitad del periodo, no un mes calendario.</p>
          </Seccion>
          <Seccion titulo="Liberación de nómina"><div className="flex items-start justify-between gap-3"><p className="text-sm">Autorizar liberación de operadores con soporte y aprobación.</p><Switch checked={p.liberarNominaOperadores === true} onCheckedChange={liberar} /></div><p className="mt-3 text-xs text-muted-foreground">Por defecto, la nómina propia permanece pagada aunque el operador sea tercero. Esta autorización solo libera los costos que el motor identifica como propios.</p></Seccion>
        </aside>
      </div>
    </div>
  );
}
