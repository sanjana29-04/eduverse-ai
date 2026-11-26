import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { and, asc, eq, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { assessments, classes, marks, students } from "@/lib/db/schema";
import { readJsonBody, requireTeacher } from "@/lib/api-helpers";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const { user, error } = await requireTeacher();
  if (error || !user) return error!;

  const { searchParams } = new URL(req.url);
  const classId = searchParams.get("classId");
  const semester = searchParams.get("semester") || "Semester 1";

  if (!classId) {
    return NextResponse.json({ error: "classId is required." }, { status: 400 });
  }

  const classStudents = await db
    .select()
    .from(students)
    .where(and(eq(students.userId, user.id), eq(students.classId, classId)))
    .orderBy(asc(students.rollNumber), asc(students.fullName));

  const classAssessments = await db
    .select()
    .from(assessments)
    .where(and(eq(assessments.userId, user.id), eq(assessments.classId, classId), eq(assessments.semester, semester)))
    .orderBy(asc(assessments.createdAt));

  const assessmentIds = classAssessments.map((a) => a.id);
  const markRows = assessmentIds.length
    ? await db
        .select()
        .from(marks)
        .where(and(eq(marks.userId, user.id), inArray(marks.assessmentId, assessmentIds)))
    : [];

  return NextResponse.json({
    students: classStudents,
    assessments: classAssessments,
    marks: markRows,
  });
}

export async function POST(req: Request) {
  const { user, error } = await requireTeacher();
  if (error || !user) return error!;

  const body = await readJsonBody<{
    action?: "create_assessment" | "save_marks";
    classId?: string;
    semester?: string;
    name?: string;
    maxMarks?: number;
    weightage?: number;
    entries?: { assessmentId: string; studentId: string; score: number }[];
  }>(req);

  if (!body?.action) {
    return NextResponse.json({ error: "action is required." }, { status: 400 });
  }

  if (body.action === "create_assessment") {
    if (
      !body.classId ||
      !body.name?.trim() ||
      typeof body.maxMarks !== "number" ||
      body.maxMarks <= 0 ||
      typeof body.weightage !== "number" ||
      body.weightage < 0
    ) {
      return NextResponse.json({ error: "Class, assessment name, max marks, and weightage are required." }, { status: 400 });
    }

    const ownedClass = await db
      .select({ id: classes.id })
      .from(classes)
      .where(and(eq(classes.id, body.classId), eq(classes.userId, user.id)))
      .limit(1);

    if (!ownedClass.length) return NextResponse.json({ error: "Class not found." }, { status: 404 });

    const [created] = await db
      .insert(assessments)
      .values({
        id: randomUUID(),
        userId: user.id,
        classId: body.classId,
        name: body.name.trim(),
        maxMarks: body.maxMarks,
        weightage: body.weightage,
        semester: body.semester?.trim() || "Semester 1",
        createdAt: Date.now(),
      })
      .returning();

    return NextResponse.json(created, { status: 201 });
  }

  if (body.action === "save_marks") {
    if (!Array.isArray(body.entries)) {
      return NextResponse.json({ error: "entries array is required." }, { status: 400 });
    }

    const now = Date.now();
    for (const entry of body.entries) {
      if (!entry.assessmentId || !entry.studentId || typeof entry.score !== "number" || entry.score < 0) continue;
      const existing = await db
        .select({ id: marks.id })
        .from(marks)
        .where(
          and(
            eq(marks.userId, user.id),
            eq(marks.assessmentId, entry.assessmentId),
            eq(marks.studentId, entry.studentId),
          ),
        )
        .limit(1);

      if (existing.length) {
        await db.update(marks).set({ score: entry.score, updatedAt: now }).where(eq(marks.id, existing[0].id));
      } else {
        await db.insert(marks).values({
          id: randomUUID(),
          userId: user.id,
          assessmentId: entry.assessmentId,
          studentId: entry.studentId,
          score: entry.score,
          updatedAt: now,
        });
      }
    }
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
}

export async function DELETE(req: Request) {
  const { user, error } = await requireTeacher();
  if (error || !user) return error!;

  const body = await readJsonBody<{ assessmentId?: string }>(req);
  if (!body?.assessmentId) {
    return NextResponse.json({ error: "assessmentId is required." }, { status: 400 });
  }

  await db
    .delete(assessments)
    .where(and(eq(assessments.id, body.assessmentId), eq(assessments.userId, user.id)));
  return NextResponse.json({ ok: true });
}
