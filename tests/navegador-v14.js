(async function(){
 const checks=[], add=(ok,name)=>{if(!ok)throw Error(name);checks.push(name);document.body.setAttribute("data-check",JSON.stringify(checks))};
 const report=(s)=>{const el=document.createElement('pre');el.id='ensayo';el.textContent=JSON.stringify({s,checks});document.body.replaceChildren(el)};
 try {
 const gen=()=>document.getElementById('panel13').firstElementChild.shadowRoot;
 const hit=(r,s)=>{const x=r.querySelector(s);if(!x)throw Error('No existe '+s+' '+r.querySelector('#alerta')?.textContent);x.click()};
 const act=(r,k)=>hit(r,'[data-action="'+k+'"]');
 const go=k=>hit(gen(),'[data-do="'+k+'"]');
 const view=()=>gen().getElementById('centro').shadowRoot;
 const pause=()=>new Promise(r=>setTimeout(r,55));
 add(!!gen()?.querySelector('.dark'),'inicio');go('ejemplo');go('centro');
 let d=view();
 add(d.querySelector('#caso').options.length===100,'99 manual');
 d.querySelector('#caso').value='T400-3x8-P5';d.querySelector('#caso').onchange();act(d,'dT400-3x8-P5');act(d,'h3');
 add(d.textContent.includes('Recogedores manuales')&&d.textContent.includes('operador de la alzadora'),'C2 C16');
 act(d,'save');await pause();add(!!d.querySelector('[data-action=v0]'),'guardar diseño');
 act(d,'g1');let nom=d.querySelector('[data-col="10"]');nom.value='Prueba local';nom.dispatchEvent(new Event('change',{bubbles:true}));await pause();
 add(d.querySelector('[data-col="10"]').value==='Prueba local','plaza');
 let libro=null;download=(blob,name)=>{libro={blob,name}};
 act(d,'exportar');await pause();add(libro?.blob?.size>150000,'Excel '+(libro?.blob?.size||d.querySelector('#msg').textContent));
 let x=await leerLibro(await libro.blob.arrayBuffer());
 add(x.Simulaciones.length===100&&x.Plazas[1][10]==='Prueba local'&&x['Casos Miranda y Caloto'].length===25,'lectura Excel '+Object.keys(x).length);
 act(d,'templateq');await pause(); const proyectado=await leerLibro(await libro.blob.arrayBuffer());
 const regreso=cate13.xlsx.parseImportacionExcel({Sheets:proyectado},{...cate13.base(),frentes:[],cargos:[],ingenios:[],distancias:[],equipos:[],mix:[]});
 add(regreso.modelo.proyecto13.datos14.extra.plazas[Object.keys(regreso.modelo.proyecto13.datos14.extra.plazas)[0]].nombre==='Prueba local','identidad reimportada');
 act(d,'template');await pause();const book=await leerLibro(await libro.blob.arrayBuffer());
 const cr=cate13.xlsx.parseImportacionExcel({Sheets:book},{...cate13.base(),frentes:[],cargos:[],ingenios:[],distancias:[],equipos:[],mix:[]});
 add(!cr.errores.length,'plantilla CRM '+JSON.stringify(cr.errores.slice(0,2)));
 const input=d.getElementById('maestra'),dataT=new DataTransfer();dataT.items.add(new File([libro.blob],'test.xlsx'));input.files=dataT.files;input.dispatchEvent(new Event('change',{bubbles:true}));for(let ii=0;ii<240&&d.querySelector('#hoja')?.value!=='Paquetes comparados';ii++)await pause();
 add(d.querySelector('#hoja').value==='Paquetes comparados','importar plantilla '+d.querySelector('#msg').textContent.slice(0,120));
 act(d,'close');go('ej24');go('centro');d=view();d.querySelector('#caso').value='T400-12x24-P5';d.querySelector('#caso').onchange();act(d,'dT400-12x24-P5');act(d,'h3');
 add(d.textContent.includes('150')&&!d.textContent.includes('Recogedores manuales'),'mecánico');
 act(d,'apply');go('guardar');await pause();
 add(!!data().proyecto13,'crear '+gen()?.getElementById('alerta')?.textContent);
 document.getElementById('datos14').click();d=view();
 add(!!d?.querySelector('#caso'),'reabrir');
 add(d.querySelector('.tabs').textContent.includes('Ejecución'),'operación'); const s=readBackup({formato:'CATE-14',entrada:data().proyecto13.entrada,operacion:{z:data()}});add(s.z.proyecto13.frentes[0].guardia.jornales===150,'restauración 24 h');report('OK');
 }catch(e){report(String(e.stack||e).slice(0,540))}
})();