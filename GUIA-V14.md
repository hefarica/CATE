# CATE V14 · Guía de uso y alcance

## Empezá acá

1. Abrí el HTML en Edge o Chrome. El cálculo funciona sin conexión. Conservá el original de V13.
2. En **Nuevo proyecto** elegí la modalidad, la demanda, el ingenio, los municipios, las tarifas y el margen. Para cada frente podés fijar condiciones adicionales. Generá el plan.
3. Abrí **Simulaciones y datos**. Elegí el escenario en el selector o hacé clic en el código de una fila. Los botones Frentes, Labores, Personal, Equipos, Rutas y Cierres mantienen el escenario elegido. Con **Llevar al formulario** podés editar una alternativa antes de crear otro proyecto.
4. En **Personal y equipos** seleccioná Plazas o Unidades. En amarillo se diligencian datos de identificación. En Datos de campo registrá mediciones y soportes. Aplicá los valores al diseño para actualizar el costo. En Cotizaciones, distinguí el precio vigente del precio en edición y aplicá la oferta para recalcular. La cuota de financiación y el alquiler comparable son referencias alternativas.
5. **Guardar versión** conserva la configuración. Para una copia portable, descargá el respaldo JSON y probá abrirlo con **Abrir respaldo**. En **Excel completo** se exportan los valores calculados. **Excel filtrado** respeta los filtros de la tabla en pantalla.
6. Para comenzar la ejecución, volvé al proyecto y elegí **Crear proyecto**. Alimentá las entradas de caña, jornadas, bitácora, servicios, costos y caja. Abrí **Presupuesto y ejecución del diseño** para revisar el control del plan. En el simulador clásico las modificaciones del presupuesto se evalúan con sus propios criterios.
7. Para llevar una versión anterior a otro archivo o navegador usá el respaldo de ese espacio. Los navegadores pueden aislar cada archivo local. La función de respaldo evita depender de la caché. Guardá los datos personales y financieros en un lugar privado.

## Qué se compara

- La matriz contrasta 300, 400 y 600 t/día y agrega la demanda propia si es diferente. Cada volumen se simula con 2 × 12, 3 × 8 y 12/24, en P1 a P10 y una mezcla seleccionada por clase de equipo. Para poder comparar se sustituyen las restricciones específicas de turno y paquete en esta vista. El diseño de partida se conserva.
- Los casos de diagnóstico incluyen configuraciones con restricciones. Revisá la columna de estado y los avisos antes de contratar. La cobertura de un puesto durante 24 horas requiere dos relevos de 12 horas o tres de 8. En 12/24 hay tres grupos, con dos activos en el día. El personal adicional de reserva y de descanso se muestra aparte.
- El alzador C2 maneja la alzadora. C16 corresponde al apoyo manual de recogida. La cosecha mecanizada sin alzadora excluye el alce independiente. Los operadores incluidos en un paquete no generan otro cargo por el mismo servicio. Si la nómina o la tenencia continúan, se conserva la fracción declarada.
- La propuesta de tarifa se calcula sobre el costo y la meta de margen sobre la venta. La rentabilidad a la tarifa de referencia puede ser distinta. Las horas estimadas, los precios, los contratos, las distancias y los salarios de ejemplo requieren validación. El equilibrio mantiene la estructura de costos fija y solo aplica mientras la capacidad permita ese volumen.
- **Condiciones CRM** usa el configurador alterno del proyecto compartido. Permite probar las 47 condiciones de origen, ver las aplicadas y las rechazadas y analizar el efecto económico. Tiene sus propias reglas. Si rechaza el jornal o la estructura, registra el motivo. Cambiar esa vista conserva la configuración principal.
- **ZIP y auditoría** presenta los dos motores bajo la misma maestra, con la nómina conservada y liberada. Las diferencias se calculan sobre la nómina neta de liberaciones. En **Casos del ZIP** se identifican las proyecciones de Miranda y Caloto a INCAUCA. Los resultados originales que cobraban un turno de 12 horas por un día completo permanecen solo para trazabilidad.
- La maestra del ZIP identifica cargos, cantidades, equipos, contratos y parámetros. Las plazas y los identificadores de unidad se generan para planear. No equivalen a personas contratadas ni a una matrícula verificada. En los datos de operación no hay registros de producción reales precargados.

## Control de operación

El día de caña comienza a las 06:00. Las entradas anteriores se asignan al día previo. Se respeta la fecha que ya viene contabilizada cuando el CRM entrega un registro diario sin hora. El producido usa las toneladas y el precio de entrada. Si el CRM no reporta ese precio, se identifica la estimación del frente.

En el balance se separan producido, facturado, cobrado, costo causado y pagado. Las horas de la bitácora, el seguimiento físico del combustible y el control de jornadas sirven para revisar la operación. Los comprobantes de costos alimentan el causado una sola vez. La utilidad es provisional mientras falten comprobantes. Los movimientos con posible duplicidad se marcan sin eliminarlos.

El control por frente calcula la cuota de los días activos restantes a partir de las toneladas ingresadas. El presupuesto flexible mantiene los fijos del periodo y ajusta los variables a las toneladas recibidas. La vista de caja respeta el saldo de apertura y los movimientos anteriores al intervalo. En el CRM, los pagos sin frente quedan sin distribuir.

## Intercambio

La plantilla CRM del ZIP exporta las hojas Periodo, Frentes, Ingenios, Distancias, Cargos, Equipos, Mix, Registros, Horas, Facturas, Gastos y Pagos. Si se descarga la plantilla de un diseño se agrega la hoja Diseño CATE, que conserva parámetros, dotación y condiciones del proyecto. Mantené esa hoja para una recuperación completa. Al importar, las ediciones de las tablas alimentan la maestra. El diseño original queda como referencia. El botón **Abrir maestra CRM** abre una vista independiente sin sobrescribir el espacio.

La versión HTML opera localmente. En la versión React, la ruta /datos consulta el espacio seleccionado, sus versiones y los registros autorizados por el servidor. Los datos locales previos de ofertas, cruces, jornales y campo se leen desde el navegador que los contiene. La conexión a una base de producción requiere la configuración del servicio original. Este paquete no publica la aplicación ni incluye contraseñas.
