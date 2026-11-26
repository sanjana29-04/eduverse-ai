"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  BookOpenText,
  Calculator,
  Calendar,
  CheckSquare,
  Clock,
  GraduationCap,
  Hash,
  Heart,
  Home,
  LogOut,
  Menu,
  MessageSquare,
  QrCode,
  Ruler,
  Sigma,
  StickyNote,
  UserCog,
  Users,
  X,
} from "lucide-react";
import { STUDENT_TOOLS, TEACHER_TOOLS } from "@/lib/tools";

export type SafeUser = {
  id: string;
  name: string;
  email: string;
  role: "student" | "teacher";
  interests: string | null;
  chatStyle: string | null;
  age: number | null;
  qualification: string | null;
};

const ICON_MAP: Record<string, typeof Home> = {
  "/dashboard/chat": MessageSquare,
  "/dashboard/notes": StickyNote,
  "/dashboard/tasks": CheckSquare,
  "/dashboard/timer": Clock,
  "/dashboard/math-formulas": Sigma,
  "/dashboard/exam-map": BookOpenText,
  "/dashboard/calculator": Calculator,
  "/dashboard/unit-converter": Ruler,
  "/dashboard/qr-code-generator": QrCode,
  "/dashboard/passwords": Hash,
  "/dashboard/wellness": Heart,
  "/dashboard/classes": Users,
  "/dashboard/attendance": CheckSquare,
  "/dashboard/lesson-planner": BookOpen,
  "/dashboard/timetable": Calendar,
  "/dashboard/progress": BarChart3,
};

export function DashboardShell({ user, children }: { user: SafeUser; children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: user.name,
    age: user.age ? String(user.age) : "",
    interests: user.interests || "",
    qualification: user.qualification || "",
    chatStyle: user.chatStyle || "friendly",
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState("");

  const tools = user.role === "teacher" ? TEACHER_TOOLS : STUDENT_TOOLS;

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg("");
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profileForm),
    });
    setSavingProfile(false);
    if (res.ok) {
      setProfileMsg("Profile updated.");
      router.refresh();
    } else {
      setProfileMsg("Failed to update profile.");
    }
  }

  const navLinks = (
    <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
      <Link
        href="/dashboard"
        onClick={() => setSidebarOpen(false)}
        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
          pathname === "/dashboard"
            ? "bg-white/20 text-white shadow-sm backdrop-blur"
            : "text-indigo-100 hover:bg-white/10 hover:text-white"
        }`}
      >
        <Home className="h-4 w-4" />
        Overview
      </Link>
      <div className="px-3 pb-1 pt-4 text-xs font-semibold uppercase tracking-wider text-indigo-200/80">
        {user.role === "teacher" ? "Teacher Suite" : "Student Tools"}
      </div>
      {tools.map((tool) => {
        const Icon = ICON_MAP[tool.href] || Home;
        const active = pathname === tool.href;
        return (
          <Link
            key={tool.href}
            href={tool.href}
            onClick={() => setSidebarOpen(false)}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
              active
                ? "bg-white text-indigo-700 shadow-sm font-semibold"
                : "text-indigo-100 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="truncate">{tool.name}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-indigo-50 via-slate-50 to-cyan-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col bg-gradient-to-b from-indigo-700 via-violet-700 to-purple-800 text-white shadow-xl lg:flex">
        <div className="flex items-center gap-2.5 border-b border-white/15 px-5 py-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 text-white backdrop-blur">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <Link href="/dashboard" className="font-bold text-white">EduVerse-AI</Link>
            <p className="text-xs capitalize text-indigo-200">{user.role} Hub</p>
          </div>
        </div>
        {navLinks}
        <div className="space-y-1.5 border-t border-white/15 p-3">
          <button
            type="button"
            onClick={() => { setProfileMsg(""); setProfileOpen(true); }}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-indigo-100 transition hover:bg-white/10 hover:text-white"
          >
            <UserCog className="h-4 w-4 text-indigo-200" />
            <span className="truncate">{user.name}</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-rose-100 transition hover:bg-rose-500/30"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 flex w-72 flex-col bg-gradient-to-b from-indigo-700 via-violet-700 to-purple-800 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/15 px-5 py-4">
              <span className="font-bold text-white">EduVerse-AI</span>
              <button type="button" onClick={() => setSidebarOpen(false)} className="text-indigo-100 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            {navLinks}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-indigo-100 bg-white/85 px-4 py-3 backdrop-blur lg:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-indigo-200 p-2 text-indigo-700 hover:bg-indigo-50 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link href="/dashboard" className="font-semibold text-indigo-700 lg:hidden">
              EduVerse-AI
            </Link>
            <span className="hidden rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium capitalize text-indigo-700 sm:inline-block">
              {user.role} workspace · Local SQLite
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => { setProfileMsg(""); setProfileOpen(true); }}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50"
            >
              <UserCog className="h-4 w-4 text-indigo-600" />
              <span className="hidden sm:inline">{user.name}</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        <main className="flex-1">{children}</main>
      </div>

      {/* Profile Modal */}
      {profileOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-indigo-100 bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">Profile &amp; AI Preferences</h2>
              <button type="button" onClick={() => setProfileOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={saveProfile} className="space-y-3">
              <label className="block text-sm font-medium text-slate-700">
                Full name
                <input
                  required
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-sm font-medium text-slate-700">
                  Age (optional)
                  <input
                    type="number"
                    min={5}
                    max={110}
                    value={profileForm.age}
                    onChange={(e) => setProfileForm({ ...profileForm, age: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />
                </label>
                <label className="block text-sm font-medium text-slate-700">
                  AI Chat Style
                  <select
                    value={profileForm.chatStyle}
                    onChange={(e) => setProfileForm({ ...profileForm, chatStyle: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                  >
                    <option value="friendly">Simple &amp; Friendly</option>
                    <option value="detailed">Detailed &amp; Formal</option>
                    <option value="exam-prep">Exam Prep Mode</option>
                    <option value="academic">Academic</option>
                    <option value="conversational">Conversational</option>
                    <option value="wise">Thoughtful &amp; Wise</option>
                  </select>
                </label>
              </div>
              <label className="block text-sm font-medium text-slate-700">
                Subjects / Interests
                <input
                  value={profileForm.interests}
                  onChange={(e) => setProfileForm({ ...profileForm, interests: e.target.value })}
                  placeholder="e.g. Math, Physics, Computer Science"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Grade / Qualification (optional)
                <input
                  value={profileForm.qualification}
                  onChange={(e) => setProfileForm({ ...profileForm, qualification: e.target.value })}
                  placeholder="e.g. Class 12 / B.Ed / M.Sc"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </label>
              {profileMsg && <p className="text-sm font-medium text-indigo-600">{profileMsg}</p>}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setProfileOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {savingProfile ? "Saving…" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
