"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { BarChart3, Plus, Save, Trash2 } from "lucide-react";

type ClassOption = { id: string; name: string; grade: string };
type Student = { id: string; fullName: string; rollNumber: string };
type Assessment = { id: string; name: string; maxMarks: number; weightage: number; semester: string };
type MarkRow = { assessmentId: string; studentId: string; score: number };

const SEMESTERS = ["Semester 1", "Semester 2", "Term 1", "Term 2", "Annual"];

export default function ProgressClient() {
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [classId, setClassId] = useState("");
  const [semester, setSemester] = useState("Semester 1");
  const [students, setStudents] = useState<Student[]>([]);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [newAssessment, setNewAssessment] = useState({ name: "", maxMarks: "100", weightage: "25" });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/classes")
      .then((r) => r.json())
      .then((rows: ClassOption[]) => {
        if (Array.isArray(rows) && rows.length) {
          setClasses(rows);
          setClassId(rows[0].id);
        }
      });
  }, []);

  const loadProgress = useCallback(async (targetClass = classId, targetSem = semester) => {
    if (!targetClass) return;
    const res = await fetch(
      `/api/progress?classId=${encodeURIComponent(targetClass)}&semester=${encodeURIComponent(targetSem)}`,
    );
    if (!res.ok) return;
    const data: { students: Student[]; assessments: Assessment[]; marks: MarkRow[] } = await res.json();
    setStudents(data.students);
    setAssessments(data.assessments);
    const scoreMap: Record<string, number> = {};
    for (const m of data.marks) {
      scoreMap[`${m.studentId}::${m.assessmentId}`] = m.score;
    }
    setScores(scoreMap);
  }, [classId, semester]);

  useEffect(() => {
    loadProgress();
  }, [loadProgress]);

  async function addAssessment(e: FormEvent) {
    e.preventDefault();
    if (!classId || !newAssessment.name.trim()) return;
    setMessage("");
    await fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create_assessment",
        classId,
        semester,
        name: newAssessment.name.trim(),
        maxMarks: Number(newAssessment.maxMarks) || 100,
        weightage: Number(newAssessment.weightage) || 0,
      }),
    });
    setNewAssessment({ name: "", maxMarks: "100", weightage: "25" });
    loadProgress();
  }

  async function deleteAssessment(assessmentId: string) {
    await fetch("/api/progress", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ assessmentId }),
    });
    loadProgress();
  }

  async function saveMarks() {
    setSaving(true);
    setMessage("");
    const entries: MarkRow[] = [];
    for (const s of students) {
      for (const a of assessments) {
        const key = `${s.id}::${a.id}`;
        entries.push({ studentId: s.id, assessmentId: a.id, score: scores[key] ?? 0 });
      }
    }
    const res = await fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "save_marks", entries }),
    });
    setSaving(false);
    setMessage(res.ok ? "Marks saved successfully." : "Failed to save marks.");
  }

  function computeWeightedPercentage(studentId: string) {
    if (!assessments.length) return 0;
    const totalWeight = assessments.reduce((sum, a) => sum + a.weightage, 0);
    if (totalWeight > 0) {
      const earned = assessments.reduce((sum, a) => {
        const sc = scores[`${studentId}::${a.id}`] ?? 0;
        return sum + (sc / Math.max(a.maxMarks, 1)) * a.weightage;
      }, 0);
      return Math.round((earned / totalWeight) * 1000) / 10;
    }
    const maxSum = assessments.reduce((sum, a) => sum + a.maxMarks, 0);
    const scoreSum = assessments.reduce((sum, a) => sum + (scores[`${studentId}::${a.id}`] ?? 0), 0);
    return maxSum > 0 ? Math.round((scoreSum / maxSum) * 1000) / 10 : 0;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6 md:p-8">
      <div>
        <h1 className="flex items-center gap-2 text-3xl font-bold text-slate-900">
          <BarChart3 className="h-7 w-7 text-indigo-400" />
          Progress &amp; Marks Tracker
        </h1>
        <p className="mt-1 text-sm text-slate-600">Create assessments and record weighted student marks per class.</p>
      </div>

      {classes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-600">
          Create a class and add students in{" "}
          <Link href="/dashboard/classes" className="font-medium text-indigo-600 underline">
            Class Manager
          </Link>{" "}
          first.
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-indigo-100 bg-white shadow-sm p-5">
            <div className="flex flex-wrap gap-4">
              <label className="block text-xs font-medium text-slate-600">
                Class
                <select
                  value={classId}
                  onChange={(e) => setClassId(e.target.value)}
                  className="mt-1 block rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-violet-500 focus:outline-none"
                >
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>{c.name} ({c.grade})</option>
                  ))}
                </select>
              </label>
              <label className="block text-xs font-medium text-slate-600">
                Term / Semester
                <select
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                  className="mt-1 block rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-violet-500 focus:outline-none"
                >
                  {SEMESTERS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </label>
            </div>
            <button
              type="button"
              disabled={saving || !students.length || !assessments.length}
              onClick={saveMarks}
              className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {saving ? "Saving…" : "Save All Marks"}
            </button>
          </div>

          <form onSubmit={addAssessment} className="flex flex-wrap items-end gap-3 rounded-2xl border border-indigo-100 bg-white shadow-sm p-4">
            <label className="min-w-[180px] flex-1 text-xs text-slate-600">
              Assessment Name
              <input
                required
                placeholder="e.g. Midterm Exam"
                value={newAssessment.name}
                onChange={(e) => setNewAssessment({ ...newAssessment, name: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-violet-500 focus:outline-none"
              />
            </label>
            <label className="w-28 text-xs text-slate-600">
              Max Marks
              <input
                required
                type="number"
                min={1}
                value={newAssessment.maxMarks}
                onChange={(e) => setNewAssessment({ ...newAssessment, maxMarks: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-violet-500 focus:outline-none"
              />
            </label>
            <label className="w-28 text-xs text-slate-600">
              Weight (%)
              <input
                required
                type="number"
                min={0}
                max={100}
                value={newAssessment.weightage}
                onChange={(e) => setNewAssessment({ ...newAssessment, weightage: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-violet-500 focus:outline-none"
              />
            </label>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
            >
              <Plus className="h-4 w-4" /> Add Column
            </button>
          </form>

          {message && (
            <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-700">
              {message}
            </p>
          )}

          <div className="overflow-x-auto rounded-2xl border border-indigo-100 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-indigo-100 bg-indigo-50/70 text-xs text-slate-600">
                <tr>
                  <th className="px-4 py-3">Roll</th>
                  <th className="px-4 py-3">Student</th>
                  {assessments.map((a) => (
                    <th key={a.id} className="px-4 py-3">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="font-semibold text-slate-800">{a.name}</div>
                          <div className="text-[11px] text-slate-500">/{a.maxMarks} ({a.weightage}%)</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteAssessment(a.id)}
                          className="text-rose-600 hover:text-rose-700"
                          aria-label={`Remove ${a.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </th>
                  ))}
                  <th className="px-4 py-3 text-right">Weighted %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-indigo-100">
                {students.length === 0 ? (
                  <tr>
                    <td colSpan={assessments.length + 3} className="px-4 py-8 text-center text-slate-500">
                      No students in this class yet. Add students in{" "}
                      <Link href="/dashboard/classes" className="text-indigo-600 underline">
                        Class Manager
                      </Link>
                      .
                    </td>
                  </tr>
                ) : (
                  students.map((s) => (
                    <tr key={s.id} className="hover:bg-indigo-50/40">
                      <td className="px-4 py-3 font-mono text-indigo-700">{s.rollNumber}</td>
                      <td className="px-4 py-3 font-medium text-slate-900">{s.fullName}</td>
                      {assessments.map((a) => {
                        const key = `${s.id}::${a.id}`;
                        return (
                          <td key={a.id} className="px-4 py-2">
                            <input
                              type="number"
                              min={0}
                              max={a.maxMarks}
                              step="0.5"
                              value={scores[key] ?? 0}
                              onChange={(e) =>
                                setScores({
                                  ...scores,
                                  [key]: Math.min(a.maxMarks, Math.max(0, Number(e.target.value) || 0)),
                                })
                              }
                              className="w-20 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-sm text-slate-900 focus:border-violet-500 focus:outline-none"
                            />
                          </td>
                        );
                      })}
                      <td className="px-4 py-3 text-right font-semibold text-indigo-700">
                        {computeWeightedPercentage(s.id)}%
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
