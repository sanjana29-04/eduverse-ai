import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import ProgressClient from "./progress-client";

export default async function ProgressPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "teacher") redirect("/dashboard");
  return <ProgressClient />;
}
