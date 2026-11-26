import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import AttendanceClient from "./attendance-client";

export default async function AttendancePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "teacher") redirect("/dashboard");
  return <AttendanceClient />;
}
