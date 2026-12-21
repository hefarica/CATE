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
