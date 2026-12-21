import { sqliteTable, text, integer, primaryKey } from "drizzle-orm/sqlite-core";

// El identificador de cuenta se obtiene exclusivamente de la sesión del servidor.
export const cuentas = sqliteTable("cate_cuentas", {
  cuenta: text("cuenta").primaryKey(),
  revision: integer("revision").notNull(),
  lote: text("lote").notNull(),
  actualizado: text("actualizado").notNull(),
  proyectos: integer("proyectos").notNull(),
  registros: integer("registros").notNull(),
});
export const bloques = sqliteTable("cate_bloques", {
  cuenta: text("cuenta").notNull(),
  lote: text("lote").notNull(),
  posicion: integer("posicion").notNull(),
  contenido: text("contenido").notNull(),
}, t => [primaryKey({columns:[t.cuenta,t.lote,t.posicion]})]);
