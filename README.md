# CATE V14 · Planeación y control de cosecha

Esta versión integra la planeación multifrente y los datos de la V14. El servicio web privado se documenta en [saas-v14](saas-v14/README.md). El repositorio comparte el motor y las pruebas entre el cliente portable, la edición con base D1 y el CRM React con MySQL. Las bases son independientes. Los espacios de trabajo, los registros de báscula y los documentos financieros se conservan fuera del repositorio.

## Desarrollo

- El motor vive en `shared/cate`. Para generar el HTML portable y ejecutar las pruebas sin instalar paquetes, consultá [Verificación](VERIFICACION-V14.md).
- Para el sitio con autenticación y guardado por cuenta, desde `saas-v14` usá Node 24 y ejecutá `npm ci`, `npm test` y `npm run build`. Configurá el identificador del proyecto en el entorno de publicación, nunca credenciales en Git. La prueba de SQL incluye aislamiento de usuarios, concurrencia, reversión y conciliación.
- El modo React, Express y tRPC original conserva sus instrucciones debajo. La sesión y las variables de esa instalación son independientes del despliegue privado.

## Operación

El menú Nuevo proyecto propone una estructura. Revisá la rentabilidad sobre tarifas pactadas, la cobertura por turno y los recargos antes de adoptar la propuesta. Los ejemplos son simulaciones. El control de ejecución distingue servicio causado, facturación, cartera, recaudo y caja. La fecha contable se corta a las 06:00.

# CATE CRM - Costos de cosecha de caña

React / Express / tRPC / Drizzle starter, adapted from the Sandbox web-db-user template.

- `pnpm dev`: development server; honors `PORT` (default 3000).
- `pnpm build` / `pnpm start`: build and serve `dist/index.js` and `dist/public/`.
- `pnpm db:migrate`: apply checked-in migrations. `pnpm db:push`: generate and apply new schema changes.
- `pnpm check` / `pnpm test`: types and application tests.

Start with the Webdev skill's default-template guide. Platform login, storage, payments and service contracts live in its shared references; read the relevant capability before extending its helper.

`server/_core/publicConfig.ts` exposes only named public runtime values. Private keys stay server-side. The platform serves managed `/manus-storage/` assets; the application does not register a second proxy.

Platform configuration is readable and editable through `webdev.config`. Default settings are initial values, not enforced constraints. The agent may modify the files, commands and configuration or follow the flexible guide for another stack.
