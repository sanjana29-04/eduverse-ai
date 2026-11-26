"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Calendar, Edit3, Plus, Trash2 } from "lucide-react";

type ClassOption = { id: string; name: string; grade: string };
type TimetableEntry = {
  id: string;
  classId: string;
  subject: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  roomNumber: string | null;
  isRecurring: boolean | null;
};

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function TimetableClient() {
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [entries, setEntries] = useState<TimetableEntry[]>([]);
  const [form, setForm] = useState({
    id: "",
    classId: "",
    subject: "",
    dayOfWeek: 1,
    startTime: "09:00",
    endTime: "10:00",
    roomNumber: "",
    isRecurring: true,
  });

  async function loadAll() {
    const [clsRes, ttRes] = await Promise.all([fetch("/api/classes"), fetch("/api/timetable")]);
    if (clsRes.ok) {
      const cls: ClassOption[] = await clsRes.json();
      setClasses(cls);
      setForm((f) => ({ ...f, classId: f.classId || cls[0]?.id || "" }));
    }
    if (ttRes.ok) setEntries(await ttRes.json());
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function saveEntry(e: FormEvent) {
    e.preventDefault();
    if (!form.classId || !form.subject.trim()) return;
    const method = form.id ? "PATCH" : "POST";
    await fetch("/api/timetable", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm({
      id: "",
      classId: classes[0]?.id || "",
      subject: "",
      dayOfWeek: 1,
      startTime: "09:00",
      endTime: "10:00",
      roomNumber: "",
      isRecurring: true,
    });
    loadAll();
  }

  async function remove(id: string) {
    await fetch("/api/timetable", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    loadAll();
  }

  const classMap = Object.fromEntries(classes.map((c) => [c.id, c.name]));

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6 md:p-8">
      <div>
        <h1 className="flex items-center gap-2 text-3xl font-bold text-slate-900">
          <Calendar className="h-7 w-7 text-teal-400" />
          Weekly Timetable
        </h1>
        <p className="mt-1 text-sm text-slate-600">Organize recurring class slots and rooms across the week.</p>
      </div>

      {classes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-600">
          Create a class in{" "}
          <Link href="/dashboard/classes" className="font-medium text-indigo-600 underline">
            Class Manager
          </Link>{" "}
          before adding timetable slots.
        </div>
      ) : (
        <>
          <form onSubmit={saveEntry} className="space-y-4 rounded-2xl border border-indigo-100 bg-white shadow-sm p-5">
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
                placeholder="Subject *"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
              />
              <select
                value={form.dayOfWeek}
                onChange={(e) => setForm({ ...form, dayOfWeek: Number(e.target.value) })}
                className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-violet-500 focus:outline-none"
              >
                {DAYS.map((day, idx) => (
                  <option key={day} value={idx}>{day}</option>
                ))}
              </select>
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
              <input
                placeholder="Room / Lab (optional)"
                value={form.roomNumber}
                onChange={(e) => setForm({ ...form, roomNumber: e.target.value })}
                className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={form.isRecurring}
                  onChange={(e) => setForm({ ...form, isRecurring: e.target.checked })}
                  className="accent-violet-500"
                />
                Recurring weekly
              </label>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500"
                >
                  <Plus className="h-4 w-4" />
                  {form.id ? "Update Slot" : "Add Slot"}
                </button>
                {form.id && (
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        id: "",
                        classId: classes[0]?.id || "",
                        subject: "",
                        dayOfWeek: 1,
                        startTime: "09:00",
                        endTime: "10:00",
                        roomNumber: "",
                        isRecurring: true,
                      })
                    }
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </form>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {DAYS.map((day, idx) => {
              const daySlots = entries.filter((e) => e.dayOfWeek === idx);
              return (
                <section key={day} className="rounded-2xl border border-indigo-100 bg-white shadow-sm p-4">
                  <h2 className="mb-3 border-b border-indigo-100 pb-2 font-semibold text-slate-900">{day}</h2>
                  {daySlots.length === 0 ? (
                    <p className="py-4 text-center text-xs text-slate-500">No classes scheduled</p>
                  ) : (
                    <div className="space-y-2.5">
                      {daySlots.map((slot) => (
                        <div key={slot.id} className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-medium text-teal-700">{slot.subject}</p>
                              <p className="text-xs text-slate-600">
                                {classMap[slot.classId] || "Class"} · {slot.startTime}–{slot.endTime}
                              </p>
                              {slot.roomNumber && (
                                <p className="mt-0.5 text-xs text-slate-500">Room: {slot.roomNumber}</p>
                              )}
                            </div>
                            <div className="flex gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  setForm({
                                    id: slot.id,
                                    classId: slot.classId,
                                    subject: slot.subject,
                                    dayOfWeek: slot.dayOfWeek,
                                    startTime: slot.startTime,
                                    endTime: slot.endTime,
                                    roomNumber: slot.roomNumber || "",
                                    isRecurring: Boolean(slot.isRecurring),
                                  })
                                }
                                className="rounded p-1 text-slate-600 hover:bg-slate-100 hover:text-indigo-700"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => remove(slot.id)}
                                className="rounded p-1 text-rose-600 hover:bg-rose-500/10"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
