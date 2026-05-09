import { pgTable, serial, text, numeric, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const checkTypesTable = pgTable("check_types", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  basePrice: numeric("base_price", { precision: 10, scale: 2 }).notNull(),
  taxPercent: numeric("tax_percent", { precision: 5, scale: 2 }).notNull().default("18"),
  slaHours: integer("sla_hours").notNull().default(48),
  isActive: boolean("is_active").notNull().default(true),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertCheckTypeSchema = createInsertSchema(checkTypesTable).omit({ id: true, createdAt: true });
export type InsertCheckType = z.infer<typeof insertCheckTypeSchema>;
export type CheckType = typeof checkTypesTable.$inferSelect;
