import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,rmSync,mkdtempSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {execFileSync} from 'node:child_process';
const dir=mkdtempSync(join(tmpdir(),'cate14-')),out=join(dir,'CATE-CRM-V14.html');
execFileSync(process.execPath,['scripts/portable.mjs','scripts/CATE-CRM-V12.html',out]);
const code=readFileSync(out,'utf8').split('const cate13=(()=>{')[1].split('return Object.freeze({montar13:')[0].split('return Object.freeze({xlsx:')[0];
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
