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
  '\nreturn {fresh,simulate}')({transporteDiario13:mod.flota13.transporteDiario13});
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
  const z=crear({t:400,modo:'Mecanizado',ingenio:'INCAUCA',municipios:['cauca-miranda'],dias:25,pagados:30});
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
