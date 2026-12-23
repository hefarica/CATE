import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,rmSync,mkdtempSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {execFileSync} from 'node:child_process';
const dir=mkdtempSync(join(tmpdir(),'cate14-')),out=join(dir,'CATE-CRM-V14.html');
execFileSync(process.execPath,['scripts/portable.mjs','scripts/CATE-CRM-V12.html',out]);
const html=readFileSync(out,'utf8');
const code=html.split('const cate13=(()=>{')[1].split('return Object.freeze({montar13:')[0].split('return Object.freeze({xlsx:')[0];
const mod=Function(code+'\nreturn modulos;')();
rmSync(dir,{recursive:true,force:true});
const {crearPlantillaExcel:plantilla,parseImportacionExcel:parse}=mod.excel14;
function revisar(m){
 const libro=plantilla(m);
 const {modelo,errores}=parse(libro,{periodo:mod.seed.modeloBase().periodo,frentes:[],cargos:[],equipos:[],distancias:[],ingenios:[],mix:[]});
 assert.deepEqual(errores,[]);
 assert.deepEqual(modelo.frentes.map(f=>f.turno),m.frentes.map(f=>f.turno));
 assert.equal(modelo.equipos.length,m.equipos.length);
 assert.equal(modelo.cargos.length,m.cargos.length);
 for(const c of m.cargos)for(const f of m.frentes)assert.equal(modelo.cargos.find(k=>k.id===c.id).personasPorFrente[f.id],c.personasPorFrente[f.id]||0);
 return modelo;
}
test('El HTML incorpora el motor original y el asistente',()=>{assert.ok(mod.interfaz14.montar14);assert.equal(mod.archivo14.comparar14()['Paquetes comparados'].length,41);});
test('Maestra CRM base · cabeceras y cargos',()=>revisar(mod.seed.modeloBase()));
test('Maestra CRM de 2 frentes · 12/24 y C16',()=>revisar(mod.puente13.aCRM13(mod.diseno13.calcular13({t:600,meta:.08,numero:2,modo:'Manual',turno:'12x24'}))));
test('Códigos de frentes personalizados en minúscula',()=>{const m=mod.seed.modeloBase();m.frentes[0].id='sur';for(const k of ['distancias','equipos'])for(const e of m[k])if(e.frenteId==='F1')e.frenteId='sur';m.cargos[0].personasPorFrente.sur=12;revisar(m);});
test('Excel maestro conserva el costo integral del diseño multicontrato',()=>{
 for(const modo of ['Manual','Mecanizado'])for(const turno of ['2x12','12x24','3x8']){
 const m=mod.puente13.aCRM13(mod.diseno13.calcular13({modo,turno,t:400,meta:.08,pago:'Tercero',guardas:3,minimo:3,paquete:5})),c=revisar(m);
 const x=mod.engine.evaluarModelo(m),y=mod.engine.evaluarModelo(c);
 assert.ok(Math.abs(y.total.costo-x.total.costo)<.01,modo+' '+turno+' '+x.total.costo+' '+y.total.costo);
 }
});

// Ejecutar la función de la propia página, incluido el enlace al motor de rutas.
// Nunca sustituir el cálculo de la simulación por el costo guardado.
const {fresh,simulate}=Function('cate13',html.slice(html.indexOf('const packs='),html.indexOf('const SEED='))+
  '\nreturn {fresh,simulate}')({transporteDiario13:mod.flota13.transporteDiario13,fletes14:mod.fletes14.fletes14});
