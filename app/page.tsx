import Link from "next/link";
import { GraduationCap, Brain, Users, Sparkles, Shield, ArrowRight } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { STUDENT_TOOLS, TEACHER_TOOLS } from "@/lib/tools";

export default async function Home() {
  const user = await getCurrentUser();

  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-cyan-50 text-slate-900">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-indigo-200/50 blur-3xl" />
        <div className="absolute bottom-0 right-1/4 h-96 w-96 rounded-full bg-cyan-200/50 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-6xl px-6 py-16 md:py-24">
        <div className="text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white px-4 py-1.5 text-sm font-medium text-indigo-700 shadow-sm">
            <Sparkles className="h-4 w-4 text-indigo-600" />
            Unified EduVerse-AI · Local SQLite + Gemini / Ollama AI
          </div>
          <h1 className="mx-auto max-w-3xl bg-gradient-to-r from-indigo-700 via-violet-600 to-cyan-600 bg-clip-text text-5xl font-extrabold tracking-tight text-transparent md:text-6xl">
            EduVerse-AI
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600">
            One unified hub combining local-first privacy with complete student study tools and a full teacher classroom management suite.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            {user ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-7 py-3.5 font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:from-indigo-700 hover:to-violet-700"
              >
                Open {user.role === "teacher" ? "Teacher" : "Student"} Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-7 py-3.5 font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:from-indigo-700 hover:to-violet-700"
                >
                  Get Started (Sign Up)
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  className="rounded-xl border border-indigo-200 bg-white px-7 py-3.5 font-semibold text-indigo-700 shadow-sm transition hover:border-indigo-400 hover:bg-indigo-50"
                >
                  Log In
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="mt-16 grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-indigo-100 bg-white/90 p-6 shadow-sm">
            <Brain className="mb-3 h-8 w-8 text-violet-600" />
            <h2 className="text-lg font-semibold text-slate-900">Adaptive AI Assistant</h2>
            <p className="mt-2 text-sm text-slate-600">
              Works with Gemini API or local Ollama, with personalized teaching styles and saved chat history.
            </p>
          </div>
          <div className="rounded-2xl border border-cyan-100 bg-white/90 p-6 shadow-sm">
            <GraduationCap className="mb-3 h-8 w-8 text-cyan-600" />
            <h2 className="text-lg font-semibold text-slate-900">{STUDENT_TOOLS.length} Student Tools</h2>
            <p className="mt-2 text-sm text-slate-600">
              Notes, Tasks, Focus Timer, Math Formulas, Exam Map, Calculator, Unit Converter, QR &amp; Password tools, and Wellness.
            </p>
          </div>
          <div className="rounded-2xl border border-emerald-100 bg-white/90 p-6 shadow-sm">
            <Users className="mb-3 h-8 w-8 text-emerald-600" />
            <h2 className="text-lg font-semibold text-slate-900">Full Teacher Suite</h2>
            <p className="mt-2 text-sm text-slate-600">
              Class &amp; Student rosters, daily Attendance, Lesson Planner, Weekly Timetable, and Weighted Progress Gradebook.
            </p>
          </div>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-indigo-100 bg-white/80 p-6 shadow-sm">
            <h3 className="mb-3 flex items-center gap-2 font-semibold text-indigo-700">
              <Shield className="h-4 w-4" /> Student Workspace Highlights
            </h3>
            <div className="flex flex-wrap gap-2">
              {STUDENT_TOOLS.map((t) => (
                <span key={t.href} className="rounded-lg border border-indigo-100 bg-indigo-50/70 px-3 py-1 text-xs font-medium text-indigo-700">
                  {t.name}
                </span>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-emerald-100 bg-white/80 p-6 shadow-sm">
            <h3 className="mb-3 flex items-center gap-2 font-semibold text-emerald-700">
              <Users className="h-4 w-4" /> Teacher Workspace Highlights
            </h3>
            <div className="flex flex-wrap gap-2">
              {TEACHER_TOOLS.map((t) => (
                <span key={t.href} className="rounded-lg border border-emerald-100 bg-emerald-50/70 px-3 py-1 text-xs font-medium text-emerald-700">
                  {t.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
