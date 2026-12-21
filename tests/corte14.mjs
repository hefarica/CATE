// Ejecutar en la raíz con node --import ./tests/comprobar-v14.mjs --test tests/corte14.mjs
import './resolver.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
const { calcularCorte14, referenciaCorte14 } = await import('../shared/cate/corte14.ts');
const { calcular13, escenarios13 } = await import('../shared/cate/diseno13.ts');

const tarifa = 32892.04592;
const sumar = (xs, k) => xs.reduce((s, x) => s + x[k], 0);
const igual = (a, b, tolerancia = .00001) =>
  assert.ok(Number.isFinite(a) && Math.abs(a - b) <= tolerancia, a + ' difiere de ' + b);
const plan = (x = {}) => calcular13({
  meta: .08, modo: 'Manual', t: 400, pagados: 30, dias: 25, paquete: 1,
  turno: '3x8', corteManual: referenciaCorte14(), ...x
});
const frente = x => plan(x).frentes[0];
const corte = f => f.labores.find(l => l.labor === 'Corte');
const propios = f => f.personal.find(p => p.cargoId === 'C5');
const contrato = tipos => ({vinculo: 'Tercero', fuente: 'Ingresar', tipos});

test('10_PARAMETROS · conserva las cuatro tarifas y su participación sin redondeo anticipado', () => {
  const f = frente(), s = f.corteManual;
  assert.equal(s.fuente, 'Referencia');
  igual(s.tarifaPonderada, tarifa, 1e-9);
  igual(s.toneladasDia, 400);
  igual(s.toneladas, 10000);
  igual(s.costoDia, 13156818.368);
  igual(s.costo, 328920459.2);
  assert.equal(s.tipos.length, 4);
  for (const [tipo, precio, porcentaje, dia, periodo, importe] of [
    [/quemada ordinaria/i, 30392, 70, 280, 7000, 212744000],
    [/verde ordinaria/i, 33157.672, 14, 56, 1400, 46420740.8],
    [/quemada festiva/i, 41971.352, 8, 32, 800, 33577081.6],
    [/verde festiva/i, 45223.296, 8, 32, 800, 36178636.8],
  ]) {
    const fila = s.tipos.find(x => tipo.test(x.nombre));
    assert.ok(fila, String(tipo));
    assert.equal(fila.tarifa, precio);
    assert.equal(fila.porcentaje, porcentaje);
    igual(fila.toneladasDia, dia);
    igual(fila.toneladas, periodo);
    igual(fila.costoDia, importe / 25);
    igual(fila.costo, importe);
  }
  igual(sumar(s.tipos, 'aporte'), s.tarifaPonderada);
  igual(sumar(s.tipos, 'costo'), corte(f).servicio);
  igual(sumar(s.tipos, 'toneladas'), f.toneladas);
});

test('Solo el cortero cambia de planta a servicio. Se conservan los apoyos y la capacidad', () => {
  const propio = frente({corteManual: {vinculo:'Propio'}});
  const anterior = frente({corteManual: undefined});
  const externo = frente();
  igual(propio.costo, anterior.costo);
  assert.ok(propios(propio).costo > 0);
  assert.equal(corte(propio).servicio, 0);
  assert.equal(propios(externo), undefined);
  assert.equal(externo.flota.corteros, 115);
  igual(externo.flota.corteros, propio.flota.corteros);
  igual(externo.plantilla, propio.plantilla - propios(propio).plantilla);
  assert.deepEqual(externo.personal, propio.personal.filter(p => p.cargoId !== 'C5'));
  for (const id of ['C1','C2','C3','C10','C11','C16'])
    assert.ok(externo.personal.some(p => p.cargoId === id && p.puestos > 0), id);
  assert.equal(externo.alce.operadoresTurno, externo.alce.unidades);
  igual(externo.ingreso, propio.ingreso);
  igual(externo.fijo, propio.fijo - propios(propio).costo * 1.06);
  igual(externo.variable, propio.variable + 328920459.2 * 1.06);
  igual(externo.costo, propio.costo + (328920459.2 - propios(propio).costo) * 1.06);
  igual(frente({salarios:{C5:5000000}}).costo, externo.costo);
});

test('Cada tonelada se paga solo en días con caña, incluso con 30 días pagados', () => {
  const base = frente({dias:25,pagados:25});
  for (const dias of [1, 25, 30]) {
    const f = frente({dias,pagados:30});
    igual(f.corteManual.costo, 400 * dias * tarifa);
    igual(f.corteManual.costoDia, base.corteManual.costoDia);
    igual(corte(f).servicio, f.corteManual.costo);
    for (const x of f.corteManual.tipos) igual(x.costo, x.costoDia * dias);
  }
});

