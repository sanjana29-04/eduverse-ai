"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Pause, RotateCcw, Volume2 } from "lucide-react";

const PRESETS = [
  { label: "5m Break", minutes: 5 },
  { label: "15m Sprint", minutes: 15 },
  { label: "25m Pomodoro", minutes: 25 },
  { label: "45m Deep Work", minutes: 45 },
];

export default function TimerPage() {
  const [minutes, setMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  useEffect(() => {
    if (!running) return;
    if (secondsLeft <= 0) {
      setRunning(false);
      if (soundEnabledRef.current && typeof window !== "undefined") {
        try {
          const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          if (!audioCtxRef.current) audioCtxRef.current = new Ctx();
          const ctx = audioCtxRef.current;
          const notes = [523.25, 659.25, 783.99, 1046.5];
          notes.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = "sine";
            osc.frequency.value = freq;
            osc.connect(gain);
            gain.connect(ctx.destination);
            const start = ctx.currentTime + idx * 0.14;
            gain.gain.setValueAtTime(0.001, start);
            gain.gain.exponentialRampToValueAtTime(0.2, start + 0.03);
            gain.gain.exponentialRampToValueAtTime(0.001, start + 0.25);
            osc.start(start);
            osc.stop(start + 0.26);
          });
        } catch {
          // Audio playback blocked or unavailable
        }
      }
      return;
    }
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(prev - 1, 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, secondsLeft]);

  function selectDuration(mins: number) {
    const safe = Math.max(1, Math.min(180, mins));
    setRunning(false);
    setMinutes(safe);
    setSecondsLeft(safe * 60);
  }

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");
  const progress = Math.round(((minutes * 60 - secondsLeft) / Math.max(minutes * 60, 1)) * 100);

  return (
    <div className="mx-auto max-w-xl p-6 md:p-8">
      <h1 className="mb-2 text-3xl font-bold text-slate-900">Focus Timer</h1>
      <p className="mb-8 text-sm text-slate-600">Stay focused with Pomodoro presets and a built-in chime.</p>

      <div className="rounded-2xl border border-indigo-100 bg-white shadow-sm p-6 text-center md:p-8">
        <div className="mb-6 flex flex-wrap justify-center gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.minutes}
              type="button"
              onClick={() => selectDuration(p.minutes)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                minutes === p.minutes
                  ? "bg-violet-600 text-white"
                  : "border border-slate-300 bg-slate-50 text-slate-700 hover:border-violet-500"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <p className="my-6 font-mono text-7xl font-bold tracking-tight text-slate-900" aria-live="polite">
          {mm}:{ss}
        </p>

        <div className="mx-auto mb-6 h-2 w-full max-w-xs overflow-hidden rounded-full bg-slate-100">
          <div className="h-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all" style={{ width: `${progress}%` }} />
        </div>

        <div className="mb-6 flex items-center justify-center gap-3">
          <label className="text-xs text-slate-600">
            Custom minutes:
            <input
              type="number"
              min={1}
              max={180}
              disabled={running}
              value={minutes}
              onChange={(e) => selectDuration(Number(e.target.value) || 1)}
              className="ml-2 w-20 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-center text-sm text-slate-900 focus:border-violet-500 focus:outline-none disabled:opacity-50"
            />
          </label>
          <button
            type="button"
            onClick={() => setSoundEnabled((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs ${
              soundEnabled ? "border-violet-500/40 bg-violet-500/10 text-indigo-700" : "border-slate-300 text-slate-600"
            }`}
          >
            <Volume2 className="h-3.5 w-3.5" />
            {soundEnabled ? "Chime On" : "Muted"}
          </button>
        </div>

        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (!running && secondsLeft === 0) setSecondsLeft(minutes * 60);
              setRunning((r) => !r);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 font-semibold text-white transition hover:bg-violet-500"
          >
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {running ? "Pause" : secondsLeft === 0 ? "Restart" : "Start"}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setSecondsLeft(minutes * 60);
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-5 py-3 font-medium text-slate-800 transition hover:border-slate-500"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}
