"use client";

import { useEffect, useState } from "react";
import { Heart, Trash2, Wind } from "lucide-react";

type WellnessLog = { id: string; mood: string; note: string; createdAt: number };

const TIPS = [
  { title: "Pomodoro Rhythm", category: "focus", desc: "Work in 25-minute focused blocks with 5-minute breaks to avoid mental fatigue." },
  { title: "4-4-6 Breathing", category: "mindfulness", desc: "Inhale for 4 seconds, hold for 4, and exhale for 6 to calm your nervous system." },
  { title: "Active Recall", category: "learning", desc: "Quiz yourself from memory after reading instead of passively re-reading notes." },
  { title: "Hydration Check", category: "health", desc: "Keep water nearby during study sessions—mild dehydration drops focus quickly." },
  { title: "Feynman Method", category: "learning", desc: "Explain a concept in plain words as if teaching a friend to spot knowledge gaps." },
  { title: "Screen Break 20-20-20", category: "health", desc: "Every 20 minutes, look at something 20 feet away for 20 seconds to relax your eyes." },
];

export default function WellnessPage() {
  const [logs, setLogs] = useState<WellnessLog[]>([]);
  const [mood, setMood] = useState("😀 Good");
  const [note, setNote] = useState("");
  const [tipFilter, setTipFilter] = useState("all");
  const [breathPhase, setBreathPhase] = useState<"idle" | "Inhale (4s)" | "Hold (4s)" | "Exhale (6s)">("idle");

  async function load() {
    const r = await fetch("/api/wellness");
    if (r.ok) setLogs(await r.json());
  }

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (breathPhase === "idle") return;
    const nextMap = {
      "Inhale (4s)": { next: "Hold (4s)" as const, ms: 4000 },
      "Hold (4s)": { next: "Exhale (6s)" as const, ms: 4000 },
      "Exhale (6s)": { next: "Inhale (4s)" as const, ms: 6000 },
    };
    const step = nextMap[breathPhase];
    const id = window.setTimeout(() => setBreathPhase(step.next), step.ms);
    return () => window.clearTimeout(id);
  }, [breathPhase]);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/wellness", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mood, note }),
    });
    setNote("");
    load();
  }

  async function remove(id: string) {
    await fetch("/api/wellness", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    load();
  }

  const visibleTips = tipFilter === "all" ? TIPS : TIPS.filter((t) => t.category === tipFilter);

  return (
    <div className="mx-auto max-w-5xl space-y-8 p-6 md:p-8">
      <div>
        <h1 className="flex items-center gap-2 text-3xl font-bold text-slate-900">
          <Heart className="h-7 w-7 text-cyan-700" />
          Wellness &amp; Mindfulness
        </h1>
        <p className="mt-1 text-sm text-slate-600">Track daily mood check-ins, practice breathing, and browse study health tips.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={add} className="space-y-3 rounded-2xl border border-indigo-100 bg-white shadow-sm p-5">
          <h2 className="text-lg font-semibold text-slate-900">Daily Mood Check-in</h2>
          <select
            className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-slate-900 focus:border-violet-500 focus:outline-none"
            value={mood}
            onChange={(e) => setMood(e.target.value)}
          >
            <option value="😀 Good">😀 Good</option>
            <option value="⚡ Energized">⚡ Energized</option>
            <option value="😐 Okay">😐 Okay</option>
            <option value="😴 Tired">😴 Tired</option>
            <option value="😔 Low">😔 Low</option>
          </select>
          <textarea
            className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-slate-900 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
            rows={3}
            placeholder="Add a reflection or note (optional)…"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <button
            type="submit"
            className="rounded-lg bg-violet-600 px-4 py-2 font-medium text-white transition hover:bg-violet-500"
          >
            Save Check-in
          </button>
        </form>

        <div className="flex flex-col justify-between rounded-2xl border border-cyan-500/30 bg-gradient-to-br from-cyan-50 to-white p-5">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-semibold text-cyan-800">
              <Wind className="h-5 w-5" />
              Guided 4-4-6 Breathing
            </h2>
            <p className="mt-1 text-sm text-slate-700">Take a quick reset between study blocks or classes.</p>
          </div>
          <div className="my-6 text-center">
            <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full border-2 border-cyan-400/50 bg-cyan-500/10 text-sm font-semibold text-cyan-800">
              {breathPhase === "idle" ? "Ready" : breathPhase}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setBreathPhase((p) => (p === "idle" ? "Inhale (4s)" : "idle"))}
            className="rounded-lg bg-cyan-600 px-4 py-2 font-medium text-white transition hover:bg-cyan-500"
          >
            {breathPhase === "idle" ? "Start Breathing Exercise" : "Stop"}
          </button>
        </div>
      </div>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-semibold text-slate-900">Study &amp; Health Tips</h2>
          <div className="flex flex-wrap gap-1.5 text-xs">
            {["all", "focus", "mindfulness", "learning", "health"].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setTipFilter(cat)}
                className={`rounded-full px-3 py-1 capitalize ${
                  tipFilter === cat ? "bg-violet-600 text-white" : "border border-slate-300 text-slate-700 hover:border-violet-500"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visibleTips.map((tip) => (
            <div key={tip.title} className="rounded-xl border border-indigo-100 bg-white shadow-sm p-4">
              <span className="text-xs font-medium uppercase tracking-wider text-cyan-700">{tip.category}</span>
              <h3 className="mt-1 font-semibold text-slate-900">{tip.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{tip.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-slate-900">Your Check-in History</h2>
        {logs.length === 0 ? (
          <p className="rounded-xl border border-dashed border-indigo-100 p-6 text-center text-sm text-slate-500">
            No mood check-ins saved yet.
          </p>
        ) : (
          <div className="space-y-2.5">
            {logs.map((log) => (
              <div
                key={log.id}
                className="flex items-start justify-between gap-4 rounded-xl border border-indigo-100 bg-white shadow-sm p-4"
              >
                <div>
                  <p className="font-semibold text-slate-900">{log.mood}</p>
                  {log.note && <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">{log.note}</p>}
                  <p className="mt-1 text-xs text-slate-500">{new Date(log.createdAt).toLocaleString()}</p>
                </div>
                <button
                  type="button"
                  onClick={() => remove(log.id)}
                  className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-500/10"
                  aria-label="Delete check-in"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
