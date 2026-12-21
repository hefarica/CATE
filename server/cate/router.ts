import { TRPCError } from "@trpc/server";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import {
  cateEscenarios,
  cateFacturas,
  cateGastos,
  cateHoras,
  catePagos,
  cateRegistros,
  cateWorkspaces,
} from "../../drizzle/schema";
import { analizarControl, evaluarModelo, probarModelo, validarEscenario, coberturaVialCompleta } from "@shared/cate/engine";
import { modeloBase } from "@shared/cate/seed";
import type { ModeloInput } from "@shared/cate/types";

async function db() {
  const d = await getDb();
  if (!d) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Base de datos no disponible" });
  return d;
}

const avisoVial = "Los guardavías requieren al menos tres puestos y cobertura de 24 h todos los días operativos. Generá nuevamente el diseño.";
const modeloZ = z.record(z.string(), z.unknown()).refine(coberturaVialCompleta, { message: avisoVial });

async function ownWorkspace(userId: number, workspaceId: number) {
  const d = await db();
  const ws = await d.select().from(cateWorkspaces).where(and(eq(cateWorkspaces.id, workspaceId), eq(cateWorkspaces.userId, userId))).limit(1);
  if (!ws[0]) throw new TRPCError({ code: "NOT_FOUND", message: "Espacio de trabajo no encontrado" });
  return ws[0];
}

const wsInput = z.object({ workspaceId: z.number().int() });

/** Rutas de tablas de control (registros, horas, facturas, gastos, pagos). */
function tablaRouter<T extends Record<string, any>>(
  table: T,
  zItem: z.ZodTypeAny,
  extra?: Record<string, any>,
) {
  return router({
    list: protectedProcedure.input(wsInput).query(async ({ ctx, input }) => {
      await ownWorkspace(ctx.user.id, input.workspaceId);
      const d = await db();
      return d.select().from(table as any).where(eq((table as any).workspaceId, input.workspaceId)).orderBy(desc((table as any).fecha)) as Promise<any[]>;
    }),
    upsert: protectedProcedure
      .input(z.object({ workspaceId: z.number().int(), id: z.number().int().optional(), item: zItem }))
      .mutation(async ({ ctx, input }) => {
        await ownWorkspace(ctx.user.id, input.workspaceId);
        const d = await db();
        const values = { ...(input.item as Record<string, unknown>), workspaceId: input.workspaceId };
        if (input.id) {
          await d.update(table as any).set(values).where(and(eq((table as any).id, input.id), eq((table as any).workspaceId, input.workspaceId)));
          return { id: input.id };
        }
        const res: any = await d.insert(table as any).values(values as any);
        return { id: Number(res[0]?.insertId ?? 0) };
      }),
    remove: protectedProcedure
      .input(z.object({ workspaceId: z.number().int(), id: z.number().int() }))
      .mutation(async ({ ctx, input }) => {
        await ownWorkspace(ctx.user.id, input.workspaceId);
        const d = await db();
        await d.delete(table as any).where(and(eq((table as any).id, input.id), eq((table as any).workspaceId, input.workspaceId)));
        return { ok: true };
      }),
    ...(extra ?? {}),
  });
}

