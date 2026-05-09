import { Router } from "express";
import { db } from "@workspace/db";
import { transactionsTable, companiesTable } from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";

const router = Router();

router.get("/transactions", async (req, res) => {
  try {
    const { companyId, status } = req.query as { companyId?: string; status?: string };
    const conditions = [];
    if (companyId) conditions.push(eq(transactionsTable.companyId, parseInt(companyId)));
    if (status) conditions.push(eq(transactionsTable.status, status));
    const rows = conditions.length > 0
      ? await db.select().from(transactionsTable).where(and(...conditions)).orderBy(sql`created_at DESC`)
      : await db.select().from(transactionsTable).orderBy(sql`created_at DESC`);

    const result = await Promise.all(rows.map(async (t) => {
      const [company] = await db.select({ name: companiesTable.name }).from(companiesTable).where(eq(companiesTable.id, t.companyId));
      return {
        id: t.id,
        transactionRef: t.transactionRef,
        companyId: t.companyId,
        companyName: company?.name ?? "Unknown",
        amount: parseFloat(t.amount),
        paymentMethod: t.paymentMethod,
        status: t.status,
        createdAt: t.createdAt.toISOString(),
      };
    }));
    res.json(result);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
