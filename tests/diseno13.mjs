// Node 24. Ejecutar en la raíz mediante node --test tests/diseno13.mjs
// Todos los casos son de simulación. No acreditan condiciones de contrato.
import './resolver.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
const {normalizar13,calcular13,escenarios13}=await import('../shared/cate/diseno13.ts');
const iguales=(a,b,tol=.005)=>assert.ok(Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=tol,`${a} difiere de ${b}`);
const sumar=(xs,key)=>xs.reduce((s,x)=>s+x[key],0);
const caso=(opts={})=>calcular13({meta:.08,...opts});
const frente=opts=>caso(opts).frentes[0];
const equipo=(f,tipo)=>f.equipos.find(q=>q.tipo===tipo);
const cargo=(f,cargoId)=>f.personal.find(p=>p.cargoId===cargoId);
const saldos=r=>{
  for(const key of ['toneladas','costo','ingreso','ingresoMeta','utilidad','utilidadMeta','capital','plantilla'])
    iguales(r[key],sumar(r.frentes,key));
  iguales(r.ingreso-r.costo,r.utilidad);
  iguales(r.ingresoMeta-r.costo,r.utilidadMeta);
  iguales(r.servidas*r.entrada.dias,r.toneladas);
  if (r.toneladas&&r.tarifa!=null) iguales(r.tarifa*r.toneladas,r.ingresoMeta);
  for (const f of r.frentes) {
    assert.equal(f.labores.length,4);
    iguales(f.fijo+f.variable,f.costo);
    iguales(sumar(f.rutas,'tDia'),f.t);
    iguales(sumar(f.rutas,'tServidas')*r.entrada.dias,f.toneladas);
    for (const key of ['ingreso','costo','ingresoMeta','utilidad','utilidadMeta'])iguales(sumar(f.labores,key),f[key]);
    iguales(sumar(f.labores,'equipo'),f.directoEquipo);
    iguales(sumar(f.labores,'gg'),(f.costo-sumar(f.labores,'gg'))*r.per.ggPct);
    iguales(sumar(f.labores,'personal')+sumar(f.labores,'taller'),sumar(f.personal.filter(z=>!z.incluido),'costo')+f.movilidad);
    iguales(sumar(f.equipos.map(eq=>eq.paq),'total'),f.directoEquipo);
    for (const eq of f.equipos) {
      iguales(eq.paq.total,eq.paq.fijo+eq.paq.variable);
      iguales(eq.horasMes,eq.horasDia*eq.unidades*r.entrada.dias);
      iguales(eq.toneladas,f.toneladas);
      assert.ok(eq.horasDia<=r.entrada.horas+1e-8);
    }
    for (const l of f.labores) {
      iguales(l.costo,l.personal+l.equipo+l.taller+l.gg);
      if(!l.activa){iguales(l.costo,0);iguales(l.ingresoMeta,0);continue}
      if(!f.toneladas)continue;
      iguales(l.ingresoMeta,l.propuesta*f.toneladas);
      const objetivo=l.costo/(1-r.entrada.meta)/f.toneladas;
      assert.ok(l.propuesta>=objetivo-1e-6 && l.propuesta<objetivo+.010001);
      if(l.ingresoMeta>0)assert.ok(l.utilidadMeta/l.ingresoMeta>=r.entrada.meta-1e-9);
    }
    if(f.pe!=null)iguales(f.pe*r.entrada.dias*f.aporte,f.fijo);
    if(f.peMeta!=null)iguales(f.peMeta*r.entrada.dias*(f.aporte-f.referencia*r.entrada.meta),f.fijo);
  }
  for (const [,value] of Object.entries(r)) if(typeof value==='number')assert.ok(Number.isFinite(value));
};

