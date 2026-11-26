import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { randomUUID } from "crypto";
import { eq, and, gt } from "drizzle-orm";
import { db } from "./db";
import { users, sessions } from "./db/schema";

const SESSION_COOKIE = "eduverse_session";
const SESSION_DAYS = 7;

export async function hashPassword(pw: string) {
  return bcrypt.hash(pw, 10);
}
export async function verifyPassword(pw: string, hash: string) {
  return bcrypt.compare(pw, hash);
}
export async function createSession(userId: string) {
  const id = randomUUID();
  const expiresAt = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  await db.insert(sessions).values({ id, userId, expiresAt });
  cookies().set(SESSION_COOKIE, id, {
    httpOnly: true, sameSite: "lax", path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
  return id;
}
export async function destroySession() {
  const id = cookies().get(SESSION_COOKIE)?.value;
  if (id) {
    await db.delete(sessions).where(eq(sessions.id, id));
    cookies().delete(SESSION_COOKIE);
  }
}
export async function getCurrentUser() {
  const sid = cookies().get(SESSION_COOKIE)?.value;
  if (!sid) return null;
  const rows = await db
    .select({ user: users })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(and(eq(sessions.id, sid), gt(sessions.expiresAt, Date.now())))
    .limit(1);
  return rows[0]?.user ?? null;
}
