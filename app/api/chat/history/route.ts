import { NextResponse } from "next/server";
import { eq, asc } from "drizzle-orm";
import { db } from "@/lib/db";
import { chatMessages } from "@/lib/db/schema";
import { requireUser } from "@/lib/api-helpers";

export const runtime = "nodejs";

export async function GET() {
  const { user, error } = await requireUser();
  if (error || !user) return error!;
  const rows = await db
    .select()
    .from(chatMessages)
    .where(eq(chatMessages.userId, user.id))
    .orderBy(asc(chatMessages.createdAt));
  return NextResponse.json(rows.map(({ role, content }) => ({ role, content })));
}

export async function DELETE() {
  const { user, error } = await requireUser();
  if (error || !user) return error!;
  await db.delete(chatMessages).where(eq(chatMessages.userId, user.id));
  return NextResponse.json({ ok: true });
}
