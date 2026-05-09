import { Router } from "express";
import { db } from "@workspace/db";
import { pricingPlansTable } from "@workspace/db";
import { sql } from "drizzle-orm";

const router = Router();

function fmt(p: typeof pricingPlansTable.$inferSelect) {
  return {
    id: p.id,
    name: p.name,
    description: p.description ?? null,
    price: parseFloat(p.price),
    checkCount: p.checkCount,
    features: p.features ?? [],
    isActive: p.isActive,
    createdAt: p.createdAt.toISOString(),
  };
}

router.get("/pricing-plans", async (req, res) => {
  try {
    const rows = await db.select().from(pricingPlansTable).orderBy(sql`price ASC`);
    res.json(rows.map(fmt));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/pricing-plans", async (req, res) => {
  try {
    const { name, description, price, checkCount, features } = req.body;
    const [plan] = await db.insert(pricingPlansTable).values({
      name, description, price: String(price), checkCount: parseInt(checkCount), features: features ?? [],
    }).returning();
    res.status(201).json(fmt(plan));
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Invalid request" });
  }
});

export default router;
