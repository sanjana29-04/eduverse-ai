"use client";

import { useEffect, useRef, useState } from "react";
import {
  BookmarkPlus,
  Check,
  Copy,
  Database,
  ListPlus,
  Paperclip,
  Send,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { ChatMarkdown } from "@/components/ChatMarkdown";

type Msg = { role: "user" | "assistant"; content: string };
type Attachment = { name: string; mimeType: string; data: string };

const STUDENT_STARTERS = [
  "Quiz me on my saved Notes",
  "Guide me step-by-step (Socratic) on 2x² - 5x - 3 = 0",
  "Create a KCET practice quiz on Electrostatics",
  "Plan my study tasks based on my pending Tasks",
];

const TEACHER_STARTERS = [
  "Generate a lesson plan for my next class",
  "Quiz my students on Quadratic Equations",
  "Summarize my classes and recent lesson plans",
  "Create 5 conceptual physics viva questions",
];

const EXAMS = ["General", "2nd PUC", "SSLC", "KCET", "JEE Main", "NEET", "GATE", "UPSC"];

export default function ChatPage() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [role, setRole] = useState<"student" | "teacher">("student");
  const [input, setInput] = useState("");
  const [style, setStyle] = useState("friendly");
  const [mode, setMode] = useState("standard");
  const [examFocus, setExamFocus] = useState("General");
  const [useWorkspaceContext, setUseWorkspaceContext] = useState(true);
  const [attachment, setAttachment] = useState<Attachment | null>(null);
  const [loading, setLoading] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [savedState, setSavedState] = useState<Record<string, string>>({});
  const [speakingIdx, setSpeakingIdx] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((u) => {
        if (u?.role) setRole(u.role);
        if (u?.chatStyle) setStyle(u.chatStyle);
      })
      .catch(() => {});

    fetch("/api/chat/history")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d)) setMessages(d);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function onFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      window.alert("Please choose a file under 10 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      const base64 = result.split(",")[1] || "";
      if (base64) {
        setAttachment({
          name: file.name,
          mimeType: file.type || "application/octet-stream",
          data: base64,
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  async function send(overridePrompt?: string) {
    const text = (overridePrompt ?? input).trim();
    if ((!text && !attachment) || loading) return;
    const promptText = text || `Please analyze this attached file (${attachment?.name}).`;
    const displayContent = attachment ? `[Attached: ${attachment.name}]\n${promptText}` : promptText;

    const userMsg: Msg = { role: "user", content: displayContent };
    setMessages((m) => [...m, userMsg]);
    if (!overridePrompt) setInput("");
    const currentAttachment = attachment;
    setAttachment(null);
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, { role: "user", content: promptText }],
          styleOverride: style,
          mode,
          examFocus,
          useWorkspaceContext,
          attachment: currentAttachment,
        }),
      });
      if (!res.body) {
        setLoading(false);
        return;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      setMessages((m) => [...m, { role: "assistant", content: "" }]);
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setMessages((m) => {
          const copy = [...m];
          copy[copy.length - 1] = { role: "assistant", content: acc };
          return copy;
        });
      }
    } finally {
      setLoading(false);
    }
  }

  async function clearHistory() {
    if (!messages.length) return;
    await fetch("/api/chat/history", { method: "DELETE" });
    setMessages([]);
  }

  function copyMessage(idx: number, content: string) {
    navigator.clipboard.writeText(content);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1500);
  }

  async function saveToNotes(idx: number, content: string) {
    const firstLine = content.split("\n").find((l) => l.trim()) || "AI Study Note";
    const title = firstLine.replace(/^#+\s*/, "").slice(0, 60);
    const res = await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, content }),
    });
    if (res.ok) {
      setSavedState((s) => ({ ...s, [`note-${idx}`]: "Saved to Notes!" }));
    }
  }

  async function addToTasks(idx: number, content: string) {
    const firstLine = content.split("\n").find((l) => l.trim()) || "Review AI study topic";
    const title = firstLine.replace(/^#+\s*|\*\*/g, "").slice(0, 80);
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, priority: "medium" }),
    });
    if (res.ok) {
      setSavedState((s) => ({ ...s, [`task-${idx}`]: "Added to Tasks!" }));
    }
  }

  function toggleSpeak(idx: number, content: string) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (speakingIdx === idx) {
      window.speechSynthesis.cancel();
      setSpeakingIdx(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(content.replace(/```[\s\S]*?```/g, ""));
    utterance.onend = () => setSpeakingIdx(null);
    utterance.onerror = () => setSpeakingIdx(null);
    setSpeakingIdx(idx);
    window.speechSynthesis.speak(utterance);
  }

  const starters = role === "teacher" ? TEACHER_STARTERS : STUDENT_STARTERS;

  return (
    <div className="mx-auto flex h-[calc(100vh-4.5rem)] max-w-4xl flex-col p-4 md:p-6">
      <div className="mb-4 space-y-2.5 rounded-2xl border border-indigo-100 bg-white px-4 py-3 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Sparkles className="h-5 w-5 text-indigo-600" />
              EduVerse AI Copilot
            </h1>
            <p className="text-xs text-slate-500">
              Workspace-aware study &amp; teaching assistant · Supports PDF &amp; Image uploads
            </p>
          </div>
          <button
            type="button"
            onClick={clearHistory}
            disabled={!messages.length || loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-700 transition hover:border-rose-500/50 hover:text-rose-600 disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-indigo-50 pt-2.5 text-xs">
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value)}
            aria-label="Tutoring mode"
            className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-slate-800 focus:border-indigo-500 focus:outline-none"
          >
            <option value="standard">Mode: Standard</option>
            <option value="socratic">Mode: Socratic Tutor</option>
            <option value="quiz">Mode: Interactive Quiz</option>
            {role === "teacher" && <option value="lesson-plan">Mode: Lesson Plan Generator</option>}
          </select>

          <select
            value={examFocus}
            onChange={(e) => setExamFocus(e.target.value)}
            aria-label="Exam focus"
            className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-slate-800 focus:border-indigo-500 focus:outline-none"
          >
            {EXAMS.map((ex) => (
              <option key={ex} value={ex}>Exam: {ex}</option>
            ))}
          </select>

          <select
            value={style}
            onChange={(e) => setStyle(e.target.value)}
            aria-label="Response style"
            className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-slate-800 focus:border-indigo-500 focus:outline-none"
          >
            <option value="friendly">Style: Friendly</option>
            <option value="detailed">Style: Detailed</option>
            <option value="exam-prep">Style: Exam Prep</option>
            <option value="academic">Style: Academic</option>
          </select>

          <button
            type="button"
            onClick={() => setUseWorkspaceContext((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-medium transition ${
              useWorkspaceContext
                ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                : "border-slate-300 bg-white text-slate-600"
            }`}
            title="Allow AI to read your Notes, Tasks, and Teacher classes"
          >
            <Database className="h-3.5 w-3.5" />
            Workspace Context: {useWorkspaceContext ? "On" : "Off"}
          </button>
        </div>
      </div>

      <div className="mb-4 flex-1 space-y-4 overflow-y-auto pr-1">
        {messages.length === 0 ? (
          <div className="mt-8 space-y-5 text-center">
            <p className="text-sm text-slate-600">
              Ask a question, upload a PDF/worksheet image, or try one of these workspace-aware prompts:
            </p>
            <div className="mx-auto grid max-w-2xl gap-2 sm:grid-cols-2">
              {starters.map((starter) => (
                <button
                  key={starter}
                  type="button"
                  onClick={() => send(starter)}
                  className="rounded-xl border border-indigo-100 bg-white p-3 text-left text-sm text-slate-700 shadow-sm transition hover:border-indigo-400 hover:text-indigo-700"
                >
                  {starter}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, i) => (
            <div key={i} className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
              <div
                className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  m.role === "user"
                    ? "whitespace-pre-wrap bg-violet-600 text-white"
                    : "border border-indigo-100 bg-white text-slate-900 shadow-sm"
                }`}
              >
                {m.role === "user" ? (
                  m.content
                ) : m.content ? (
                  <ChatMarkdown content={m.content} />
                ) : (
                  "…"
                )}
              </div>
              {m.role === "assistant" && m.content && (
                <div className="mt-1.5 flex flex-wrap items-center gap-3 px-1">
                  <button
                    type="button"
                    onClick={() => copyMessage(i, m.content)}
                    className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-indigo-700"
                  >
                    {copiedIdx === i ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedIdx === i ? "Copied" : "Copy"}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleSpeak(i, m.content)}
                    className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-indigo-700"
                  >
                    {speakingIdx === i ? <VolumeX className="h-3.5 w-3.5 text-indigo-600" /> : <Volume2 className="h-3.5 w-3.5" />}
                    {speakingIdx === i ? "Stop" : "Listen"}
                  </button>
                  <button
                    type="button"
                    onClick={() => saveToNotes(i, m.content)}
                    className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-indigo-700"
                  >
                    <BookmarkPlus className="h-3.5 w-3.5" />
                    {savedState[`note-${i}`] || "Save to Notes"}
                  </button>
                  <button
                    type="button"
                    onClick={() => addToTasks(i, m.content)}
                    className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-indigo-700"
                  >
                    <ListPlus className="h-3.5 w-3.5" />
                    {savedState[`task-${i}`] || "Add to Tasks"}
                  </button>
                </div>
              )}
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {attachment && (
        <div className="mb-2 flex items-center justify-between rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs text-indigo-800">
          <span className="truncate font-medium">Attached: {attachment.name}</span>
          <button type="button" onClick={() => setAttachment(null)} className="text-indigo-600 hover:text-indigo-900">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="flex gap-2">
        <input
          ref={fileRef}
          type="file"
          accept="image/*,.pdf"
          onChange={onFileSelect}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="rounded-xl border border-slate-300 bg-white px-3.5 text-slate-700 shadow-sm transition hover:border-indigo-400 hover:text-indigo-700"
          title="Upload PDF or image"
          aria-label="Upload PDF or image"
        >
          <Paperclip className="h-4 w-4" />
        </button>
        <input
          className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Ask about your notes, generate a quiz, or attach a PDF/image…"
        />
        <button
          type="button"
          onClick={() => send()}
          disabled={loading || (!input.trim() && !attachment)}
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 font-medium text-white transition hover:bg-violet-500 disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
          <span className="hidden sm:inline">{loading ? "Sending…" : "Send"}</span>
        </button>
      </div>
    </div>
  );
}
