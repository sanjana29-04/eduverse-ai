"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { BookOpen, Edit3, Plus, Trash2 } from "lucide-react";

type ClassOption = { id: string; name: string; grade: string };
type LessonPlan = {
  id: string;
  classId: string;
  title: string;
  subject: string | null;
  description: string | null;
  objectives: string | null;
  materials: string | null;
  date: string;
  startTime: string;
  endTime: string;
};

export default function LessonPlannerClient() {
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [plans, setPlans] = useState<LessonPlan[]>([]);
  const [form, setForm] = useState({
    id: "",
    classId: "",
    title: "",
    subject: "",
    date: new Date().toISOString().slice(0, 10),
    startTime: "09:00",
    endTime: "10:00",
    objectives: "",
    materials: "",
    description: "",
  });

  async function loadAll() {
    const [clsRes, planRes] = await Promise.all([fetch("/api/classes"), fetch("/api/lesson-plans")]);
    if (clsRes.ok) {
      const cls: ClassOption[] = await clsRes.json();
      setClasses(cls);
      setForm((f) => ({ ...f, classId: f.classId || cls[0]?.id || "" }));
    }
    if (planRes.ok) setPlans(await planRes.json());
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function savePlan(e: FormEvent) {
    e.preventDefault();
    if (!form.classId || !form.title.trim()) return;
    const method = form.id ? "PATCH" : "POST";
    await fetch("/api/lesson-plans", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm({
      id: "",
      classId: classes[0]?.id || "",
      title: "",
      subject: "",
      date: new Date().toISOString().slice(0, 10),
      startTime: "09:00",
      endTime: "10:00",
      objectives: "",
      materials: "",
      description: "",
    });
    loadAll();
  }

  async function remove(id: string) {
    await fetch("/api/lesson-plans", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    loadAll();
  }

  const classMap = Object.fromEntries(classes.map((c) => [c.id, c.name]));

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6 md:p-8">
      <div>
        <h1 className="flex items-center gap-2 text-3xl font-bold text-slate-900">
          <BookOpen className="h-7 w-7 text-emerald-400" />
          Lesson Planner
        </h1>
        <p className="mt-1 text-sm text-slate-600">Schedule lessons with learning objectives and teaching materials.</p>
      </div>

      {classes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-600">
          Create a class in{" "}
          <Link href="/dashboard/classes" className="font-medium text-indigo-600 underline">
            Class Manager
          </Link>{" "}
          before adding lesson plans.
        </div>
      ) : (
        <>
          <form onSubmit={savePlan} className="space-y-4 rounded-2xl border border-indigo-100 bg-white shadow-sm p-5">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <select
                required
                value={form.classId}
                onChange={(e) => setForm({ ...form, classId: e.target.value })}
                className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-violet-500 focus:outline-none"
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} ({c.grade})</option>
                ))}
              </select>
              <input
                required
                placeholder="Lesson title *"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
              />
              <input
                placeholder="Subject"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
              />
              <input
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-violet-500 focus:outline-none"
              />
              <input
                type="time"
                required
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-violet-500 focus:outline-none"
              />
              <input
                type="time"
                required
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-violet-500 focus:outline-none"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                placeholder="Learning objectives"
                value={form.objectives}
                onChange={(e) => setForm({ ...form, objectives: e.target.value })}
                className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
              />
              <input
                placeholder="Materials needed (e.g. Slides, Lab kit)"
                value={form.materials}
                onChange={(e) => setForm({ ...form, materials: e.target.value })}
                className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
              />
            </div>
            <textarea
              rows={2}
              placeholder="Lesson outline / notes…"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500"
              >
                <Plus className="h-4 w-4" />
                {form.id ? "Update Lesson Plan" : "Add Lesson Plan"}
              </button>
              {form.id && (
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      id: "",
                      classId: classes[0]?.id || "",
                      title: "",
                      subject: "",
                      date: new Date().toISOString().slice(0, 10),
                      startTime: "09:00",
                      endTime: "10:00",
                      objectives: "",
                      materials: "",
                      description: "",
                    })
                  }
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="space-y-3">
            {plans.length === 0 ? (
              <p className="rounded-xl border border-dashed border-indigo-100 p-8 text-center text-sm text-slate-500">
                No lesson plans yet.
              </p>
            ) : (
              plans.map((p) => (
                <article key={p.id} className="rounded-2xl border border-indigo-100 bg-white shadow-sm p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-semibold text-slate-900">{p.title}</h2>
                        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs text-emerald-700">
                          {classMap[p.classId] || "Class"}
                        </span>
                        {p.subject && (
                          <span className="rounded-full border border-slate-300 px-2.5 py-0.5 text-xs text-slate-700">
                            {p.subject}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        {p.date} · {p.startTime} – {p.endTime}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            id: p.id,
                            classId: p.classId,
                            title: p.title,
                            subject: p.subject || "",
                            date: p.date,
                            startTime: p.startTime,
                            endTime: p.endTime,
                            objectives: p.objectives || "",
                            materials: p.materials || "",
                            description: p.description || "",
                          })
                        }
                        className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 hover:text-indigo-700"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(p.id)}
                        className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-500/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  {p.description && <p className="mt-3 text-sm text-slate-700">{p.description}</p>}
                  <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-600">
                    {p.objectives && <span><strong className="text-slate-800">Objectives:</strong> {p.objectives}</span>}
                    {p.materials && <span><strong className="text-slate-800">Materials:</strong> {p.materials}</span>}
                  </div>
                </article>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}
