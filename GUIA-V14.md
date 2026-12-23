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

## Tren cañero y tarifa integral

En **Nuevo proyecto**, definí el objetivo de toneladas, la modalidad, el ingenio, los municipios y la rentabilidad. El apartado **4 · Trenes cañeros** activa la optimización en las altas nuevas. Para simularla en un diseño anterior, abrilo y elegí **Optimizar trenes** en el frente. El presupuesto confirmado se conserva hasta que elijas crear o actualizar el proyecto.

### Cómo leer la sugerencia

- CATE usa las toneladas y la distancia de cada municipio. Calcula por separado la ida cargada, el regreso vacío y la permanencia en ambos extremos. La flota queda dedicada por ruta. Cada municipio redondea su última carga a un viaje completo. Las posiciones de servicio limitan los viajes agregados del frente.
- El motor usa una composición común por frente. Compara los modelos habilitados y filtra por ejes, peso y permisos declarados para cada corredor. Entre armados de igual tamaño conserva los de mayor carga útil al mismo precio de clase. Cuando faltan soportes, la simulación queda en prefactibilidad. Nunca equivale a una autorización de circulación.
- En automático evalúa 0, 1 o 2 avances en cada extremo por ruta. Parte de las mulas mínimas por ciclo, evalúa hasta tres adicionales si la cola afecta la entrega, con límite de 24 por ruta. Los controles permiten fijar otras cantidades de avances. Las colas se simulan en operación continua con siete días de estabilización. La cuota utiliza la ventana útil, los ciclos completos y el límite diario observado en el patio. Los finalistas pasan por el presupuesto del frente con sus paquetes, turnos y taller. Se prioriza cumplir la cuota, luego el volumen atendido, las condiciones presupuestales y el menor costo. Es una búsqueda sobre estas configuraciones.
- Cada avance agrega un juego de vagones. Solo las mulas suman conductores. El costo por horas del vagón incluye la ocupación del juego durante los servicios. El canon incluye todos los vagones disponibles. Peajes, intercambios y apoyos opcionales se ingresan únicamente si quedan fuera de la tarifa. El valor de referencia del ACPM para el optimizador es editable en Equipos.
- El informe presenta el ahorro frente a la mejor alternativa del otro grupo cuando ambas cumplen la cuota. Revisá **Comparar con y sin avances**, la tarifa mínima de transporte y las hojas **Flota cañera** y **Comparar trenes** en el Excel del plan. El botón **Ajustar vagones y permisos** abre el laboratorio del frente.

### Avance simultáneo en campo e ingenio

El frente carga los vagones desenganchados aun cuando todas las mulas están afuera. Cuando la mula vuelve, deja el vacío y toma un juego cargado. En el ingenio deja el juego con caña y toma uno vacío. Si todavía no hay juego listo, espera. Los cambios de tren consumen tiempo propio y el servicio de la bahía sigue aunque la mula se retire.

Con dos mulas y un avance en cada extremo, hay cuatro conjuntos. Si cada uno lleva un semirremolque y cuatro coleros, el presupuesto incluye 4 semirremolques y 16 coleros. Los conductores corresponden a las dos mulas por turno y sus relevos.

En **Ajustar vagones y permisos** elegí **Probar 2 mulas y ambos avances**. Se conserva la composición definida. En **Comparación con las mismas tractomulas** se conservan los cabezotes y se compara el ciclo sin avances, con uno de los dos extremos y con ambos. Revisá **Registro de viajes** y la hoja **Avance en campo**. Cada jornada corta a las 06:00. El tiempo de cargue sin mula se mide por ruta cuando ningún cabezote está en el alce. Las bahías simultáneas suman toneladas, pero el reloj avanza una sola vez. El modelo distribuye cada carga uniformemente durante su servicio. La autonomía supone todos los juegos de avance vacíos y puestos libres al inicio. Las toneladas cargadas sin mula forman parte de lo cargado y se reconocen como ingreso solo al completar el descargue. Los ahorros de campo e ingenio comparan diferentes planes y pueden solaparse.

### Simular cambios desde el laboratorio

**Optimizar en el frente** vuelve a buscar combinaciones usando los parámetros físicos del ensayo, los modelos habilitados y los permisos. **Usar este armado y sus avances** fija el juego común y los avances por ruta. Con una ruta también fija las mulas del ensayo. Con varias rutas conserva la asignación del frente. Para volver a dimensionar automáticamente, dejá vacía la cantidad de tractomulas en el frente y en los equipos del proyecto y seleccioná Optimizar. El presupuesto vuelve a valorar los contratos del proyecto. La opción detallada por vía conserva el pesaje y las velocidades por tramo. Guardá el JSON del laboratorio si querés conservar composiciones distintas por juego, el sorteo o la valoración económica independiente del servicio.

