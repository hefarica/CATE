# Verificación y reproducción de CATE V14

## Construcción

Usá Node.js 24 desde el directorio del código. El generador del HTML y los controles del motor no requieren instalar paquetes.

```sh
node --import ./tests/resolver.mjs scripts/referencias-v14.mjs ../datos/Casos
node scripts/portable.mjs scripts/CATE-CRM-V12.html ../CATE-CRM-V14.html
node --import ./tests/resolver.mjs scripts/datos-v14.mjs ../datos
node --import ./tests/comprobar-v14.mjs --test shared/cate/*.test.ts tests/alce13.mjs tests/diseno13.mjs tests/cate-*.mjs tests/*14.mjs
```

El último comando ejecuta con node:test las pruebas de la aplicación portable y las del motor de origen. Para estas últimas se usa un adaptador local de aserciones. No cambia las expectativas ni sustituye funciones de cálculo. El repositorio conserva la configuración de Vitest.

El directorio scripts/fuente guarda el motor de referencia y su generador de escenarios con rutas relativas adaptadas. El motor operativo se mantiene en shared/cate. La plantilla V12 se usa para ensamblar el HTML. En la integración se comprobó que el generador anterior recreaba el HTML V13 suministrado con igualdad binaria.

## Cobertura comprobada

- 145 pruebas de cálculo, importación e integración, 0 fallos. Se incluyen cálculo salarial, alce, horas, restricciones, paquetes, cierre por rubro, dos modalidades, frentes independientes, entrada de caña, importación y caja.
- 198 escenarios detallados de los diseños de muestra verificados contra el motor y 40 conciliaciones por frente entre el generador anterior y el revisado, con nómina conservada o liberada.
- Compilación estricta sin emitir código de los módulos TypeScript del panel y del motor compartido. La aplicación portable se analizó también con Node al generar el archivo.
- Prueba aislada en Edge de inicio, detalle manual y mecanizado, guardado de versiones, identificación de plaza, exportación y lectura de un libro de 112 hojas, reimportación de la identidad, maestra CRM, creación y reapertura del proyecto y restauración de la cobertura vial. El número de hojas cambia con el tipo de proyecto y el historial.
- Las simulaciones incluyen casos de diagnóstico. El cierre aritmético no equivale a aprobación comercial, aprobación de nómina o validación de datos contra facturas.

## Aplicación React y servidor

La página /datos está registrada en el menú. Mantiene las consultas de tRPC limitadas al espacio seleccionado. El HTML funciona sin servidor. Para el despliegue web, usá el entorno de desarrollo documentado en el proyecto original, con las dependencias del archivo de bloqueo. Validá la compilación completa, las credenciales, los permisos y el acceso a MySQL en ese entorno. Esos servicios privados no se incluyen en las fuentes adjuntas y no se probaron en producción.

## Conciliación de viajes por frente

El diseño y el simulador editable usan el mismo despacho diario en `shared/cate/flota13.ts`. Primero asignan tractomulas habilitadas por los vagones a cada recorrido. Limitan las toneladas por capacidad, cierre de ciclos y oferta. Cuentan la última carga parcial de cada ruta en esa jornada antes de multiplicar por los días con caña. La opción explícita de ciclo continuo conserva el cálculo fraccional por jornada.

En Resumen, **Conciliación por frente** muestra viajes diarios, días, viajes del periodo, horas de la flota y diferencia entre los dos costos redondeados a pesos. En Paquetes y meta, **Despachos por jornada** separa los recorridos. Cambiar la distancia ponderada en el simulador reemplaza el reparto municipal por una ruta editada. Una diferencia puede ser intencional tras modificar la configuración.

Con el mismo diseño, los apoyos generales se distribuyen entre las labores activas. La movilidad del taller es un compromiso fijo del frente. Se distribuye con el personal de taller conforme a las horas técnicas del plan de origen. El costo se suma una vez antes de gastos generales. Para redimensionar el taller con otra mezcla de contratación, regenerá el diseño con los nuevos paquetes. Las aprobaciones anteriores y los registros ejecutados se conservan.

- Miranda a INCAUCA, 400 t/día, 35 t por viaje y 25 días. Deben resultar 12 viajes diarios y 300 en el periodo. La referencia mecanizada del modelo cuesta 525.669.057 COP redondeados.
- La prueba de 300 t/día repartidas entre dos municipios exige 7 viajes para 225 t y 3 para 75 t, a ciclos diferentes. Cada retorno con cupo libre pertenece al recorrido de origen.
- En la raíz, `node --test tests/portable14.mjs` ejecuta la comparación P1–P10, múltiples frentes, varios municipios, días operativos, límites de flota y una edición de tarifa. En `saas-v14`, `npm test` también comprueba la conciliación tras escritura y relectura con el adaptador SQL en memoria.
