import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import LessonPlannerClient from "./lesson-planner-client";

export default async function LessonPlannerPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "teacher") redirect("/dashboard");
  return <LessonPlannerClient />;
}
