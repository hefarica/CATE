// Adaptador de persistencia CATE V14. Sólo recibe la identidad resuelta por el servidor.
// Una cuenta mantiene sus espacios de trabajo, el último seleccionado y el borrador.
// Todos los bloques de una edición, incluido el puntero de revisión, se confirman en una transacción.
const limite = 12 * 1024 * 1024;
const headers = {'Cache-Control':'private, no-store', 'X-Content-Type-Options':'nosniff'};
const respuesta = (status,obj) => Response.json(obj,{status,headers});
const error = (status,mensaje) => respuesta(status,{error:mensaje});
const tablas = ['Periodo','Ingenios','Frentes','Rutas','Equipos','Apoyos','Entrada','Jornadas','Bitacora','Servicios','Costos','Caja'];
function validar(s) {
 if(!Array.isArray(s?.spaces)||s.spaces.length<1||s.spaces.length>200 ||
   !Number.isInteger(s.index)||!s.spaces[s.index]|| (s.draft!=null && (!s.draft.entrada||typeof s.draft.entrada!=='object')))return false;
 return s.spaces.every(w=>typeof w?.name==='string' && w.name.trim() && w.name.length<=500 &&
   w.z?.Periodo?.length===1 && tablas.every(t=>Array.isArray(w.z[t]) && w.z[t].every(p=>p&&typeof p==='object'&&!Array.isArray(p))) &&
   Array.isArray(w.hist) && w.approved && typeof w.approved==='object');
}
function trocear(txt) {
 // Límite de fila en D1. Evitar separar pares UTF-16.
 const a=[];
 for(let desde=0;desde<txt.length;){
  let fin=Math.min(txt.length,desde+190000);
  if(fin<txt.length && /[\uD800-\uDBFF]/.test(txt[fin-1])) fin--;
  a.push(txt.slice(desde,fin));desde=fin;
 }
 return a;
}
function sinPrototipos(k,v){
 if(k==='__proto__'||k==='prototype'||k==='constructor')throw Error('Clave reservada');
 return v;
}
export async function atender(req,db,cuenta){
 if(!cuenta)return error(401,'Iniciá sesión para usar CATE.');
 if(!db)return error(503,'El almacenamiento no está disponible.');
 const sql=(q,...val)=>db.prepare(q).bind(...val);
 try {
 if(req.method==='GET'){
   const {results}=await sql('SELECT c.revision,c.actualizado,b.contenido FROM cate_cuentas c LEFT JOIN cate_bloques b ON c.cuenta=b.cuenta AND c.lote=b.lote WHERE c.cuenta=? ORDER BY b.posicion',cuenta).all();
   if(!results.length)return respuesta(200,{revision:0,estado:null});
   const estado=JSON.parse(results.map(r=>r.contenido).join(''),sinPrototipos);
   if(!validar(estado))throw Error('Revisión incompleta');
   return respuesta(200,{revision:results[0].revision,actualizado:results[0].actualizado,estado});
 }
 if(req.method!=='PUT')return error(405,'Método no admitido.');
 if(req.headers.get('x-cate-app')!=='14'|| !/^application\/json\b/i.test(req.headers.get('content-type')||'') ||
   req.headers.get('sec-fetch-site')==='cross-site' || (req.headers.get('origin') && req.headers.get('origin')!==new URL(req.url).origin))return error(403,'Origen no permitido.');
 const grande=()=>error(413,'El conjunto excede 12 MB. Descargá un respaldo y archivá espacios anteriores.');
 if(Number(req.headers.get('content-length'))>limite)return grande();
 let entrada;
 try {const bytes=await req.arrayBuffer();if(bytes.byteLength>limite)return grande();
 entrada=JSON.parse(new TextDecoder().decode(bytes),sinPrototipos);} catch{return error(400,'Se requiere JSON válido.');}
 const {estado,revision}=entrada||{};
 if(!validar(estado)||!Number.isSafeInteger(revision)||revision<0)return error(422,'Revisá la estructura de los espacios de trabajo.');
 const lote=crypto.randomUUID(), fecha=new Date().toISOString();
 const filas=estado.spaces.reduce((n,w)=>n+tablas.slice(6).reduce((a,t)=>a+w.z[t].length,0),0);
 const params=[lote,fecha,estado.spaces.length,filas,cuenta];
 const cabecera=revision===0?
   sql('INSERT OR IGNORE INTO cate_cuentas(lote,actualizado,proyectos,registros,cuenta,revision) VALUES(?,?,?,?,?,1)',...params):
   sql('UPDATE cate_cuentas SET lote=?, actualizado=?, proyectos=?, registros=?, revision=revision+1 WHERE cuenta=? AND revision=?',...params,revision);
 // Si pierde la comparación de revisión, ninguna sentencia de este lote modifica la otra edición.
 const cond='EXISTS(SELECT 1 FROM cate_cuentas WHERE cuenta=? AND lote=?)';
 const acciones=[cabecera,sql('DELETE FROM cate_bloques WHERE cuenta=? AND '+cond,cuenta,cuenta,lote)];
 for(const [i,t] of trocear(JSON.stringify(estado)).entries()){
  acciones.push(sql('INSERT INTO cate_bloques(cuenta,lote,posicion,contenido) SELECT ?,?,?,? WHERE '+cond,cuenta,lote,i,t,cuenta,lote));
 }
 const res=await db.batch(acciones);
 if(!res[0].meta.changes)return error(409,'Otra sesión guardó cambios. Descargá tu copia antes de recargar.');
 return respuesta(200,{revision:revision+1,actualizado:fecha,proyectos:params[2],registros:filas});
 } catch {return error(503,'No se pudo completar la operación en la base de datos. Reintentá sin cerrar la página.');}
}
