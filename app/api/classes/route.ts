import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { classes, students } from "@/lib/db/schema";
import { readJsonBody, requireTeacher } from "@/lib/api-helpers";

export const runtime = "nodejs";

export async function GET() {
  const { user, error } = await requireTeacher();
  if (error || !user) return error!;

  const rows = await db
    .select({
      id: classes.id,
      userId: classes.userId,
      name: classes.name,
      grade: classes.grade,
      year: classes.year,
      subject: classes.subject,
      createdAt: classes.createdAt,
      studentCount: sql<number>`count(${students.id})`,
    })
    .from(classes)
    .leftJoin(students, eq(students.classId, classes.id))
    .where(eq(classes.userId, user.id))
    .groupBy(classes.id)
    .orderBy(desc(classes.year), desc(classes.createdAt));

  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const { user, error } = await requireTeacher();
  if (error || !user) return error!;

  const body = await readJsonBody<{ name?: unknown; grade?: unknown; year?: unknown; subject?: unknown }>(req);
  if (!body) return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });

  const { name, grade, year, subject } = body;
  if (
    typeof name !== "string" || !name.trim() ||
    typeof grade !== "string" || !grade.trim() ||
    typeof year !== "number" || !Number.isInteger(year) || year < 1900 || year > 9999
  ) {
    return NextResponse.json({ error: "Name, grade, and a valid year are required" }, { status: 400 });
  }

  const [row] = await db
    .insert(classes)
    .values({
      id: randomUUID(),
      userId: user.id,
      name: name.trim(),
      grade: grade.trim(),
      year,
      subject: typeof subject === "string" ? subject.trim() : "",
      createdAt: Date.now(),
    })
    .returning();
  return NextResponse.json({ ...row, studentCount: 0 }, { status: 201 });
}

export async function PATCH(req: Request) {
  const { user, error } = await requireTeacher();
  if (error || !user) return error!;

  const body = await readJsonBody<{ id?: string; name?: string; grade?: string; year?: number; subject?: string }>(req);
  if (!body?.id || !body.name?.trim() || !body.grade?.trim() || !Number.isInteger(body.year)) {
    return NextResponse.json({ error: "Valid id, name, grade, and year are required" }, { status: 400 });
  }

  const [updated] = await db
    .update(classes)
    .set({
      name: body.name.trim(),
      grade: body.grade.trim(),
      year: body.year,
      subject: body.subject?.trim() ?? "",
    })
    .where(and(eq(classes.id, body.id), eq(classes.userId, user.id)))
    .returning();

  if (!updated) return NextResponse.json({ error: "Class not found" }, { status: 404 });
  return NextResponse.json(updated);
}

export async function DELETE(req: Request) {
  const { user, error } = await requireTeacher();
  if (error || !user) return error!;

  const body = await readJsonBody<{ id?: string }>(req);
  if (!body?.id) return NextResponse.json({ error: "Class ID required" }, { status: 400 });

  await db.delete(classes).where(and(eq(classes.id, body.id), eq(classes.userId, user.id)));
  return NextResponse.json({ ok: true });
}