const crear=datos=>mod.puente13.aLocal13(mod.diseno13.calcular13({meta:.08,...datos}),fresh());
const cerca=(a,b,detalle)=>assert.ok(Math.abs(a-b)<.00001,detalle+' · '+a+' vs '+b);
function conciliar(z){
  const sims=z.Frentes.map(f=>simulate(z,f));
  for(const s of sims){
    const d=z.proyecto13.frentes.find(x=>x.id===s.f.id);
    assert.equal(s.viajesDia,d.flota.viajes);
    assert.equal(s.viajesPeriodo,d.flota.viajes*s.days);
    cerca(s.horasRuta,d.rutas.reduce((t,r)=>t+r.horasMes,0),'Horas de transporte');
    cerca(s.t,d.toneladas,'Toneladas');
    for(const [campo,clave] of Object.entries({income:'ingreso',profit:'utilidad',cost:'costo',fixed:'fijo',variable:'variable'})){
      cerca(s[campo],d[clave],s.f.id+' · '+campo);
      assert.equal(Math.round(s[campo]),Math.round(d[clave]));
    }
    for(const l of d.labores){
      const b=s.table.find(x=>x.name===l.labor);
      cerca(b.cost,l.costo,l.labor);
      cerca(b.profit,l.utilidad,l.labor);
    }
  }
  cerca(sims.reduce((t,r)=>t+r.cost,0),z.proyecto13.costo,'Total del espacio');
  return sims;
}
test('Miranda 400 t por día · 12 viajes por día, 300 en 25 días, nunca 286',()=>{
  // Escenario histórico de tres cambios. Mantiene la misma base para detectar regresiones.
  const z=crear({t:400,turno:'3x8',cobroRuta:'Incluido',politicaRuta:'Comparar',modo:'Mecanizado',ingenio:'INCAUCA',municipios:['cauca-miranda'],dias:25,pagados:30});
  const [a]=conciliar(z);
  assert.equal(a.viajesDia,12);
  assert.equal(a.viajesPeriodo,300);
  cerca(a.horasRuta,300*(2*a.km/30+3.5),'Ciclo');
  assert.equal(Math.round(a.cost),525669057);
  const cam=a.details.find(x=>x.e.clase==='Tractomula');
  const ahorroFalso=(300-286)*a.cycle*cam.e.hora*1.06;
  assert.equal(Math.round(ahorroFalso),3608952);
  assert.equal(Math.round(a.cost-ahorroFalso),522060106);
  // Una tarifa editada sí debe generar diferencia.
  cam.e.hora+=1000;
  const b=simulate(z,z.Frentes[0]);
  cerca(b.cost-a.cost,1000*a.horasRuta*1.06,'Edición de tarifa');
  assert.equal(Math.round(z.proyecto13.costo),525669057);
});
test('P1 a P10, manual y mecanizado · taller, apoyos, ingresos, costos y utilidad al peso',()=>{
  for(const modo of ['Manual','Mecanizado'])for(let paquete=1;paquete<=10;paquete++){
    const [s]=conciliar(crear({t:400,modo,paquete,monitores:1}));
    assert.equal(s.movilidad,[1,2,6,9].includes(paquete)?3500000:0);
  }
});
test('Tres frentes simultáneos y dos recorridos, cada uno cierra su propio día',()=>{
  const municipios=['cauca-miranda','cauca-corinto'];
  const z=crear({numero:3,t:1300,municipios,km:{[municipios[0]]:15,[municipios[1]]:63},
    pesos:{[municipios[0]]:3,[municipios[1]]:1},frentes:{
    F1:{peso:3,modo:'Manual',paquete:1},F2:{peso:4,municipios:[municipios[0]],paquete:5},
    F3:{peso:6,modo:'Mecanizado',turno:'12x24',paquete:8}}});
  z.Frentes.reverse();z.Equipos.reverse();
  const sims=conciliar(z);
  for(const s of sims){
    const t=s.q,viajes=s.f.id==='F2'?Math.ceil(t/35):Math.ceil(.75*t/35)+Math.ceil(.25*t/35);
    assert.equal(s.viajesDia,viajes);
  }
  const a=sims.find(s=>s.f.id==='F1');
  assert.equal(a.viajesDia,10);
  cerca(a.horasRuta,25*(7*4.5+3*7.7),'No combinar remanentes entre municipios');
});
test('Días operativos, carga exacta, parcial, demanda cero y ciclo continuo explícito',()=>{
  const z=crear({t:600});
  const f=z.Frentes[0];
  for(const dias of [1,7,15,25,30]){
    z.Periodo[0].dias=dias;
    for(const [q,n] of [[0,0],[1,1],[35,1],[35.01,2],[300,9],[385,11],[400,12]]){
      const s=simulate(z,f,0,q);
      assert.equal(s.viajesDia,n);
      assert.equal(s.viajesPeriodo,n*dias);
      cerca(s.horasRuta,n*dias*s.cycle,'Días efectivos');
    }
  }
  const continuo=simulate(z,{...f,ciclo:'Continuo'},0,400);
  cerca(continuo.viajesDia,400/35,'Seguimiento continuo');
  assert.equal(simulate(z,{...f,modo:'Inactivo'}).viajesPeriodo,0);
  assert.equal(simulate(z,{...f,carga:40},0,400).viajesDia,10);
  assert.equal(simulate(z,{...f,carga:0}).viajesPeriodo,0);
  assert.equal(simulate(z,{...f,horas:1}).viajesPeriodo,0);
});
test('Se cobra el volumen servido, con restricciones de flota, vagones y capacidad técnica',()=>{
  for(const fijas of [{Tractomula:0},{Tractomula:2},{'Vagón cañero':2},{Cosechadora:0}]){
    const [s]=conciliar(crear({t:600,vagones:2,fijas}));
    assert.ok(s.q<600);
    assert.equal(s.viajesDia,Math.ceil(s.q/35));
  }
  const z=crear({t:300,equipos:{Tractomula:{rendTH:6}}});
  const [s]=conciliar(z);
  assert.ok(s.horasRuta>=s.viajesPeriodo*s.cycle-1e-8);
});

