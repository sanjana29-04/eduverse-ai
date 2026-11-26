import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/DashboardShell";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const { passwordHash: _passwordHash, ...safeUser } = user;
  return <DashboardShell user={safeUser}>{children}</DashboardShell>;
}
