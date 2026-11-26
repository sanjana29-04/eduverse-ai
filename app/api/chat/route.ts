import { randomUUID } from "crypto";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  assessments,
  chatMessages,
  classes,
  lessonPlans,
  notes,
  students,
  tasks,
  timetableEntries,
  wellnessLogs,
} from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { streamChat, type ChatAttachment, type ChatMessage } from "@/lib/ollama";

export const runtime = "nodejs";

const STYLE_PROMPTS: Record<string, string> = {
  friendly: "Use warm, simple, approachable language with encouraging examples.",
  detailed: "Provide thorough, structured, step-by-step explanations with proper terminology.",
  "exam-prep": "Focus on key concepts, formulas, common mistakes, and concise exam-ready bullet points.",
  academic: "Use precise academic terminology and clear logical derivations.",
  conversational: "Use natural, engaging conversation like a helpful study partner.",
  wise: "Use thoughtful, patient, reflective explanations that build deep intuition.",
};

const MODE_PROMPTS: Record<string, string> = {
  standard: "Give clear, well-structured Markdown answers with headings or bullet points when helpful.",
  socratic:
    "Socratic Tutor Mode: Do NOT reveal the final solution immediately. Ask 1-2 guiding questions or give a small hint first so the learner thinks step by step.",
  quiz: `Quiz Mode: Generate a short 4-question multiple-choice quiz on the requested topic (or the user's notes if they asked).
Include a fenced JSON block tagged \`\`\`quiz at the end of your reply using this exact shape:
\`\`\`quiz
{
  "title": "Topic Quiz",
  "questions": [
    {
      "q": "Question text?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "answer": 0,
      "explanation": "Short explanation of why Option A is correct."
    }
  ]
}
\`\`\`
Make sure "answer" is the 0-based index (0-3) of the correct option.`,
  "lesson-plan": `Lesson Plan Generator Mode: Create a practical classroom lesson plan.
Include a fenced JSON block tagged \`\`\`lesson-plan at the end of your reply using this exact shape:
\`\`\`lesson-plan
{
  "title": "Lesson Title",
  "subject": "Subject Name",
  "objectives": "Key learning objectives",
  "materials": "Required slides, handouts, or lab items",
  "description": "Step-by-step teaching outline and activity plan"
}
\`\`\``,
};