const siete=['miranda','corinto','caloto','guachene','puerto-tejada','padilla','villa-rica'].map(s=>'cauca-'+s);
const contratado={modo:'Manual',t:400,municipios:siete,dias:25,pagados:30,corteManual:mod.corte14.referenciaCorte14(),fleteCalculo:'Municipios'};
test('Mezcla contratada, siete municipios y fletes en ambos simuladores, paquetes P1 a P10',()=>{
  for (const fleteCalculo of ['Municipios','Promedio'])for(let paquete=1;paquete<=10;paquete++){
    const z=crear({...contratado,fleteCalculo,paquete});
    const [s]=conciliar(z);
    assert.equal(s.viajesDia,14);
    cerca(s.servicioCorte,328920459.2,'Contrato de corte manual');
    cerca(s.flete,fleteCalculo==='Promedio'?14136:95947/7,'Flete por tonelada');
    assert.equal(simulate(z,z.Frentes[0],0,0).servicioCorte,0);
    assert.equal(z.Apoyos.some(a=>a.cargo==='Cortador manual'),false);
  }
});
test('La selección de paquetes conserva rutas, turnos y servicio contratado al copiar el plan',()=>{
  const optimizar=Function('cate13',html.slice(html.indexOf('const packs='),html.indexOf('const SEED='))+
    '\nconst clone=structuredClone;\n'+html.slice(html.indexOf('function basex('),html.indexOf('function labTable('))+
    '\nreturn optimized;')({...mod.flota13,...mod.fletes14});
  const z=crear(contratado);
  const {test:a,mix}=optimizar(z,z.Frentes[0]);
  assert.equal(mix.rutasDiarias.length,7);
  assert.equal(mix.viajesDia,14);
  assert.equal(mix.viajesPeriodo,350);
  cerca(a.servicioCorte,mix.servicioCorte,'Corte');
  cerca(a.horasRuta,mix.horasRuta,'Horas de transporte');
  cerca(a.cost,mix.cost,'Paquetes de menor costo');
});
test('Cambio en la distancia, mezcla propia y externa. El destajo residual no duplica C5',()=>{
  const z=crear({...contratado,numero:2,frentes:{F2:{corteManual:{vinculo:'Propio'}}}});
  const [a,b]=conciliar(z);
  cerca(a.servicioCorte,164460229.6,'F1');
  assert.equal(b.servicioCorte,0);
  z.Frentes[1].destajo=30000;
  const segundo=simulate(z,z.Frentes[1]);
  assert.equal(segundo.cost,b.cost);
  assert.ok(segundo.warn.some(x=>x.includes('corteros en planta')));
  z.Rutas[0].km=50.01;
  const primero=simulate(z,z.Frentes[0]);
  assert.equal(primero.flete,21561);
  assert.ok(primero.warn.some(x=>x.includes('validar los rangos')));
});
test('El plan, la maestra y la importación conservan los tipos propios y el precio ponderado',()=>{
  const corteManual={fuente:'Ingresar',vinculo:'Tercero',tipos:[{nombre:'Selección A',tarifa:33000,porcentaje:25},{nombre:'Selección B',tarifa:38000,porcentaje:75}]};
  const p=mod.diseno13.calcular13({meta:.08,...contratado,corteManual});
  const imp=revisar(mod.puente13.aCRM13(p));
  assert.deepEqual(imp.proyecto13.entrada.corteManual,corteManual);
  assert.equal(imp.frentes[0].corteContratadoT,36750);
  const r=mod.engine.evaluarModelo(imp);
  cerca(r.frentes[0].servicioCorte,367500000,'Servicio importado');
  cerca(r.total.ingreso,p.ingreso,'Venta importada');
});
test('Seguimiento de corte por fecha contable · proyección con toneladas recibidas, sin causar otro gasto',()=>{
  const z=crear(contratado);
  z.Entrada.push(...['05:59','06:00'].map((hora,i)=>({frente:'F1',fecha:'2026-12-01',hora,ticket:'A'+i,toneladas:100*(i+1),tarifa:80000})));
  z.Costos.push({frente:'F1',fecha:'2026-12-02',valor:5000,labor:'Corte'});
  const b=mod.control14.control14(z.proyecto13,z);
  const d=b['Corte por día'].slice(1);
  for(const [fecha,t] of [['2026-11-30',100],['2026-12-01',200],['2026-12-02',0]]){
    const dia=d.filter(r=>r[1]===fecha);
    assert.equal(dia.length,4);
    cerca(dia.reduce((s,f)=>s+f[4],0),t,'Volumen del día');
    cerca(dia.reduce((s,f)=>s+f[6],0),32892.04592*t,'Costo del día');
  }
  assert.equal(b['Flujo de caja'].find(r=>r[0]==='Costo causado')[1],5000);
});

