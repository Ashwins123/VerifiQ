import { Router } from "express";
import { db } from "@workspace/db";
import { companiesTable } from "@workspace/db";
import { eq, ilike, and, sql } from "drizzle-orm";
import { z } from "zod";

const router = Router();

function fmt(c: typeof companiesTable.$inferSelect) {
  return {
    id: c.id,
    name: c.name,
    gstNumber: c.gstNumber ?? null,
    address: c.address ?? null,
    hrContact: c.hrContact ?? null,
    email: c.email,
    phone: c.phone,
    status: c.status,
    walletBalance: parseFloat(c.walletBalance),
    activeChecks: c.activeChecks,
    pricingPlan: c.pricingPlan ?? null,
    createdAt: c.createdAt.toISOString(),
  };
}

router.get("/companies", async (req, res) => {
  try {
    const { status, search } = req.query as { status?: string; search?: string };
    let query = db.select().from(companiesTable);
    const conditions = [];
    if (status) conditions.push(eq(companiesTable.status, status));
    if (search) conditions.push(ilike(companiesTable.name, `%${search}%`));
    const rows = conditions.length > 0
      ? await db.select().from(companiesTable).where(and(...conditions)).orderBy(sql`created_at DESC`)
      : await db.select().from(companiesTable).orderBy(sql`created_at DESC`);
    res.json(rows.map(fmt));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/companies", async (req, res) => {
  try {
    const schema = z.object({
      name: z.string().min(1),
      email: z.string().email(),
      phone: z.string().min(1),
      gstNumber: z.string().optional(),
      address: z.string().optional(),
      hrContact: z.string().optional(),
      pricingPlan: z.string().optional(),
    });
    const body = schema.parse(req.body);
    const [company] = await db.insert(companiesTable).values({
      name: body.name,
      email: body.email,
      phone: body.phone,
      gstNumber: body.gstNumber,
      address: body.address,
      hrContact: body.hrContact,
      pricingPlan: body.pricingPlan,
    }).returning();
    res.status(201).json(fmt(company));
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Invalid request" });
  }
});

router.get("/companies/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [company] = await db.select().from(companiesTable).where(eq(companiesTable.id, id));
    if (!company) { res.status(404).json({ error: "Not found" }); return; }
    res.json(fmt(company));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/companies/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [company] = await db.update(companiesTable).set(req.body).where(eq(companiesTable.id, id)).returning();
    if (!company) { res.status(404).json({ error: "Not found" }); return; }
    res.json(fmt(company));
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Invalid request" });
  }
});

router.delete("/companies/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(companiesTable).where(eq(companiesTable.id, id));
    res.json({ message: "Company deleted" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
