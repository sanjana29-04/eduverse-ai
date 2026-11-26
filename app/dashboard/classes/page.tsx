import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import ClassManager from "./class-manager";

export default async function ClassesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "teacher") redirect("/dashboard");
  return <ClassManager />;
}
