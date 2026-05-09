import { Router } from "express";
import { db } from "@workspace/db";
import { supportTicketsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

function fmt(t: typeof supportTicketsTable.$inferSelect) {
  return {
    id: t.id,
    subject: t.subject,
    description: t.description,
    priority: t.priority,
    status: t.status,
    createdBy: t.createdBy,
    assignedTo: t.assignedTo ?? null,
    createdAt: t.createdAt.toISOString(),
  };
}

router.get("/support-tickets", async (req, res) => {
  try {
    const rows = await db.select().from(supportTicketsTable).orderBy(sql`created_at DESC`);
    res.json(rows.map(fmt));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/support-tickets", async (req, res) => {
  try {
    const { subject, description, priority } = req.body;
    const [ticket] = await db.insert(supportTicketsTable).values({
      subject, description, priority: priority ?? "medium", createdBy: "Admin",
    }).returning();
    res.status(201).json(fmt(ticket));
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Invalid request" });
  }
});

router.patch("/support-tickets/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [ticket] = await db.update(supportTicketsTable).set(req.body).where(eq(supportTicketsTable.id, id)).returning();
    if (!ticket) { res.status(404).json({ error: "Not found" }); return; }
    res.json(fmt(ticket));
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Invalid request" });
  }
});

export default router;
