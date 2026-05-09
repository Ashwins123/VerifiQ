import { Router } from "express";
import { db } from "@workspace/db";
import { checkTypesTable } from "@workspace/db";
import { sql } from "drizzle-orm";

const router = Router();

function fmt(c: typeof checkTypesTable.$inferSelect) {
  return {
    id: c.id,
    name: c.name,
    category: c.category,
    basePrice: parseFloat(c.basePrice),
    taxPercent: parseFloat(c.taxPercent),
    slaHours: c.slaHours,
    isActive: c.isActive,
    description: c.description ?? null,
  };
}

router.get("/check-types", async (req, res) => {
  try {
    const rows = await db.select().from(checkTypesTable).orderBy(sql`category, name`);
    res.json(rows.map(fmt));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/check-types", async (req, res) => {
  try {
    const { name, category, basePrice, taxPercent, slaHours, description } = req.body;
    const [ct] = await db.insert(checkTypesTable).values({
      name, category, basePrice: String(basePrice), taxPercent: String(taxPercent ?? 18), slaHours: parseInt(slaHours ?? 48), description,
    }).returning();
    res.status(201).json(fmt(ct));
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Invalid request" });
  }
});

export default router;
