# Progreso app catecrm (2026-12-20 11:35)

Proyecto webdev: /home/ubuntu/catecrm (wdp_ed5d693277508c7be235bfd3), template web-db-user, puerto 3000, dev command "web" declarado (start vía webdev.config POST runtime/dev-commands {"name":"web","action":"start"}).
Docs: architecture.md, requirements.md.

## Hecho
- shared/cate/types.ts, paquetes.ts (P1..P10 + coberturaPaquete), engine.ts (costoCargo, valorHorasTrabajadas, tarifaLabor, tarifaFrente, demandaLabor, costoEquipo (modos desde paquete; mix aporta tarifas operador), evaluarModelo, eqPaquete, simularPaquetes, optimizar, puntoEquilibrio, sensibilidadToneladas, validarEscenario, probarModelo (15 chequeos QA), analizarControl (Control interface), canonAHora), seed.ts (datos CATE 2026: 5 frentes, 4 ingenios, distancias, 15 cargos con personas F1/F3, 8 equipos activos F1+F3, mixes), engine.test.ts (9 pruebas OK, vitest include shared).
- Motor base: total costo 2.202,8 MM, margen -751,8 MM (MO incluye toda la nómina, 149+149 personas). PE F1 613 t/d, F3 729 t/d. Optimizador elige P4 en todos los equipos.
- drizzle/schema.ts: users + cate_workspaces(modelo json, capitalInicial), cate_escenarios(modelo, resultado, motivos, estado borrador/aceptado/cancelado/inviable, viable), cate_registros, cate_horas, cate_facturas, cate_gastos, cate_pagos. Migración aplicada (pnpm db:push).
- server/cate/router.ts (tRPC cate: workspaces, modelo.get/save/capital/importar, escenarios list/crear/aceptar/cancelar/restaurar/remove, registros/horas/facturas/gastos/pagos list/upsert/remove, control.get, qa). Registrado en server/routers.ts.
- Cliente: index.html fuentes (Bricolage Grotesque, IBM Plex Sans/Mono), index.css paleta marfil/verde caña/ámbar; components/cate/format.ts (cop, mm, mmS, pct, t, h, hoy, tono); contexts/ModeloContext.tsx (useModelo: workspaceId, setWorkspaceId, modelo, setModelo, resultado, optimo, equilibrio, dirty, guardar(forzar), capitalInicial, actualizarCapital, recargar); components/cate/ui.tsx (PageHeader, Kpi, Seccion, Vacio, CampoNum); components/cate/Shell.tsx (sidebar, selector workspace, GuardarBarra, Login).
- App.tsx rutas lazy: /, /config/periodo, /config/frentes, /config/cargos, /config/equipos, /simulador, /operacion, /mantenimiento, /finanzas, /presupuesto, /importar, /escenarios, /pruebas. Stubs en client/src/pages/cate/*.tsx. client/public/manus-routes.json.

## Pendiente
- Home.tsx (código escrito en conversación, reescribir), Simulador.tsx (yo).
- Subagentes: config pages (A), operación/finanzas/presupuesto (B), importar Excel (xlsx dep) + escenarios + pruebas (C).
- app.config.ts logoUrl PNG; dev server start; verificar; commit+push checkpoint.
- Resto entregables: respuesta impacto operador, guion P10, slides, skill v10, respuesta agronte-resolutivo-total.
- V11 inventario subagente job_wmRVs1QS → /home/ubuntu/work5/V11_INVENTARIO.md

## Auditoría Frente 1 (20-dic-2026)
- Guardavías corregidos de 48 a 16 por frente en `shared/cate/seed.ts` (doble multiplicador por grupos). Operación total: 119 personas, margen +54,8 MM (3,8 %).
- `plan.ts`: `auditarPlanta()` (heurística: cuadrillas por grupo ≥ 5), `AUDITORIA_F1` (cifras del PDF) y `compararConAuditoria()`.
- `probarModelo()`: revisiones «Planta F1/F3 sin doble conteo de grupos» y «Equilibrio F1 coherente con la auditoría (545,3 t/día)».
- Rutas: `/` y `/nuevo` → NuevoProyecto; `/panel` → Home.

## Nuevo proyecto: estructura mínima y tarifa rentable (20-dic-2026, pedido Héctor pasted_content_4)
- Turno "12/24": 3 operadores por equipo, 2 trabajan 12 h/día y 1 descansa; factorHorasPersona 2/3 (MODELOS_TURNO en plan.ts). periodo.operadoresPorEquipo.
- Operadores = equipos × operadores por equipo (C6,C7,C8,C9). Alzadores mecanizado = 1 por unidad de alce × turnos (regla V11).
- Guardavías: mínimo 5, opción 3; propio (salario periodo) vs tercero (jornal 12 h × días con caña). proponerGuardavias elige el más barato (por defecto 3 terceros). jornalSugerido = (salario+auxilio)×1,5/30 ≈ 193.000.
- tarifas.modo "rentable": resolverTarifasRentables → tarifa por labor = costo/(1−meta) repartido por costo de cada labor (4 labores); transporte repartido flete fijo/km.
- Jornada ahora es advertencia, no bloquea veredicto. Tolerancia meta 1e-4.
- Estructura en viabilidad.estructura; UI secciones "Estructura mínima del frente" y "Tarifa rentable por labor".
- Prueba: 400 t/día mecanizado INCAUCA Cauca 12/24: 3 cosechadoras, 9 operadores (6 activos), 9 alce (27 op), 3 cadeneo, 3 transporte; 85 personas; margen 8,00 %; alce tarifa requerida 21.457 COP/t vs ingenio 10.831.

## Idempotencia del generador (20-dic-2026)
- Sin detalle.turno, generarProyecto simula 12/24, 2x12 y 3x8 y devuelve el de menor costo; estructura.turnoAuto y turnoJustificacion informan la elección. Restablecer los valores por defecto da exactamente el mismo modelo (pruebas "idempotencia e isomorfismo").
- scripts/simulacion_escenarios.ts: simulación 300/400/600 + tope de alce (movido a la habilidad cate-crm-generador-frente-rentable).

## Mejor opción por labor (20-dic-2026, feedback Héctor)
- decidirLabores(e, m, fixed): por labor prueba P1–P10 con el motor completo (evaluarModelo) y lee el costo de esa labor; alce además varía alzadores por unidad {V11=mt.turnos, 2, 1, 0} × {propio nómina, tercero jornal 12 h} (80 opciones). Propuesta = menor costo con ≥1 alzador por unidad; "sin alzador" queda como escenarioSinAlzador a validar.
- tarifaJusta = costo labor ÷ (1−meta), solo costo propio de la labor; la tarifa a cobrar (resolverTarifasRentables) suma fijos compartidos.
- estructura.decisiones; UI "Mejor opción por labor" + columna "Tarifa justa" en la tabla rentable. Pruebas: 10 paquetes por labor, elegida = mínimo, decisiones iguales con turno auto o explícito.

## Corrección 20-dic-2026 (Héctor): alzador vs recogedores
- Alzador (C2) = operador que va manejando la alzadora: 1 por máquina y turno activo, OBLIGATORIO; propio o puesto por el tercero que alquila (solo paquetes con operador del tercero).
- Recogedores (C16 "Recogedor de caña", salario de referencia = C5 cortador manual): personas a pie detrás de la máquina; base 3 por máquina y turno (RECOGEDORES_BASE); variantes 3/2/1/0 × propio/tercero por jornal.
- Se eliminó la variante "sin alzador". adoptarDecisiones(): el plan adopta la mejor opción por labor (paquete + personal de alce); el paquete forzado por el usuario manda.