1. Configurá las distancias de ida y las velocidades en cada sentido. La media del frente representa un corredor. Cada línea de la tabla por municipio es un escenario independiente para toda la demanda.
2. En **Vagones y trenes**, el primer vehículo halado es un semirremolque y los posteriores son coleros. Definí pesos por tipo de caña, número de ejes, topes de ficha y composición por conjunto. La semilla permite repetir las asignaciones de una simulación con cargas variables.
3. En **Permisos y mezcla** asociá la serie exacta a su corredor, configuración de ejes, longitud total medida, altura, ancho, separación, tara, peso máximo y carga neta admisible por ejes. El código propuesto es tentativo. Contrastá los datos contra las fichas y el permiso vigente de los vehículos y del corredor. Solo entonces marcá la comprobación. Este filtro de planeación no expide permisos ni valida documentos en Invías.
4. El modelo registra cada entrega en el momento de terminar el descargue entre las 06:00 y las 06:00. En cada extremo hay una cola de servicio y, con avance, una posición independiente de intercambio. El cabezote toma el conjunto disponible y el juego entregado conserva su turno de cargue o descargue. A partir de 60 minutos de permanencia se destaca la comparación entre sumar un vacío y sumar un cabezote con su conjunto. Si hay congestión, la espera para enganchar se suma al cambio.
5. En **Tarifa y rutas** reemplazá los datos de referencia por las cifras del contrato y los registros de campo. Cargá las maniobras y los costos de apoyo en cada extremo. El modelo distribuye la inversión, el personal y los recorridos sobre toneladas descargadas. Las horas y costos del frente no se deben sumar de nuevo al paquete integral. El precio objetivo es el costo dividido por las toneladas y por uno menos el margen mínimo sobre venta.
6. Compará **Registro de viajes** contra los tiquetes de báscula. Hay dos corridas, con oferta plena y con despachos limitados a la cuota del campo. El arranque en frío inicia sin cargas previas. La operación continua simula siete días de estabilización antes del primer corte. En rutas mixtas se necesita un despacho coordinado antes de trasladar el resultado de una ruta al presupuesto total.

Las capacidades de la maestra son datos iniciales de simulación. El diseño de 98 t del Excel de transporte corresponde a caña picada. Los parámetros de consumo usan una referencia global por distancia para evitar la doble imputación de ralentí. En el panel están el método de prorrateo y los enlaces a las fuentes.

Para verificar el motor con Node 24 usá `node --import ./tests/resolver.mjs --test tests/*.mjs`. Para compilar la aplicación portable usá `node scripts/portable.mjs scripts/CATE-CRM-V12.html saas-v14/work/CATE-CRM-V14.html`.

## Dotación de campo y transporte por frente

En **Nuevo proyecto → Capacidad por equipo · horas, rendimientos y flota** seleccioná **Por tiempos y movimientos · V11** o **Por t/h de la ficha**. En Detalles avanzados podés cambiar la base por frente. Tras simular, abrí **Equipos para la cuota**. **Ajustar horas y factores** te lleva a los controles. El diseño guardado se conserva hasta que aceptes el nuevo.

1. Ingresá la cuota, la modalidad y los orígenes, con su peso en toneladas. Validá las distancias, velocidades, carga del tren y tiempos de servicio. La distancia al ingenio corresponde al transporte de caña. Los conductores viajan con supervisión y apoyo en los cambios. El modelo mantiene el costo de conducción en la nómina o el contrato.
2. Para cada máquina podés indicar una ventana y factores, las horas útiles ya medidas o las horas perdidas por paradas. Las tres formas son alternativas. Si mediste las horas netas, el uso y la disponibilidad ya están descontados. La eficiencia modifica el rendimiento. Usá el 100 % cuando el rendimiento ya incluya esas pérdidas.
3. La cantidad mínima es la cuota dividida entre la producción diaria de una unidad, redondeada hacia arriba. Las horas de motor de la clase se calculan con las toneladas servidas y el rendimiento de operación. El panel muestra cuánto faltaría con una unidad menos y qué mejora se tendría que demostrar. Conservá las cantidades fijadas si hay una reserva requerida.
4. En **Despachos del frente por jornada** verificá qué orígenes atiende el frente, los viajes enteros, la carga parcial, las horas del cabezote más ocupado y la coordinación con el campo. **Excel del plan** incluye las hojas Demanda de campo, Flota del frente, Campo y despacho y Despacho de flota.

### Fuentes y cálculo de campo

