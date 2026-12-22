// Entrada local de construcción. La fuente canónica se genera desde los módulos del repositorio CATE.
import {readFileSync as read,writeFileSync as put,existsSync,mkdirSync,rmSync,readdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
import {Script} from 'node:vm'
import {createHash} from 'node:crypto'
const destino=resolve('work/CATE-CRM-V14.html')
if(!process.argv[2]){
 mkdirSync('work',{recursive:true})
 if(!existsSync('../shared/cate/casos14.ts'))execFileSync(process.execPath,['--import','./tests/resolver.mjs','scripts/referencias-v14.mjs',resolve('work/casos')],{cwd:'..',stdio:'inherit'})
 execFileSync(process.execPath,['scripts/portable.mjs','scripts/CATE-CRM-V12.html',destino],{cwd:'..',stdio:'inherit'})
}
let html=read(process.argv[2]||destino,'utf8').replaceAll('\r\n','\n');
let [shell,code]=html.split('<script>');
code=code.split('</script>')[0];
function ed(a,b){
 const before=code;
 code=code.replace(a,()=>b);
 if(code===before)throw new Error('Anclaje ausente '+a.toString().slice(0,60));
}
ed(/const KEY='cate-piloto-v14.0',clone=/,'const clone=');
ed(/try\{let cached=JSON.parse\(localStorage[^\n]+\nif\(!spaces.length\)[^\n]+/,read('servicio/nube.js','utf8')+'\nspaces=sesionCATE.estado?.spaces||[vacioNube()];index=sesionCATE.estado?.index||0;');
ed(/function persist\(\)\{ajustarJornales13\(data\(\)\);try\{localStorage[^\n]+/,'');
ed("(data().origen||'Maestra')+' · edición local'", "(data().origen||'Maestra')+' · V14'");
ed("Versión guardada en esta sesión. Descargá el respaldo para llevarla a otro equipo.","Versión agregada. Verificá el estado de guardado en el menú lateral.");
ed("Diseño V13 · simulación clásica independiente","Diseño · simulador de ejecución");
ed(/Para operación multiusuario, migrá[^<]+/,"Usá el selector de espacio para separar contratistas y periodos. Se guarda una revisión por cuenta. Ante cambios simultáneos, descargá tu copia y recargá la versión más reciente antes de continuar.");
ed("Diseño guardado · V13","Diseño guardado · V14");
ed(/Este piloto local funciona[^<]+/,'Los espacios y el borrador se guardan en la base de tu cuenta. Esperá la confirmación de guardado antes de cerrar. El respaldo JSON permite trasladar un proyecto desde la versión de escritorio. Las tarifas y los jornales sugeridos son supuestos de simulación. Confirmá las condiciones con el proveedor.');
ed("function start(s){spaces.push(s);switchTo(spaces.length-1)}","function start(s){if(spaces.length===1&&spaces[0].inicial&&!spaces[0].z.Frentes.length&&!spaces[0].z.Ingenios.length&&!spaces[0].z.Equipos.length&&!exec.some(k=>spaces[0].z[k].length))spaces=[];spaces.push(s);switchTo(spaces.length-1)}");
ed('const entrada=reabrir?clone(data().proyecto13.entrada):undefined;','const entrada=reabrir?clone(data().proyecto13.entrada):clone(borrador?.entrada||{meta:.08});')
ed('extra:reabrir?data().proyecto13.datos14?.extra:{},','extra:reabrir?data().proyecto13.datos14?.extra:borrador?.extra||{},\n  recordar:proponerNube,')
ed('datos14?.guardados||[]}:undefined,','datos14?.guardados||[]}:{guardados:borrador?.guardados||[]},')
ed('cambios(extra,guardados){','cambios(extra,guardados,actual){ if(!reabrir||borrador||JSON.stringify(actual)!==JSON.stringify(original.z.proyecto13?.entrada)){proponerNube(actual||entrada,extra,guardados);return;}')
ed('api.cambios?.(extra, guardados);','api.cambios?.(extra, guardados,e);')
ed("        q = null;\n        $('result')", "        api.recordar?.(e,extra,guardados);\n        q = null;\n        $('result')")
ed('        e = plan.entrada;', '        e = plan.entrada;\n        if(scroll&&!listo)api.recordar?.(e,extra,guardados);')
ed('if(original!==space()||lugar?.original!==space())', "if(conflictoNube)throw Error('Hay cambios en otra pestaña. Recargá la revisión más reciente antes de sobrescribir.');if(original!==space()||lugar?.original!==space())")
ed('original=space();reabrir=true;', 'original=space();reabrir=true;borrador=null;')
ed("if(!memory)say('Diseño actualizado.", "if(!memory)say('Proyecto recalculado. Verificá la confirmación del guardado lateral.")
ed("draw();\nabrir13(!!data().proyecto13?.entrada);","draw();\nif(borrador||space().inicial)abrir13(false);")
ed("$('nuevo13').onclick=()=>abrir13(false);", "$('nuevo13').onclick=()=>abrir13(false);\n$('reiniciar').onclick=()=>{if(!borrador||confirm('¿Descartar únicamente el borrador y empezar otro diseño? Los proyectos creados se conservan.')){borrador=null;abrir13(false);persist();}};")
ed("if(op==='add')newRow(k);","if(op==='add')newRow(k);\n if(['add','rename','save','adopt'].includes(op))delete s.inicial;")
ed('const old=item[col];item[col]=v;','delete space().inicial;const old=item[col];item[col]=v;')
ed("const s=/\\.json$/i.test(file.name)?readBackup(JSON.parse(await file.text())):state(file.name,importar(await leerLibro(await file.arrayBuffer())));",`let s;
 if(/\\.json$/i.test(file.name)){
  const o=JSON.parse(await file.text());
  if(Array.isArray(o.spaces)&&o.formato==="CATE-NUBE-14"){
    const importarTodos=o.spaces.map(readBackup);
    if(!importarTodos.length)throw Error("Faltan espacios.");
    for(const uno of importarTodos)start(uno);
    if(!borrador&&o.draft)borrador=o.draft;
    persist();draw();return;
  }
  s=readBackup(o);
 }else s=state(file.name,importar(await leerLibro(await file.arrayBuffer())));`)
ed("JSON.stringify({spaces,index,draft:borrador})","JSON.stringify({formato:'CATE-NUBE-14',spaces,index,draft:borrador})")
if(code.includes('localStorage'))throw Error('Persistencia local residual')
const js='"use strict";\nfunction iniciarCATE(sesionCATE){\n'+code+'\n}\n'+read('servicio/inicio.js','utf8');
new Script(js);
const script='cate-'+createHash('sha256').update(js).digest('hex').slice(0,16)+'.js'
for (const a of readdirSync('public')) if (/^cate-[a-f0-9]{16}\.js$/.test(a) && a!==script) rmSync('public/'+a);
put('public/'+script,js);
shell=shell.replace("script-src 'unsafe-inline';","script-src 'self'; connect-src 'self';").replace('img-src data:','img-src data: \'self\'')
.replace('</style>',read('servicio/estilo.css','utf8')+'</style><link rel="icon" href="/favicon.svg">')
.replace('<body>',`<body><div id="conexionInicial"><div><strong>CATE · 14</strong><p id="estadoInicial">Abriendo tu espacio de cosecha…</p><a id="iniciarSesion" hidden target="_top" href="/signin-with-chatgpt?return_to=/">Ingresar con ChatGPT</a><a id="recuperarSesion" hidden href="/">Volver a intentar</a></div></div>`)
.replace('<label for="ws">',`<div id="conectado"><div id="nube" role="status">Conectando…</div><div id="accionesNube" hidden><button id="reintento">Reintentar</button><button id="exportarNube">Guardar copia</button><button id="recargar">Recargar</button></div></div><label for="ws">`)

.replace('Edición local. Respaldá los datos antes de cerrar la sesión.',`<button class="nav" id="reiniciar">Limpiar borrador</button><button id="retirar">Retirar espacio</button><br><a target="_top" href="/signout-with-chatgpt?return_to=/">Cerrar sesión</a>`)
+ '<script src="/'+script+'"></script></body></html>';
put('app/pantalla.ts','export default '+JSON.stringify(shell)+';\n');
console.log('CATE V14 listo para servir',script);
