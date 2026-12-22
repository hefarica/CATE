# CATE V14 en la web

El módulo web de CATE corre con Vinext y un Worker con almacenamiento SQL D1. El origen del cálculo es el mismo motor del repositorio. La edición portable permite importar o exportar datos manualmente. La edición web conserva por cuenta los proyectos confirmados, las versiones, el presupuesto, la ejecución y la caja. La simulación de un diseño se calcula en el navegador.

## Uso

1. Abrí el sitio con la cuenta autorizada. La primera apertura muestra un diseño de referencia. Elegí modalidad, meta, toneladas, ingenio y rutas.
2. Revisá los supuestos antes de contratar. Generá el proyecto y abrí Simulaciones y datos. Guardá versiones, revisá plazas y unidades y exportá las tablas a Excel.
3. Usá **Simular sin guardar** o **Generar proyecto completo** para revisar la propuesta antes de guardarla. Ambos botones producen el mismo informe sin escribir el presupuesto ni el borrador en la cuenta. Al elegir **Crear proyecto** o **Actualizar espacio**, compará el nombre guardado con el que surge de los municipios, el ingenio, la modalidad, las toneladas y el margen vigentes. Si hay un proyecto, podés cancelar, crearlo en otro espacio o confirmar el reemplazo. Para migrar un espacio de la edición anterior, usá su respaldo JSON en Maestra Excel. La muestra del formulario no representa registros de producción.
4. En Operación y taller cargá la entrada real y sustituí el precio de referencia por la tarifa acordada. La fecha contable cambia a las 06:00 de Colombia. Registrá jornadas e insumos. En Facturas y caja vinculá pagos y recaudos por documento. Control presupuestal compara con el diseño guardado.
5. Esperá el rótulo Guardado y el número de revisión. Si aparece una edición concurrente, descargá una copia, recargá la vigente y revisá las diferencias. La importación de la copia agrega espacios. La aplicación no combina ediciones en conflicto.

### Ciclos de caña, dotación de flota y mantenimiento

En **Nuevo proyecto → Transporte de caña → Detallado por vía y tipo de caña**, elegí el método de carga, los semirremolques y los coleros. El perfil general admite excepciones por municipio. Un frente puede heredar el perfil o trabajar con una copia independiente. Los proyectos anteriores conservan el modo de promedios hasta que se cambie su configuración.

1. Confirmá la distancia de ida en Detalles avanzados. Indicá el porcentaje carreteable y de vía interna. El resto se asigna al asfalto. La ida y el regreso usan el mismo camino con velocidades y consumos independientes. Dejá los campos vacíos solo si aceptás los promedios del equipo y del proyecto.
2. Definí los tiempos de patio y el porcentaje en ralentí. Cada servicio se cuenta una vez por viaje. Con consumos medidos en km/gal, el motor divide km/h entre km/gal. Separá las paradas del consumo en movimiento.
3. Validá la capacidad por pesaje, por tope neto o por volumen. Con densidad, cada vagón toma el menor valor entre su capacidad útil y m³ × kg/m³ × llenado ÷ 1.000. Se limita la suma por el máximo del tren. Revisá los pesos individuales, tara y restricciones de la ruta antes de despachar.
4. Usá **Simular sin guardar → Ciclos y vagones**. La flota se asigna por origen con cuota diaria. Los viajes parciales consumen un ciclo entero. Para una distribución mensual con días distintos por municipio, simulá cada jornada con sus orígenes activos. Los tiempos de traslado de un frente a otro requieren datos de campo.
5. Revisá la plantilla de semana pico y las horas de ocupación, motor y taller. La dotación distingue operadores activos, grupos, reserva y relevos. Los vagones se acoplan sin conductor. Las rutinas siguen el cruce del intervalo por unidad, con lectura inicial común por clase. El día del primer servicio es estimado.
6. En el Excel del plan, compará el costo del combustible con el pago integral antes de aprobar P5 o P10. La alerta de suficiencia usa el precio de diésel de la ficha. El monto físico sirve para contrastar la oferta y no se suma al pago integral.

