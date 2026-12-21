import { useEffect, useRef, useState } from "react";
import { useModelo } from "@/contexts/ModeloContext";
import { trpc } from "@/lib/trpc";
import { montar14 } from "@shared/cate/interfaz14";
import { calcular13 } from "@shared/cate/diseno13";
import { excel } from "./Proyecto13";
import { importar14, plantilla14 } from "@/lib/cate/intercambio14";

function anexos(id:number){
 const datos:Record<string,unknown>={};
 for(const [k,key] of Object.entries({ofertas:"ofertas."+id,campo:"campo."+id,cruces:"guardavias."+id+".cruces",jornales:"guardavias."+id+".jornales"})){
  try{const raw=localStorage.getItem("cate.plan."+key);if(raw)datos[k]=JSON.parse(raw);}catch{ /* El servidor no depende del almacenamiento local. */ }
 }
 return datos;
}
export default function Centro14(){
 const {workspaceId,nombreWs,capitalInicial,modelo,setModelo,loading}=useModelo();
 const el=useRef<HTMLDivElement>(null),[error,setError]=useState("");
 const id=workspaceId??0,args={workspaceId:id},opts={enabled:!!id};
 const registros=trpc.cate.registros.list.useQuery(args,opts);
 const horas=trpc.cate.horas.list.useQuery(args,opts);
 const facturas=trpc.cate.facturas.list.useQuery(args,opts);
 const gastos=trpc.cate.gastos.list.useQuery(args,opts);
 const pagos=trpc.cate.pagos.list.useQuery(args,opts);
 const escenarios=trpc.cate.escenarios.list.useQuery(args,opts);
 const queries=[registros,horas,facturas,gastos,pagos,escenarios];
 const pending=loading||queries.some(q=>q.isLoading),fallo=queries.some(q=>q.isError);
 const ref=useRef(modelo);
 ref.current=modelo;
 useEffect(()=>{
  if(pending||fallo||!id||!el.current)return;
  try{
   setError("");
   const m=ref.current;
   const q=m.proyecto13?.entrada?calcular13(m.proyecto13.entrada):null;
   const datos=m.proyecto13?.datos14 as {extra?:unknown;guardados?:unknown[]}|undefined;
   return montar14(el.current,q,{
    extra:datos?.extra,excel,plantilla:plantilla14,importar:importar14,
    grupo:"Ejecución CRM",
    operacion:{nombre:nombreWs,modelo:m,capitalInicial,escenarios:escenarios.data,
     guardados:datos?.guardados,adicionales:anexos(id),
     tablas:{registros:registros.data,horas:horas.data,facturas:facturas.data,gastos:gastos.data,pagos:pagos.data}},
    cambios:(extra:unknown,guardados:unknown[])=>setModelo(prev=>prev.proyecto13?
     {...prev,proyecto13:{...prev.proyecto13,datos14:structuredClone({extra,guardados})}}:prev)
   });
  }catch(e){setError(e instanceof Error?e.message:"Revisá la maestra del espacio.");}
 },[id,pending,fallo,nombreWs,capitalInicial,escenarios.data,registros.data,horas.data,facturas.data,gastos.data,pagos.data]);
 if(!id)return <p>Seleccioná un espacio para consultar los movimientos.</p>;
 if(fallo)return <p role="alert">No se pudo cargar la ejecución completa. Revisá tu conexión y actualizá la página.</p>;
 if(pending)return <p>Cargando los movimientos de {nombreWs}…</p>;
 return <div className="min-w-0">{error&&<p role="alert">{error}</p>}<div ref={el}/></div>;
}
