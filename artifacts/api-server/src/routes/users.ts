import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable, companiesTable } from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";
import { z } from "zod";
import crypto from "crypto";

const router = Router();

function hashPassword(p: string) {
  return crypto.createHash("sha256").update(p + "veriqq_salt").digest("hex");
}

function fmt(u: typeof usersTable.$inferSelect, companyName?: string | null) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    companyId: u.companyId ?? null,
    companyName: companyName ?? null,
    status: u.status,
    avatarUrl: u.avatarUrl ?? null,
    lastLogin: u.lastLogin?.toISOString() ?? null,
    createdAt: u.createdAt.toISOString(),
  };
}

router.get("/users", async (req, res) => {
  try {
    const { role, companyId } = req.query as { role?: string; companyId?: string };
    const conditions = [];
    if (role) conditions.push(eq(usersTable.role, role));
    if (companyId) conditions.push(eq(usersTable.companyId, parseInt(companyId)));
    const rows = conditions.length > 0
      ? await db.select().from(usersTable).where(and(...conditions)).orderBy(sql`created_at DESC`)
      : await db.select().from(usersTable).orderBy(sql`created_at DESC`);
    res.json(rows.map(u => fmt(u)));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/users", async (req, res) => {
  try {
    const schema = z.object({
      name: z.string().min(1),
      email: z.string().email(),
      role: z.string(),
      password: z.string().min(6),
      companyId: z.number().optional().nullable(),
    });
    const body = schema.parse(req.body);
    const [user] = await db.insert(usersTable).values({
      name: body.name,
      email: body.email,
      role: body.role,
      passwordHash: hashPassword(body.password),
      companyId: body.companyId ?? null,
    }).returning();
    res.status(201).json(fmt(user));
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Invalid request" });
  }
});

router.get("/users/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, id));
    if (!user) { res.status(404).json({ error: "Not found" }); return; }
    res.json(fmt(user));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/users/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { password, ...rest } = req.body;
    const updateData: Record<string, unknown> = { ...rest };
    if (password) updateData.passwordHash = hashPassword(password);
    const [user] = await db.update(usersTable).set(updateData).where(eq(usersTable.id, id)).returning();
    if (!user) { res.status(404).json({ error: "Not found" }); return; }
    res.json(fmt(user));
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Invalid request" });
  }
});

router.delete("/users/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(usersTable).where(eq(usersTable.id, id));
    res.json({ message: "User deleted" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
