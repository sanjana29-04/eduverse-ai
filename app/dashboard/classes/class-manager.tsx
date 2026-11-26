"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, Download, Edit3, Plus, Search, Trash2, Users } from "lucide-react";

type ClassRecord = {
  id: string;
  name: string;
  grade: string;
  year: number;
  subject: string | null;
  studentCount: number;
  createdAt: number;
};

type StudentRecord = {
  id: string;
  classId: string;
  fullName: string;
  rollNumber: string;
  usn: string | null;
  parentMobile: string | null;
  email: string | null;
};

export default function ClassManager() {
  const [classes, setClasses] = useState<ClassRecord[]>([]);
  const [selectedClass, setSelectedClass] = useState<ClassRecord | null>(null);
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [studentSearch, setStudentSearch] = useState("");
  const [name, setName] = useState("");
  const [grade, setGrade] = useState("");
  const [subject, setSubject] = useState("");
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [editingClassId, setEditingClassId] = useState<string | null>(null);
  const [studentForm, setStudentForm] = useState({
    id: "",
    fullName: "",
    rollNumber: "",
    usn: "",
    parentMobile: "",
    email: "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function loadClasses() {
    const response = await fetch("/api/classes");
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not load classes.");
    setClasses(data);
  }

  async function loadStudents(classId: string) {
    const res = await fetch(`/api/students?classId=${encodeURIComponent(classId)}`);
    if (res.ok) setStudents(await res.json());
  }

  useEffect(() => {
    loadClasses().catch((loadError: Error) => setError(loadError.message));
  }, []);

  async function saveClass(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      const method = editingClassId ? "PATCH" : "POST";
      const response = await fetch("/api/classes", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(editingClassId ? { id: editingClassId } : {}),
          name,
          grade,
          subject,
          year: Number(year),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save class.");
      setName("");
      setGrade("");
      setSubject("");
      setEditingClassId(null);
      await loadClasses();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save class.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteClass(id: string) {
    await fetch("/api/classes", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (selectedClass?.id === id) setSelectedClass(null);
    await loadClasses();
  }

  async function saveStudent(e: FormEvent) {
    e.preventDefault();
    if (!selectedClass) return;
    setError("");
    const method = studentForm.id ? "PATCH" : "POST";
    const res = await fetch("/api/students", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...(studentForm.id ? { id: studentForm.id } : { classId: selectedClass.id }),
        fullName: studentForm.fullName,
        rollNumber: studentForm.rollNumber,
        usn: studentForm.usn,
        parentMobile: studentForm.parentMobile,
        email: studentForm.email,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not save student.");
      return;
    }
    setStudentForm({ id: "", fullName: "", rollNumber: "", usn: "", parentMobile: "", email: "" });
    await Promise.all([loadStudents(selectedClass.id), loadClasses()]);
  }

  async function deleteStudent(id: string) {
    if (!selectedClass) return;
    await fetch("/api/students", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    await Promise.all([loadStudents(selectedClass.id), loadClasses()]);
  }

  function exportCsv() {
    if (!selectedClass || !students.length) return;
    const header = ["Roll Number", "Full Name", "USN", "Parent Mobile", "Email"];
    const rows = students.map((s) => [
      s.rollNumber,
      s.fullName,
      s.usn || "",
      s.parentMobile || "",
      s.email || "",
    ]);
    const csv = [header, ...rows]
      .map((cols) => cols.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${selectedClass.name.replace(/\s+/g, "_")}_students.csv`;
    link.click();
  }

  if (selectedClass) {
    const filteredStudents = students.filter(
      (s) =>
        s.fullName.toLowerCase().includes(studentSearch.toLowerCase()) ||
        s.rollNumber.toLowerCase().includes(studentSearch.toLowerCase()) ||
        (s.usn || "").toLowerCase().includes(studentSearch.toLowerCase()),
    );

    return (
      <div className="mx-auto max-w-5xl space-y-6 p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <button
              type="button"
              onClick={() => {
                setSelectedClass(null);
                setError("");
              }}
              className="mb-2 inline-flex items-center gap-1.5 text-sm text-indigo-600 hover:text-indigo-700"
            >
              <ArrowLeft className="h-4 w-4" /> Back to all classes
            </button>
            <h1 className="text-3xl font-bold text-slate-900">{selectedClass.name} · Student Roster</h1>
            <p className="text-sm text-slate-600">
              {selectedClass.grade} · {selectedClass.year}
              {selectedClass.subject ? ` · ${selectedClass.subject}` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={exportCsv}
            disabled={!students.length}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm text-slate-800 hover:border-violet-500 disabled:opacity-40"
          >
            <Download className="h-4 w-4" /> Export CSV
          </button>
        </div>

        <form onSubmit={saveStudent} className="space-y-4 rounded-2xl border border-indigo-100 bg-white shadow-sm p-5">
          <h2 className="font-semibold text-slate-900">
            {studentForm.id ? "Edit Student" : "Add Student to Class"}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <input
              required
              placeholder="Full name *"
              value={studentForm.fullName}
              onChange={(e) => setStudentForm({ ...studentForm, fullName: e.target.value })}
              className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
            />
            <input
              required
              placeholder="Roll number *"
              value={studentForm.rollNumber}
              onChange={(e) => setStudentForm({ ...studentForm, rollNumber: e.target.value })}
              className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
            />
            <input
              placeholder="USN / Student ID"
              value={studentForm.usn}
              onChange={(e) => setStudentForm({ ...studentForm, usn: e.target.value })}
              className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
            />
            <input
              placeholder="Parent mobile"
              value={studentForm.parentMobile}
              onChange={(e) => setStudentForm({ ...studentForm, parentMobile: e.target.value })}
              className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
            />
            <input
              type="email"
              placeholder="Email (optional)"
              value={studentForm.email}
              onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })}
              className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
            />
          </div>
          {error && <p className="text-sm text-rose-600">{error}</p>}
          <div className="flex gap-2">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500"
            >
              <Plus className="h-4 w-4" />
              {studentForm.id ? "Update Student" : "Add Student"}
            </button>
            {studentForm.id && (
              <button
                type="button"
                onClick={() => setStudentForm({ id: "", fullName: "", rollNumber: "", usn: "", parentMobile: "", email: "" })}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="relative max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
          <input
            value={studentSearch}
            onChange={(e) => setStudentSearch(e.target.value)}
            placeholder="Search students…"
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
          />
        </div>

        <div className="overflow-x-auto rounded-2xl border border-indigo-100 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-indigo-100 bg-indigo-50/70 text-xs uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Roll No</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">USN</th>
                <th className="px-4 py-3">Parent Mobile</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-indigo-100">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    No students enrolled in this class yet.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((s) => (
                  <tr key={s.id} className="hover:bg-indigo-50/40">
                    <td className="px-4 py-3 font-mono text-indigo-700">{s.rollNumber}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">{s.fullName}</td>
                    <td className="px-4 py-3 text-slate-700">{s.usn || "—"}</td>
                    <td className="px-4 py-3 text-slate-700">{s.parentMobile || "—"}</td>
                    <td className="px-4 py-3 text-slate-600">{s.email || "—"}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          setStudentForm({
                            id: s.id,
                            fullName: s.fullName,
                            rollNumber: s.rollNumber,
                            usn: s.usn || "",
                            parentMobile: s.parentMobile || "",
                            email: s.email || "",
                          })
                        }
                        className="mr-2 rounded p-1.5 text-slate-700 hover:bg-slate-100 hover:text-indigo-700"
                        aria-label="Edit student"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteStudent(s.id)}
                        className="rounded p-1.5 text-rose-600 hover:bg-rose-500/10"
                        aria-label="Delete student"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl p-6 md:p-8">
      <h1 className="mb-2 flex items-center gap-2 text-3xl font-bold text-slate-900">
        <Users className="h-7 w-7 text-blue-400" />
        Class Manager
      </h1>
      <p className="mb-8 text-sm text-slate-600">
        Create classes and manage enrolled student rosters (used across Attendance, Lesson Planner, Timetable &amp; Progress).
      </p>

      <form onSubmit={saveClass} className="mb-8 space-y-4 rounded-2xl border border-indigo-100 bg-white shadow-sm p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700">
            Class name
            <input
              required
              maxLength={120}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Class 10-A"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-slate-900 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Subject (optional)
            <input
              maxLength={120}
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              placeholder="e.g. Physics"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-slate-900 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
            />
          </label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700">
            Grade
            <input
              required
              maxLength={40}
              value={grade}
              onChange={(event) => setGrade(event.target.value)}
              placeholder="e.g. Grade 10"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-slate-900 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Academic Year
            <input
              required
              type="number"
              min="1900"
              max="9999"
              step="1"
              value={year}
              onChange={(event) => setYear(event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-slate-900 focus:border-violet-500 focus:outline-none"
            />
          </label>
        </div>
        {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-violet-600 px-4 py-2 font-medium text-white transition hover:bg-violet-500 disabled:opacity-50"
          >
            {saving ? "Saving…" : editingClassId ? "Update Class" : "Add Class"}
          </button>
          {editingClassId && (
            <button
              type="button"
              onClick={() => {
                setEditingClassId(null);
                setName("");
                setGrade("");
                setSubject("");
              }}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <section aria-label="Your classes" className="grid gap-4 sm:grid-cols-2">
        {classes.length === 0 ? (
          <p className="col-span-full rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-500">
            No classes yet. Add your first class above.
          </p>
        ) : (
          classes.map((classRecord) => (
            <article
              key={classRecord.id}
              className="flex flex-col justify-between rounded-2xl border border-indigo-100 bg-white shadow-sm p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-lg font-semibold text-slate-900">{classRecord.name}</h2>
                  <span className="rounded-full border border-blue-500/30 bg-blue-500/10 px-2.5 py-0.5 text-xs text-blue-700">
                    {classRecord.studentCount} students
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-600">
                  {classRecord.grade} · {classRecord.year}
                  {classRecord.subject ? ` · ${classRecord.subject}` : ""}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between gap-2 border-t border-indigo-100 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedClass(classRecord);
                    loadStudents(classRecord.id);
                  }}
                  className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
                >
                  Manage Students
                </button>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingClassId(classRecord.id);
                      setName(classRecord.name);
                      setGrade(classRecord.grade);
                      setSubject(classRecord.subject || "");
                      setYear(String(classRecord.year));
                    }}
                    className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 hover:text-indigo-700"
                    aria-label="Edit class"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteClass(classRecord.id)}
                    className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-500/10"
                    aria-label="Delete class"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
