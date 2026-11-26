"use client";

import { useState } from "react";
import { BookOpenText, ExternalLink, Search } from "lucide-react";

interface Exam {
  id: number;
  name: string;
  category: string;
  level: string;
  conductingBody: string;
  eligibility: string;
  description: string;
  officialWebsite: string;
  examFrequency: string;
  importantDates?: string;
}

const EXAMS: Exam[] = [
  { id: 1, name: "JEE Main", category: "Engineering", level: "National", conductingBody: "National Testing Agency (NTA)", eligibility: "Class 12 with Physics, Chemistry, and Mathematics", description: "Joint Entrance Examination for admission to NITs, IIITs, and other engineering colleges", officialWebsite: "https://jeemain.nta.nic.in", examFrequency: "Twice a year (January & April)" },
  { id: 2, name: "JEE Advanced", category: "Engineering", level: "National", conductingBody: "IITs (Rotating basis)", eligibility: "Top 2,50,000 rank holders in JEE Main", description: "Entrance exam for admission to IITs and premier engineering institutes", officialWebsite: "https://jeeadv.ac.in", examFrequency: "Once a year (May)" },
  { id: 3, name: "NEET", category: "Medical", level: "National", conductingBody: "National Testing Agency (NTA)", eligibility: "Class 12 with Physics, Chemistry, Biology/Biotechnology", description: "National Eligibility cum Entrance Test for MBBS, BDS, and medical courses", officialWebsite: "https://neet.nta.nic.in", examFrequency: "Once a year (May)" },
  { id: 4, name: "UPSC Civil Services", category: "Civil Services", level: "National", conductingBody: "Union Public Service Commission (UPSC)", eligibility: "Bachelor's degree in any discipline", description: "Examination for recruitment to IAS, IPS, IFS, and allied civil services", officialWebsite: "https://upsc.gov.in", examFrequency: "Once a year" },
  { id: 5, name: "CAT", category: "Management", level: "National", conductingBody: "Indian Institutes of Management (IIMs)", eligibility: "Bachelor's degree with minimum 50% marks", description: "Common Admission Test for MBA programs in IIMs and business schools", officialWebsite: "https://iimcat.ac.in", examFrequency: "Once a year (November)" },
  { id: 6, name: "SSC CGL", category: "Government Jobs", level: "National", conductingBody: "Staff Selection Commission (SSC)", eligibility: "Bachelor's degree in any discipline", description: "Combined Graduate Level examination for central government posts", officialWebsite: "https://ssc.nic.in", examFrequency: "Once a year" },
  { id: 7, name: "GATE", category: "Engineering", level: "National", conductingBody: "IITs and IISc Bangalore", eligibility: "Bachelor's in Engineering/Technology or Master's in science", description: "Graduate Aptitude Test in Engineering for PG admission and PSU recruitment", officialWebsite: "https://gate.iitk.ac.in", examFrequency: "Once a year (February)" },
  { id: 8, name: "CLAT", category: "Law", level: "National", conductingBody: "Consortium of NLUs", eligibility: "10+2 with minimum 45% marks (40% for SC/ST)", description: "Common Law Admission Test for National Law Universities", officialWebsite: "https://consortiumofnlus.ac.in", examFrequency: "Once a year (May)" },
  { id: 9, name: "NDA", category: "Defense", level: "National", conductingBody: "Union Public Service Commission (UPSC)", eligibility: "10+2 (Physics & Maths required for Air Force and Navy)", description: "National Defence Academy entrance exam for Army, Navy, and Air Force wings", officialWebsite: "https://upsc.gov.in", examFrequency: "Twice a year" },
  { id: 10, name: "CDS", category: "Defense", level: "National", conductingBody: "Union Public Service Commission (UPSC)", eligibility: "Graduation or equivalent", description: "Combined Defence Services exam for officer recruitment", officialWebsite: "https://upsc.gov.in", examFrequency: "Twice a year" },
  { id: 11, name: "SSLC Examination", category: "School", level: "Karnataka State", conductingBody: "KSEAB", eligibility: "Class 10 students in Karnataka state board", description: "Secondary School Leaving Certificate examination for Class 10", officialWebsite: "https://sslc.karnataka.gov.in", examFrequency: "Once a year (March/April)", importantDates: "March–April" },
  { id: 12, name: "2nd PUC Examination", category: "School", level: "Karnataka State", conductingBody: "Department of Pre-University Education, Karnataka", eligibility: "Class 12 students in Karnataka PU board", description: "Pre-University Course examination for Class 12 students", officialWebsite: "https://pue.karnataka.gov.in", examFrequency: "Once a year (March/April)", importantDates: "March–April" },
  { id: 13, name: "KCET", category: "Engineering", level: "Karnataka State", conductingBody: "Karnataka Examination Authority (KEA)", eligibility: "Class 12 with PCM; Karnataka domicile criteria apply", description: "Karnataka Common Entrance Test for engineering & allied admissions", officialWebsite: "https://cetonline.karnataka.gov.in", examFrequency: "Once a year (April/May)", importantDates: "April–May" },
  { id: 14, name: "DCET", category: "Engineering", level: "Karnataka State", conductingBody: "Karnataka Examination Authority (KEA)", eligibility: "Diploma holders seeking lateral entry to engineering", description: "Diploma Common Entrance Test for lateral entry", officialWebsite: "https://cetonline.karnataka.gov.in", examFrequency: "Once a year (June/July)", importantDates: "June–July" },
  { id: 15, name: "Karnataka PGCET", category: "Postgraduate", level: "Karnataka State", conductingBody: "Karnataka Examination Authority (KEA)", eligibility: "Bachelor's degree in relevant field", description: "Post Graduate CET for MBA, MCA, ME, M.Tech admissions", officialWebsite: "https://cetonline.karnataka.gov.in", examFrequency: "Once a year (July/August)", importantDates: "July–August" },
  { id: 16, name: "Karnataka TET", category: "Teaching", level: "Karnataka State", conductingBody: "Department of Public Instruction, Karnataka", eligibility: "Bachelor's degree with B.Ed qualification", description: "Karnataka Teacher Eligibility Test for state school teachers", officialWebsite: "https://schooleducation.karnataka.gov.in", examFrequency: "Periodically as notified" },
];

