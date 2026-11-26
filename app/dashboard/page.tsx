import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { STUDENT_TOOLS, TEACHER_TOOLS } from "@/lib/tools";
import { ArrowRight } from "lucide-react";

export default async function Dashboard() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const tools = user.role === "teacher" ? TEACHER_TOOLS : STUDENT_TOOLS;

  return (
    <div className="mx-auto max-w-6xl p-6 md:p-8">
      <div className="mb-8 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 p-6 text-white shadow-lg md:p-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-100">
          {user.role} dashboard
        </p>
        <h1 className="mt-1 text-3xl font-bold text-white">Welcome back, {user.name}</h1>
        <p className="mt-2 max-w-2xl text-sm text-indigo-100">
          {user.role === "teacher"
            ? "Manage classes, track daily attendance, plan lessons, organize timetables, and monitor student marks—all stored locally in SQLite."
            : "Access your AI study partner, notes, tasks, focus timer, math formulas, exam directory, and everyday student utilities offline."}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((tool) => (
          <Link
            key={tool.href}
            href={tool.href}
            className="group flex flex-col justify-between rounded-2xl border border-indigo-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
          >
            <div>
              <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium ${tool.accent}`}>
                {tool.category}
              </span>
              <h2 className="mt-3 text-lg font-semibold text-slate-900 group-hover:text-indigo-700">
                {tool.name}
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">{tool.description}</p>
            </div>
            <div className="mt-4 flex items-center text-xs font-semibold text-indigo-600 group-hover:text-indigo-700">
              Open tool <ArrowRight className="ml-1 h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
