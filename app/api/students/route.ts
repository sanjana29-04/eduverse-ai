import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { classes, students } from "@/lib/db/schema";
import { readJsonBody, requireTeacher } from "@/lib/api-helpers";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const { user, error } = await requireTeacher();
  if (error || !user) return error!;

  const { searchParams } = new URL(req.url);
  const classId = searchParams.get("classId");

  const rows = await db
    .select()
    .from(students)
    .where(
      classId
        ? and(eq(students.userId, user.id), eq(students.classId, classId))
        : eq(students.userId, user.id),
    )
    .orderBy(asc(students.rollNumber), asc(students.fullName));

  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const { user, error } = await requireTeacher();
  if (error || !user) return error!;

  const body = await readJsonBody<{
    classId?: string;
    fullName?: string;
    rollNumber?: string;
    usn?: string;
    parentMobile?: string;
    email?: string;
  }>(req);

  if (!body?.classId || !body.fullName?.trim() || !body.rollNumber?.trim()) {
    return NextResponse.json({ error: "Class, full name, and roll number are required." }, { status: 400 });
  }

  const ownedClass = await db
    .select({ id: classes.id })
    .from(classes)
    .where(and(eq(classes.id, body.classId), eq(classes.userId, user.id)))
    .limit(1);

  if (!ownedClass.length) {
    return NextResponse.json({ error: "Class not found." }, { status: 404 });
  }

  const [row] = await db
    .insert(students)
    .values({
      id: randomUUID(),
      userId: user.id,
      classId: body.classId,
      fullName: body.fullName.trim(),
      rollNumber: body.rollNumber.trim(),
      usn: body.usn?.trim() ?? "",
      parentMobile: body.parentMobile?.trim() ?? "",
      email: body.email?.trim() ?? "",
      createdAt: Date.now(),
    })
    .returning();

  return NextResponse.json(row, { status: 201 });
}

export async function PATCH(req: Request) {
  const { user, error } = await requireTeacher();
  if (error || !user) return error!;

  const body = await readJsonBody<{
    id?: string;
    fullName?: string;
    rollNumber?: string;
    usn?: string;
    parentMobile?: string;
    email?: string;
  }>(req);

  if (!body?.id || !body.fullName?.trim() || !body.rollNumber?.trim()) {
    return NextResponse.json({ error: "Student ID, full name, and roll number are required." }, { status: 400 });
  }

  const [updated] = await db
    .update(students)
    .set({
      fullName: body.fullName.trim(),
      rollNumber: body.rollNumber.trim(),
      usn: body.usn?.trim() ?? "",
      parentMobile: body.parentMobile?.trim() ?? "",
      email: body.email?.trim() ?? "",
    })
    .where(and(eq(students.id, body.id), eq(students.userId, user.id)))
    .returning();

  if (!updated) return NextResponse.json({ error: "Student not found." }, { status: 404 });
  return NextResponse.json(updated);
}

export async function DELETE(req: Request) {
  const { user, error } = await requireTeacher();
  if (error || !user) return error!;

  const body = await readJsonBody<{ id?: string }>(req);
  if (!body?.id) return NextResponse.json({ error: "Student ID required." }, { status: 400 });

  await db.delete(students).where(and(eq(students.id, body.id), eq(students.userId, user.id)));
  return NextResponse.json({ ok: true });
}
