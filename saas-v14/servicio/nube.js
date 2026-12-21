// Este código se inserta en el cierre del cliente V14. El estado real sólo se carga de la API.
const avisoNube=document.getElementById('nube');
const accionesNube=document.getElementById('accionesNube');
let versionNube=sesionCATE.revision, borrador=sesionCATE.estado?.draft||null;
let ocupadoNube=false, pendienteNube=false, conflictoNube=false, esperaNube;
let ultimaNube=JSON.stringify(sesionCATE.estado);
function mensajeNube(s,t='ok'){
 avisoNube.textContent=s;
 avisoNube.dataset.modo=t;
 accionesNube.hidden=t!=='error';
 document.getElementById('reintento').hidden=conflictoNube;
}
function normalNube(){
 mensajeNube(versionNube?'Guardado · revisión '+versionNube:'Cuenta conectada');
}
function textoNube(){return JSON.stringify({spaces,index,draft:borrador})}
function persist(){
 ajustarJornales13(data());
 if(conflictoNube)return;
 if(!ocupadoNube&&textoNube()===ultimaNube)return;
 pendienteNube=true;
 mensajeNube('Guardando…','espera');
 clearTimeout(esperaNube);
 esperaNube=setTimeout(enviarNube,400);
}
async function enviarNube(){
 if(ocupadoNube||conflictoNube||!pendienteNube)return;
 ocupadoNube=true;
 try{
  while(pendienteNube){
   pendienteNube=false;
   const texto=textoNube();
   if(ultimaNube===texto)continue;
   const res=await fetch('/api/estado',{method:'PUT',cache:'no-store',headers:{'Content-Type':'application/json','X-Cate-App':'14'},signal:AbortSignal.timeout(30000),body:'{"revision":'+versionNube+',"estado":'+texto+'}'});
   const r=await res.json();
   if(!res.ok){conflictoNube=res.status===409;throw new Error(r.error||'Reintentá la sincronización.');}
   if(r.revision!==versionNube+1)throw Error('La base no confirmó el guardado.');
   versionNube=r.revision;ultimaNube=texto;
  }
  memory=false;normalNube();
 }catch(e){
  pendienteNube=true;memory=true;
  clearTimeout(esperaNube);
  mensajeNube('Sin guardar. '+(e instanceof TypeError?'Comprobá tu red.':e.message),'error');
 }finally{ocupadoNube=false;}
}
document.getElementById('reintento').onclick=()=>enviarNube();
document.getElementById('recargar').onclick=()=>location.reload();
document.getElementById('exportarNube').onclick=()=>download(new Blob([textoNube()],{type:'application/json'}),'CATE-V14-Mis-espacios.json');
window.addEventListener('beforeunload',event=>{if(ocupadoNube||pendienteNube||conflictoNube){event.preventDefault();event.returnValue='';}});
window.addEventListener('online',enviarNube);
document.addEventListener('visibilitychange',()=>{if(document.hidden)enviarNube();});
document.getElementById('retirar').onclick=()=>{
 if(!confirm('¿Retirar el espacio «'+space().name+'» y sus registros de la cuenta? Antes podés guardar una copia con Respaldo.'))return;
 spaces.splice(index,1);
 if(!spaces.length)spaces.push(vacioNube());
 switchTo(0);draw();persist();
 if(spaces[0].inicial)abrir13(false);
};
function vacioNube(){return {...state('Nuevo espacio',fresh()),inicial:true}}
function proponerNube(entrada,extra,guardados){
 if(!entrada||typeof entrada!=='object')return;
 borrador=clone({entrada,extra,guardados});
 persist();
}
normalNube();
