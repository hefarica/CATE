import './resolver.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
const { calcular13 }=await import('../shared/cate/diseno13.ts');
const { guia14,precioJornal14,horas14 }=await import('../shared/cate/jornal14.ts');
const { personal14,sabana14 }=await import('../shared/cate/sabana14.ts');
const { referenciaCorte14 }=await import('../shared/cate/corte14.ts');
const { detalle14,matriz14 }=await import('../shared/cate/integral14.ts');
const { aCRM13 }=await import('../shared/cate/puente13.ts');
const { evaluarModelo,puntoEquilibrio }=await import('../shared/cate/engine.ts');
const { tablas13 }=await import('../shared/cate/export13.ts');
const { PERIODO_BASE }=await import('../shared/cate/seed.ts');
const igual=(a,b)=>assert.ok(Math.abs(a-b)<.005,a+' ≠ '+b);
const proy=x=>calcular13({t:400,meta:.08,modo:'Manual',dias:25,pagados:30,turno:'3x8',paquete:5,corteManual:referenciaCorte14(),...x});
const cargo=(p,k)=>p.frentes[0].personal.find(x=>x.cargoId===k);
test('El reloj civil de recargos cruza las 19 y las 00, sin sumar el 35% sobre HE nocturna',()=>{
 const h=PERIODO_BASE.smmlv/210;
 const [d,n,m,t,v]=guia14({},'C3');
 assert.deepEqual(horas14(18,12),{od:1,on:6,ed:0,en:5,manana:6});
 igual(d.normal.devengado,h*(7+5*1.25));
 igual(n.normal.devengado,h*(1+6*1.35+5*1.75));
 igual(n.festivo.devengado-n.normal.devengado,h*12*.9);
 igual(n.soloInicio.festivo,n.soloFinal.festivo);igual(n.soloInicio.festivo,6*.9*h);
 igual(m.normal.devengado,8*h);igual(t.normal.noche,3*h*.35);igual(v.normal.noche,8*h*.35);
 igual(v.soloInicio.festivo,2*.9*h);igual(v.soloFinal.festivo,6*.9*h);
 assert.equal(precioJornal14(PERIODO_BASE,4000000,6,12,0).auxilio,0);
 assert.equal(precioJornal14(PERIODO_BASE,0,6,12,0).salario,1750905);
});
test('Jornales diferenciados · 12/24 son dos turnos diarios, no tres grupos facturados',()=>{
 const base={turno:'12x24',ayudantes:3,vinculoAyu:'Tercero',vinculoRec:'Propio',ajustes:{pctDominicalFestivo:.2},
  preciosJornal:{C3:{D12:210000,N12:300000,D12F:410000,N12F:450000}}};
 const p=proy(base),a=cargo(p,'C3'),c=cargo(p,'C16');
 assert.equal(a.grupos,3);assert.equal(a.jornales,150);assert.ok(a.jornalCotizado&&a.jornalApto);assert.ok(!p.aprueba);
 igual(a.costo,75*(210000*.8+410000*.2+300000*.8+450000*.2));
 const g=proy({...base,dias:20});
 igual(cargo(g,'C3').costo,a.costo*.8);
 igual(cargo(g,'C16').detalle.basico,c.detalle.basico);
 igual(c.detalle.basico,1750905*c.plantilla);
 assert.ok(!cargo(proy({...base,ayudantes:0}),'C3'));
 assert.ok(!cargo(proy({...base,modo:'Mecanizado'}),'C16'));
 assert.equal(cargo(proy({...base,recogedores:0}),'C2').puestos,1);
});
test('Mezcla, precio real y mínimo por franja. Sin cotización completa se estima, sin adjudicar',()=>{
 const x={vinculoAyu:'Auto',vinculoRec:'Tercero',rec8:200000,preciosJornal:{C3:{D8:130000,T8:145000,N8:170000}}};
 const a=proy(x);assert.ok(!cargo(a,'C3').externo);assert.ok(cargo(a,'C16').externo);
 const b=proy({...x,vinculoAyu:'Tercero'});assert.ok(!b.aptoOperativo);
 assert.ok(!cargo(b,'C3').admisible);assert.ok(cargo(b,'C3').costo>0);
 const z=proy({...x,ayu8:140000,salarios:{C3:3100000},ajustes:{pctDominicalFestivo:0}});
 assert.ok(cargo(z,'C3').externo);igual(cargo(z,'C3').costo,(130000+145000+170000)*75);
 assert.ok(!cargo(proy({vinculoRec:'Tercero',rec8:1}),'C16').admisible);
 for(const mal of [{vinculoAyu:'gratis'},{ayu12:-1},{preciosJornal:{C3:{D8:-10}}},{margenJornal:{C3:11}},{ajustes:{pctDominicalFestivo:1.1}},{equipos:{Alzadora:{operadorEnCanon:4}}}])assert.throws(()=>proy(mal));
});
test('Identidades y costo retenido en canon sin segunda nómina de operadores',()=>{
 const x={paquete:9,retenido:.25};
 const anterior=proy(x),plan=proy({...x,equipos:{Alzadora:{operadorEnCanon:1}}});
 const op=cargo(plan,'C2'),n=op.plantilla;
 assert.ok(op.externo);assert.ok(!cargo(anterior,'C2').externo);
 igual(anterior.costo-plan.costo,.75*op.costoPropio*1.06);
 const v={plazas:{'F1-C2-001':{nombre:'Prueba',documento:'00019'}},proveedores:{'F1 · Alzadora · P9':'Taller A'}};
 const t=sabana14(plan,v),rows=t['Sábana de personal'].slice(1).filter(r=>r[1].startsWith('F1-C2-'));
 assert.equal(rows.length,n);assert.equal(rows[0][5],'Prueba');assert.equal(rows[0][26],'00019');assert.equal(rows[0][24],'Taller A');
 assert.ok(rows.every(r=>r[3]==='Incluido'&&r[4].includes('canon')&&r[37]===0));
 igual(rows.reduce((s,r)=>s+r[6],0),.25*op.costoPropio);
 assert.deepEqual(tablas13(plan,v)['Sábana de personal'],detalle14(plan,v)['Sábana de personal']);
});
test('Sábana, contratos y CRM concilian en tres turnos, diez paquetes y dos modalidades simultáneas',()=>{
 for(const turno of ['3x8','2x12','12x24'])for(let paquete=1;paquete<=10;paquete++){
  const p=proy({t:800,numero:2,paquete,turno,retenido:.35,tenencia:.25,vinculoAyu:'Tercero',ayu8:197000,ayu12:310000,
    equipos:{Alzadora:{operadorEnCanon:1}},vinculoRec:'Tercero',rec8:220000,rec12:315000,
    frentes:{F2:{modo:'Mecanizado',ayudantes:2,vinculoAyu:'Propio',salarios:{C3:2230100}}}});
  const m=aCRM13(p),r=evaluarModelo(m);
  igual(r.total.costo,p.costo);
  const pe=puntoEquilibrio(m,r);
  const s=sabana14(p);
  assert.equal(p.plazasTotales,s['Sábana de personal'].length-1);
  for(const f of p.frentes){
   const a=personal14(f),v=pe.find(k=>k.frenteId===f.id);
   igual(v.costoFijoPeriodo,f.fijo);igual(v.costoVariablePorT,f.variable/f.toneladas);
   igual(a.nomina+a.servicios+a.retenido+a.fueraPersonal+a.gg,f.costo);
   assert.equal(a.lineas.length,a.propios+a.incluidos+a.terceros);
   assert.equal(a.lineas.length,new Set(a.lineas.map(r=>r.plaza)).size);
   for(const x of a.lineas)igual(x.total,x.basico+x.auxilio+x.nocturno+x.festivo+x.extras+x.aportes+x.prestaciones+x.vacaciones+x.dotacion+x.contrato+x.retenido);
   assert.ok(a.lineas.some(x=>x.key==='C3'&&x.tipo===(f.id==='F1'?'Tercero':'Propio')));
   for(const x of a.lineas.filter(x=>x.equipo)){
    if([5,10].includes(paquete))assert.equal(x.tipo,'Incluido');
    if([2,4,8].includes(paquete))assert.ok(x.contrato>0);
   }
  }
 }
});
test('Cada escenario muestra la misma cantidad de personas en el resumen y el detalle incluido el corte por tonelada',()=>{
 const p=proy({vinculoAyu:'Tercero',ayu8:210000,ayu12:300000});
 const m=matriz14(p);
 for(const [id,,,,,,plazas] of m.Simulaciones.slice(1)){
  const filas=m['Personal simulado'].filter(r=>r[0]===id);
  assert.equal(filas.reduce((n,r)=>n+r[15],0),plazas);
  assert.equal(filas.filter(r=>r[2]==='C5T').length,1);
 }
});

