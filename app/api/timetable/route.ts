import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { classes, timetableEntries } from "@/lib/db/schema";
import { readJsonBody, requireTeacher } from "@/lib/api-helpers";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const { user, error } = await requireTeacher();
  if (error || !user) return error!;

  const { searchParams } = new URL(req.url);
  const classId = searchParams.get("classId");

  const rows = await db
    .select()
    .from(timetableEntries)
    .where(
      classId
        ? and(eq(timetableEntries.userId, user.id), eq(timetableEntries.classId, classId))
        : eq(timetableEntries.userId, user.id),
    )
    .orderBy(asc(timetableEntries.dayOfWeek), asc(timetableEntries.startTime));

  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const { user, error } = await requireTeacher();
  if (error || !user) return error!;

  const body = await readJsonBody<{
    classId?: string;
    subject?: string;
    dayOfWeek?: number;
    startTime?: string;
    endTime?: string;
    roomNumber?: string;
    isRecurring?: boolean;
  }>(req);

  if (
    !body?.classId ||
    !body.subject?.trim() ||
    typeof body.dayOfWeek !== "number" ||
    body.dayOfWeek < 0 ||
    body.dayOfWeek > 6 ||
    !body.startTime ||
    !body.endTime
  ) {
    return NextResponse.json({ error: "Class, subject, day, start time, and end time are required." }, { status: 400 });
  }

  const ownedClass = await db
    .select({ id: classes.id })
    .from(classes)
    .where(and(eq(classes.id, body.classId), eq(classes.userId, user.id)))
    .limit(1);

  if (!ownedClass.length) return NextResponse.json({ error: "Class not found." }, { status: 404 });

  const [row] = await db
    .insert(timetableEntries)
    .values({
      id: randomUUID(),
      userId: user.id,
      classId: body.classId,
      subject: body.subject.trim(),
      dayOfWeek: body.dayOfWeek,
      startTime: body.startTime,
      endTime: body.endTime,
      roomNumber: body.roomNumber?.trim() ?? "",
      isRecurring: body.isRecurring ?? true,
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
    subject?: string;
    dayOfWeek?: number;
    startTime?: string;
    endTime?: string;
    roomNumber?: string;
    isRecurring?: boolean;
  }>(req);

  if (!body?.id || !body.subject?.trim() || typeof body.dayOfWeek !== "number" || !body.startTime || !body.endTime) {
    return NextResponse.json({ error: "Entry ID, subject, day, and times are required." }, { status: 400 });
  }

  const [updated] = await db
    .update(timetableEntries)
    .set({
      ...(body.classId ? { classId: body.classId } : {}),
      subject: body.subject.trim(),
      dayOfWeek: body.dayOfWeek,
      startTime: body.startTime,
      endTime: body.endTime,
      roomNumber: body.roomNumber?.trim() ?? "",
      isRecurring: body.isRecurring ?? true,
    })
    .where(and(eq(timetableEntries.id, body.id), eq(timetableEntries.userId, user.id)))
    .returning();

  if (!updated) return NextResponse.json({ error: "Timetable entry not found." }, { status: 404 });
  return NextResponse.json(updated);
}

export async function DELETE(req: Request) {
  const { user, error } = await requireTeacher();
  if (error || !user) return error!;

  const body = await readJsonBody<{ id?: string }>(req);
  if (!body?.id) return NextResponse.json({ error: "Timetable entry ID required." }, { status: 400 });

  await db.delete(timetableEntries).where(and(eq(timetableEntries.id, body.id), eq(timetableEntries.userId, user.id)));
  return NextResponse.json({ ok: true });
}
