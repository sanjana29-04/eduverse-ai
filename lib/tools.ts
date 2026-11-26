export type ToolItem = {
  href: string;
  name: string;
  description: string;
  category: string;
  accent: string;
};

export const STUDENT_TOOLS: ToolItem[] = [
  {
    href: "/dashboard/chat",
    name: "AI Chat",
    description: "Personalized study assistant (Gemini or Ollama) with saved history & read-aloud",
    category: "AI Assistant",
    accent: "bg-violet-50 border-violet-200 text-violet-700",
  },
  {
    href: "/dashboard/notes",
    name: "Notes",
    description: "Create, edit, search, and organize study notes locally",
    category: "Productivity",
    accent: "bg-amber-50 border-amber-200 text-amber-700",
  },
  {
    href: "/dashboard/tasks",
    name: "Tasks",
    description: "Track assignments and priorities with completion filters",
    category: "Productivity",
    accent: "bg-emerald-50 border-emerald-200 text-emerald-700",
  },
  {
    href: "/dashboard/timer",
    name: "Focus Timer",
    description: "Pomodoro & custom study countdown with audio chime",
    category: "Focus",
    accent: "bg-orange-50 border-orange-200 text-orange-700",
  },
  {
    href: "/dashboard/math-formulas",
    name: "Math Formulas",
    description: "50 searchable formulas across Algebra, Geometry, Trig, Calculus & Stats",
    category: "Reference",
    accent: "bg-purple-50 border-purple-200 text-purple-700",
  },
  {
    href: "/dashboard/exam-map",
    name: "Exam Map",
    description: "National & Karnataka state competitive exam guide with filters",
    category: "Reference",
    accent: "bg-rose-50 border-rose-200 text-rose-700",
  },
  {
    href: "/dashboard/calculator",
    name: "Calculator",
    description: "Fast desktop calculator with percentages & sign toggle",
    category: "Utility",
    accent: "bg-blue-50 border-blue-200 text-blue-700",
  },
  {
    href: "/dashboard/unit-converter",
    name: "Unit Converter",
    description: "Convert length, mass, temperature, volume, and time",
    category: "Utility",
    accent: "bg-teal-50 border-teal-200 text-teal-700",
  },
  {
    href: "/dashboard/qr-code-generator",
    name: "QR Code Generator",
    description: "Generate & download PNG QR codes from text or links",
    category: "Utility",
    accent: "bg-indigo-50 border-indigo-200 text-indigo-700",
  },
  {
    href: "/dashboard/passwords",
    name: "Password Generator",
    description: "Generate strong passwords & store entries locally",
    category: "Utility",
    accent: "bg-pink-50 border-pink-200 text-pink-700",
  },
  {
    href: "/dashboard/wellness",
    name: "Wellness",
    description: "Mood check-ins, mindful breathing guide & study wellness tips",
    category: "Wellbeing",
    accent: "bg-cyan-50 border-cyan-200 text-cyan-700",
  },
];

export const TEACHER_TOOLS: ToolItem[] = [
  {
    href: "/dashboard/chat",
    name: "AI Chat",
    description: "Lesson ideas, quiz drafting, and teaching assistant",
    category: "AI Assistant",
    accent: "bg-violet-50 border-violet-200 text-violet-700",
  },
  {
    href: "/dashboard/classes",
    name: "Class Manager",
    description: "Manage classes, enrolled students, roll numbers & CSV export",
    category: "Classroom",
    accent: "bg-blue-50 border-blue-200 text-blue-700",
  },
  {
    href: "/dashboard/attendance",
    name: "Attendance",
    description: "Mark daily student attendance by class with quick stats",
    category: "Classroom",
    accent: "bg-rose-50 border-rose-200 text-rose-700",
  },
  {
    href: "/dashboard/lesson-planner",
    name: "Lesson Planner",
    description: "Plan lessons with dates, objectives, and required materials",
    category: "Planning",
    accent: "bg-emerald-50 border-emerald-200 text-emerald-700",
  },
  {
    href: "/dashboard/timetable",
    name: "Timetable",
    description: "Weekly class timetable with rooms and recurring slots",
    category: "Planning",
    accent: "bg-teal-50 border-teal-200 text-teal-700",
  },
  {
    href: "/dashboard/progress",
    name: "Progress Tracker",
    description: "Assessment gradebook with weighted totals & percentages",
    category: "Analytics",
    accent: "bg-indigo-50 border-indigo-200 text-indigo-700",
  },
  {
    href: "/dashboard/notes",
    name: "Notes",
    description: "Teaching notes, reminders, and quick drafts",
    category: "Productivity",
    accent: "bg-amber-50 border-amber-200 text-amber-700",
  },
  {
    href: "/dashboard/tasks",
    name: "Tasks",
    description: "Track grading, prep work, and classroom tasks",
    category: "Productivity",
    accent: "bg-emerald-50 border-emerald-200 text-emerald-700",
  },
  {
    href: "/dashboard/wellness",
    name: "Wellness",
    description: "Mindful breathing, mood check-ins & educator tips",
    category: "Wellbeing",
    accent: "bg-cyan-50 border-cyan-200 text-cyan-700",
  },
];