#### Referencias de calibración

- [Cenicaña, Serie Técnica 40, cuadro 26](https://www.cenicana.org/pdf_privado/serie_tecnica/st_40/st_40.pdf#page=109). Volumen y densidad de una variedad concreta. Los parámetros iniciales de 290 y 416 kg/m³ requieren comprobación local.
- [UNESP, Brasil, transporte en cosecha mecanizada](https://repositorio.unesp.br/server/api/core/bitstreams/081f607c-f08b-40bc-b7fe-0e103036fb2c/content#page=30). Tiempos de tránsito vacío y cargado.
- [USAC, Guatemala, T9562](https://biblio.ingenieria.usac.edu.gt/tesis/T9562.pdf). Contraste de consumo en km/gal y costos por zafra.

### Personal y tarifas en la simulación

- **Organigrama** desglosa las plazas presupuestadas por frente, área, cargo y vínculo. Una cobertura por jornal puede corresponder a personas distintas. Los oficios de taller por demanda se miden en horas. Las referencias de salario y los servicios incluidos se identifican aparte.
- En el formulario podés asignar jefatura, auxiliares u otros cargos administrativos. Seleccioná el frente o repetí las plazas en cada frente. Usá **Incluido** cuando el gasto ya esté cubierto. Las plazas administrativas propias se estiman como una jornada de oficina diurna de ocho horas, cinco días a la semana.
- **Tarifas por componente** separa mano de obra, costo de máquina, operación, mantenimiento, ruta, administración y gastos generales. El operador incluido en el alquiler y la mano de obra de taller cubierta por el tercero aparecen como referencias. El paquete se cobra una vez.
- **Seis escenarios** compara los cuatro apoyos a la misma venta de referencia, en planta propia, por jornal y tercerizados, a 8 y 12 horas. La ruta y la supervisión cambian con los turnos de todo el frente. El análisis económico de coberturas de 12 horas requiere validar los relevos y descansos de cada persona.

### Transporte de personal

El modo inicial admite dos cambios de turno y deja las ocho horas para comparar. Para valorar tres cambios hay que habilitar la comparación y definir el cobro. Cada cambio exige ida y regreso en los días de operación. La tarifa puede cubrir un trayecto por vehículo, un cambio completo o solo los trayectos del tercer cambio si la base ya está cubierta. Una ruta pendiente produce un costo parcial.

La referencia del libro MODELO ECONOMICO CATE PROYECTO 2026, hoja Resum. Costos, corresponde a toda la flota por sentido. Se estimó con tres partidas de $59.940.747 y una de $360.899.000, divididas entre 301 días, dos frentes, dos cambios y dos sentidos. Es una estimación para comparar escenarios. Sustituila por la cotización de la ruta al preparar la oferta. No se multiplica por cada cargo ni se agrega al flete de caña.

### Qué se conserva al sobrescribir

El reemplazo confirmado mantiene el índice del espacio, los registros de ejecución y el historial. Las aprobaciones previas se archivan. Si se elimina un frente con registros asociados, creá otro espacio o conservá el identificador. Para recuperar el diseño inmediatamente anterior, usá **Descargar diseño anterior**, importalo en el generador y revisá el resultado antes de guardar. La copia se renueva con cada reemplazo. Un cambio concurrente en otra pestaña se controla por revisión de la cuenta.

## Reproducción

Usá Node 24. Desde la carpeta de este módulo dentro de CATE, ejecutá `npm ci`, `node servicio/preparar.mjs`, `node --test tests/estado.test.mjs` y `npm run build`. El preparador llama al generador del proyecto raíz. Para un checkout independiente con el cliente ya construido se puede pasar la ruta del HTML V14 integrado como argumento. El checkout de despliegue incluye el JS generado y la pantalla lista. En un entorno nuevo configurá el proyecto en el manifiesto de hosting y la vinculación DB con su propia identidad.

Las migraciones de drizzle se aplican antes de servir. Consultá INFRAESTRUCTURA.md para el entorno local. El proveedor verifica el acceso a la aplicación. La ruta /api/estado rechaza las solicitudes sin sesión. Nunca expongas el servidor de desarrollo como puerta de entrada pública.

El servicio persiste el documento de cada cuenta en una transacción D1, con una revisión común para los espacios y un límite de 12 MiB por escritura y 200 espacios por cuenta. La base es independiente de la instancia MySQL del entorno Express. No hay replicación ni migración implícita entre instalaciones. No se incluyen secretos, usuarios reales ni movimientos de producción en el código. Los importes comerciales son supuestos hasta confirmarlos en campo.

## Tarifas de servicio por frente

En **Nuevo proyecto → Manual → Tarifas de servicio**, elegí **Planta propia** para
mantener la nómina C5 o **Tercerizado por tonelada** para pagar directamente por
volumen. El alzador, los recogedores y los supervisores conservan sus propios
rubros. En varios frentes, **Aplicar a** permite intervenir uno solo o usar la
mezcla general. Reabrir un proyecto anterior conserva sus supuestos.

- La referencia de `10_PARAMETROS!E6:H12` valora quemada ordinaria, verde ordinaria,
  quemada festiva y verde festiva. Los porcentajes son sobre toneladas y deben
  sumar 100 %. Con **Ingresar tarifas** se pueden editar, agregar y quitar tipos.
- El costo directo es la suma de toneladas realizables de cada tipo por su
  precio en COP/t. No se redondea el promedio antes de multiplicar ni se cobra
  el servicio en días sin caña. Los gastos generales se aplican una sola vez.
- En la exportación aparecen **Corte manual**, **Mezcla de corte**, **Flete por
  municipio** y **Comparación de fletes** cuando corresponda. En **Ejecución →
  Corte por día** se reparte la caña recibida a la mezcla prevista para cada
  fecha contable (06:00 a 06:00). Es una estimación. Solo los comprobantes
  ingresados afectan el costo causado y las cuentas por pagar.

### Transporte

El peso de reparto es relativo. Dos municipios con pesos 2 y 1 aportan dos
tercios y un tercio del volumen. Los proyectos nuevos toman el flete de venta
por municipio. También se puede cobrar el tramo de la distancia promedio
ponderada, o una tarifa fija más el precio por kilómetro de ida. La comparación
muestra la diferencia de los dos métodos por tramos. Cada viaje se dimensiona
por ruta y jornada, independientemente del método de cobro.

| Tabla del libro V12 | Uso |
|---|---|
| M Rangos Q8:S36 | Integral de referencia, de 1 a 150 km |
| M Rangos L35:M37 | Manual o mecánica entre 50,01 y 65 km. Los demás tramos usan la integral |
| 13_FUENTE_TRANSPORTE A6:B14 | Curva técnica de referencia hasta 55 km. Se interpreta cada banda como límite superior |
| M Rangos B35:C38 | Distancias de cuatro municipios a Manuelita para cobro por bandas |

Los kilómetros ingresados tienen prioridad. Para los demás orígenes sin dato
del anexo se estima la distancia de cabecera a planta con factor 1,30. Se usan
centésimas de kilómetro para consultar el rango y la distancia sin redondear
para los ciclos. Si falta un rango, se exige revisar los km o cambiar de tabla.

El precio de venta del flete se compara con el costo de la operación y el piso
para el margen solicitado. Los costos de alquiler por hora y de los contratos
P10 por tonelada se pagan al proveedor según el paquete. El flete de referencia
no se suma como costo de máquina. Las condiciones históricas del ZIP se
conservan solo como comparativo. Para negociar usá el plan del proyecto.

## Jornales y sábana de personal

En Nuevo proyecto, **Turnos, guardavías y personal de apoyo** permite presupuestar personal de apoyo por cargo. Podés fijar un vínculo o comparar una oferta con la planta. Los ajustes por frente prevalecen sobre los generales. El alzador es quien opera la máquina. Siempre se mantiene un operador por turno y alzadora activa, aun cuando no haya recogedores.

- Para las jornadas de 12 horas se propone una jornada ordinaria de 7 horas cuando se distribuyen 42 horas en seis días. Para los turnos de 8 horas se presupuestan 8 ordinarias con relevos. Elegí la jornada efectivamente pactada. En el régimen ordinario, 4 o 5 extras en un día exceden el tope diario y el diseño solo se simula.
- El día salarial es la base mensual dividida por 30. Para 42 horas semanales, la hora se calcula dividiendo por 210. Las horas ordinarias de 19 a 06 h reciben recargo nocturno. Cada hora extra ya incluye la hora y su recargo. La franja cruza el día civil a las 00 h, aunque la caña cierre a las 06 h. La proyección usa la proporción de horas de descanso y festivos de la configuración. Los valores a mitad de jornada se informan para revisar eventos reales.
- La guía de contratación incluye prestaciones, aportes y demás parámetros del proyecto. El adicional comercial se inicia en cero. Una oferta por franja prevalece sobre la oferta única. Si faltan precios se estima el valor y se pide cotización. Se factura cada puesto por turno cubierto y día activo. Se contabiliza el básico propio durante los días pagados.
- En **Equipos, contratos P1–P10 y precios por proveedor** podés ingresar el básico mensual que te informa el tercero, por tipo de equipo para P5, P9 con operador y P10. También se puede editar por frente o en **Personal y equipos → Cotizaciones** y aplicar las ofertas. Si no se conoce, se identifica el salario estimado del cargo. La elección de P9 requiere indicar si el tercero cubre al operador. El desglose salarial no se suma otra vez. La nómina propia que se decida conservar se presenta por separado.
- En **Sábana de personal** se detalla una plaza por fila. El Excel de personal muestra la base y los componentes por persona, el costo del personal de planta, los servicios, el salario dentro de cada paquete y los controles del frente. La comparación por uso prorratea el costo de operadores compartidos por horas de máquina divididas entre horas cubiertas, hasta el 100 %. El saldo todavía debe cubrir otros costos del contrato. Los puestos por tonelada son equivalentes diarios. Para una alternativa en **Simulaciones y datos**, abrí su código y seleccioná **Personal del escenario**.
- El desglose es una proyección. Confirmá salarios, dedicación real, cotización, calendario, exoneraciones, clasificación de riesgo y jornada antes de contratar o liquidar nómina.

Referencias del segundo semestre de 2026 en Colombia. [Ley 2466 de 2025](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=260676) y [Código Sustantivo del Trabajo](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=199983).

### Servicios por demanda y por días de nómina

En Turnos, guardavías y personal de apoyo, un jornal externo cubre un puesto durante una franja de un día activo. Para 24 horas se requieren dos turnos de 12 h o tres de 8 h. La rotación interna de quien presta el servicio no genera más facturación. Las plazas rotativas son coberturas sin titular permanente. Los controles de jornada de planta siguen en el módulo de programación.

1. En **Nuevo proyecto → Personal de apoyo**, elegí **Propio** para usar la nómina mensual o **Contratista** para activar **Por jornal** automáticamente. **Por cargo** permite combinar ambos vínculos para guardavías, ayudantes, despachadores y recogedores. La planta usa los días pagados. En **Contratista** podés elegir **Por jornal** para cobrar los días activos o **Tercerizado** para facturar cada día de nómina, incluso cuando el frente para. Los operadores incluidos en alquiler, el taller y el corte por tonelada conservan sus propios contratos.
2. Registrá ofertas completas por horario o un precio único por duración. En Pagos de referencia se pueden registrar el frente, el rol, el horario, la cantidad pagada, el importe y la referencia de una factura. El importe por unidad se calcula con la suma de importes dividida entre la suma de unidades. No contabiliza el pago dos veces. El precio específico de frente precede al general y el horario específico al de la misma duración. Los pagos no sustituyen una oferta explícita.
3. **Salario mínimo** sigue el parámetro del período. **Base manual** exige un salario mensual en pesos que cubra ese mínimo. Ambas opciones prevalecen sobre los básicos anteriores, excepto cuando hayas elegido una base específica por cargo o por frente. **Básicos del proyecto** recupera los básicos individuales de la maestra o editados. Para contratistas, **Transporte 2026** estima guardavías y ayudantes con F72 y F73 a 2.000.000 COP al mes, salvo básico individual. El recogedor toma el del ayudante como referencia y el despacho conserva su propio básico. El salario se usa para estimar un jornal si faltan precios. En el Excel, **Criterios de nómina** identifica la fuente de la base mensual y el vínculo aplicado por frente y cargo.
4. La sábana, Jornales por demanda y Control de jornales concilian los cargos sin duplicar los costos laborales del tercero. Los precios comerciales son de referencia hasta confirmar la oferta y su alcance. Una tarifa de servicio completo y un salario a jornal son conceptos diferentes.

El Excel **Facturación de apoyos** separa los días y turnos de operación, los jornales cobrados y el valor incluido por disponibilidad. Ejemplo con tres puestos de guardavías, dos de ayudantes, cuatro de recogedores y uno de despacho, en dos turnos diarios. A $232.893,51 por jornal son 500 jornales por $116.446.755 en 25 días activos o 600 por $139.736.106 en 30 días de nómina, antes de gastos generales. Las configuraciones guardadas con `Tercero` conservan el cobro por demanda. Solo `Tercerizado` activa el compromiso por nómina.

### Del jornal al costo de un puesto

1. En **Turnos, guardavías y personal de apoyo**, elegí el mes y las fechas de inicio de operación. Se marcan inicialmente los primeros días con caña. Podés cambiar las fechas o dejar el mes vacío para usar una mezcla de descanso y festivo. El calendario contempla los traslados de la Ley 51 de 1983. El día operativo de 06 a 06 conserva el recargo propio de cada fecha civil. El domingo y un festivo coincidentes se cuentan una vez.
2. Fijá el salario y la utilidad del proveedor como porcentaje sobre el costo. El calculador de básico compatible busca el mayor básico que cabe en el precio medio de cobertura de las 24 h. Revisa a ambos lados del umbral del auxilio. No reemplaza el sueldo pactado.
3. Revisá primero las franjas de 12 h y luego las de 8 h. Para cada tramo se suman el recargo de la hora y el de descanso cuando corresponde. El tope ordinario es un supuesto según la distribución de la jornada. La valoración de una franja de servicio completa exige validar los relevos antes de programar a las personas. Ni el cálculo ni el contrato eliminan sus derechos laborales.
4. El primer día activo determina las referencias generales. En meses de transición, **Horas valorizadas** desglosa el divisor y el porcentaje de cada fecha. Los ajustes explícitos del usuario prevalecen. Para otro año, verificá el mínimo y el auxilio antes de usar el presupuesto.
5. En **Equipos** se configura la tarifa del operador y el taller por máquina. Un operador contratado por hora se valora por uso con las franjas ponderadas o con su tarifa contractual. Si el paquete incluye el operador, su salario es informativo. La retención de planta propia es un rubro independiente.
6. Cada oficio del taller tiene horas por preventivo vencido y horas por 1.000 h para correctivos. El conteo de preventivos usa horómetro inicial y final por unidad. La referencia 2 mecánicos, 1 soldador y 1 eléctrico se puede sustituir con horas de cada rutina. En modo por demanda se refuerza el oficio cuya capacidad queda corta. El externo se paga solo por el trabajo requerido o por el contrato por hora máquina. En paquetes integrales queda como referencia sin cobro adicional.
7. **Generar proyecto completo → Turnos y jornales** muestra la cobertura y el costo incremental. En **Sábana de personal → Excel de personal** revisá **Un puesto por turno** para comparar alternativas, **Demanda mensual** para el vínculo seleccionado, **Personal de taller** para el costo fijo y **Control de jornales** para el cierre. Los archivos de Excel son cortes de la simulación. Para cambiar supuestos usá el diseño en CATE.

### Comparativo de apoyos y costo mensual

En **Turnos y detalle por cargo**, seleccioná el frente y el cargo. Cada alternativa cubre el mismo número de puestos. Los recogedores se multiplican por las alzadoras del frente manual y se calculan aparte del operador. Si falta una oferta, el simulador identifica los precios estimados.

- **Jornales del mes** muestra la cantidad de turnos y el costo medio de día, tarde y noche según el esquema. Para 12/24 se cuentan dos coberturas diarias. El tercer grupo rota. En planta se reparten el básico con reservas, relevos, auxiliares y cargas entre los turnos efectivamente cubiertos. Los recargos y las extras se asignan por hora civil. El costo equivalente por turno incluye la parte fija y no es el devengo de una persona.
- Para contratistas, el valor por franja y fecha respeta los precios cargados. El promedio se calcula sobre los jornales facturados. En **Por jornal** los días sin servicio cuestan cero. En **Tercerizado** el costo es fijo para el periodo y usa el promedio de cada franja por los días de nómina. La base guía es el mínimo configurado, salvo base manual. Las ofertas y pagos de referencia prevalecen. La disponibilidad se informa por separado, sin sumar horas trabajadas ni otra nómina. Seleccioná las fechas activas para usar el calendario civil o usá el porcentaje promedio.
- **Qué conviene contratar por cargo** conserva el turno elegido y compara la utilidad de cada cambio con el presupuesto a venta constante. Los gastos generales se incluyen una vez. La alternativa más económica entre las cuatro se muestra aparte. Un cambio de jornada del frente exige recalcular también los demás cargos. La oferta, los relevos y la liberación efectiva de nómina requieren verificación.
- **Excel de personal** incluye **Jornales del mes**, **Costo por franja**, **Decisión de apoyos**, **Opciones de apoyo** y **Rubros de apoyo**. Para totalizar el presupuesto, filtrá las primeras dos hojas por **Presupuestado** y por escenario. Las demás filas son comparaciones. Los operadores incluidos en paquetes y los servicios por hora o tonelada mantienen sus bases de cobro.

### Guardavías por frente

En **Nuevo proyecto → Turnos y detalle por cargo** se abre el desglose aun cuando el formulario esté en edición. Los accesos por cargo llevan a cada ficha. Compará la nómina con los jornales según el período, la semana pico, el básico y las ofertas. Las cifras por contrato son estimaciones hasta confirmar precios. Configurá los puestos mínimos y los fijos por frente para reflejar la cobertura requerida, siempre de 24 horas.

El caso de prueba usa tres puestos simultáneos, 25 días activos, 30 pagados, una semana pico de siete días y un básico de $1.950.000 para las dos modalidades. Con 19 % de descanso o festivo y utilidad externa de 0 %, los 225 turnos de 8 horas o los 150 de 12 horas cubren las mismas 1.800 horas. El servicio por franja expresa el precio de cobertura. La programación individual y sus relevos requieren verificación. Las 12 horas se presentan como referencia económica.

En **Excel de personal**, las hojas **Guardavías 8 y 12 h** y **Rubros guardavías** conservan las cuatro alternativas por frente. Solo el renglón marcado como presupuestado forma parte del costo. El comparativo indica el precio medio de un jornal externo de 8 horas que iguala la nómina directa, suponiendo que ese costo de planta sea evitable.
