import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import TimetableClient from "./timetable-client";

export default async function TimetablePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "teacher") redirect("/dashboard");
  return <TimetableClient />;
}
