import { NextResponse } from "next/server";
import { getCurrentUser } from "./auth";

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) {
    return { user: null, error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  return { user, error: null };
}

export async function requireTeacher() {
  const { user, error } = await requireUser();
  if (error || !user) return { user: null, error };
  if (user.role !== "teacher") {
    return { user: null, error: NextResponse.json({ error: "Teachers only" }, { status: 403 }) };
  }
  return { user, error: null };
}

export async function readJsonBody<T = Record<string, unknown>>(req: Request): Promise<T | null> {
  try {
    const parsed = await req.json();
    return parsed && typeof parsed === "object" ? (parsed as T) : null;
  } catch {
    return null;
  }
}