test('Salario dividido por 30 y 210. Jornada pactada, prestacional y comercial se distinguen',()=>{
 for(const salario of [1750905,1950000,2000000]){
  const per=PERIODO_BASE, h=salario/210;
  const [d,n]=guia14({salarios:{C3:salario}},'C3');
  igual(d.normal.dia,salario/30);igual(d.normal.hora,h);igual(d.normal.basico,salario/30);
  igual(d.normal.devengado,salario/30+5*1.25*h);
  igual(d.normal.auxilio,per.auxilioTransporte/30);igual(n.normal.auxilio,d.normal.auxilio);
  igual(n.normal.devengado,salario/30+h*(.35*6+1.75*5));
  igual(n.soloFinal.devengado,n.normal.devengado+h*.90*6);igual(n.soloInicio.devengado,n.soloFinal.devengado);
  igual(n.festivo.devengado,n.normal.devengado+12*h*.9);
  for(const [i,factor] of [1,1.35,1.25,1.75].entries()){
   igual(d.normal.tarifaHora[i],h*factor);igual(n.festivo.tarifaHora[i],h*(factor+.9));
  }
  assert.equal(d.normal.sugerido,Math.ceil(d.normal.costo));assert.equal(n.margen,0);
  assert.equal(guia14({salarios:{C3:salario},margenJornal:{C3:.1}},'C3')[0].normal.sugerido,Math.ceil(d.normal.costo*1.1));
  if(salario===2000000){igual(d.normal.devengado,126190.48);igual(n.normal.devengado,170000);igual(n.soloInicio.devengado,221428.57);}
 }
});
test('Se preservan las horas pactadas por frente al pasar al CRM y al Excel',()=>{
 for (const turno of ['12x24','2x12','3x8']){
  const p=proy({turno,t:800,numero:2,ord12Apoyo:7,ord8Apoyo:7,frentes:{F2:{ord12Apoyo:8,ord8Apoyo:8}},
   vinculoAyu:'Propio',vinculoRec:'Propio',salarios:{C3:2000000,C16:1950000}});
  igual(evaluarModelo(aCRM13(p)).total.costo,p.costo);
  const x=sabana14(p)['Del salario al jornal'].slice(1);
  for(const f of p.frentes)for(const r of f.personal.filter(a=>['C3','C16'].includes(a.cargoId))){
   const a=f.id==='F1'?7:8;
   igual(r.extraHorasPlan,(r.hTurno-a)*r.jornales);
   assert.ok(x.some(z=>z[0]===f.id&&z[1]===r.nombre&&z[14]===a&&z[28]==='Activo'));
   igual(x.filter(z=>z[0]===f.id&&z[1]===r.nombre&&z[28]==='Activo').reduce((s,z)=>s+z[27]*r.puestos,0),r.costoTercero);
  }
 }
 assert.throws(()=>proy({ord12Apoyo:10}));
});
test('P5, P9 y P10 en la sábana. El básico declarado viaja con su oferta sin inflar costos',()=>{
 for(const paquete of [5,9,10]){
  const x={paquete,numero:2,t:800,retenido:.5,frentes:{F2:{modo:'Mecanizado'}},equipos:{Alzadora:{operadorEnCanon:1}}};
  const base=proy(x),v=proy({...x,equipos:{Alzadora:{operadorEnCanon:1,salarioP5:2400000,salarioP9:2500000,salarioP10:2600000},
   Tractomula:{['salarioP'+paquete]:2200000}},frentes:{F2:{modo:'Mecanizado',equipos:{Tractomula:{['salarioP'+paquete]:3200000}}}}});
  igual(v.costo,base.costo);igual(v.utilidad,base.utilidad);igual(v.tarifa,base.tarifa);
  igual(evaluarModelo(aCRM13(v)).total.costo,v.costo);
  const f=v.frentes[0],s=cargo(v,'C2').integral;
  assert.equal(s.salario,({5:2400000,9:2500000,10:2600000})[paquete]);
  assert.equal(s.informado,true);assert.equal(cargo(base,'C2').integral.informado,false);
  assert.ok(s.costoPersona>cargo(base,'C2').integral.costoPersona);
  igual(s.pago,s.parteUso+s.saldoUso);igual(s.parteUso,s.nomina*Math.min(1,s.hMaquina/s.hCobertura));
  igual(s.pago,s.nomina+s.resto);igual(s.precio*s.volumen,s.pago);
  assert.ok(s.costoUnidad>0);igual(s.costoUnidad*s.volumen,s.nomina);
  assert.ok(cargo(v,'C2').costo>0);igual(cargo(v,'C2').costo,cargo(base,'C2').costo);
  const a=personal14(f),b=sabana14(v);
  const plazas=a.lineas.filter(p=>p.key==='C2');
  igual(plazas.reduce((t,r)=>t+r.costoIncluido,0),s.nomina);
  assert.ok(plazas.every(p=>p.salario===s.salario&&p.total===p.retenido&&p.contrato===0));
  for(const fila of b['Detalle dentro del paquete'].slice(1))igual(fila[21],0);
  const cot=detalle14(v)['Cotizaciones'].find(r=>r[0]==='F1'&&r[1]==='Alzadora'&&r[3]==='P'+paquete);
  assert.equal(cot[15],s.salario);assert.equal(cot[16],'Proveedor');
  if(paquete!==9){
    assert.equal(cargo(v,'C9').integral.salario,2200000);
    assert.equal(v.frentes[1].personal.find(p=>p.cargoId==='C9').integral.salario,3200000);
  }else assert.equal(cargo(v,'C9').integral,null);
 }
 assert.throws(()=>proy({equipos:{Alzadora:{salarioP5:100000}}}));
 const t=proy({ofertas:{Alzadora:{5:1}}});assert.ok(t.frentes[0].alertas.some(z=>z.includes('Alzadora · P5')));
});
