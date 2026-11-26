import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { eq, and, desc } from "drizzle-orm";
import { db } from "@/lib/db";
import { savedPasswords } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json(null, { status: 401 });
  const rows = await db.select().from(savedPasswords)
    .where(eq(savedPasswords.userId, user.id))
    .orderBy(desc(savedPasswords.createdAt));
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json(null, { status: 401 });
  const { label, password } = await req.json();
  const [row] = await db.insert(savedPasswords).values({
    id: randomUUID(), userId: user.id,
    label: label || "Untitled", password: password || "",
    createdAt: Date.now(),
  }).returning();
  return NextResponse.json(row);
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json(null, { status: 401 });
  const { id, label, password } = await req.json();
  const [row] = await db.update(savedPasswords)
    .set({ label, password })
    .where(and(eq(savedPasswords.id, id), eq(savedPasswords.userId, user.id)))
    .returning();
  return NextResponse.json(row);
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json(null, { status: 401 });
  const { id } = await req.json();
  await db.delete(savedPasswords).where(and(eq(savedPasswords.id, id), eq(savedPasswords.userId, user.id)));
  return NextResponse.json({ ok: true });
}