test('Meta obligatoria y entradas imposibles',()=>{
  for (const meta of [null,undefined,0,1,-.1,1.5,Infinity,NaN,'8']) assert.throws(()=>calcular13({meta}));
  for (const args of [{t:0},{t:-400},{pagados:24,dias:25},{dias:31},{horas:0},{minimo:0},{semana:43},{ajustes:{velKmh:0}},{municipios:[]},{municipios:['inexistente']},{ingenio:'sin registro'},{fijas:{Cosechadora:1.5}},{tarifas:'Ingresar',precios:{corte:34200}}])assert.throws(()=>caso(args));
});
test('Entrada mínima, explícita y serializada entregan el mismo plan detallado',()=>{
  const a={meta:.08},ni=normalizar13(a),f=calcular13(a);
  assert.deepEqual(a,{meta:.08}); assert.deepEqual(normalizar13(ni),ni);
  assert.deepEqual(calcular13(JSON.parse(JSON.stringify(ni))),f);
  assert.deepEqual(calcular13(f.entrada),f);
  assert.equal(ni.modo,'Mecanizado');assert.equal(ni.t,400);assert.equal(ni.dias,25);assert.equal(ni.pagados,30);
  saldos(f);
});
test('La tarifa por labor se calcula sobre venta y no sumando 8 % al costo',()=>{
  const r=caso({paquete:1,tarifas:'Ingresar',precios:{corte:1,cadeneo:1,fleteFijo:1,fleteKm:0}});
  assert.equal(r.ingreso,3*r.toneladas); assert.ok(r.utilidad<0); assert.equal(r.aprueba,false);
  assert.ok(r.tarifa>3&&r.margenVenta>=.08);
  assert.ok(r.ingresoMeta>r.costo*1.08); saldos(r);
});
test('Cero explícito en tarifa ingresada conserva la referencia y produce una propuesta',()=>{
  const r=caso({tarifas:'Ingresar',precios:{corte:0,cadeneo:0,fleteFijo:0,fleteKm:0}});
  iguales(r.ingreso,0);assert.equal(r.margen,null);assert.ok(r.tarifa>0&&r.margenVenta>=.08); assert.equal(r.aprueba,false); saldos(r);
});
test('Misma planta, mayor objetivo, mayor tarifa requerida',()=>{
  const a=caso(),b=caso({meta:.15});
  iguales(a.costo,b.costo);iguales(a.ingreso,b.ingreso);
  assert.ok(a.tarifa<b.tarifa&&b.margenVenta>=.15);saldos(b);
});
test('Tarifas ingresadas altas se respetan, propuesta comercial no reduce la referencia',()=>{
  const a=frente({tarifas:'Ingresar',precios:{corte:100000,cadeneo:100000,fleteFijo:100000,fleteKm:500}});
  iguales(a.referencia,300000+500*a.km);
  assert.ok(a.tarifaComercial>=a.referencia);
  for(const l of a.labores)iguales(l.tarifaComercial,Math.max(l.propuesta,l.referencia));
});
for (const [turno,grupos,turnos,h] of [['3x8',3,3,8],['2x12',2,2,12],['12x24',3,2,12]]){
  test(`${turno} · dos cosechadoras y un puesto por unidad. Se separan grupo, turno y relevo`,()=>{
    const r=caso({turno,fijas:{Cosechadora:2}}),f=r.frentes[0],op=cargo(f,'C6');
    assert.equal(f.turno,turno);assert.equal(op.base,2*grupos);assert.equal(op.activosDia,2*turnos);
    assert.equal(op.hTurno,h);assert.equal(op.grupos,grupos);assert.equal(op.turnos,turnos);assert.equal(op.plantilla,op.base+op.reserva+op.relevos);
    assert.equal(op.horasCubiertas,2*24*25);
    assert.equal(cargo(f,'C9').base,equipo(f,'Tractomula').unidades*grupos);
    assert.equal(cargo(f,'C7').base,equipo(f,'Tractor cadeneo').unidades*grupos);
    assert.equal(cargo(f,'C8'),undefined);
    if(h===12){assert.ok(op.extraHorasPlan>0&&op.detalle.extras>0);assert.equal(f.apta,false)}
    if(turno==='12x24')assert.deepEqual(op.secuencia,[['A','B'],['C','A'],['B','C']]);
    saldos(r);
  });
}
test('Guardavías · 5 por turno × 3 grupos con 5 % de reserva se cuentan una sola vez',()=>{
  const f=frente({turno:'3x8',pago:'Propio'}),p=f.guardia;
  assert.equal(p.puestos,5);assert.equal(p.base,15);assert.equal(p.conReserva,16);
  assert.equal(p.plantilla,p.conReserva+p.relevos);
  assert.equal(p.jornales,5*3*25);
  iguales(p.detalle.basico,p.plantilla*p.salario);
  assert.equal(p.diasSinLabor,5);
});
test('Guardavías · la alternativa de tres se usa solo si está permitida',()=>{
  const a=frente(),b=frente({minimo:3});
  assert.equal(a.guardas,5);assert.equal(b.guardas,3);assert.ok(b.costo<a.costo);
  assert.throws(()=>frente({guardas:3,minimo:5}),/mínimo/);
});
test('La vigilancia se exige en los días de caña y durante las 24 horas',()=>{
  for(const turno of ['Auto','2x12','3x8','12x24']){
    assert.throws(()=>caso({turno,turnosGuardas:1}));
    if(turno!=='Auto'){
      const cantidad=turno==='3x8'?3:2;
      assert.throws(()=>caso({turno,turnosGuardas:cantidad===3?2:3}));
      const g=frente({turno,turnosGuardas:cantidad,diasGuardas:25}).guardia;
      assert.equal(g.turnos*g.hTurno,24);
      assert.equal(g.jornales,25*g.puestos*cantidad);
    }
    for (const diasGuardas of [0,1,20,24,26])assert.throws(()=>caso({turno,diasGuardas,dias:25}));
  }
});
test('Guardavías · 193.000 por 3 puestos × 2 turnos × 25 días da 28.950.000 COP',()=>{
  for(const turno of ['2x12','12x24']){
    const f=frente({turno,guardas:3,minimo:3,pago:'Tercero',jornal12:193000,dias:25,pagados:30});
    const p=f.guardia;
    assert.equal(p.hTurno,12);assert.equal(p.turnos,2);assert.equal(p.jornal,193000);
    assert.equal(p.jornales,150);assert.equal(p.activosDia,6);assert.equal(p.diasSinLabor,5);
    assert.equal(p.horasCubiertas,3*24*25);iguales(p.costo,28950000);
    assert.equal(p.base,turno==='12x24'?9:6);
    assert.equal(p.grupos,turno==='12x24'?3:2);
  }
});
test('Guardavías · 3 puestos × 3 turnos × 8 horas cubren 24 h por puesto y día',()=>{
  const p=frente({turno:'3x8',guardas:3,minimo:3,pago:'Tercero',jornal8:193000,dias:25,pagados:30}).guardia;
  assert.equal(p.hTurno,8);assert.equal(p.turnos,3);assert.equal(p.jornales,225);
  iguales(p.costo,225*193000);assert.equal(p.horasCubiertas,3*24*25);
});
test('Una referencia bajo la meta no se aprueba aunque exista una contraoferta rentable',()=>{
  const r=caso({tarifas:'Referencia',paquete:1,meta:.8});
  assert.ok(r.margen<.8);assert.equal(r.aprueba,false);assert.ok(r.tarifa>0);
  assert.ok(r.metaValida&&r.margenVenta>=.8);
});
test('Guardavías · 25 días tercerizados y 30 de planta. No se doble contabiliza el servicio',()=>{
  const x={turno:'2x12',pago:'Tercero',jornal12:500000},a=frente(x),b=frente({...x,dias:20}),c=frente({...x,pago:'Propio'});
  assert.equal(a.guardia.jornales,250);iguales(a.guardia.costo,125000000);
  iguales(a.guardia.costo-b.guardia.costo,50*500000);
  iguales(c.guardia.detalle.basico,c.guardia.salario*c.guardia.plantilla);
  iguales(a.costo-c.costo,(a.guardia.costo-c.guardia.costo)*1.06);
});
test('Se descarta la cotización por debajo del umbral estimado',()=>{
  const f=frente({pago:'Auto',jornal8:1,jornal12:1});assert.equal(f.pago,'Propio');
  const g=frente({pago:'Tercero',jornal8:1,jornal12:1});assert.equal(g.apta,false);assert.equal(g.guardia.jornalApto,false);
});
test('Corte manual carga corteros, operadores y recogedores al alce. El mecanizado excluye alce',()=>{
  const m=caso({modo:'Manual'}),f=m.frentes[0],g=frente();
  assert.ok(!equipo(f,'Cosechadora')&&equipo(f,'Alzadora'));
  assert.equal(cargo(f,'C5').base,Math.ceil(f.t/3.5));
  const u=equipo(f,'Alzadora').unidades;
  assert.equal(cargo(f,'C2').puestos,u);assert.ok([2*u,3*u].includes(cargo(f,'C16').puestos));
  assert.ok(!cargo(g,'C16')&&!cargo(g,'C2')&&!cargo(g,'C5')&&!equipo(g,'Alzadora'));
  assert.equal(g.labores.find(l=>l.labor==='Alce').costo,0);
  saldos(m);
});
test('Capacidad insuficiente limita ingresos a toneladas servidas y conserva compromisos',()=>{
  const r=caso({fijas:{Cosechadora:1},paquete:1}),f=r.frentes[0];
  assert.equal(r.factible,false);assert.equal(r.aprueba,false);assert.ok(r.servidas>0&&r.servidas<400);
  iguales(r.toneladas,r.servidas*25);iguales(r.ingreso,f.referencia*r.toneladas);saldos(r);
  const z=caso({fijas:{Cosechadora:0},paquete:1});
  assert.equal(z.toneladas,0);assert.equal(z.tarifa,null);assert.equal(z.aprueba,false);assert.ok(z.costo>0);
  saldos(z);
});
test('Una ruta sin ciclos completos no inventa venta ni omite costos fijos',()=>{
  const r=caso({km:{'cauca-miranda':150},horas:12,paquete:1});
  iguales(r.rutas[0].ciclo,13.5);assert.equal(r.rutas[0].viajes,0);
  assert.equal(r.toneladas,0);assert.equal(r.ingreso,0);assert.ok(r.costo>0);assert.equal(r.factible,false);saldos(r);
});
test('Dos municipios con reparto 3 a 1 y flota por ciclos de cada recorrido',()=>{
  const x={municipios:['cauca-miranda','cauca-corinto','cauca-miranda'],pesos:{'cauca-miranda':3,'cauca-corinto':1},km:{'cauca-miranda':15,'cauca-corinto':63}};
  const a=caso(x),f=a.frentes[0];assert.equal(f.rutas.length,2);iguales(f.km,27);
  assert.deepEqual(a,caso({...x,municipios:[...x.municipios].reverse()}));
  for(const r of f.rutas){
    iguales(r.ciclo,2*r.km/30+3.5);
    assert.ok(r.viajes<=r.tractos*Math.floor(24*.85*.92/r.ciclo));
    assert.ok(r.tServidas<=r.viajes*35);
  }
  saldos(a);
});
test('Dos frentes, dos modalidades, reparto de toneladas, costos y capital',()=>{
  const r=caso({numero:2,frentes:{F1:{modo:'Manual',peso:3},F2:{modo:'Mecanizado',peso:1}},capital:1000000});
  assert.deepEqual(r.frentes.map(q=>q.t),[300,100]);assert.equal(r.toneladas,10000);
  iguales(r.brechaCaja,Math.max(0,r.capital-1000000));saldos(r);
});
test('Alternativas P1–P10 con alcance, cobertura y horas de cada clase',()=>{
  const f=frente();
  assert.equal(f.comparacionTurnos.length,3);assert.equal(f.alternativas.length,33);
  for(const eq of f.equipos){
    assert.equal(eq.paquetes.length,10);
    for(const q of eq.paquetes){iguales(q.total,q.fijo+q.variable);assert.ok(q.total>=0)}
    for(const q of [eq.paquetes[4],eq.paquetes[9]])iguales(q.combustible+q.operador+q.preventivo+q.correctivo,0);
    iguales(eq.paquetes[9].maquina,eq.eq.precioOfertaT*f.toneladas);
  }
  for(const fija of [1,4,5,8,9,10]){
    const r=caso({paquete:fija});assert.ok(r.frentes[0].equipos.every(e=>e.paq.numero===fija));saldos(r);
  }
  const z=caso({paquete:1,cobertura:5});assert.equal(z.aprueba,false);
});
test('Los compromisos retenidos se computan una sola vez al tercerizar',()=>{
  const a=frente({paquete:5,retenido:0,tenencia:0}),b=frente({paquete:5,retenido:1,tenencia:1});
  const retained=b.equipos.reduce((s,t)=>s+t.paq.nominaRetenida+t.paq.tenenciaRetenida,0);
  assert.ok(retained>0);iguales(b.costo-a.costo,retained*1.06);
});
test('El precio pagado por tonelada no se repite por unidad',()=>{
  const a=frente({paquete:10});iguales(a.directoEquipo,a.toneladas*sumar(a.equipos.map(x=>x.eq),'precioOfertaT'));
});
test('300, 400 y 600 t/día redimensionan equipos y concilian los mismos resultados',()=>{
  const rows=escenarios13({meta:.08});
  assert.deepEqual(rows,escenarios13(normalizar13({meta:.08})));
  assert.deepEqual(rows.map(a=>a.t),[300,400,600]);
  for(const row of rows){
    const r=caso({t:row.t});
    for(const k of ['toneladas','costo','ingreso','utilidad','tarifa','margen','ingresoMeta','utilidadMeta','plantilla'])iguales(row[k],r[k]);
    assert.equal(row.cosechadoras,equipo(r.frentes[0],'Cosechadora').unidades);
    assert.equal(row.camiones,equipo(r.frentes[0],'Tractomula').unidades);
    saldos(r);
  }
});
