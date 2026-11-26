"use client";

import { useEffect, useState } from "react";
import { Check, Copy, RefreshCw, Save, Trash2 } from "lucide-react";

type SavedPassword = { id: string; label: string; password: string; createdAt: number };

const CHARSETS = {
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lower: "abcdefghijklmnopqrstuvwxyz",
  numbers: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{}",
};

function generateStrongPassword(
  length: number,
  opts: { upper: boolean; lower: boolean; numbers: boolean; symbols: boolean },
) {
  let pool = "";
  if (opts.upper) pool += CHARSETS.upper;
  if (opts.lower) pool += CHARSETS.lower;
  if (opts.numbers) pool += CHARSETS.numbers;
  if (opts.symbols) pool += CHARSETS.symbols;
  if (!pool) pool = CHARSETS.lower + CHARSETS.numbers;

  const bytes = new Uint32Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => pool[b % pool.length]).join("");
}

export default function PasswordsPage() {
  const [passwords, setPasswords] = useState<SavedPassword[]>([]);
  const [label, setLabel] = useState("");
  const [password, setPassword] = useState("");
  const [length, setLength] = useState(14);
  const [opts, setOpts] = useState({ upper: true, lower: true, numbers: true, symbols: true });
  const [copiedId, setCopiedId] = useState<string | null>(null);

  async function load() {
    const r = await fetch("/api/passwords");
    if (r.ok) setPasswords(await r.json());
  }

  useEffect(() => {
    load();
    setPassword(generateStrongPassword(14, { upper: true, lower: true, numbers: true, symbols: true }));
  }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!label.trim() || !password) return;
    await fetch("/api/passwords", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ label: label.trim(), password }),
    });
    setLabel("");
    load();
  }

  async function remove(id: string) {
    await fetch("/api/passwords", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    load();
  }

  function copyValue(id: string, value: string) {
    navigator.clipboard.writeText(value);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  return (
    <div className="mx-auto max-w-3xl p-6 md:p-8">
      <h1 className="mb-2 text-3xl font-bold text-slate-900">Password Generator</h1>
      <p className="mb-6 text-sm text-slate-600">
        Generate strong passwords locally and save study-account references in your local database.
      </p>

      <form onSubmit={add} className="mb-8 space-y-4 rounded-2xl border border-indigo-100 bg-white shadow-sm p-5">
        <input
          required
          className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-slate-900 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
          placeholder="Label (e.g. Student Portal)"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
        />

        <div className="flex flex-wrap gap-2">
          <input
            required
            className="min-w-[200px] flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 font-mono text-sm text-slate-900 focus:border-violet-500 focus:outline-none"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            type="button"
            onClick={() => setPassword(generateStrongPassword(length, opts))}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-100 px-3.5 py-2 text-sm text-slate-800 hover:border-violet-500"
          >
            <RefreshCw className="h-4 w-4" />
            Generate
          </button>
          <button
            type="button"
            onClick={() => copyValue("current", password)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm text-slate-800 hover:border-violet-500"
          >
            {copiedId === "current" ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
            {copiedId === "current" ? "Copied" : "Copy"}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-indigo-100 pt-3 text-xs text-slate-700">
          <label className="flex items-center gap-2">
            Length: <span className="font-semibold text-indigo-700">{length}</span>
            <input
              type="range"
              min={8}
              max={32}
              value={length}
              onChange={(e) => {
                const next = Number(e.target.value);
                setLength(next);
                setPassword(generateStrongPassword(next, opts));
              }}
              className="accent-violet-500"
            />
          </label>
          <div className="flex flex-wrap gap-3">
            {(["upper", "lower", "numbers", "symbols"] as const).map((key) => (
              <label key={key} className="flex cursor-pointer items-center gap-1.5 capitalize">
                <input
                  type="checkbox"
                  checked={opts[key]}
                  onChange={(e) => {
                    const nextOpts = { ...opts, [key]: e.target.checked };
                    setOpts(nextOpts);
                    setPassword(generateStrongPassword(length, nextOpts));
                  }}
                  className="accent-violet-500"
                />
                {key}
              </label>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 font-medium text-white transition hover:bg-violet-500"
        >
          <Save className="h-4 w-4" />
          Save Password
        </button>
      </form>

      <div className="space-y-2.5">
        {passwords.length === 0 ? (
          <p className="rounded-xl border border-dashed border-indigo-100 p-8 text-center text-sm text-slate-500">
            No saved passwords yet.
          </p>
        ) : (
          passwords.map((saved) => (
            <div
              key={saved.id}
              className="flex items-center justify-between gap-4 rounded-xl border border-indigo-100 bg-white shadow-sm p-4"
            >
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-slate-900">{saved.label}</p>
                <p className="mt-1 break-all font-mono text-sm text-slate-600">{saved.password}</p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  onClick={() => copyValue(saved.id, saved.password)}
                  className="rounded-lg border border-slate-300 p-2 text-slate-700 hover:border-violet-500"
                  aria-label="Copy password"
                >
                  {copiedId === saved.id ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => remove(saved.id)}
                  className="rounded-lg border border-slate-300 p-2 text-rose-600 hover:border-rose-500 hover:bg-rose-500/10"
                  aria-label="Delete password"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
