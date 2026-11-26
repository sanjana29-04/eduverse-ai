import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { eq, and, desc } from "drizzle-orm";
import { db } from "@/lib/db";
import { tasks } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json(null, { status: 401 });
  const rows = await db.select().from(tasks)
    .where(eq(tasks.userId, user.id))
    .orderBy(desc(tasks.createdAt));
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json(null, { status: 401 });
  const { title, priority } = await req.json();
  const [row] = await db.insert(tasks).values({
    id: randomUUID(), userId: user.id,
    title: title || "Untitled", priority: priority || "medium",
    completed: false, createdAt: Date.now(),
  }).returning();
  return NextResponse.json(row);
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json(null, { status: 401 });
  const { id, title, priority, completed } = await req.json();
  const [row] = await db.update(tasks)
    .set({ title, priority, completed })
    .where(and(eq(tasks.id, id), eq(tasks.userId, user.id)))
    .returning();
  return NextResponse.json(row);
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json(null, { status: 401 });
  const { id } = await req.json();
  await db.delete(tasks).where(and(eq(tasks.id, id), eq(tasks.userId, user.id)));
  return NextResponse.json({ ok: true });
}
