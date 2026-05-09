import { Router } from "express";
import { db } from "@workspace/db";
import { invoicesTable, companiesTable } from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";

const router = Router();

async function fmt(inv: typeof invoicesTable.$inferSelect) {
  const [company] = await db.select({ name: companiesTable.name }).from(companiesTable).where(eq(companiesTable.id, inv.companyId));
  return {
    id: inv.id,
    invoiceNumber: inv.invoiceNumber,
    companyId: inv.companyId,
    companyName: company?.name ?? "Unknown",
    checkCount: inv.checkCount,
    subtotal: parseFloat(inv.subtotal),
    tax: parseFloat(inv.tax),
    totalAmount: parseFloat(inv.totalAmount),
    status: inv.status,
    dueDate: inv.dueDate?.toISOString() ?? null,
    createdAt: inv.createdAt.toISOString(),
  };
}

router.get("/invoices", async (req, res) => {
  try {
    const { companyId, status } = req.query as { companyId?: string; status?: string };
    const conditions = [];
    if (companyId) conditions.push(eq(invoicesTable.companyId, parseInt(companyId)));
    if (status) conditions.push(eq(invoicesTable.status, status));
    const rows = conditions.length > 0
      ? await db.select().from(invoicesTable).where(and(...conditions)).orderBy(sql`created_at DESC`)
      : await db.select().from(invoicesTable).orderBy(sql`created_at DESC`);
    const result = await Promise.all(rows.map(fmt));
    res.json(result);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/invoices", async (req, res) => {
  try {
    const { companyId, checkCount, subtotal, tax, dueDate } = req.body;
    const total = parseFloat(subtotal) + parseFloat(tax);
    const invoiceNumber = `INV-${Date.now().toString().slice(-8)}`;
    const [inv] = await db.insert(invoicesTable).values({
      invoiceNumber,
      companyId: parseInt(companyId),
      checkCount: parseInt(checkCount),
      subtotal: String(subtotal),
      tax: String(tax),
      totalAmount: String(total),
      dueDate: dueDate ? new Date(dueDate) : undefined,
    }).returning();
    res.status(201).json(await fmt(inv));
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Invalid request" });
  }
});

router.get("/invoices/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [inv] = await db.select().from(invoicesTable).where(eq(invoicesTable.id, id));
    if (!inv) { res.status(404).json({ error: "Not found" }); return; }
    res.json(await fmt(inv));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/invoices/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [inv] = await db.update(invoicesTable).set(req.body).where(eq(invoicesTable.id, id)).returning();
    if (!inv) { res.status(404).json({ error: "Not found" }); return; }
    res.json(await fmt(inv));
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Invalid request" });
  }
});

export default router;
