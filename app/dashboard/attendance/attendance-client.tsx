"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, CheckSquare, Save, X } from "lucide-react";

type ClassOption = { id: string; name: string; grade: string; year: number };
type Student = { id: string; fullName: string; rollNumber: string; usn: string | null };

export default function AttendanceClient() {
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [classId, setClassId] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [students, setStudents] = useState<Student[]>([]);
  const [statuses, setStatuses] = useState<Record<string, "present" | "absent">>({});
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

  useEffect(() => {
    if (!classId) return;
    setMessage("");
    Promise.all([
      fetch(`/api/students?classId=${encodeURIComponent(classId)}`).then((r) => r.json()),
      fetch(`/api/attendance?classId=${encodeURIComponent(classId)}&date=${encodeURIComponent(date)}`).then((r) => r.json()),
    ]).then(([studentRows, attRows]) => {
      const list: Student[] = Array.isArray(studentRows) ? studentRows : [];
      setStudents(list);
      const nextMap: Record<string, "present" | "absent"> = {};
      for (const s of list) nextMap[s.id] = "present";
      if (Array.isArray(attRows)) {
        for (const rec of attRows) nextMap[rec.studentId] = rec.status;
      }
      setStatuses(nextMap);
    });
  }, [classId, date]);

  function markAll(status: "present" | "absent") {
    const next: Record<string, "present" | "absent"> = {};
    for (const s of students) next[s.id] = status;
    setStatuses(next);
  }

  async function saveAttendance() {
    if (!classId || !students.length) return;
    setSaving(true);
    setMessage("");
    const records = students.map((s) => ({
      studentId: s.id,
      status: statuses[s.id] || "present",
    }));
    const res = await fetch("/api/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ classId, date, records }),
    });
    setSaving(false);
    setMessage(res.ok ? `Saved attendance for ${date}.` : "Failed to save attendance.");
  }

  const presentCount = students.filter((s) => (statuses[s.id] || "present") === "present").length;
  const absentCount = students.length - presentCount;

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6 md:p-8">
      <div>
        <h1 className="flex items-center gap-2 text-3xl font-bold text-slate-900">
          <CheckSquare className="h-7 w-7 text-rose-600" />
          Attendance Tracker
        </h1>
        <p className="mt-1 text-sm text-slate-600">Record daily attendance per class and store logs locally.</p>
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
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.grade})
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-xs font-medium text-slate-600">
                Date
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="mt-1 block rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-violet-500 focus:outline-none"
                />
              </label>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => markAll("present")}
                className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-700 hover:bg-emerald-500/20"
              >
                All Present
              </button>
              <button
                type="button"
                onClick={() => markAll("absent")}
                className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-700 hover:bg-rose-500/20"
              >
                All Absent
              </button>
              <button
                type="button"
                disabled={saving || !students.length}
                onClick={saveAttendance}
                className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500 disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                {saving ? "Saving…" : "Save Attendance"}
              </button>
            </div>
          </div>

          {message && (
            <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-700">
              {message}
            </p>
          )}

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl border border-indigo-100 bg-white shadow-sm p-4">
              <p className="text-xs text-slate-600">Total Students</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">{students.length}</p>
            </div>
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4">
              <p className="text-xs text-emerald-700">Present</p>
              <p className="mt-1 text-2xl font-bold text-emerald-700">{presentCount}</p>
            </div>
            <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-4">
              <p className="text-xs text-rose-700">Absent</p>
              <p className="mt-1 text-2xl font-bold text-rose-700">{absentCount}</p>
            </div>
          </div>

          <div className="space-y-2">
            {students.length === 0 ? (
              <p className="rounded-xl border border-dashed border-indigo-100 p-8 text-center text-sm text-slate-500">
                No students in this class yet. Add students in{" "}
                <Link href="/dashboard/classes" className="text-indigo-600 underline">
                  Class Manager
                </Link>
                .
              </p>
            ) : (
              students.map((s) => {
                const status = statuses[s.id] || "present";
                return (
                  <div
                    key={s.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-100 bg-white shadow-sm px-4 py-3"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">{s.fullName}</p>
                      <p className="text-xs text-slate-600">
                        Roll: {s.rollNumber}
                        {s.usn ? ` · USN: ${s.usn}` : ""}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setStatuses({ ...statuses, [s.id]: "present" })}
                        className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                          status === "present"
                            ? "bg-emerald-600 text-white"
                            : "border border-slate-300 text-slate-700 hover:border-emerald-500"
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" /> Present
                      </button>
                      <button
                        type="button"
                        onClick={() => setStatuses({ ...statuses, [s.id]: "absent" })}
                        className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                          status === "absent"
                            ? "bg-rose-600 text-white"
                            : "border border-slate-300 text-slate-700 hover:border-rose-500"
                        }`}
                      >
                        <X className="h-3.5 w-3.5" /> Absent
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      )}
    </div>
  );
}