El libro Capacidad Frentes V11 aporta referencias históricas. Si se especifican toneladas y minutos medidos, el modelo usa 60 × toneladas / minutos. En segundo lugar usa el rendimiento ingresado para la máquina. Los datos de ciclo o de ficha completan los demás equipos.

| Labor | Parámetro del V11 | Aplicación |
| --- | --- | --- |
| Alce | ESCENARIO, filas 128–151 | Para HD 12.000 y HD 20.000 se suman 18,4 y 21,4 minutos por vagón, respectivamente, y se usa el peso del juego. Sin una composición conocida se indica el promedio histórico. Cada alzadora necesita un alzador por turno. |
| Tractor de caña larga | ESCENARIO, filas 153–173 | (Enganche + ida y regreso + llenado) × maniobras por viaje. La frecuencia y el enganche varían con el mes elegido. Sin mes se usa enero. |
| Corte mecánico | ESCENARIO F9, filas 125–150 | El autovolteo de 7,5 t se llena en 18 minutos. Esa relación equivale a 25 t/h antes de eficiencia. |
| Tractor de caña picada | ESCENARIO F9, filas 152–177 | J171 original suma distancia / velocidad en horas con tiempos en minutos y duplica toda la expresión. Se conserva el indicador original como contraste. El presupuesto calcula, por autovolteo, un llenado, una descarga y 120 × km de ida / velocidad en km/h. |

### Cómo se elige el número de tractomulas

- **Por sectores durante el período** reparte la producción por jornadas consecutivas y admite transiciones. Se prueban secuencias de rutas en orden de entrada, por duración y alternadas con rotaciones. Es una propuesta de programación. Confirmá el orden real de corte y los cambios de sector antes de contratar.
- **Todos los orígenes cada día** exige toneladas en cada municipio cada día. **Flotas separadas por contrato** reserva vehículos exclusivos.
- La flota común se dimensiona por el pico de la jornada. Un cabezote vuelve a salir cuando acaba el viaje anterior. Los vagones de los avances se presupuestan una sola vez por frente. Los tiempos de bahía y los movimientos sin carga cuentan para el ciclo. El consumo depende del perfil de marcha y ralentí. La programación supone disponibilidad del campo y del patio, sin demoras adicionales por traslado de sector.
- En el balance se protege la flota común de un frente hasta contar con una nueva secuencia compatible. Un vehículo compartido entre dos municipios sigue siendo una sola unidad. La comparación económica se limita a las alternativas simuladas, los precios ingresados y las restricciones declaradas. Validá pesaje, permiso, inventario, turnos y tiempos en campo.

### Balance diario y flota disponible

En Nuevo proyecto, abrí **Balance de caña y reasignación diaria**. Indicá cuánta caña recibe el patio al inicio, la reserva objetivo en toneladas, la meta diaria de molienda y los minutos que pierde cada unidad al cambiar de frente. Sin tiempos medidos, los traslados son una cota teórica. El análisis abarca las jornadas activas del proyecto de 06:00 a 06:00. Para cubrir un calendario con paradas incluí explícitamente las jornadas con oferta cero y verificá aparte los días liquidables.

Podés escribir una excepción por jornada. Con dos frentes, `1;800;450;350` programa el primer día con 800 toneladas de demanda, 450 ofrecidas en F1 y 350 en F2. La coma sirve para decimales. Una jornada sin fila toma las cuotas del proyecto. Una meta vacía entre separadores toma el valor general.

Al simular, revisá el resultado de la operación completa debajo del transporte. La oferta de campo se limita por la capacidad de cosecha y cadeneo. Al inventario entra exclusivamente lo transportable. El saldo acumulado compara las entradas con la molienda programada. El patio físico descuenta solamente la molienda que alcanzó a atender. Una meta incumplida se registra en su fecha. El cierre diario no certifica continuidad hora a hora.

El motor protege la cuota del donante, conserva los avances en campo y patio y solo considera conjuntos compatibles en la misma jornada. Descuenta los minutos de traslado antes de calcular vueltas completas. Para una ruta con permiso registrado compara una mula extra en el simulador de trenes. Si fallan varias rutas en simultáneo, conserva el reparto municipal y deja el rediseño para la planeación conjunta. Los escenarios de traslado no actualizan la nómina, los contratos ni los ingresos del presupuesto aceptado. Confirmá disponibilidad, maniobras, restricciones, personal y costos antes de programar.

La exportación incluye **Balance diario**, **Flota por jornada** y **Traslados diarios**. En Capacidad V11 elegí entre el promedio mensual con 70 minutos fijos totales y la hoja diaria con permanencias separadas. Definí la maniobra por frente. El umbral de distancia es un escenario de sensibilidad opcional.
