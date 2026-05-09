import { Router } from "express";
import { db } from "@workspace/db";
import { activityLogsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

router.get("/activity-logs", async (req, res) => {
  try {
    const { userId } = req.query as { userId?: string };
    const rows = userId
      ? await db.select().from(activityLogsTable).where(eq(activityLogsTable.userId, parseInt(userId))).orderBy(sql`created_at DESC`)
      : await db.select().from(activityLogsTable).orderBy(sql`created_at DESC`);
    res.json(rows.map(l => ({
      id: l.id,
      userName: l.userName,
      action: l.action,
      module: l.module,
      ipAddress: l.ipAddress,
      createdAt: l.createdAt.toISOString(),
    })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
