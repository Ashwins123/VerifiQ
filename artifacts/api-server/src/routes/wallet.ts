import { Router } from "express";
import { db } from "@workspace/db";
import { walletTable, walletTransactionsTable } from "@workspace/db";
import { sql } from "drizzle-orm";

const router = Router();

router.get("/wallet", async (req, res) => {
  try {
    let wallet = (await db.select().from(walletTable).limit(1))[0];
    if (!wallet) {
      [wallet] = await db.insert(walletTable).values({ balance: "50000", currency: "INR" }).returning();
    }
    res.json({
      id: wallet.id,
      balance: parseFloat(wallet.balance),
      currency: wallet.currency,
      autoRechargeEnabled: wallet.autoRechargeEnabled,
      lowBalanceThreshold: wallet.lowBalanceThreshold ? parseFloat(wallet.lowBalanceThreshold) : null,
      lastUpdated: wallet.lastUpdated.toISOString(),
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/wallet/recharge", async (req, res) => {
  try {
    const { amount } = req.body;
    let wallet = (await db.select().from(walletTable).limit(1))[0];
    if (!wallet) {
      [wallet] = await db.insert(walletTable).values({ balance: "50000", currency: "INR" }).returning();
    }
    const newBalance = parseFloat(wallet.balance) + parseFloat(amount);
    const [updated] = await db.update(walletTable).set({
      balance: String(newBalance), lastUpdated: new Date(),
    }).returning();
    await db.insert(walletTransactionsTable).values({
      type: "credit", amount: String(amount),
      description: `Wallet recharge via ${req.body.paymentMethod ?? "online"}`,
      balanceAfter: String(newBalance),
    });
    res.json({
      id: updated.id,
      balance: parseFloat(updated.balance),
      currency: updated.currency,
      autoRechargeEnabled: updated.autoRechargeEnabled,
      lowBalanceThreshold: updated.lowBalanceThreshold ? parseFloat(updated.lowBalanceThreshold) : null,
      lastUpdated: updated.lastUpdated.toISOString(),
    });
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Invalid request" });
  }
});

router.get("/wallet/transactions", async (req, res) => {
  try {
    const rows = await db.select().from(walletTransactionsTable).orderBy(sql`created_at DESC`);
    res.json(rows.map(r => ({
      id: r.id,
      type: r.type,
      amount: parseFloat(r.amount),
      description: r.description,
      balanceAfter: parseFloat(r.balanceAfter),
      createdAt: r.createdAt.toISOString(),
    })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
