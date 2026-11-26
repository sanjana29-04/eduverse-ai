"use client";

import { Fragment, useEffect, useState } from "react";
import { BookOpen, CheckCircle2, XCircle } from "lucide-react";

type QuizQuestion = {
  q: string;
  options: string[];
  answer: number;
  explanation?: string;
};

type QuizPayload = {
  title?: string;
  questions: QuizQuestion[];
};

type LessonPlanPayload = {
  title: string;
  subject?: string;
  objectives?: string;
  materials?: string;
  description?: string;
};

function renderInline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={idx} className="font-semibold text-slate-900">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code key={idx} className="rounded bg-indigo-50 px-1.5 py-0.5 font-mono text-xs text-indigo-800">
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return <em key={idx} className="italic">{part.slice(1, -1)}</em>;
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

function QuizCard({ quiz }: { quiz: QuizPayload }) {
  const [selected, setSelected] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const score = quiz.questions.reduce(
    (acc, q, idx) => acc + (selected[idx] === q.answer ? 1 : 0),
    0,
  );

  return (
    <div className="my-3 rounded-xl border border-indigo-200 bg-indigo-50/50 p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h4 className="font-bold text-indigo-900">{quiz.title || "Practice Quiz"}</h4>
        {submitted && (
          <span className="rounded-full bg-indigo-600 px-3 py-0.5 text-xs font-semibold text-white">
            Score: {score} / {quiz.questions.length}
          </span>
        )}
      </div>
      <div className="space-y-4">
        {quiz.questions.map((q, qIdx) => (
          <div key={qIdx} className="rounded-lg border border-indigo-100 bg-white p-3">
            <p className="mb-2 text-sm font-semibold text-slate-900">
              {qIdx + 1}. {q.q}
            </p>
            <div className="space-y-1.5">
              {q.options.map((opt, oIdx) => {
                const isPicked = selected[qIdx] === oIdx;
                const isRight = q.answer === oIdx;
                let style = "border-slate-200 bg-slate-50 text-slate-800 hover:border-indigo-300";
                if (submitted) {
                  if (isRight) style = "border-emerald-400 bg-emerald-50 text-emerald-900 font-medium";
                  else if (isPicked) style = "border-rose-400 bg-rose-50 text-rose-900";
                } else if (isPicked) {
                  style = "border-indigo-500 bg-indigo-50 text-indigo-900 font-medium";
                }
                return (
                  <button
                    key={oIdx}
                    type="button"
                    disabled={submitted}
                    onClick={() => setSelected((prev) => ({ ...prev, [qIdx]: oIdx }))}
                    className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition ${style}`}
                  >
                    <span>{opt}</span>
                    {submitted && isRight && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                    {submitted && !isRight && isPicked && <XCircle className="h-4 w-4 text-rose-600" />}
                  </button>
                );
              })}
            </div>
            {submitted && q.explanation && (
              <p className="mt-2 text-xs text-slate-600">
                <strong>Explanation:</strong> {q.explanation}
              </p>
            )}
          </div>
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        {!submitted ? (
          <button
            type="button"
            onClick={() => setSubmitted(true)}
            className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            Check Answers
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setSelected({});
              setSubmitted(false);
            }}
            className="rounded-lg border border-indigo-300 bg-white px-4 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-50"
          >
            Retry Quiz
          </button>
        )}
      </div>
    </div>
  );
}

function LessonPlanCard({ plan }: { plan: LessonPlanPayload }) {
  const [classes, setClasses] = useState<{ id: string; name: string }[]>([]);
  const [classId, setClassId] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [status, setStatus] = useState("");

  useEffect(() => {
    fetch("/api/classes")
      .then((r) => (r.ok ? r.json() : []))
      .then((rows) => {
        if (Array.isArray(rows) && rows.length) {
          setClasses(rows);
          setClassId(rows[0].id);
        }
      })
      .catch(() => {});
  }, []);

  async function saveToPlanner() {
    if (!classId) return;
    const res = await fetch("/api/lesson-plans", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        classId,
        title: plan.title,
        subject: plan.subject || "",
        objectives: plan.objectives || "",
        materials: plan.materials || "",
        description: plan.description || "",
        date,
        startTime: "09:00",
        endTime: "10:00",
      }),
    });
    setStatus(res.ok ? "Saved to Lesson Planner!" : "Could not save lesson plan.");
  }

  return (
    <div className="my-3 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 text-xs">
      <div className="mb-2 flex items-center gap-2 font-bold text-emerald-900">
        <BookOpen className="h-4 w-4 text-emerald-600" />
        <span>{plan.title}</span>
      </div>
      <div className="space-y-1 text-slate-700">
        {plan.subject && <p><strong>Subject:</strong> {plan.subject}</p>}
        {plan.objectives && <p><strong>Objectives:</strong> {plan.objectives}</p>}
        {plan.materials && <p><strong>Materials:</strong> {plan.materials}</p>}
        {plan.description && <p className="whitespace-pre-wrap"><strong>Plan:</strong> {plan.description}</p>}
      </div>
      {classes.length > 0 ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <select
            value={classId}
            onChange={(e) => setClassId(e.target.value)}
            className="rounded-lg border border-emerald-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
          >
            {classes.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-lg border border-emerald-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
          />
          <button
            type="button"
            onClick={saveToPlanner}
            className="rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-700"
          >
            Save to Lesson Planner
          </button>
          {status && <span className="font-medium text-emerald-700">{status}</span>}
        </div>
      ) : (
        <p className="mt-2 text-slate-500">Create a class in Class Manager to save directly to Lesson Planner.</p>
      )}
    </div>
  );
}

function renderTextBlocks(text: string) {
  const lines = text.split("\n");
  const blocks: JSX.Element[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.startsWith("### ")) {
      blocks.push(<h3 key={i} className="mt-2 text-sm font-bold text-slate-900">{renderInline(line.slice(4))}</h3>);
      i++;
    } else if (line.startsWith("## ")) {
      blocks.push(<h2 key={i} className="mt-2.5 text-base font-bold text-slate-900">{renderInline(line.slice(3))}</h2>);
      i++;
    } else if (line.startsWith("# ")) {
      blocks.push(<h1 key={i} className="mt-3 text-lg font-bold text-slate-900">{renderInline(line.slice(2))}</h1>);
      i++;
    } else if (/^[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^[-*]\s+/, ""));
        i++;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="my-1.5 list-disc space-y-1 pl-5">
          {items.map((item, idx) => <li key={idx}>{renderInline(item)}</li>)}
        </ul>,
      );
    } else if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="my-1.5 list-decimal space-y-1 pl-5">
          {items.map((item, idx) => <li key={idx}>{renderInline(item)}</li>)}
        </ol>,
      );
    } else if (!line.trim()) {
      blocks.push(<div key={i} className="h-1.5" />);
      i++;
    } else {
      blocks.push(<p key={i} className="leading-relaxed">{renderInline(line)}</p>);
      i++;
    }
  }

  return blocks;
}

export function ChatMarkdown({ content }: { content: string }) {
  const segments = content.split(/(```[\w-]*\n[\s\S]*?```)/g);

  return (
    <div className="space-y-1 text-sm text-slate-800">
      {segments.map((seg, idx) => {
        const match = seg.match(/^```([\w-]*)\n([\s\S]*?)```$/);
        if (!match) {
          return <div key={idx}>{renderTextBlocks(seg)}</div>;
        }
        const lang = match[1].trim().toLowerCase();
        const body = match[2].trim();

        if (lang === "quiz") {
          try {
            const parsed = JSON.parse(body) as QuizPayload;
            if (Array.isArray(parsed.questions)) return <QuizCard key={idx} quiz={parsed} />;
          } catch {
            // Fall back to code block if JSON is incomplete while streaming
          }
        }
        if (lang === "lesson-plan") {
          try {
            const parsed = JSON.parse(body) as LessonPlanPayload;
            if (parsed.title) return <LessonPlanCard key={idx} plan={parsed} />;
          } catch {
            // Fall back to code block
          }
        }

        return (
          <pre key={idx} className="my-2 overflow-x-auto rounded-xl border border-indigo-100 bg-slate-900 p-3 font-mono text-xs text-slate-100">
            <code>{body}</code>
          </pre>
        );
      })}
    </div>
  );
}
