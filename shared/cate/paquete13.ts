/**
 * Costo directo de una clase en un frente, en COP por periodo.
 * Las horas y toneladas corresponden a toda la clase, no a cada unidad.
 * La tarifa de propiedad es una cuota de posesión. No se agrega depreciación,
 * capital ni intereses de nuevo. La rotación de personas se estima aguas arriba.
 * Los costes por hora de PM propio son reservas de repuestos y consumibles.
 * La mano de obra del taller interno se incorpora una sola vez en el frente.
 */
import { preventivos14 } from './ciclo14';
export function paquete13(p: any) {
  const e = p.equipo ?? {}, f = p.fila ?? {}, per = p.per ?? {};
  const nombres = ["", "Base propia", "Propio + operador por hora", "Propio + taller externo",
    "Propio administrado", "Alquiler integral", "Alquiler de máquina",
    "Alquiler + taller externo", "Alquiler + operador por hora", "Canon mensual",
    "Integral por tonelada"];
  const errores: string[] = [];
  const num = (x: unknown, campo: string, min = 0, max = Infinity): number => {
    if (typeof x === "number" && Number.isFinite(x) && x >= min && x <= max) return x;
    errores.push("Revisar " + campo);
    return 0;
  };
  const positivo = (x: unknown, campo: string) => num(x, campo, Number.MIN_VALUE);
  const numero = num(p.numero, "paquete P1 a P10", 1, 10);
  const unidades = num(f.unidades, "unidades");
  if (!Number.isInteger(unidades)) errores.push("Las unidades deben ser enteras");
  if (!Number.isInteger(numero)) errores.push("El paquete debe ser entero");
  const horas = num(f.horasMes, "horas de la clase");
  const horasUso=num(f.horasMotor??horas, "horas de horómetro");
  const toneladas = num(f.toneladas, "toneladas de la clase");
  if (unidades === 0 && (horas || toneladas)) errores.push("Hay actividad sin unidades");
  if (toneladas && !horas && numero !== 10) errores.push("Faltan horas de uso");
  const intervalo = positivo(p.intervalo ?? 250, "intervalo entre mantenimientos");
  const tipo = String(f.tipo ?? e.tipo ?? "");
  const vagon = /vag[oó]n/i.test(tipo);
  const motriz = unidades > 0 && !vagon;
  const propia = numero >= 1 && numero <= 4;
  const canon = numero === 9;
  const porT = numero === 10;
  const integral = numero === 5 || porT;
  const administra = numero === 4;
  const operadorEnCanon=canon && motriz && e.operadorEnCanon===1;
  const externo = motriz && (operadorEnCanon || integral || administra || numero === 2 || numero === 8);
  const tallerHora = numero === 3 || numero === 7;
  const contrataTaller = tallerHora || integral || administra || numero === 8;
  const retOp = num(p.retenido ?? 0, "fracción de nómina retenida", 0, 1);
  const retAct = num(p.tenencia ?? 0, "fracción de tenencia retenida", 0, 1);
  const tienePropiedad = unidades > 0 && (propia || retAct > 0);
  const valor = tienePropiedad ? num(e.valorEquipo, "valor de activo") : 0;
  const cuota = tienePropiedad ? unidades * positivo(e.costoPropioH, "cuota de propiedad por hora")
    * positivo(per.horasMesCanon, "horas de referencia de propiedad") : 0;
  const seguroBase = tienePropiedad ? unidades * valor *
    num(per.seguroAdminPctAnual ?? 0, "seguro anual", 0, 1) / 12 : 0;
  const seguro = propia ? seguroBase : 0;
  const tenenciaRetenida = propia ? 0 : retAct * (cuota + seguroBase);
  const maquina = !unidades ? 0 : propia ? cuota
    : canon ? unidades * positivo(e.canonMes, "canon mensual por unidad")
    : porT ? toneladas * positivo(e.precioOfertaT, "precio integral por tonelada")
    : horas * positivo(e.alquilerH, "precio de alquiler por hora");
  const nomina = motriz && (!externo || retOp > 0) ? positivo(p.operador, "nómina propia del periodo") : 0;
  const nominaRetenida = externo ? nomina * retOp : 0;
  const subcontratado = externo && !integral && !operadorEnCanon ? horas * positivo(p.horaExterna, "hora de operador externo") : 0;
  const operador = externo ? (administra ? 0 : subcontratado) : nomina;
  // Siempre se informa el consumo físico. Un contrato integral cubre el desembolso.
  const galones = motriz ? f.galonesCiclo!=null?num(f.galonesCiclo,"consumo de ruta"):horasUso * num(e.diarioGalH ?? (integral ? 0 : undefined), "galones por hora") : 0;
  const acpm = !integral && galones > 0 ? galones * positivo(e.precioGal, "precio de diésel") : 0;
  const combustible = administra ? 0 : acpm;
  const taller = (tallerHora || administra) && unidades ? horasUso * (e.horasTecnicasCalculadas===0?num(e.mttoTerceroH,"taller sin demanda"):positivo(e.mttoTerceroH, "taller externo por hora")) : 0;
  const preventivo = tallerHora ? taller : contrataTaller || !unidades ? 0 : horasUso * num(e.pmH, "preventivo por hora");
  const correctivo = contrataTaller || !unidades ? 0 : horasUso * num(e.correctivoH, "correctivo por hora");
  // P4 es un único pago de administración, aparte de la posesión y las llantas del activo.
  const detalleAdministracion = administra ? { operador: subcontratado, combustible: acpm, taller }
    : { operador: 0, combustible: 0, taller: 0 };
  const administracion = administra ? subcontratado + acpm + taller : 0;
  const llantas = propia && unidades ? horas * valor * num(e.llantasPct ?? per.llantasPctAnual ?? 0, "llantas anuales", 0, 1) / (365 * 24) : 0;
  // Solo importes adicionales que el usuario haya declarado fuera de la oferta.
  const patioFijo=vagon?num(f.recargosTren?.fijo??0,'apoyo de patio'):0;
  const patioVariable=vagon?num(f.recargosTren?.variable??0,'maniobra y peajes'):0;
  const otros = seguro + llantas + administracion + patioFijo + patioVariable;
  const fijo = patioFijo + (propia || canon ? maquina : 0) + seguro + nominaRetenida + tenenciaRetenida + (externo ? 0 : operador);
  const variable = patioVariable + (propia || canon ? 0 : maquina) + (externo ? operador : 0)
    + combustible + preventivo + correctivo + llantas + administracion;
  const total = fijo + variable;
  if (!Number.isFinite(total)) errores.push("Costo fuera de rango");

  // En ausencia de horómetros distintos se reparte la carga por igual. Los eventos
  // se cuentan por unidad. La reserva por hora no se suma al importe del evento.
  const lectura = num(p.horometro ?? 0, "horómetro inicial");
  const {promedio:horasUnidad,unidad:eventosUnidad,total:eventos}=preventivos14({...f,unidades,horasMes:horas,horasMotor:horasUso},lectura,intervalo);
  const horasTecnico = contrataTaller || !unidades ? 0
    : e.horasTecnicasCalculadas!=null?num(e.horasTecnicasCalculadas,"demanda del taller")
    : (eventos * intervalo * num(per.horasTecnicoPM ?? 8, "horas de PM por mil horas")
      + horasUso * num(per.horasCorrectivo ?? 10, "horas de correctivo por mil horas")) / 1000;
  return {
    numero, patioFijo, patioVariable, nombre: nombres[numero] ?? "Revisar paquete",
    cobertura: operadorEnCanon ? 3 : [0,1,2,2,4,5,2,3,4,2,5][numero] ?? 0,
    maquina, operador, combustible, preventivo, correctivo, otros, nominaRetenida,
    tenenciaRetenida, fijo, variable, total, galones, eventos, horasTecnico,
    externo, operadorEnCanon, contrataTaller, valido: errores.length === 0, alertas: errores, seguro,
    llantas, administracion, detalleAdministracion, eventosUnidad, horasUnidad,
    copH: horas > 0 ? total / horas : null, copT: toneladas > 0 ? total / toneladas : null,
    costoUnidad: unidades ? total / unidades : 0,
    consumoIncluido: integral || administra,
  };
}
