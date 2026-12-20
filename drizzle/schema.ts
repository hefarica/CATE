import { boolean, double, int, json, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  teamRole: varchar("teamRole", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/** Espacio de trabajo = un contratista / operación (multi-tenant por usuario). */
export const cateWorkspaces = mysqlTable("cate_workspaces", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  nombre: varchar("nombre", { length: 160 }).notNull(),
  /** Modelo configurado (Periodo, frentes, ingenios, cargos, equipos, mix). */
  modelo: json("modelo"),
  capitalInicial: double("capitalInicial").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type Workspace = typeof cateWorkspaces.$inferSelect;

/** Escenarios simulados (borrador / aceptado / cancelado / inviable). */
export const cateEscenarios = mysqlTable("cate_escenarios", {
  id: int("id").autoincrement().primaryKey(),
  workspaceId: int("workspaceId").notNull(),
  nombre: varchar("nombre", { length: 160 }).notNull(),
  descripcion: text("descripcion"),
  modelo: json("modelo").notNull(),
  resultado: json("resultado"),
  motivos: json("motivos"),
  estado: mysqlEnum("estado", ["borrador", "aceptado", "cancelado", "inviable"]).default("borrador").notNull(),
  viable: boolean("viable").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  decididoEn: timestamp("decididoEn"),
});
export type Escenario = typeof cateEscenarios.$inferSelect;

/** Caña ingresada por día, frente e ingenio. */
export const cateRegistros = mysqlTable("cate_registros", {
  id: int("id").autoincrement().primaryKey(),
  workspaceId: int("workspaceId").notNull(),
  fecha: varchar("fecha", { length: 10 }).notNull(),
  frenteId: varchar("frenteId", { length: 32 }).notNull(),
  ingenioId: varchar("ingenioId", { length: 64 }).notNull(),
  toneladas: double("toneladas").default(0).notNull(),
  galones: double("galones").default(0).notNull(),
});
export type Registro = typeof cateRegistros.$inferSelect;

/** Horas laboradas por cargo/equipo/frente (ordinarias, extra, dominicales). */
export const cateHoras = mysqlTable("cate_horas", {
  id: int("id").autoincrement().primaryKey(),
  workspaceId: int("workspaceId").notNull(),
  fecha: varchar("fecha", { length: 10 }).notNull(),
  frenteId: varchar("frenteId", { length: 32 }).notNull(),
  cargoId: varchar("cargoId", { length: 32 }).notNull(),
  equipoId: varchar("equipoId", { length: 32 }),
  labor: varchar("labor", { length: 32 }).notNull(),
  horasOrdinarias: double("horasOrdinarias").default(0).notNull(),
  horasExtraDiurnas: double("horasExtraDiurnas").default(0).notNull(),
  horasExtraNocturnas: double("horasExtraNocturnas").default(0).notNull(),
  horasDominicales: double("horasDominicales").default(0).notNull(),
});
export type Horas = typeof cateHoras.$inferSelect;

/** Facturas emitidas a ingenios. */
export const cateFacturas = mysqlTable("cate_facturas", {
  id: int("id").autoincrement().primaryKey(),
  workspaceId: int("workspaceId").notNull(),
  fecha: varchar("fecha", { length: 10 }).notNull(),
  frenteId: varchar("frenteId", { length: 32 }).notNull(),
  ingenioId: varchar("ingenioId", { length: 64 }).notNull(),
  numero: varchar("numero", { length: 64 }).notNull(),
  toneladas: double("toneladas").default(0).notNull(),
  valor: double("valor").default(0).notNull(),
  diasCredito: int("diasCredito").default(30).notNull(),
});
export type Factura = typeof cateFacturas.$inferSelect;

/** Gastos y costos causados. */
export const cateGastos = mysqlTable("cate_gastos", {
  id: int("id").autoincrement().primaryKey(),
  workspaceId: int("workspaceId").notNull(),
  fecha: varchar("fecha", { length: 10 }).notNull(),
  categoria: varchar("categoria", { length: 32 }).notNull(),
  frenteId: varchar("frenteId", { length: 32 }).notNull(),
  labor: varchar("labor", { length: 32 }),
  proveedor: varchar("proveedor", { length: 160 }),
  descripcion: text("descripcion"),
  valor: double("valor").default(0).notNull(),
});
export type Gasto = typeof cateGastos.$inferSelect;

/** Recibos y pagos (cobros de cartera y pagos a proveedores/nómina). */
export const catePagos = mysqlTable("cate_pagos", {
  id: int("id").autoincrement().primaryKey(),
  workspaceId: int("workspaceId").notNull(),
  fecha: varchar("fecha", { length: 10 }).notNull(),
  tipo: mysqlEnum("tipo", ["Cobro", "Pago"]).notNull(),
  contraparte: varchar("contraparte", { length: 160 }).notNull(),
  concepto: text("concepto"),
  valor: double("valor").default(0).notNull(),
});
export type Pago = typeof catePagos.$inferSelect;
