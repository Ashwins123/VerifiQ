import { pgTable, serial, text, integer, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export interface CheckDocument {
  name: string;
  objectPath: string;
  uploadedAt: string;
  size?: number;
}

export const checksTable = pgTable("verification_checks", {
  id: serial("id").primaryKey(),
  candidateId: integer("candidate_id").notNull(),
  checkTypeId: integer("check_type_id").notNull(),
  status: text("status").notNull().default("pending"),
  priority: text("priority").notNull().default("medium"),
  assignedTo: text("assigned_to"),
  notes: text("notes"),
  documents: json("documents").$type<CheckDocument[]>().default([]),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertCheckSchema = createInsertSchema(checksTable).omit({ id: true, createdAt: true });
export type InsertCheck = z.infer<typeof insertCheckSchema>;
export type Check = typeof checksTable.$inferSelect;
