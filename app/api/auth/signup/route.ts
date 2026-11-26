import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { hashPassword, createSession } from "@/lib/auth";
import { readJsonBody } from "@/lib/api-helpers";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = await readJsonBody<{
    email?: string;
    password?: string;
    name?: string;
    role?: "student" | "teacher";
    interests?: string;
    chatStyle?: string;
    age?: number | string | null;
    qualification?: string;
  }>(req);

  const email = body?.email?.trim().toLowerCase() ?? "";
  const password = body?.password ?? "";
  const name = body?.name?.trim() ?? "";
  const role = body?.role;

  if (!email || !password || !name || (role !== "student" && role !== "teacher")) {
    return NextResponse.json({ error: "Name, email, password, and role are required." }, { status: 400 });
  }
  if (password.length < 6) {
    return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 });
  }

  const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (existing.length) {
    return NextResponse.json({ error: "Email already registered." }, { status: 409 });
  }

  const parsedAge = body?.age !== undefined && body?.age !== null && body?.age !== "" ? Number(body.age) : null;
  const age = parsedAge !== null && Number.isInteger(parsedAge) && parsedAge > 0 && parsedAge < 120 ? parsedAge : null;

  const id = randomUUID();
  await db.insert(users).values({
    id,
    email,
    passwordHash: await hashPassword(password),
    name,
    role,
    interests: body?.interests?.trim() || null,
    chatStyle: body?.chatStyle || "friendly",
    age,
    qualification: body?.qualification?.trim() || null,
    createdAt: Date.now(),
  });
  await createSession(id);
  return NextResponse.json({ ok: true });
}
