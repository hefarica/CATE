async function conectarCATE(){
 const carga=document.getElementById('conexionInicial');
 try{
  const r=await fetch('/api/estado',{cache:'no-store',signal:AbortSignal.timeout(25000)});
  if(r.status===401){document.getElementById('estadoInicial').textContent='Ingresá con la cuenta que tiene acceso a esta operación.';document.getElementById('iniciarSesion').hidden=false;return;}
  const sesionCATE=await r.json();
  if(!r.ok||!Number.isInteger(sesionCATE.revision))throw Error(sesionCATE.error||'Respuesta inválida.');
  iniciarCATE(sesionCATE);
  carga.remove();
 }catch(e){
   console.error('No se pudo iniciar CATE',e?.name);
   document.getElementById('estadoInicial').textContent='No pudimos abrir el espacio. Tus datos guardados siguen en la base. Comprobá la conexión e intentá de nuevo.';
   document.getElementById('recuperarSesion').hidden=false;
 }
}
conectarCATE();
