import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { eq, and, desc } from "drizzle-orm";
import { db } from "@/lib/db";
import { wellnessLogs } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json(null, { status: 401 });
  const rows = await db.select().from(wellnessLogs)
    .where(eq(wellnessLogs.userId, user.id))
    .orderBy(desc(wellnessLogs.createdAt));
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json(null, { status: 401 });
  const { mood, note } = await req.json();
  const [row] = await db.insert(wellnessLogs).values({
    id: randomUUID(), userId: user.id,
    mood, note: note || "",
    createdAt: Date.now(),
  }).returning();
  return NextResponse.json(row);
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json(null, { status: 401 });
  const { id, mood, note } = await req.json();
  const [row] = await db.update(wellnessLogs)
    .set({ mood, note })
    .where(and(eq(wellnessLogs.id, id), eq(wellnessLogs.userId, user.id)))
    .returning();
  return NextResponse.json(row);
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json(null, { status: 401 });
  const { id } = await req.json();
  await db.delete(wellnessLogs).where(and(eq(wellnessLogs.id, id), eq(wellnessLogs.userId, user.id)));
  return NextResponse.json({ ok: true });
}
