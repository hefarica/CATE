import './resolver.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calcular13 } from '../shared/cate/diseno13.ts';
import { referenciaCorte14 } from '../shared/cate/corte14.ts';
import { estructura14 } from '../shared/cate/estructura14.ts';

const base={meta:.08,modo:'Manual',t:400,guardas:3,minimo:3,ayudantes:2,despachadores:1,
  turno:'12x24',recogedores:4,jornadaDetallada:1,tarifaOperador:'Jornal',corteManual:referenciaCorte14()};
const cerca=(a,b)=>assert.ok(Math.abs(a-b)<.01,a+' ≠ '+b);
const suma=(rs,i)=>rs.reduce((t,r)=>t+r[i],0);
function revisar(q,f){
  const e=estructura14(q,f);
  assert.equal(e.diferencia,0);
  assert.equal(e.resumen.length,5);
  assert.doesNotMatch(e.html,/NaN|Infinity|undefined/);
  for(const tabla of [e.filas,e.resumen])for(const row of tabla){
    assert.equal(row.length,tabla[0].length);
    assert.ok(row.every(c=>typeof c==='string'||Number.isFinite(c)));
  }
  const asientos=e.filas.slice(1);
  cerca(suma(asientos,10),f.costo);
  for(const l of f.labores){
    const rs=asientos.filter(r=>r[1]===l.labor);
    const tot=e.resumen.find(r=>r[1]===l.labor);
    cerca(tot[4],l.costo);cerca(tot.slice(10).reduce((a,x)=>a+x,0),l.costo);
    cerca(suma(rs,10),l.costo);
    if(!l.activa){assert.equal(tot[2],'No aplica');assert.equal(rs.length,0);continue;}
    if(!f.toneladas){assert.equal(tot[7],'');continue;}
    cerca(suma(rs,11),l.costoT);cerca(tot[7],l.propuesta);
    assert.ok(tot[7]*(1-q.entrada.meta)>=l.costoT-1e-6);
  }
  for(const m of f.equipos){
    const rs=asientos.filter(r=>r[2]===m.tipo);
    const especialistas=rs.filter(r=>r[4]==='Técnicos');
    assert.equal(especialistas.length,3);
    cerca(suma(especialistas,13)+suma(especialistas,14),m.tecnica.horas);
    if(m.tipo==='Vagón cañero')assert.ok(!rs.some(r=>['Operadores','Combustible'].includes(r[4])));
  }
  return asientos;
}

test('P1 a P10 · la suma de partidas reproduce labor, tarifa y frente en ambas modalidades',()=>{
  for(const modo of ['Manual','Mecanizado'])for(let paquete=1;paquete<=10;paquete++){
    const q=calcular13({...base,modo,paquete,retenido:.2,tenencia:.1,tarifaTaller:paquete%2?'Demanda':'Contrato'});
    const f=q.frentes[0],rs=revisar(q,f);
    if([5,8,10].includes(paquete))for(const x of rs.filter(r=>r[4]==='Técnicos')){
      assert.equal(x[10],0);assert.ok(x[12]>=0);
    }
    if(paquete===4)for(const m of f.equipos){
      const asientos=rs.filter(r=>r[2]===m.tipo);
      cerca(suma(asientos,10),m.paq.total);
      cerca(suma(asientos.filter(r=>r[4]==='Técnicos'),10),m.paq.detalleAdministracion.taller);
    }
    if(paquete===1){
      const taller=f.personal.filter(p=>['C13','C14','C15'].includes(p.cargoId)).reduce((a,p)=>a+p.costo,0);
      cerca(suma(rs.filter(r=>r[4]==='Técnicos'),10),taller);
      cerca(suma(rs.filter(r=>r[5]==='Traslado de taller'),10),f.movilidad);
    }
  }
});

