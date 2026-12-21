import type { ModoMaquina, ModoMtto, ModoOperador } from "./types";

export interface PaqueteDef {
  id: string;
  nombre: string;
  corto: string;
  maquina: ModoMaquina;
  operador: ModoOperador;
  mtto: ModoMtto;
  dieselIncluido: boolean;
  descripcion: string;
}

/** Paquetes de contratación (máquina × operador × mantenimiento) del modelo V9–V11. */
export const PAQUETES: PaqueteDef[] = [
  { id: "P1", nombre: "P1 Base propio", corto: "Base propio", maquina: "Propio", operador: "Propio", mtto: "Propio", dieselIncluido: false,
    descripcion: "Máquina, operador y taller propios. El contratista asume nómina, mantenimiento y diésel." },
  { id: "P2", nombre: "P2 Propio + operador tercero por hora", corto: "Propio + op. hora", maquina: "Propio", operador: "Tercero hora", mtto: "Propio", dieselIncluido: false,
    descripcion: "Máquina propia, operador subcontratado por hora (recargo sobre costo propio) y taller propio." },
  { id: "P3", nombre: "P3 Propio + taller tercero por rutina", corto: "Propio + taller", maquina: "Propio", operador: "Propio", mtto: "Tercero rutina", dieselIncluido: false,
    descripcion: "Máquina y operador propios; mantenimiento preventivo y correctivo por rutina contratado." },
  { id: "P4", nombre: "P4 Propio administrado por tercero (todo incluido)", corto: "Propio adm. tercero", maquina: "Propio", operador: "Tercero incluido", mtto: "Tercero alquilante", dieselIncluido: true,
    descripcion: "Activo propio, un tercero lo opera y mantiene; se paga todo incluido y se libera la nómina de operadores." },
  { id: "P5", nombre: "P5 Alquiler todo incluido (máquina+operador+mtto)", corto: "Alquiler todo incl.", maquina: "Alquiler", operador: "Tercero incluido", mtto: "Tercero alquilante", dieselIncluido: true,
    descripcion: "Equipo, operador, mantenimiento y diésel en la tarifa de alquiler por hora." },
  { id: "P6", nombre: "P6 Alquiler + operador propio + mtto propio", corto: "Alquiler + propio", maquina: "Alquiler", operador: "Propio", mtto: "Propio", dieselIncluido: false,
    descripcion: "Se alquila solo la máquina; operador, taller y diésel los pone el contratista." },
  { id: "P7", nombre: "P7 Alquiler + operador propio + taller tercero", corto: "Alquiler + taller", maquina: "Alquiler", operador: "Propio", mtto: "Tercero rutina", dieselIncluido: false,
    descripcion: "Máquina alquilada, operador propio y mantenimiento por rutina contratado." },
  { id: "P8", nombre: "P8 Alquiler + operador por hora + mtto del alquilante", corto: "Alquiler + op. hora", maquina: "Alquiler", operador: "Tercero hora", mtto: "Tercero alquilante", dieselIncluido: false,
    descripcion: "Máquina alquilada con taller del alquilante; el operador se contrata por hora." },
  { id: "P9", nombre: "P9 Canon mensual + operador y mtto propios", corto: "Canon + propio", maquina: "Canon", operador: "Propio", mtto: "Propio", dieselIncluido: false,
    descripcion: "Canon mensual fijo por la máquina; operador, taller y diésel propios." },
  { id: "P10", nombre: "P10 Pago por tonelada (todo incluido)", corto: "Pago por t", maquina: "Pago por t", operador: "Tercero incluido", mtto: "Tercero alquilante", dieselIncluido: true,
    descripcion: "Se paga un precio fijo por tonelada movida, con todo incluido; el riesgo de rendimiento lo asume el tercero." },
];

export const paqueteById = (id: string): PaqueteDef => PAQUETES.find(p => p.id === id) ?? PAQUETES[0];

/** Número de componentes cubiertos por el paquete (máquina, operador, mtto, llantas, diésel). */
export function coberturaPaquete(p: PaqueteDef): number {
  let n = 1; // máquina
  if (p.operador !== "Propio") n += 1; // operador cubierto
  if (p.mtto !== "Propio") n += 1; // mantenimiento cubierto
  if (p.dieselIncluido) n += 1;
  if (p.maquina !== "Propio") n += 1; // llantas/repuestos incluidos
  return Math.min(n, 5);
}
