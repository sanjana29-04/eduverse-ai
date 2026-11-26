import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { attendance, classes } from "@/lib/db/schema";
import { readJsonBody, requireTeacher } from "@/lib/api-helpers";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const { user, error } = await requireTeacher();
  if (error || !user) return error!;

  const { searchParams } = new URL(req.url);
  const classId = searchParams.get("classId");
  const date = searchParams.get("date");

  if (!classId) {
    return NextResponse.json({ error: "classId is required." }, { status: 400 });
  }

  const rows = await db
    .select()
    .from(attendance)
    .where(
      date
        ? and(eq(attendance.userId, user.id), eq(attendance.classId, classId), eq(attendance.date, date))
        : and(eq(attendance.userId, user.id), eq(attendance.classId, classId)),
    );

  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const { user, error } = await requireTeacher();
  if (error || !user) return error!;

  const body = await readJsonBody<{
    classId?: string;
    date?: string;
    records?: { studentId: string; status: "present" | "absent" }[];
  }>(req);

  if (!body?.classId || !body.date || !Array.isArray(body.records)) {
    return NextResponse.json({ error: "classId, date, and records are required." }, { status: 400 });
  }

  const ownedClass = await db
    .select({ id: classes.id })
    .from(classes)
    .where(and(eq(classes.id, body.classId), eq(classes.userId, user.id)))
    .limit(1);

  if (!ownedClass.length) {
    return NextResponse.json({ error: "Class not found." }, { status: 404 });
  }

  await db
    .delete(attendance)
    .where(and(eq(attendance.userId, user.id), eq(attendance.classId, body.classId), eq(attendance.date, body.date)));

  const now = Date.now();
  const validRecords = body.records.filter(
    (r) => r.studentId && (r.status === "present" || r.status === "absent"),
  );

  if (validRecords.length > 0) {
    await db.insert(attendance).values(
      validRecords.map((r) => ({
        id: randomUUID(),
        userId: user.id,
        classId: body.classId!,
        studentId: r.studentId,
        date: body.date!,
        status: r.status,
        createdAt: now,
      })),
    );
  }

  return NextResponse.json({ ok: true, count: validRecords.length });
}