export default function ExamMapPage() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedLevel, setSelectedLevel] = useState("all");
  const [search, setSearch] = useState("");

  const categories = ["all", ...Array.from(new Set(EXAMS.map((e) => e.category)))];
  const levels = ["all", ...Array.from(new Set(EXAMS.map((e) => e.level)))];

  const filteredExams = EXAMS.filter((exam) => {
    const categoryMatch = selectedCategory === "all" || exam.category === selectedCategory;
    const levelMatch = selectedLevel === "all" || exam.level === selectedLevel;
    const queryMatch =
      !search.trim() ||
      exam.name.toLowerCase().includes(search.toLowerCase()) ||
      exam.description.toLowerCase().includes(search.toLowerCase()) ||
      exam.conductingBody.toLowerCase().includes(search.toLowerCase());
    return categoryMatch && levelMatch && queryMatch;
  });

  return (
    <div className="mx-auto max-w-6xl p-6 md:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-3xl font-bold text-slate-900">
            <BookOpenText className="h-7 w-7 text-rose-600" />
            Exam Map &amp; Guide
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Reference guide to national and Karnataka state board &amp; competitive exams.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search exams…"
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="mb-6 space-y-4 rounded-2xl border border-indigo-100 bg-white shadow-sm p-5">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-600">Category</p>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  selectedCategory === cat
                    ? "bg-violet-600 text-white"
                    : "border border-slate-300 bg-slate-50 text-slate-700 hover:border-violet-500"
                }`}
              >
                {cat === "all" ? "All Categories" : cat}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-600">Level</p>
          <div className="flex flex-wrap gap-2">
            {levels.map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setSelectedLevel(lvl)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  selectedLevel === lvl
                    ? "bg-emerald-600 text-white"
                    : "border border-slate-300 bg-slate-50 text-slate-700 hover:border-emerald-500"
                }`}
              >
                {lvl === "all" ? "All Levels" : lvl}
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="mb-4 text-xs text-slate-600">
        Showing {filteredExams.length} exam{filteredExams.length === 1 ? "" : "s"}
      </p>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filteredExams.map((exam) => (
          <article key={exam.id} className="flex flex-col justify-between rounded-2xl border border-indigo-100 bg-white shadow-sm p-5">
            <div>
              <div className="mb-2 flex items-start justify-between gap-2">
                <h2 className="text-xl font-bold text-slate-900">{exam.name}</h2>
                <div className="flex shrink-0 gap-1.5">
                  <span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-2.5 py-0.5 text-xs text-indigo-700">
                    {exam.category}
                  </span>
                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs text-emerald-700">
                    {exam.level}
                  </span>
                </div>
              </div>
              <p className="mb-4 text-sm text-slate-700">{exam.description}</p>
              <dl className="space-y-1.5 text-xs text-slate-600">
                <div><dt className="inline font-semibold text-slate-800">Conducting Body: </dt><dd className="inline">{exam.conductingBody}</dd></div>
                <div><dt className="inline font-semibold text-slate-800">Eligibility: </dt><dd className="inline">{exam.eligibility}</dd></div>
                <div><dt className="inline font-semibold text-slate-800">Frequency: </dt><dd className="inline">{exam.examFrequency}</dd></div>
                {exam.importantDates && (
                  <div><dt className="inline font-semibold text-slate-800">Typical Dates: </dt><dd className="inline">{exam.importantDates}</dd></div>
                )}
              </dl>
            </div>
            <a
              href={exam.officialWebsite}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 self-start text-xs font-medium text-indigo-600 hover:text-indigo-700"
            >
              Official Website <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </article>
        ))}
      </div>
    </div>
  );
}
