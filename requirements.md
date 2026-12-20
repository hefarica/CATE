# CATE CRM — Requisitos

Fuente: pedidos de Héctor Fabio Riascos Castro (contratista CATE, Valle del Cauca) + modelo Excel V11.

## 1. Configuración desde cero
- Periodo sin mes: 25 o 30 días; vistas por día, 15 días (quincena), semana y periodo; días pagados vs días con caña.
- Parámetros legales Colombia 2026 editables (SMMLV, auxilio, jornada, recargos, prestaciones, SS).
- Frentes (ha, t/día, t/ha, modalidad, turno 2×12/3×8, ingenio), ingenios con sus tarifas por labor y distancias.
- Cargos y staff por frente (guardavías, alzadores de caña, ayudantes, jefes de cuadrilla, cortadores, operadores, tractoristas, conductores, despachadores, supervisores, monitores, mecánicos, soldadores, técnicos), propio o tercero.
- Equipos por frente (cosechadora, alzadora, tractor cadeneo, tractomula, vagón cañero, etc.) con componente de mano de obra, equipos, mtto, consumibles, rendimiento y capacidad instalada; selección propio/alquiler/canon/pago por tonelada y paquete P1..P10.
- Importar todo desde un Excel maestro y descargar la plantilla.

## 2. Modelo y optimización
- Costos por persona y equipo en periodo, quincena, semana, día y hora; MM por labor, componente, frente e ingenio.
- Ingreso por equipo/frente por tarifa; confrontación ingreso vs costo.
- Función objetivo: maximizar margen sujeto a rentabilidad mínima (meta) y cobertura mínima de componentes.
- Punto de equilibrio por equipo y por tonelada; sensibilidad: cuánto cuesta operar con 400, 300, 600 t/día y qué labor se resiente más.
- Escenarios: crear, guardar, aceptar (recalcula), cancelar (conserva presupuesto anterior); decisión inviable bloqueada (margen < meta o jornada > 42 h/sem); restaurar versión.
- Pruebas del modelo (ProbarCATE): validaciones automáticas con resultado ok/error.

## 3. Control de la ejecución
- Programación de personal por frente/turno; seguimiento de horas extra, horas por cargo, puesto, persona, equipo, frente y labor.
- Planeación de mantenimiento (PM por horas, correctivo), consumo de combustible e indicadores (gal/t, COP/t).
- Carga de facturas a ingenios; servicios prestados vs facturado; caña ya ingresada.
- Costos y gastos: por contratista, servicio, labor, personal, nómina, repuestos, combustible, gastos administrativos.
- Utilidad al día: ingreso devengado (t ingresadas × tarifa) − costo causado.
- Costo estimado vs causado; toneladas y valor por tarifa pendientes de facturar y su efecto en ganancia/pérdida.
- Estado de cuentas: cartera por cobrar, cuentas por pagar, capital de trabajo inicial y saldo final.
- En volumen: cuánta caña falta ingresar (o cuánto costo bajar) para cubrir el saldo y llegar al margen objetivo.
- Control presupuestal: presupuesto por frente/labor vs causado, desviación.

## 4. Restricciones
- Datos por usuario/espacio de trabajo; el dueño del espacio es el usuario logueado.
- Cifras en MM COP y COP/t con signo; no inventar cifras: todo se calcula del motor o se ingresa.
