import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { classes, lessonPlans } from "@/lib/db/schema";
import { readJsonBody, requireTeacher } from "@/lib/api-helpers";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const { user, error } = await requireTeacher();
  if (error || !user) return error!;

  const { searchParams } = new URL(req.url);
  const classId = searchParams.get("classId");

  const rows = await db
    .select()
    .from(lessonPlans)
    .where(
      classId
        ? and(eq(lessonPlans.userId, user.id), eq(lessonPlans.classId, classId))
        : eq(lessonPlans.userId, user.id),
    )
    .orderBy(asc(lessonPlans.date), asc(lessonPlans.startTime));

  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const { user, error } = await requireTeacher();
  if (error || !user) return error!;

  const body = await readJsonBody<{
    classId?: string;
    title?: string;
    subject?: string;
    description?: string;
    objectives?: string;
    materials?: string;
    date?: string;
    startTime?: string;
    endTime?: string;
  }>(req);

  if (!body?.classId || !body.title?.trim() || !body.date || !body.startTime || !body.endTime) {
    return NextResponse.json({ error: "Class, title, date, start time, and end time are required." }, { status: 400 });
  }

  const ownedClass = await db
    .select({ id: classes.id })
    .from(classes)
    .where(and(eq(classes.id, body.classId), eq(classes.userId, user.id)))
    .limit(1);

  if (!ownedClass.length) return NextResponse.json({ error: "Class not found." }, { status: 404 });

  const [row] = await db
    .insert(lessonPlans)
    .values({
      id: randomUUID(),
      userId: user.id,
      classId: body.classId,
      title: body.title.trim(),
      subject: body.subject?.trim() ?? "",
      description: body.description?.trim() ?? "",
      objectives: body.objectives?.trim() ?? "",
      materials: body.materials?.trim() ?? "",
      date: body.date,
      startTime: body.startTime,
      endTime: body.endTime,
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
    classId?: string;
    title?: string;
    subject?: string;
    description?: string;
    objectives?: string;
    materials?: string;
    date?: string;
    startTime?: string;
    endTime?: string;
  }>(req);

  if (!body?.id || !body.title?.trim() || !body.date || !body.startTime || !body.endTime) {
    return NextResponse.json({ error: "Lesson plan ID, title, date, and times are required." }, { status: 400 });
  }

  const [updated] = await db
    .update(lessonPlans)
    .set({
      ...(body.classId ? { classId: body.classId } : {}),
      title: body.title.trim(),
      subject: body.subject?.trim() ?? "",
      description: body.description?.trim() ?? "",
      objectives: body.objectives?.trim() ?? "",
      materials: body.materials?.trim() ?? "",
      date: body.date,
      startTime: body.startTime,
      endTime: body.endTime,
    })
    .where(and(eq(lessonPlans.id, body.id), eq(lessonPlans.userId, user.id)))
    .returning();

  if (!updated) return NextResponse.json({ error: "Lesson plan not found." }, { status: 404 });
  return NextResponse.json(updated);
}

export async function DELETE(req: Request) {
  const { user, error } = await requireTeacher();
  if (error || !user) return error!;

  const body = await readJsonBody<{ id?: string }>(req);
  if (!body?.id) return NextResponse.json({ error: "Lesson plan ID required." }, { status: 400 });

  await db.delete(lessonPlans).where(and(eq(lessonPlans.id, body.id), eq(lessonPlans.userId, user.id)));
  return NextResponse.json({ ok: true });
}
