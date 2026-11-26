# Running Unified EduVerse-AI

This project merges the **local-first SQLite + Ollama** edition with **Team 2's Student & Teacher Suite** into a single Next.js application backed by local SQLite (`eduverse.db`).

## Prerequisites

- Node.js 22+ (or Node 20 with compatible `better-sqlite3` build)
- *(Optional)* Ollama running locally (`ollama pull qwen2.5:3b` and `ollama serve`) or `GEMINI_API_KEY` in `.env.local` for live AI Chat replies. Everything else works 100% offline without an AI model.

## Install and start

From PowerShell in this folder:

```powershell
Set-Location 'C:\Users\HP\Desktop\local-llm-eduverse'
npm.cmd install
npm.cmd run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Database initialization

The SQLite database is `eduverse.db` in the project root. When the server-side database module loads, `lib/db/index.ts` automatically creates missing tables/indexes and adds any new columns (`users.age`, `users.qualification`, `classes.subject`) safely without erasing existing data.

## Included Features

### Student Workspace
- **AI Chat**: Streaming assistant (Ollama first, optional Gemini fallback via `GEMINI_API_KEY`) with style selector, saved SQLite history, and browser Read-Aloud.
- **Notes**: Create, search, edit, and delete notes.
- **Tasks**: Priority tasks with `All` / `Active` / `Completed` filters.
- **Focus Timer**: Pomodoro presets + custom timer with built-in Web Audio chime.
- **Math Formulas**: 50 searchable formulas across Algebra, Geometry, Trigonometry, Calculus, and Statistics.
- **Exam Map**: National and Karnataka state competitive exam guide with category/level filters.
- **Calculator**, **Unit Converter**, **QR Code Generator**, **Password Generator**, and **Wellness** (mood check-ins, 4-4-6 breathing exercise, and study tips).

### Teacher Suite
- **Class Manager**: Create/edit/delete classes, manage student rosters (roll no, USN, parent mobile, email), and export CSV.
- **Attendance**: Daily class attendance marking with instant Present/Absent stats.
- **Lesson Planner**: Schedule lessons with objectives and materials.
- **Timetable**: Weekly class timetable with room numbers and recurring slots.
- **Progress Tracker**: Create custom assessment columns and record weighted student marks.
