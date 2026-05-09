import { Router } from "express";
import { db } from "@workspace/db";
import { companiesTable, candidatesTable, checksTable, invoicesTable, walletTable, transactionsTable, activityLogsTable } from "@workspace/db";
import { eq, count, sql } from "drizzle-orm";

const router = Router();

router.get("/dashboard/stats", async (req, res) => {
  try {
    const [companiesCount] = await db.select({ count: count() }).from(companiesTable);
    const [candidatesCount] = await db.select({ count: count() }).from(candidatesTable);
    const [pendingChecks] = await db.select({ count: count() }).from(checksTable).where(eq(checksTable.status, "pending"));
    const [completedChecks] = await db.select({ count: count() }).from(checksTable).where(eq(checksTable.status, "completed"));
    const [failedChecks] = await db.select({ count: count() }).from(checksTable).where(eq(checksTable.status, "failed"));
    const [txCount] = await db.select({ count: count() }).from(transactionsTable);

    const wallet = await db.select().from(walletTable).limit(1);
    const walletBalance = wallet[0] ? parseFloat(wallet[0].balance) : 0;

    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);
    const [monthlyRev] = await db
      .select({ total: sql<string>`COALESCE(SUM(CAST(amount AS NUMERIC)), 0)` })
      .from(transactionsTable)
      .where(sql`created_at >= ${monthStart} AND status = 'success'`);

    const totalChecks = (completedChecks?.count ?? 0) + (failedChecks?.count ?? 0);
    const successRate = totalChecks > 0 ? Math.round(((completedChecks?.count ?? 0) / totalChecks) * 100) : 0;

    res.json({
      totalCompanies: companiesCount?.count ?? 0,
      totalCandidates: candidatesCount?.count ?? 0,
      pendingChecks: pendingChecks?.count ?? 0,
      completedChecks: completedChecks?.count ?? 0,
      failedChecks: failedChecks?.count ?? 0,
      monthlyRevenue: parseFloat(monthlyRev?.total ?? "0"),
      walletBalance,
      totalTransactions: txCount?.count ?? 0,
      verificationSuccessRate: successRate,
      avgSlaHours: 36,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/dashboard/verification-trends", async (_req, res) => {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const now = new Date();
  const trends = months.slice(0, now.getMonth() + 1).map((month, i) => ({
    month,
    value: Math.floor(80 + Math.random() * 120 + i * 15),
    secondary: Math.floor(10 + Math.random() * 30 + i * 3),
  }));
  res.json(trends);
});

router.get("/dashboard/check-status-breakdown", async (req, res) => {
  try {
    const statuses = ["pending", "in_progress", "completed", "failed", "on_hold"];
    const results = await Promise.all(
      statuses.map(async (status) => {
        const [result] = await db.select({ count: count() }).from(checksTable).where(eq(checksTable.status, status));
        return { status, count: result?.count ?? 0 };
      })
    );
    const total = results.reduce((sum, r) => sum + r.count, 0) || 1;
    res.json(results.map(r => ({
      status: r.status,
      count: r.count,
      percentage: Math.round((r.count / total) * 100),
    })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/dashboard/recent-activity", async (req, res) => {
  try {
    const logs = await db.select().from(activityLogsTable).orderBy(sql`created_at DESC`).limit(10);
    res.json(logs.map(l => ({
      id: l.id,
      type: l.module.toLowerCase(),
      title: l.action,
      description: `${l.userName} performed ${l.action} in ${l.module}`,
      timestamp: l.createdAt.toISOString(),
    })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
