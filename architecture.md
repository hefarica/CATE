# CATE CRM — Arquitectura

## Propósito
Suite SaaS (multi-espacio de trabajo, un usuario Manus puede tener varios contratistas) para el contratista CATE de cosecha de caña del Valle del Cauca. Integra el modelo Excel V11 (`CATE-Multifrente-V11.xlsm`, 159 hojas) en una app web: **configurar desde cero → simular/optimizar con rentabilidad mínima como función objetivo → controlar la ejecución real** (programación, horas, mantenimiento, combustible, facturas, cartera, cuentas por pagar, capital de trabajo, control presupuestal).

## Stack
- React 19 + Vite + Tailwind 4 + shadcn/ui (cliente), Express + tRPC 11 + Drizzle ORM + MySQL administrado (servidor).
- Motor de cálculo **puro TypeScript en `shared/cate/`**, sin dependencias de React ni BD, usado por cliente (simulador en vivo) y servidor (persistencia de escenarios). Probado con vitest.
- Importación/plantilla Excel con SheetJS (`xlsx`) en el cliente; se envía JSON validado por zod al servidor.

## Estructura
```
shared/cate/
  types.ts        Tipos de entrada del modelo (Periodo, Frente, Ingenio, Cargo, Equipo, MixEquipo, Registros)
  paquetes.ts     Definición de los 10 paquetes de terceros P1..P10 (máquina × operador × mtto)
  engine.ts       Motor: costos por hora/periodo, ingresos por labor, margen, punto de equilibrio,
                  optimizador (función objetivo = margen sujeto a margen mínimo y cobertura),
                  sensibilidad de toneladas, QA (ProbarCATE), control de ejecución
  seed.ts         Datos base CATE 2026 (PASO01..PASO06, 18_LEGAL, MX_*)
  engine.test.ts  Pruebas del motor
server/cate/
  router.ts       tRPC: workspaces, periodo, frentes, ingenios, cargos, personal, equipos, mix,
                  registro, horas, facturas, gastos, pagos, capital, escenarios, qa
drizzle/schema.ts Tablas cate_* (scoped por workspaceId)
client/src/pages/   cate/*.tsx — una página por módulo
client/src/components/cate/  Piezas UI compartidas (Money, KPI, PageHeader, TablaEditable)
```

## Modelo de datos (esquema maestro)
1. **Periodo** (sin mes): días de operación (25/30), días pagados, días con caña, horas/día, parámetros legales 2026 (SMMLV 1.750.905, auxilio 249.095, jornada 42 h/sem, 210 h/mes), recargos (nocturno 35 %, HE diurna 25 %, HE nocturna 75 %, dominical 90 %), factor de uso 0,85, disponibilidad 0,92, eficiencia 0,88, GG 6 %, meta de margen (rentabilidad mínima) y cobertura mínima.
2. **Frentes**: modalidad (Manual/Mecanizado), ha, t/día pactadas, t/ha, turno (2×12 h / 3×8 h), ingenio asignado.
3. **Ingenios y tarifas**: corte manual/mecánico, cadeneo manual/mecánico, alce, flete fijo, flete por km, pago caña (COP/t). **Distancias** frente → ingenio.
4. **Cargos**: salario base, auxilio, prestaciones (cesantías, intereses, prima, vacaciones, dotación), seguridad social (salud 8,5 %, pensión 12 %, ARL 4,35 %, caja 4 %, ICBF 3 %, SENA 2 %), propio/tercero + recargo tercero. **Personal por frente** (personas por cargo).
5. **Equipos por frente**: unidades, rendimiento t/h, costo propio COP/h, alquiler COP/h, canon COP/mes, precio oferta COP/t, diésel gal/h y precio, PM y correctivo COP/h, mtto tercero COP/h, llantas %, y **mix** (máquina / operador / mtto / diésel incluido) escogido entre P1..P10.

## Flujo de la app
`Inicio` → `Configuración (wizard)` → `Equipos y paquetes` → `Simulador y optimizador` (escenarios, aceptar/cancelar, inviable protegido) → `Operación` (diario, horas, mtto, combustible) → `Finanzas` (facturas, gastos, pagos, cartera, capital, utilidad al día) → `Control presupuestal` → `Pruebas del modelo (QA)`.

## Decisiones clave
- Reglas tomadas de la V11: cancelar recomendación conserva presupuesto; aceptar recalcula rentabilidad; cambiar turnos exige nueva aceptación; decisiones inviables (margen < meta o jornada > 42 h/sem) se bloquean con alerta.
- Correcciones aplicadas respecto al Excel v9: el total **incluye** el costo del operador tercero y **libera** de la nómina (PASO05) a los operadores propios cuando el operador pasa a tercero (evita doble conteo).

## Diseño visual
Tres estilos considerados: (1) "Campo de caña al amanecer" — fondo marfil, verde caña profundo, ámbar de zafra (p=0,07); (2) "Tablero industrial" — gris carbón, naranja seguridad (p=0,05); (3) "Oficina financiera clásica" — blanco, azul corporativo (p=0,08). **Elegido: (1) Campo de caña al amanecer.**
- **Movimiento**: modernismo agrario colombiano (Cenicaña + panel contable).
- **Principios**: cifras primero (todo número en MM COP COP/t con signo y color), densidad controlada, jerarquía numerada 1→N como el Excel (PASO 01, PASO 02…), estado visible (viable/inviable, aceptado/borrador).
- **Color**: marfil `#F7F3E8`, verde caña `#1F5B3A`, verde joven `#7FB069`, ámbar zafra `#D98324` (color firma), rojo ladrillo para pérdidas `#B23A2E`.
- **Layout**: barra lateral fina con pasos numerados; contenido en franjas horizontales (cinta de KPIs, tabla, desglose), no rejilla centrada.
- **Elementos firma**: cinta de KPIs tipo "cuota diaria" y barra de progreso por frente con textura de caña; etiquetas tipo placa de campo (mayúsculas espaciadas).
- **Interacción**: edición en línea, recalculo inmediato (el motor vive en el cliente), guardar escenario.
- **Tipografía**: "Bricolage Grotesque" títulos; "IBM Plex Sans" texto; "IBM Plex Mono" cifras.
- **Esencia**: el panel de costos de la zafra para contratistas CATE — preciso, operativo, sin adornos.
- **Voz**: directa, de campo y de contabilidad. Ej.: "3 × 8 h le cuesta $18,38 MM menos al periodo. Sigue en pérdida."
- **Marca**: "CATE" en Bricolage con un corte de caña diagonal sobre la A.
