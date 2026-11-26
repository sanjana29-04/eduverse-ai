import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { eq, and, desc } from "drizzle-orm";
import { db } from "@/lib/db";
import { notes } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json(null, { status: 401 });
  const rows = await db.select().from(notes)
    .where(eq(notes.userId, user.id))
    .orderBy(desc(notes.updatedAt));
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json(null, { status: 401 });
  const { title, content } = await req.json();
  const now = Date.now();
  const [row] = await db.insert(notes).values({
    id: randomUUID(), userId: user.id,
    title: title || "Untitled", content: content || "",
    createdAt: now, updatedAt: now,
  }).returning();
  return NextResponse.json(row);
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json(null, { status: 401 });
  const { id, title, content } = await req.json();
  const [row] = await db.update(notes)
    .set({ title, content, updatedAt: Date.now() })
    .where(and(eq(notes.id, id), eq(notes.userId, user.id)))
    .returning();
  return NextResponse.json(row);
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json(null, { status: 401 });
  const { id } = await req.json();
  await db.delete(notes).where(and(eq(notes.id, id), eq(notes.userId, user.id)));
  return NextResponse.json({ ok: true });
}
