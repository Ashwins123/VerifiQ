import { Router } from "express";
import { db } from "@workspace/db";
import { candidatesTable, companiesTable } from "@workspace/db";
import { eq, and, ilike, sql } from "drizzle-orm";

const router = Router();

async function fmt(c: typeof candidatesTable.$inferSelect) {
  const [company] = await db.select({ name: companiesTable.name }).from(companiesTable).where(eq(companiesTable.id, c.companyId));
  return {
    id: c.id,
    name: c.name,
    email: c.email,
    phone: c.phone,
    status: c.status,
    companyId: c.companyId,
    companyName: company?.name ?? "Unknown",
    position: c.position ?? null,
    checksAssigned: c.checksAssigned,
    checksCompleted: c.checksCompleted,
    createdAt: c.createdAt.toISOString(),
  };
}

router.get("/candidates", async (req, res) => {
  try {
    const { status, companyId, search } = req.query as { status?: string; companyId?: string; search?: string };
    const conditions = [];
    if (status) conditions.push(eq(candidatesTable.status, status));
    if (companyId) conditions.push(eq(candidatesTable.companyId, parseInt(companyId)));
    if (search) conditions.push(ilike(candidatesTable.name, `%${search}%`));
    const rows = conditions.length > 0
      ? await db.select().from(candidatesTable).where(and(...conditions)).orderBy(sql`created_at DESC`)
      : await db.select().from(candidatesTable).orderBy(sql`created_at DESC`);
    const result = await Promise.all(rows.map(fmt));
    res.json(result);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/candidates", async (req, res) => {
  try {
    const { name, email, phone, companyId, position } = req.body;
    const [candidate] = await db.insert(candidatesTable).values({
      name, email, phone, companyId: parseInt(companyId), position,
    }).returning();
    res.status(201).json(await fmt(candidate));
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Invalid request" });
  }
});

router.get("/candidates/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [candidate] = await db.select().from(candidatesTable).where(eq(candidatesTable.id, id));
    if (!candidate) { res.status(404).json({ error: "Not found" }); return; }
    res.json(await fmt(candidate));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/candidates/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [candidate] = await db.update(candidatesTable).set(req.body).where(eq(candidatesTable.id, id)).returning();
    if (!candidate) { res.status(404).json({ error: "Not found" }); return; }
    res.json(await fmt(candidate));
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Invalid request" });
  }
});

router.delete("/candidates/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(candidatesTable).where(eq(candidatesTable.id, id));
    res.json({ message: "Candidate deleted" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