test('Se cobra la producción realizable cuando faltan corteros o alzadoras', () => {
  for (const [fijas, t] of [
    [{'Cortador manual':10}, 875], [{'Cortador manual':0}, 0], [{Alzadora:0}, 0]
  ]) {
    const f = frente({fijas});
    igual(f.toneladas, t);
    igual(corte(f).servicio, t * tarifa);
    igual(sumar(f.corteManual.tipos, 'toneladasDia'), t / 25);
    igual(sumar(f.corteManual.tipos, 'costo'), t * tarifa);
    assert.equal(propios(f), undefined);
  }
});

test('Puede concentrarse el 100 % en una modalidad de referencia sin alterar su precio', () => {
  const datos = referenciaCorte14();
  for (const elegida of datos.tipos) {
    for (const x of datos.tipos) x.porcentaje = x === elegida ? 100 : 0;
    const r = calcularCorte14(datos, 10000, 25);
    igual(r.tarifaPonderada, elegida.tarifa);
    igual(r.costo, 10000 * elegida.tarifa);
    assert.ok(r.tipos.filter(x => !x.porcentaje).every(x => !x.costo && !x.toneladas));
  }
  assert.equal(referenciaCorte14().tipos[0].porcentaje, 70);
});

test('Tipo adicional y reparto fraccionario, sin mezclar precio del servicio y venta al ingenio', () => {
  const tipos = referenciaCorte14().tipos;
  tipos[0].porcentaje -= 12.75;
  tipos.push({nombre:'Especial de prueba', tarifa:36500, porcentaje:12.75});
  const f = frente({corteManual:contrato(tipos), tarifas:'Ingresar',
    precios:{corte:54321,cadeneo:11000,alce:10000,fleteFijo:20000,fleteKm:0}});
  igual(f.corteManual.tarifaPonderada, tarifa + (36500 - 30392) * .1275);
  igual(f.corteManual.tipos.at(-1).toneladasDia, 51);
  igual(f.corteManual.tipos.at(-1).costo, 36500 * 1275);
  igual(corte(f).referencia, 54321);
  igual(corte(f).ingreso, 543210000);
  igual(corte(f).piso, corte(f).costo / 10000 / .92);
});

test('Rechaza porcentajes inválidos, precios adulterados, nombres duplicados y mezclas incompletas', () => {
  for (const porcentaje of [-5, 69.99, 70.01, 101, '', null, NaN, Infinity]) {
    const cfg = referenciaCorte14();
    cfg.tipos[0].porcentaje = porcentaje;
    assert.throws(() => frente({corteManual:cfg}), /participación/i);
  }
  const cfg = referenciaCorte14();
  cfg.tipos[0].tarifa++;
  assert.throws(() => frente({corteManual:cfg}), /referencia/i);
  const x = {nombre:'Caña',tarifa:30000,porcentaje:100};
  for (const tarifa of [0,-100,'30000',NaN,Infinity])
    assert.throws(() => calcularCorte14(contrato([{...x,tarifa}]),400,1));
  for (const tipos of [[], [{...x,nombre:' '}], [x,{...x,nombre:' caña ',porcentaje:0}]])
    assert.throws(() => calcularCorte14(contrato(tipos),400,1));
});

test('Los frentes manuales pueden heredar, contratar o usar planta. El mecanizado queda excluido', () => {
  const entrada = {t:1000, numero:4, frentes:{
    F1:{peso:4},
    F2:{peso:3, corteManual:contrato([{nombre:'Otro', tarifa:35000, porcentaje:100}])},
    F3:{peso:2, corteManual:{vinculo:'Propio'}},
    F4:{peso:1, modo:'Mecanizado'}
  }};
  const q = plan(entrada);
  const [a,b,c,d] = q.frentes;
  igual(corte(a).servicio, 10000 * tarifa);
  igual(corte(b).servicio, 7500 * 35000);
  assert.ok(propios(c));
  assert.equal(propios(d), undefined);
  for (const f of [c,d]) {
    assert.equal(f.corteManual,null);
    igual(corte(f).servicio,0);
  }
  igual(q.costo, sumar(q.frentes,'costo'));
  assert.deepEqual(calcular13(JSON.parse(JSON.stringify(q.entrada))),q);
});

test('El servicio aumenta una sola vez el costo variable y la tarifa mínima en cada escenario', () => {
  const editar = precio => contrato([{nombre:'Corte', tarifa:precio, porcentaje:100}]);
  const a = plan({corteManual:editar(30000)}), b = plan({corteManual:editar(31000)});
  const f = b.frentes[0], previo = a.frentes[0];
  igual(f.costo-previo.costo, 1000 * 10000 * 1.06);
  igual(f.fijo,previo.fijo);
  igual(f.variable-previo.variable, 1000 * 10000 * 1.06);
  igual(corte(f).piso-corte(previo).piso, 1000 * 1.06 / .92);
  for (const l of f.labores) {
    igual(l.costo,l.personal+l.equipo+l.taller+l.servicio+l.gg);
    igual(l.fijo+l.variable,l.costo);
    if(l.labor!=='Corte') igual(l.servicio,0);
  }
  for (const alt of f.seleccion.filter(s => s.elegida)) igual(alt.costoFrente,f.costo);
  const base = escenarios13(a.entrada), nueva = escenarios13(b.entrada);
  assert.deepEqual(nueva.map(s=>s.t),[300,400,600]);
  for (const [i,s] of nueva.entries()) {
    igual(s.ingreso,base[i].ingreso);
    igual(s.costo - base[i].costo,s.toneladas * 1000 * 1.06);
    igual(s.utilidad - base[i].utilidad,-s.toneladas * 1000 * 1.06);
  }
});

