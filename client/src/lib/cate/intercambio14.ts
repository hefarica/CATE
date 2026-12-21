import type { ModeloInput } from "@shared/cate/types";
import { modeloBase } from "@shared/cate/seed";
export async function plantilla14(m:ModeloInput) {
 const {descargarPlantillaExcel}=await import("./excel");
 descargarPlantillaExcel(m);
}
export async function importar14(file:File) {
 const {leerLibroExcel,parseImportacionExcel}=await import("./excel");
 const libro=leerLibroExcel(await file.arrayBuffer());
 for(const key of ["Periodo","Frentes","Ingenios","Distancias","Cargos","Equipos","Mix"])
  if(!libro.Sheets[key])throw Error("Falta la hoja "+key+" en la maestra CRM.");
 const base=modeloBase();
 const x=parseImportacionExcel(libro,{...base,frentes:[],cargos:[],ingenios:[],equipos:[],distancias:[],mix:[]});
 if(x.errores.length)throw Error(x.errores.slice(0,4).map(e=>e.hoja+" "+e.fila+" · "+e.mensaje).join(" / "));
 if(!x.modelo.frentes.length)throw Error("Faltan los frentes en la maestra.");
 return {nombre:file.name,modelo:x.modelo,tablas:x.tablas,avisos:x.advertencias};
}