async function buildWorkspaceContext(userId: string, role: "student" | "teacher") {
  const [userNotes, userTasks, userWellness] = await Promise.all([
    db.select().from(notes).where(eq(notes.userId, userId)).orderBy(desc(notes.updatedAt)).limit(6),
    db.select().from(tasks).where(eq(tasks.userId, userId)).orderBy(desc(tasks.createdAt)).limit(8),
    db.select().from(wellnessLogs).where(eq(wellnessLogs.userId, userId)).orderBy(desc(wellnessLogs.createdAt)).limit(3),
  ]);

  const sections: string[] = [];
  if (userNotes.length) {
    sections.push(
      "Saved Notes:\n" +
        userNotes.map((n) => `- ${n.title}: ${n.content.slice(0, 180).replace(/\s+/g, " ")}`).join("\n"),
    );
  }
  if (userTasks.length) {
    sections.push(
      "Tasks:\n" +
        userTasks
          .map((t) => `- [${t.completed ? "Done" : "Pending"} | ${t.priority}] ${t.title}`)
          .join("\n"),
    );
  }
  if (userWellness.length) {
    sections.push(
      "Recent Mood Check-ins:\n" + userWellness.map((w) => `- ${w.mood}${w.note ? `: ${w.note}` : ""}`).join("\n"),
    );
  }

  if (role === "teacher") {
    const [teacherClasses, teacherStudents, teacherPlans, teacherTimetable, teacherAssessments] = await Promise.all([
      db.select().from(classes).where(eq(classes.userId, userId)).limit(10),
      db.select().from(students).where(eq(students.userId, userId)).limit(40),
      db.select().from(lessonPlans).where(eq(lessonPlans.userId, userId)).orderBy(desc(lessonPlans.date)).limit(5),
      db.select().from(timetableEntries).where(eq(timetableEntries.userId, userId)).limit(10),
      db.select().from(assessments).where(eq(assessments.userId, userId)).limit(10),
    ]);

    if (teacherClasses.length) {
      sections.push(
        "Teacher Classes:\n" +
          teacherClasses
            .map((c) => {
              const count = teacherStudents.filter((s) => s.classId === c.id).length;
              return `- ${c.name} (${c.grade}, ${c.year}${c.subject ? `, ${c.subject}` : ""}) · ${count} students`;
            })
            .join("\n"),
      );
    }
    if (teacherPlans.length) {
      sections.push(
        "Recent Lesson Plans:\n" +
          teacherPlans.map((p) => `- ${p.date} ${p.startTime}-${p.endTime}: ${p.title} (${p.subject || "General"})`).join("\n"),
      );
    }
    if (teacherTimetable.length) {
      const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      sections.push(
        "Timetable Slots:\n" +
          teacherTimetable
            .map((t) => `- ${days[t.dayOfWeek] ?? t.dayOfWeek} ${t.startTime}-${t.endTime}: ${t.subject}`)
            .join("\n"),
      );
    }
    if (teacherAssessments.length) {
      sections.push(
        "Assessments:\n" +
          teacherAssessments.map((a) => `- ${a.name} (${a.semester}, max ${a.maxMarks}, weight ${a.weightage}%)`).join("\n"),
      );
    }
  }

  return sections.length ? `\n\n--- USER WORKSPACE CONTEXT (LOCAL SQLITE) ---\n${sections.join("\n\n")}` : "";
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const {
    messages,
    styleOverride,
    mode = "standard",
    examFocus = "General",
    useWorkspaceContext = true,
    attachment,
  }: {
    messages: ChatMessage[];
    styleOverride?: string;
    mode?: string;
    examFocus?: string;
    useWorkspaceContext?: boolean;
    attachment?: ChatAttachment | null;
  } = await req.json();

  if (attachment?.data && attachment.data.length > 15_000_000) {
    return new Response("Attachment too large (max ~10MB).", { status: 400 });
  }

  const activeStyle = styleOverride || user.chatStyle || "friendly";
  const styleInstruction = STYLE_PROMPTS[activeStyle] || STYLE_PROMPTS.friendly;
  const modeInstruction = MODE_PROMPTS[mode] || MODE_PROMPTS.standard;
  const workspaceSnapshot = useWorkspaceContext ? await buildWorkspaceContext(user.id, user.role) : "";

  const systemPrompt = [
    `You are EduVerse-AI, a personalized educational assistant for ${user.role}s.`,
    `User: ${user.name}${user.age ? ` (Age ${user.age})` : ""}${user.qualification ? `, ${user.qualification}` : ""}.`,
    user.interests ? `Subjects/Interests: ${user.interests}.` : "",
    examFocus && examFocus !== "General" ? `Target Exam Focus: ${examFocus}. Tailor depth, syllabus focus, and practice style to ${examFocus}.` : "",
    `Communication style (${activeStyle}): ${styleInstruction}`,
    modeInstruction,
    "Show clear working for math problems.",
    workspaceSnapshot,
  ]
    .filter(Boolean)
    .join("\n");

  const lastUser = messages.filter((m) => m.role === "user").pop();
  if (lastUser) {
    const savedContent = attachment?.name ? `[Attachment: ${attachment.name}]\n${lastUser.content}` : lastUser.content;
    await db.insert(chatMessages).values({
      id: randomUUID(),
      userId: user.id,
      role: "user",
      content: savedContent,
      createdAt: Date.now(),
    });
  }

  const history = await db
    .select()
    .from(chatMessages)
    .where(eq(chatMessages.userId, user.id))
    .orderBy(asc(chatMessages.createdAt))
    .limit(40);

  const recent = history.slice(-24).map((m) => ({
    role: m.role as "user" | "assistant" | "system",
    content: m.content,
  }));

  const fullMessages: ChatMessage[] = [
    { role: "system", content: systemPrompt },
    ...recent.map((m, idx) =>
      idx === recent.length - 1 && m.role === "user" && attachment?.data
        ? { ...m, attachments: [attachment] }
        : m,
    ),
  ];

  const encoder = new TextEncoder();
  let assistantText = "";

  const stream = new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of streamChat(fullMessages)) {
          assistantText += chunk;
          controller.enqueue(encoder.encode(chunk));
        }
        if (assistantText) {
          await db.insert(chatMessages).values({
            id: randomUUID(),
            userId: user.id,
            role: "assistant",
            content: assistantText,
            createdAt: Date.now(),
          });
        }
        controller.close();
      } catch (err) {
        console.error(err);
        const reason = err instanceof Error ? err.message : "AI model is unavailable.";
        controller.enqueue(
          encoder.encode(
            `⚠️ ${reason}\n\nCheck \`.env.local\` (GEMINI_API_KEY / GEMINI_MODEL) or start local Ollama (\`ollama serve\`).`,
          ),
        );
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-cache" },
  });
}