const {aCRM13,aLocal13} = await import('../shared/cate/puente13.ts');
const {evaluarModelo,puntoEquilibrio} = await import('../shared/cate/engine.ts');

test('CRM · el diseño y la maestra concilian por labor, frente y punto de equilibrio', () => {
  const variantes = [
    {pago:'Propio',monitores:1,tenencia:.15,retenido:.23,recogedores:3,dias:18,pagados:25,corteManual:{vinculo:'Propio'}},
    {pago:'Tercero',vinculoRec:'Tercero',rec8:280000,rec12:460000},
    {t:650,equipos:{Alzadora:{intervalo:127,horometro:120}},
      municipios:['cauca-caloto','cauca-miranda'],fleteCalculo:'Municipios'},
    {fijas:{Tractomula:0}},
    {fijas:{'Cortador manual':15}},
    {numero:3,t:850,frentes:{F1:{peso:3,modo:'Manual'},F2:{turno:'12x24',peso:2,corteManual:{vinculo:'Propio'}},F3:{pago:'Propio',modo:'Mecanizado'}}},
    {t:500,ajustes:{camionetaTallerMes:5230000,ggPct:.12},salarios:{C5:2213149,C1:3778814,C9:2843124},recogedores:2}
  ];
  for (const turno of ['3x8','2x12','12x24']) for (let paquete=1;paquete<=10;paquete++) {
    for (const modo of ['Manual','Mecanizado']) for (const cfg of variantes) {
      const q=plan({modo,turno,paquete,...cfg});
      const m=aCRM13(q), r=evaluarModelo(m), puntos=puntoEquilibrio(m,r);
      igual(r.total.costo,q.costo);
      igual(r.total.margen,q.utilidad);
      assert.equal(Math.round(r.total.costo), Math.round(q.costo));
      for (const d of q.frentes) {
        const f=r.frentes.find(x=>x.frente.id===d.id);
        const pe=puntos.find(x=>x.frenteId===d.id);
        igual(f.costo,d.costo);
        igual(f.ingreso,d.ingreso);
        igual(f.servicioCorte??0,corte(d).servicio);
        igual(pe.costoFijoPeriodo,d.fijo);
        if(d.toneladas) igual(pe.costoVariablePorT,d.variable/d.toneladas);
        if(d.pe!=null) igual(pe.tEquilibrioDia,d.pe);
        if(d.peMeta!=null) igual(pe.tMetaDia,d.peMeta);
        for (const l of d.labores.filter(x=>x.activa)) {
          const item=f.labores.find(x=>x.labor.split(' ')[0]===l.labor);
          igual(l.costo,(item.manoObra+item.equipos+item.materiales)*(1+m.periodo.ggPct));
          igual(l.ingreso,item.ingreso);
        }
      }
    }
  }
});

test('CRM · el costo se recalcula desde la maestra aunque la propuesta permanezca intacta', () => {
  const m=aCRM13(plan({turno:'12x24',pago:'Propio'}));
  const costo=()=>evaluarModelo(m).total.costo;
  const inicial=costo(), gg=1+m.periodo.ggPct;
  m.periodo.camionetaTallerMes+=150000;
  igual(costo(), inicial+150000*gg);
  m.frentes[0].corteContratadoT+=1200;
  igual(costo(), inicial+(150000+1200*10000)*gg);
  for (const id of ['C3','C9','C14','C16']) {
    const antes=costo();
    m.cargos.find(c=>c.id===id).salarioBase+=300000;
    assert.ok(costo()>antes,id);
  }
  const antes=costo();
  m.cargos.find(c=>c.id==='C3').personasPorFrente.F1++;
  assert.ok(costo()>antes);
  const conPersonal=costo();
  m.equipos.find(eq=>eq.tipo==='Alzadora').precioGal+=500;
  assert.ok(costo()>conPersonal);
  igual(m.proyecto13.costo,inicial);
});

test('El vínculo propio explícito descarta un destajo residual, también por frente', () => {
  const p=plan({numero:2, t:800, destajo:75000, frentes:{F1:{corteManual:{vinculo:'Propio'}}}});
  const z=aLocal13(p,{Periodo:[{}]});
  igual(z.Frentes[0].destajo,0);
  igual(z.Frentes[1].destajo,tarifa);
  assert.ok(z.Apoyos.some(x=>x.frente==='F1'&&x.cargo==='Cortador manual'));
  assert.ok(!z.Apoyos.some(x=>x.frente==='F2'&&x.cargo==='Cortador manual'));
});