test('Canon con operador y servicio de corte · las guías nunca se suman y el HTML escapa nombres',()=>{
  const corteManual={...referenciaCorte14(),fuente:'Ingresar'};
  corteManual.tipos[0].nombre='<img src=x onerror=alert(1)>';
  const q=calcular13({...base,corteManual,paquete:9,equipos:{Alzadora:{operadorEnCanon:1,salarioP9:2600000}}});
  const f=q.frentes[0],rs=revisar(q,f);
  const o=rs.find(r=>r[2]==='Alzadora'&&r[4]==='Operadores');
  assert.equal(o[10],0);assert.ok(o[12]>0);
  cerca(suma(rs.filter(r=>r[8]==='t'&&r[1]==='Corte'),10),f.corteManual.costo);
  const {html}=estructura14(q,f,{proveedores:{'F1 · Alzadora · P9':'<script>prueba</script>'}});
  assert.doesNotMatch(html,/<img|<script>/);assert.match(html,/&lt;img/);assert.match(html,/&lt;script/);
});

test('Cero toneladas · conserva los costos fijos y oculta los pisos sin base',()=>{
  const q=calcular13({...base,paquete:1,fijas:{Alzadora:0},corteManual:{vinculo:'Propio'}});
  assert.equal(q.toneladas,0);
  const f=q.frentes[0];revisar(q,f);
  const alterado=structuredClone(f);
  alterado.labores[0].costo+=1000;
  assert.equal(Math.round(estructura14(q,alterado).diferencia),1000);
  assert.match(estructura14(q,alterado).html,/Revisá la conciliación/);
});

test('Multifrente · nómina propia, tercerizados y técnico por rutina en paquetes mixtos',()=>{
  const q=calcular13({...base,numero:2,t:805,tarifaTaller:'Demanda',pago:'Tercerizado',vinculoAyu:'Tercero',
    equipos:{Alzadora:{pmC13:24,corrC13:80,horaC13:65000}},
    paquetes:{Alzadora:3,'Tractor cadeneo':1,'Vagón cañero':4,Tractomula:10,Cosechadora:5},
    frentes:{F2:{modo:'Mecanizado',turno:'3x8'}}});
  for(const f of q.frentes){
    const rs=revisar(q,f);
    if(f.id==='F1'){
      const m=rs.find(r=>r[2]==='Alzadora'&&r[5]==='Mecánico');
      cerca(m[10],(m[13]+m[14])*65000);
    }
  }
});


test('Traslado 24 h y administración · valida un solo cobro e identifica la ruta sin cotizar',()=>{
  const administracion=[
    {frente:'Todos',nombre:'Analista',vinculo:'Propio',cantidad:1,salario:2400000},
    {frente:'Todos',nombre:'Logística de campo',vinculo:'Jornal',cantidad:2,tarifa:180000},
    {frente:'Todos',nombre:'Archivo',vinculo:'Tercerizado',cantidad:1,tarifa:170000},
    {frente:'Todos',nombre:'Contabilidad',vinculo:'Incluido',cantidad:1,salario:3500000},
  ];
  for(const modo of ['Mecanizado','Manual'])for(const turno of ['3x8','12x24']){
    const q=calcular13({...base,modo,turno,paquete:5,administracion,vehiculosRuta:2,politicaRuta:'Comparar',cobroRuta:'Trayecto',precioRuta:120000});
    const f=q.frentes[0],rs=revisar(q,f);
    cerca(suma(rs.filter(r=>r[4]==='Ruta de personal'),10),2*2*25*(turno==='3x8'?3:2)*120000);
    cerca(suma(rs.filter(r=>r[4]==='Administración'),10),f.costoAdm);
    cerca(suma(rs.filter(r=>r[5]==='Logística de campo'),10),25*2*180000);
    cerca(suma(rs.filter(r=>r[5]==='Archivo'),10),30*170000);
    cerca(suma(rs.filter(r=>r[5]==='Contabilidad'),10),0);
    const otro=calcular13({...base,modo,turno,paquete:5,cobroRuta:'Pendiente'});
    assert.match(estructura14(otro,otro.frentes[0]).html,/Falta cotizar/);
  }
});