const ochoCauca=['miranda','corinto','caloto','guachene','puerto-tejada','padilla','villa-rica','santander-quilichao'].map(s=>'cauca-'+s);
const sector={t:400,meta:.08,dias:25,ingenio:'INCAUCA',municipios:ochoCauca,trenes:{activo:1},baseJornal:'Transporte',
 jornadaDetallada:1,tarifaOperador:'Jornal',tarifaTaller:'Demanda',fleteCalculo:'Municipios'};
test('Ocho municipios · una sola flota, dos simuladores y conciliación CRM al peso',()=>{
 for(const modo of ['Manual','Mecanizado']){
  const q=mod.diseno13.calcular13({...sector,modo});
  const f=q.frentes[0],p=f.flota.programa,m=modo==='Manual';
  assert.equal(p.unidades,m?2:1);assert.equal(p.dias.length,25);
  assert.equal(f.trenes.vagones,(p.unidades+f.trenes.campo+f.trenes.ingenio)*5);
  assert.equal(f.relevosMuleros.puestos,p.unidades);
  assert.equal(f.relevosMuleros.coberturas,p.unidades*50);
  assert.equal(f.relevosMuleros.rutas.some(r=>r.franjas.length),false);
  const recibidas=f.rutas.map(()=>0);
  for(const d of p.dias){
   const libres=new Map();
   cerca(d.viajes.reduce((s,x)=>s+x.t,0),400,'meta diaria');
   for(const v of d.viajes){
    assert.ok(v.desde>=(libres.get(v.mula)??0)&&v.hasta<=60*p.utiles+1e-6);
    assert.ok(v.t<=f.flota.tViaje+1e-6&&v.t>0&&v.descarga<=1440+1e-7);
    libres.set(v.mula,v.hasta);recibidas[v.indice]+=v.t;
   }
  }
  for(const v of recibidas)cerca(v,1250,'cuota por origen');
  assert.deepEqual(f.equipos.filter(w=>w.campo).map(w=>[w.tipo,w.unidades,w.operadoresPorTurno]),
     [[m?'Alzadora':'Cosechadora',1,1],['Tractor cadeneo',m?1:3,m?1:3]]);
  const crm=mod.engine.evaluarModelo(mod.puente13.aCRM13(q));
  cerca(q.costo,crm.total.costo,'CRM en COP');
  conciliar(mod.puente13.aLocal13(q,fresh()));
 }
});
test('Factores y horas netas por equipo sin doble descuento. Más demanda aumenta la flota',()=>{
 const datos={...sector,modo:'Mecanizado',municipios:['cauca-miranda'],rendimientos:{
   Cosechadora:{horas:20,uso:.8,disponible:.75,eficiencia:.8,carga:10,minutos:15},
   'Tractor cadeneo':{netas:15,uso:.5,disponible:.5,eficiencia:1,rendimiento:30}}};
 const z=crear(datos); const [a,b]=z.proyecto13.frentes[0].flota.filas;
 cerca(a.campo.utiles,12,'horas cosechadora');cerca(a.campo.capacidad,384,'capacidad');assert.equal(a.unidades,2);
 cerca(b.campo.utiles,15,'horas medidas');cerca(b.campo.capacidad,450,'carga por tractor');assert.equal(b.unidades,1);
 cerca(b.horasMes,10000/30,'horómetro total');conciliar(z);
 const q=mod.diseno13.calcular13({...datos,t:600});
 assert.equal(q.frentes[0].flota.filas[1].unidades,2);
 cerca(q.costo,mod.engine.evaluarModelo(mod.puente13.aCRM13(q)).total.costo,'CRM con factores');
 assert.throws(()=>crear({...datos,rendimientos:{Cosechadora:{horas:12,netas:13}}}),/horas útiles/);
});
test('Los Lagos · distinguir el umbral de 6 del despacho sin recuperar espera',()=>{
 const r=mod.despacho14.umbralCiclo14(1300,55,22,332.46);
 assert.equal(r.porTiempo,6);assert.equal(r.vueltas,4);assert.equal(r.limite,330);
 cerca(r.recuperar,2.46,'minutos por vuelta');cerca(r.extraMin,9.84,'minutos por mula');
});

// Ejercitar el render compilado del asistente, incluidas las expresiones
// que sólo se evalúan cuando hacen falta varias máquinas del mismo tipo.
test('La tabla de campo se puede abrir con una o más máquinas, de ambos tipos de corte',()=>{
 const seccion=code.slice(code.indexOf('function mulerosUI('),code.indexOf('function transporteUI('));
 const render=Function('q','umbralCiclo14',
   'const esc=String,pct=String,mm=String,n=String,nota=String,ayuda=String,tabla=(t,r)=>t+JSON.stringify(r),btn=(a,b)=>b,col=(a,b)=>a+b;'+
   seccion+';return mulerosUI(q.frentes[0]);');
 for(const modo of ['Manual','Mecanizado']){
  const q=mod.diseno13.calcular13({...sector,modo});
  const texto=render(q,mod.despacho14.umbralCiclo14);
  assert.match(texto,/Ajustar horas y factores/);
  assert.match(texto,/Despachos del frente por jornada/);
  assert.match(texto,modo==='Manual'?/Alzadora/:/Tractor cadeneo · alternativa con 2/);
  assert.doesNotMatch(texto,/Relevos de tractomula|undefined|NaN/);
 }
});