const fecha = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const cateRouter = router({
  workspaces: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const d = await db();
      return d.select({ id: cateWorkspaces.id, nombre: cateWorkspaces.nombre, capitalInicial: cateWorkspaces.capitalInicial, updatedAt: cateWorkspaces.updatedAt })
        .from(cateWorkspaces).where(eq(cateWorkspaces.userId, ctx.user.id)).orderBy(desc(cateWorkspaces.updatedAt));
    }),
    create: protectedProcedure
      .input(
        z.object({
          nombre: z.string().min(1).max(160),
          conDatosBase: z.boolean().default(true),
          capitalInicial: z.number().default(0),
          /** Modelo generado por el asistente de proyecto (si no viene, modelo base o vacío). */
          modelo: modeloZ.optional(),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        const d = await db();
        const modelo = input.modelo ?? (input.conDatosBase ? modeloBase() : null);
        const res: any = await d.insert(cateWorkspaces).values({
          userId: ctx.user.id,
          nombre: input.nombre,
          capitalInicial: input.capitalInicial,
          modelo: modelo ?? undefined,
        });
        return { id: Number(res[0]?.insertId ?? 0) };
      }),
    rename: protectedProcedure
      .input(z.object({ id: z.number().int(), nombre: z.string().min(1).max(160) }))
      .mutation(async ({ ctx, input }) => {
        await ownWorkspace(ctx.user.id, input.id);
        const d = await db();
        await d.update(cateWorkspaces).set({ nombre: input.nombre }).where(eq(cateWorkspaces.id, input.id));
        return { ok: true };
      }),
    remove: protectedProcedure.input(z.object({ id: z.number().int() })).mutation(async ({ ctx, input }) => {
      await ownWorkspace(ctx.user.id, input.id);
      const d = await db();
      for (const t of [cateEscenarios, cateRegistros, cateHoras, cateFacturas, cateGastos, catePagos]) {
        await d.delete(t as any).where(eq((t as any).workspaceId, input.id));
      }
      await d.delete(cateWorkspaces).where(eq(cateWorkspaces.id, input.id));
      return { ok: true };
    }),
  }),

  modelo: router({
    get: protectedProcedure.input(wsInput).query(async ({ ctx, input }) => {
      const ws = await ownWorkspace(ctx.user.id, input.workspaceId);
      return {
        nombre: ws.nombre,
        capitalInicial: ws.capitalInicial,
        modelo: (ws.modelo as ModeloInput | null) ?? null,
      };
    }),
    /** Guarda el modelo actual; exige que sea viable (protección ante decisiones inviables). */
    save: protectedProcedure
      .input(z.object({ workspaceId: z.number().int(), modelo: modeloZ, forzar: z.boolean().default(false) }))
      .mutation(async ({ ctx, input }) => {
        const ws = await ownWorkspace(ctx.user.id, input.workspaceId);
        const nuevo = input.modelo as unknown as ModeloInput;
        const d = await db();
        if (ws.modelo && !input.forzar) {
          const dec = validarEscenario(ws.modelo as ModeloInput, nuevo);
          if (!dec.viable) {
            throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Decisión inviable: " + dec.motivos.join(" · ") });
          }
        }
        await d.update(cateWorkspaces).set({ modelo: nuevo as any }).where(eq(cateWorkspaces.id, input.workspaceId));
        return { ok: true };
      }),
    capital: protectedProcedure
      .input(z.object({ workspaceId: z.number().int(), capitalInicial: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await ownWorkspace(ctx.user.id, input.workspaceId);
        const d = await db();
        await d.update(cateWorkspaces).set({ capitalInicial: input.capitalInicial }).where(eq(cateWorkspaces.id, input.workspaceId));
        return { ok: true };
      }),
    /** Reemplaza el modelo completo (importación desde Excel). */
    importar: protectedProcedure
      .input(z.object({ workspaceId: z.number().int(), modelo: modeloZ }))
      .mutation(async ({ ctx, input }) => {
        await ownWorkspace(ctx.user.id, input.workspaceId);
        const d = await db();
        await d.update(cateWorkspaces).set({ modelo: input.modelo as any }).where(eq(cateWorkspaces.id, input.workspaceId));
        return { ok: true };
      }),
  }),

  escenarios: router({
    list: protectedProcedure.input(wsInput).query(async ({ ctx, input }) => {
      await ownWorkspace(ctx.user.id, input.workspaceId);
      const d = await db();
      return d.select().from(cateEscenarios).where(eq(cateEscenarios.workspaceId, input.workspaceId)).orderBy(desc(cateEscenarios.createdAt));
    }),
    /** Crea escenario; calcula margen y valida (rentabilidad mínima, jornada, cobertura). */
    crear: protectedProcedure
      .input(z.object({ workspaceId: z.number().int(), nombre: z.string().min(1).max(160), descripcion: z.string().optional(), modelo: modeloZ }))
      .mutation(async ({ ctx, input }) => {
        const ws = await ownWorkspace(ctx.user.id, input.workspaceId);
        const modelo = input.modelo as unknown as ModeloInput;
        const base = (ws.modelo as ModeloInput | null) ?? modeloBase();
        const dec = validarEscenario(base, modelo);
        const r = evaluarModelo(modelo);
        const resultado = {
          margen: r.total.margen,
          margenPct: r.total.margenPct,
          costo: r.total.costo,
          ingreso: r.total.ingreso,
          toneladas: r.total.toneladas,
          frentes: r.frentes.map(f => ({ frenteId: f.frente.id, nombre: f.frente.nombre, margen: f.margen, ingreso: f.ingreso, costo: f.costo })),
        };
        const d = await db();
        const res: any = await d.insert(cateEscenarios).values({
          workspaceId: input.workspaceId,
          nombre: input.nombre,
          descripcion: input.descripcion ?? null,
          modelo: modelo as any,
          resultado: resultado as any,
          motivos: dec.motivos as any,
          viable: dec.viable,
          estado: dec.viable ? "borrador" : "inviable",
        });
        return { id: Number(res[0]?.insertId ?? 0), decision: dec, resultado };
      }),
    /** Aceptar: recalcula y aplica como modelo vigente. Cancelar: conserva el presupuesto anterior. */
    aceptar: protectedProcedure.input(z.object({ workspaceId: z.number().int(), id: z.number().int() })).mutation(async ({ ctx, input }) => {
      const ws = await ownWorkspace(ctx.user.id, input.workspaceId);
      const d = await db();
      const e = await d.select().from(cateEscenarios).where(and(eq(cateEscenarios.id, input.id), eq(cateEscenarios.workspaceId, input.workspaceId))).limit(1);
      if (!e[0]) throw new TRPCError({ code: "NOT_FOUND", message: "Escenario no encontrado" });
      if (!e[0].viable) throw new TRPCError({ code: "PRECONDITION_FAILED", message: "No se puede aceptar un escenario inviable: " + ((e[0].motivos as string[]) ?? []).join(" · ") });
      if (!coberturaVialCompleta(e[0].modelo)) throw new TRPCError({ code: "PRECONDITION_FAILED", message: avisoVial });
      const modelo = e[0].modelo as unknown as ModeloInput;
      const r = evaluarModelo(modelo);
      await d.update(cateWorkspaces).set({ modelo: modelo as any }).where(eq(cateWorkspaces.id, ws.id));
      await d.update(cateEscenarios).set({ estado: "aceptado", decididoEn: new Date() }).where(eq(cateEscenarios.id, input.id));
      return { ok: true, margen: r.total.margen };
    }),
    cancelar: protectedProcedure.input(z.object({ workspaceId: z.number().int(), id: z.number().int() })).mutation(async ({ ctx, input }) => {
      await ownWorkspace(ctx.user.id, input.workspaceId);
      const d = await db();
      await d.update(cateEscenarios).set({ estado: "cancelado", decididoEn: new Date() })
        .where(and(eq(cateEscenarios.id, input.id), eq(cateEscenarios.workspaceId, input.workspaceId)));
      return { ok: true };
    }),
    /** Restaurar: vuelve el modelo vigente al snapshot del escenario (aceptado o cancelado). */
    restaurar: protectedProcedure.input(z.object({ workspaceId: z.number().int(), id: z.number().int() })).mutation(async ({ ctx, input }) => {
      const ws = await ownWorkspace(ctx.user.id, input.workspaceId);
      const d = await db();
      const e = await d.select().from(cateEscenarios).where(and(eq(cateEscenarios.id, input.id), eq(cateEscenarios.workspaceId, input.workspaceId))).limit(1);
      if (!e[0]) throw new TRPCError({ code: "NOT_FOUND", message: "Escenario no encontrado" });
      if (!coberturaVialCompleta(e[0].modelo)) throw new TRPCError({ code: "PRECONDITION_FAILED", message: avisoVial });
      await d.update(cateWorkspaces).set({ modelo: e[0].modelo as any }).where(eq(cateWorkspaces.id, ws.id));
      return { ok: true };
    }),
    remove: protectedProcedure.input(z.object({ workspaceId: z.number().int(), id: z.number().int() })).mutation(async ({ ctx, input }) => {
      await ownWorkspace(ctx.user.id, input.workspaceId);
      const d = await db();
      await d.delete(cateEscenarios).where(and(eq(cateEscenarios.id, input.id), eq(cateEscenarios.workspaceId, input.workspaceId)));
      return { ok: true };
    }),
  }),

  registros: tablaRouter(cateRegistros, z.object({
    fecha, frenteId: z.string(), ingenioId: z.string(), toneladas: z.number().min(0), galones: z.number().min(0).default(0),
  })),
  horas: tablaRouter(cateHoras, z.object({
    fecha, frenteId: z.string(), cargoId: z.string(), equipoId: z.string().optional().nullable(), labor: z.string(),
    horasOrdinarias: z.number().min(0).default(0), horasExtraDiurnas: z.number().min(0).default(0),
    horasExtraNocturnas: z.number().min(0).default(0), horasDominicales: z.number().min(0).default(0),
  })),
  facturas: tablaRouter(cateFacturas, z.object({
    fecha, frenteId: z.string(), ingenioId: z.string(), numero: z.string().min(1), toneladas: z.number().min(0), valor: z.number().min(0), diasCredito: z.number().int().min(0).default(30),
  })),
  gastos: tablaRouter(cateGastos, z.object({
    fecha, categoria: z.enum(["Nomina", "Combustible", "Repuestos", "Mantenimiento", "GG", "Otros"]), frenteId: z.string(),
    labor: z.string().optional().nullable(), proveedor: z.string().optional().nullable(), descripcion: z.string().optional().nullable(), valor: z.number().min(0),
  })),
  pagos: tablaRouter(catePagos, z.object({
    fecha, tipo: z.enum(["Cobro", "Pago"]), contraparte: z.string().min(1), concepto: z.string().optional().nullable(), valor: z.number().min(0),
  })),

  /** Control de ejecución: todo se calcula en el servidor con el modelo vigente. */
  control: protectedProcedure
    .input(z.object({ workspaceId: z.number().int(), fechaCorte: fecha.optional() }))
    .query(async ({ ctx, input }) => {
      const ws = await ownWorkspace(ctx.user.id, input.workspaceId);
      const d = await db();
      const wid = input.workspaceId;
      const [regs, hrs, facs, gsts, pgs] = await Promise.all([
        d.select().from(cateRegistros).where(eq(cateRegistros.workspaceId, wid)),
        d.select().from(cateHoras).where(eq(cateHoras.workspaceId, wid)),
        d.select().from(cateFacturas).where(eq(cateFacturas.workspaceId, wid)),
        d.select().from(cateGastos).where(eq(cateGastos.workspaceId, wid)),
        d.select().from(catePagos).where(eq(catePagos.workspaceId, wid)),
      ]);
      const modelo = (ws.modelo as ModeloInput | null) ?? modeloBase();
      const c = analizarControl(modelo, {
        registros: regs as any,
        horas: hrs as any,
        facturas: facs as any,
        gastos: gsts as any,
        pagos: pgs as any,
        capitalInicial: ws.capitalInicial,
        fechaCorte: input.fechaCorte,
      });
      return c;
    }),

  qa: protectedProcedure.input(wsInput).query(async ({ ctx, input }) => {
    const ws = await ownWorkspace(ctx.user.id, input.workspaceId);
    const modelo = (ws.modelo as ModeloInput | null) ?? modeloBase();
    return probarModelo(modelo);
  }),
});
