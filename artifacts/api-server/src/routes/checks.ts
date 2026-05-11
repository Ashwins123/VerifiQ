import { Router } from "express";
import { db } from "@workspace/db";
import { checksTable, candidatesTable, checkTypesTable } from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";

const router = Router();

async function fmt(c: typeof checksTable.$inferSelect) {
  const [candidate] = await db.select({ name: candidatesTable.name }).from(candidatesTable).where(eq(candidatesTable.id, c.candidateId));
  const [checkType] = await db.select({ name: checkTypesTable.name }).from(checkTypesTable).where(eq(checkTypesTable.id, c.checkTypeId));
  return {
    id: c.id,
    candidateId: c.candidateId,
    candidateName: candidate?.name ?? "Unknown",
    checkTypeId: c.checkTypeId,
    checkTypeName: checkType?.name ?? "Unknown",
    status: c.status,
    priority: c.priority,
    assignedTo: c.assignedTo ?? null,
    notes: c.notes ?? null,
    documents: (c.documents as unknown[]) ?? [],
    completedAt: c.completedAt?.toISOString() ?? null,
    createdAt: c.createdAt.toISOString(),
  };
}

router.get("/checks", async (req, res) => {
  try {
    const { candidateId, status } = req.query as { candidateId?: string; status?: string };
    const conditions = [];
    if (candidateId) conditions.push(eq(checksTable.candidateId, parseInt(candidateId)));
    if (status) conditions.push(eq(checksTable.status, status));
    const rows = conditions.length > 0
      ? await db.select().from(checksTable).where(and(...conditions)).orderBy(sql`created_at DESC`)
      : await db.select().from(checksTable).orderBy(sql`created_at DESC`);
    const result = await Promise.all(rows.map(fmt));
    res.json(result);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/checks", async (req, res) => {
  try {
    const { candidateId, checkTypeId, priority, assignedTo, notes, documents } = req.body;
    const [check] = await db.insert(checksTable).values({
      candidateId: parseInt(candidateId),
      checkTypeId: parseInt(checkTypeId),
      priority: priority ?? "medium",
      assignedTo: assignedTo ?? null,
      notes: notes ?? null,
      documents: documents ?? [],
    }).returning();
    res.status(201).json(await fmt(check));
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Invalid request" });
  }
});

router.get("/checks/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [check] = await db.select().from(checksTable).where(eq(checksTable.id, id));
    if (!check) { res.status(404).json({ error: "Not found" }); return; }
    res.json(await fmt(check));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/checks/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { status, priority, assignedTo, notes, documents } = req.body;
    const updateData: Record<string, unknown> = {};
    if (status !== undefined) { updateData.status = status; if (status === "completed") updateData.completedAt = new Date(); }
    if (priority !== undefined) updateData.priority = priority;
    if (assignedTo !== undefined) updateData.assignedTo = assignedTo;
    if (notes !== undefined) updateData.notes = notes;
    if (documents !== undefined) updateData.documents = documents;
    const [check] = await db.update(checksTable).set(updateData).where(eq(checksTable.id, id)).returning();
    if (!check) { res.status(404).json({ error: "Not found" }); return; }
    res.json(await fmt(check));
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Invalid request" });
  }
});

export default router;
