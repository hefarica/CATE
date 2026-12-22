/**
 * Frontera de costos por labor a turno, volumen y rutas constantes.
 * Cada combinación sustituye simultáneamente las clases de esa labor.
 * El taller se redimensiona una sola vez para todo el frente. Su costo
 * se distribuye por horas técnicas solo para comparar las labores.
 */
export function seleccion13(f: any, meta: number, gg: number) {
  type Fila = {
    labor: string; paquetes: string; detalle: string; recogedores: number | null;
    costoLabor: number; costoFrente: number; tarifa: number | null;
    costoT: number | null; referencia: number; brecha: number | null;
    permitida: boolean; elegida: boolean; mejorLabor: boolean; mejorFrente: boolean;
  };
  const filas: Fila[] = [];
  const activas = f.labores.filter((l: any) => l.activa);
  const personal = activas.reduce((s: number, l: any) => s + l.personal + (l.servicio ?? 0) + (l.rutaPersonal ?? 0) + (l.administracionPlanta ?? 0), 0);
  const recBase = f.personal.find((p: any) => p.cargoId === 'C16')?.costo ?? 0;
  const corto = (tipo: string) => tipo === 'Vagón cañero' ? 'Vagón' : tipo;
  const resumen = (r: any) => {
    const nombre = corto(r.tipo) + ' · ' + r.maquina;
    return r.tipo === 'Vagón cañero'
      ? nombre + ', taller ' + r.taller + ', sin operador ni diésel'
      : nombre + (r.tipo === 'Alzadora' ? ', 1 alzador por máquina y turno · ' : ', operador ') + r.operador + ', taller ' + r.taller + ', diésel ' + r.diesel;
  };
  const ganadora = (a: Fila, b: Fila, clave: 'costoLabor' | 'costoFrente') => {
    const delta = a[clave] - b[clave];
    return Math.abs(delta) > 1e-6 ? delta : Number(b.elegida) - Number(a.elegida);
  };
  for (const l of activas) {
    const bloque: Fila[] = [];
    const clases = f.equipos.filter((e: any) => e.labor === l.labor)
      .sort((a: any, b: any) => Number(a.tipo === 'Vagón cañero') - Number(b.tipo === 'Vagón cañero'));
    const otras = f.equipos.filter((e: any) => e.labor !== l.labor);
    const hhOtras = otras.reduce((s: number, e: any) => s + e.paq.horasTecnico, 0);
    const costoOtras = otras.reduce((s: number, e: any) => s + e.paq.total, 0);
    const opciones = clases.map((e: any) => {
      const alternativas = f.recomendacion.filter((r: any) => r.tipo === e.tipo);
      if (!alternativas.length) throw Error('Faltan propuestas de ' + e.tipo);
      return alternativas.map((r: any) => {
        const p = e.paquetes.find((q: any) => q.numero === r.numero);
        if (!p) throw Error('Falta P' + r.numero + ' de ' + e.tipo);
        return { r, p };
      });
    });
    const combinar = (lista: { r: any; p: any }[]) => {
      if (lista.length < clases.length) {
        for (const a of opciones[lista.length]) combinar([...lista, a]);
        return;
      }
      const alce = lista.find(a => a.r.tipo === 'Alzadora')?.r;
      const ajuste = alce ? alce.costoRec - recBase : 0;
      const hh = lista.reduce((s, a) => s + a.p.horasTecnico, 0);
      const totalHH = hhOtras + hh;
      const taller = f.candidatosTaller(totalHH, [...otras.map((v:any)=>v.paq),...lista.map(v=>v.p)]).total;
      const tallerLabor = totalHH ? taller * hh / totalHH : 0;
      const equipos = lista.reduce((s, a) => s + a.p.total, 0);
      const costoLabor = (l.personal + (l.servicio ?? 0) + (l.rutaPersonal ?? 0) + (l.administracionPlanta ?? 0) + ajuste + equipos + tallerLabor) * (1 + gg);
      const costoFrente = (personal + ajuste + costoOtras + equipos + taller) * (1 + gg);
      const costoT = f.toneladas > 0 ? costoLabor / f.toneladas : null;
      const tarifa = costoT === null ? null : Math.ceil(costoT / (1 - meta) * 100 - 1e-7) / 100;
      const elegida = lista.every(a => a.r.elegida);
      if (elegida && (Math.abs(costoLabor - l.costo) > .05 || Math.abs(costoFrente - f.costo) > .05))
        throw Error('No concilia la combinación completa de ' + l.labor);
      const corteros = !lista.length && f.personal.find((p: any) => p.cargoId === 'C5');
      const posiciones = corteros?.puestos ?? f.flota?.corteros ?? 0;
      bloque.push({
        labor: l.labor,
        paquetes: lista.length ? lista.map(a => corto(a.r.tipo) + ' P' + a.r.numero).join(' + ') : f.corteManual ? 'Corte contratado por tonelada' : 'Corteros manuales',
        detalle: lista.length ? lista.map(a => resumen(a.r)).join(' · ') + (alce?.recogedores ? ', recogedores ' + alce.vinculoRec : '') :
          f.corteManual ? posiciones + ' corteros estimados del contratista por día. Pago por tonelada, sin nómina propia de corteros.' :
          posiciones + ' corteros por jornada, ' + (corteros?.plantilla ?? 0) + ' en planta. Sin cosechadora.',
        recogedores: alce?.recogedores ?? null,
        costoLabor, costoFrente, tarifa, costoT, referencia: l.referencia,
        brecha: tarifa === null ? null : tarifa - l.referencia,
        permitida: lista.every(a => a.r.seleccionable), elegida, mejorLabor: false, mejorFrente: false,
      });
    };
    combinar([]);
    bloque.sort((a, b) => Number(b.permitida) - Number(a.permitida)
      || ganadora(a, b, 'costoLabor') || ganadora(a, b, 'costoFrente'));
    const permitidas = bloque.filter(a => a.permitida);
    if (permitidas.length) {
      permitidas[0].mejorLabor = true;
      permitidas.sort((a, b) => ganadora(a, b, 'costoFrente'))[0].mejorFrente = true;
    }
    filas.push(...bloque);
  }
  return filas;
}
