# CATE V14 en la web

El módulo web de CATE corre con Vinext y un Worker con almacenamiento SQL D1. El origen del cálculo es el mismo motor del repositorio. La edición portable permite importar o exportar datos manualmente. Esta edición usa un guardado automático por cuenta, con proyectos, borrador, versiones, presupuesto, ejecución y caja.

## Uso

1. Abrí el sitio con la cuenta autorizada. La primera apertura muestra un diseño de referencia. Elegí modalidad, meta, toneladas, ingenio y rutas.
2. Revisá los supuestos antes de contratar. Generá el proyecto y abrí Simulaciones y datos. Guardá versiones, revisá plazas y unidades y exportá las tablas a Excel.
3. Usá Crear proyecto para pasar a ejecución. Si ya existe, elegí el espacio en el menú lateral. Para migrar un espacio de la edición anterior, usá su respaldo JSON en Maestra Excel. La muestra del formulario no representa registros de producción.
4. En Operación y taller cargá la entrada real y sustituí el precio de referencia por la tarifa acordada. La fecha contable cambia a las 06:00 de Colombia. Registrá jornadas e insumos. En Facturas y caja vinculá pagos y recaudos por documento. Control presupuestal compara con el diseño guardado.
5. Esperá el rótulo Guardado y el número de revisión. Si aparece una edición concurrente, descargá una copia, recargá la vigente y revisá las diferencias. La importación de la copia agrega espacios. La aplicación no combina ediciones en conflicto.

## Reproducción

Usá Node 24. Desde la carpeta de este módulo dentro de CATE, ejecutá `npm ci`, `node servicio/preparar.mjs`, `node --test tests/estado.test.mjs` y `npm run build`. El preparador llama al generador del proyecto raíz. Para un checkout independiente con el cliente ya construido se puede pasar la ruta del HTML V14 integrado como argumento. El checkout de despliegue incluye el JS generado y la pantalla lista. En un entorno nuevo configurá el proyecto en el manifiesto de hosting y la vinculación DB con su propia identidad.

Las migraciones de drizzle se aplican antes de servir. Consultá INFRAESTRUCTURA.md para el entorno local. El proveedor verifica el acceso a la aplicación. La ruta /api/estado rechaza las solicitudes sin sesión. Nunca expongas el servidor de desarrollo como puerta de entrada pública.

El servicio persiste el documento de cada cuenta en una transacción D1, con una revisión común para los espacios y un límite de 12 MiB por escritura y 200 espacios por cuenta. La base es independiente de la instancia MySQL del entorno Express. No hay replicación ni migración implícita entre instalaciones. No se incluyen secretos, usuarios reales ni movimientos de producción en el código. Los importes comerciales son supuestos hasta confirmarlos en campo.
