"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";

type Task = { id: string; title: string; priority: "low" | "medium" | "high"; completed: boolean };

const PRIORITY_STYLES: Record<string, string> = {
  high: "border-rose-500/40 bg-rose-500/10 text-rose-700",
  medium: "border-amber-500/40 bg-amber-500/10 text-amber-700",
  low: "border-emerald-500/40 bg-emerald-500/10 text-emerald-700",
};

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");
  const [filter, setFilter] = useState<"all" | "active" | "completed">("all");

  async function load() {
    const r = await fetch("/api/tasks");
    if (r.ok) setTasks(await r.json());
  }

  useEffect(() => {
    load();
  }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: title.trim(), priority }),
    });
    setTitle("");
    setPriority("medium");
    load();
  }

  async function toggle(task: Task, completed: boolean) {
    await fetch("/api/tasks", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: task.id, title: task.title, priority: task.priority, completed }),
    });
    load();
  }

  async function remove(id: string) {
    await fetch("/api/tasks", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    load();
  }

  const visible = tasks.filter((t) =>
    filter === "all" ? true : filter === "active" ? !t.completed : t.completed,
  );
  const remainingCount = tasks.filter((t) => !t.completed).length;

  return (
    <div className="mx-auto max-w-3xl p-6 md:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Tasks</h1>
          <p className="text-sm text-slate-600">
            {remainingCount} pending · {tasks.length - remainingCount} completed
          </p>
        </div>
        <div className="flex rounded-lg border border-indigo-100 bg-white p-1 text-xs">
          {(["all", "active", "completed"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-md px-3 py-1.5 capitalize transition ${
                filter === tab ? "bg-violet-600 text-white" : "text-slate-600 hover:text-indigo-700"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={add} className="mb-6 flex flex-wrap gap-2 rounded-2xl border border-indigo-100 bg-white shadow-sm p-4">
        <input
          required
          className="min-w-[200px] flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-slate-900 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
          placeholder="Add an assignment or to-do…"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <select
          className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-slate-900 focus:border-violet-500 focus:outline-none"
          value={priority}
          onChange={(e) => setPriority(e.target.value as "low" | "medium" | "high")}
        >
          <option value="low">Low Priority</option>
          <option value="medium">Medium Priority</option>
          <option value="high">High Priority</option>
        </select>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-4 py-2 font-medium text-white transition hover:bg-violet-500"
        >
          <Plus className="h-4 w-4" />
          Add
        </button>
      </form>

      <div className="space-y-2.5">
        {visible.length === 0 ? (
          <p className="rounded-xl border border-dashed border-indigo-100 p-8 text-center text-sm text-slate-500">
            No tasks in this view.
          </p>
        ) : (
          visible.map((task) => (
            <div
              key={task.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-indigo-100 bg-white shadow-sm p-4"
            >
              <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={(e) => toggle(task, e.target.checked)}
                  className="h-4 w-4 rounded border-slate-600 bg-slate-50 text-violet-600 focus:ring-violet-500"
                />
                <span className={`truncate ${task.completed ? "text-slate-500 line-through" : "text-slate-900"}`}>
                  {task.title}
                </span>
                <span
                  className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs capitalize ${
                    PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.medium
                  }`}
                >
                  {task.priority}
                </span>
              </label>
              <button
                type="button"
                onClick={() => remove(task.id)}
                className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-500/10"
                aria-label="Delete task"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
