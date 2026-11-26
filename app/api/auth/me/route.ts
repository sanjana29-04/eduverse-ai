import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { requireUser, readJsonBody } from "@/lib/api-helpers";

export const runtime = "nodejs";

export async function GET() {
  const { user, error } = await requireUser();
  if (error || !user) return error!;
  const { passwordHash: _passwordHash, ...safe } = user;
  return NextResponse.json(safe);
}

export async function PATCH(req: Request) {
  const { user, error } = await requireUser();
  if (error || !user) return error!;

  const body = await readJsonBody<{
    name?: string;
    interests?: string;
    chatStyle?: string;
    age?: number | string | null;
    qualification?: string;
  }>(req);

  if (!body) {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const nextName = typeof body.name === "string" && body.name.trim() ? body.name.trim() : user.name;
  const parsedAge = body.age !== undefined && body.age !== null && body.age !== "" ? Number(body.age) : null;
  const nextAge = parsedAge !== null && Number.isInteger(parsedAge) && parsedAge > 0 && parsedAge < 120 ? parsedAge : null;

  const [updated] = await db
    .update(users)
    .set({
      name: nextName,
      interests: typeof body.interests === "string" ? body.interests.trim() || null : user.interests,
      chatStyle: typeof body.chatStyle === "string" ? body.chatStyle : user.chatStyle,
      age: body.age !== undefined ? nextAge : user.age,
      qualification: typeof body.qualification === "string" ? body.qualification.trim() || null : user.qualification,
    })
    .where(eq(users.id, user.id))
    .returning();

  const { passwordHash: _passwordHash, ...safe } = updated;
  return NextResponse.json(safe);
}
