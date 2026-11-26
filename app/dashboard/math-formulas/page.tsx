"use client";

import { useState } from "react";
import { Check, Copy, Search, Sigma } from "lucide-react";

type Formula = {
  id: number;
  title: string;
  formula: string;
  description: string;
  category: string;
};

const FORMULAS: Formula[] = [
  { id: 1, title: "Quadratic Formula", formula: "x = (-b ± √(b² - 4ac)) / (2a)", description: "Solutions of ax² + bx + c = 0", category: "algebra" },
  { id: 2, title: "Binomial Theorem", formula: "(a+b)ⁿ = Σ [ⁿCₖ · aⁿ⁻ᵏ · bᵏ]", description: "Expansion of powers of binomials", category: "algebra" },
  { id: 3, title: "Sum of Arithmetic Series", formula: "Sₙ = n/2 (a₁ + aₙ)", description: "Sum of first n terms of AP", category: "algebra" },
  { id: 4, title: "Sum of Geometric Series", formula: "Sₙ = a(1 - rⁿ)/(1 - r)", description: "Sum of GP terms (r ≠ 1)", category: "algebra" },
  { id: 5, title: "Distance Formula", formula: "d = √((x₂ - x₁)² + (y₂ - y₁)²)", description: "Distance between two points", category: "algebra" },
  { id: 6, title: "Midpoint Formula", formula: "M = ((x₁ + x₂)/2, (y₁ + y₂)/2)", description: "Midpoint of a line segment", category: "algebra" },
  { id: 7, title: "Slope Formula", formula: "m = (y₂ - y₁)/(x₂ - x₁)", description: "Slope of a line", category: "algebra" },
  { id: 8, title: "Sum of Cubes", formula: "a³ + b³ = (a + b)(a² - ab + b²)", description: "Factoring sum of cubes", category: "algebra" },
  { id: 9, title: "Difference of Cubes", formula: "a³ - b³ = (a - b)(a² + ab + b²)", description: "Factoring difference of cubes", category: "algebra" },
  { id: 10, title: "Logarithm Product Rule", formula: "logₐ(xy) = logₐx + logₐy", description: "Product rule of logarithms", category: "algebra" },
  { id: 11, title: "Pythagoras Theorem", formula: "a² + b² = c²", description: "Right triangle side relation", category: "geometry" },
  { id: 12, title: "Area of Triangle", formula: "A = ½ · b · h", description: "Basic triangle area", category: "geometry" },
  { id: 13, title: "Heron's Formula", formula: "A = √(s(s-a)(s-b)(s-c))", description: "Triangle area using semi-perimeter s", category: "geometry" },
  { id: 14, title: "Circumference of Circle", formula: "C = 2πr", description: "Perimeter of a circle", category: "geometry" },
  { id: 15, title: "Area of Circle", formula: "A = πr²", description: "Circle area", category: "geometry" },
  { id: 16, title: "Surface Area of Sphere", formula: "A = 4πr²", description: "Sphere surface area", category: "geometry" },
  { id: 17, title: "Volume of Sphere", formula: "V = (4/3)πr³", description: "Sphere volume", category: "geometry" },
  { id: 18, title: "Volume of Cone", formula: "V = ⅓πr²h", description: "Cone volume", category: "geometry" },
  { id: 19, title: "Volume of Cylinder", formula: "V = πr²h", description: "Cylinder volume", category: "geometry" },
  { id: 20, title: "Diagonal of Rectangle", formula: "d = √(l² + w²)", description: "Rectangle diagonal length", category: "geometry" },
  { id: 21, title: "Sine Rule", formula: "a/sin(A) = b/sin(B) = c/sin(C)", description: "Law of sines in any triangle", category: "trigonometry" },
  { id: 22, title: "Cosine Rule", formula: "c² = a² + b² - 2ab cos(C)", description: "Law of cosines in any triangle", category: "trigonometry" },
  { id: 23, title: "Tangent Identity", formula: "tan(θ) = sin(θ)/cos(θ)", description: "Definition of tangent", category: "trigonometry" },
  { id: 24, title: "Pythagorean Identity", formula: "sin²θ + cos²θ = 1", description: "Fundamental trig identity", category: "trigonometry" },
  { id: 25, title: "Double Angle Sine", formula: "sin(2θ) = 2sinθ cosθ", description: "Double-angle sine identity", category: "trigonometry" },
  { id: 26, title: "Double Angle Cosine", formula: "cos(2θ) = cos²θ - sin²θ", description: "Double-angle cosine identity", category: "trigonometry" },
  { id: 27, title: "Double Angle Tangent", formula: "tan(2θ) = 2tanθ / (1 - tan²θ)", description: "Double-angle tangent identity", category: "trigonometry" },
  { id: 28, title: "Cotangent Identity", formula: "cot²θ + 1 = csc²θ", description: "Reciprocal trig identity", category: "trigonometry" },
  { id: 29, title: "Secant Identity", formula: "tan²θ + 1 = sec²θ", description: "Reciprocal trig identity", category: "trigonometry" },
  { id: 30, title: "Sum-to-Product", formula: "sinA + sinB = 2sin((A+B)/2)cos((A-B)/2)", description: "Sum-to-product trig identity", category: "trigonometry" },
  { id: 31, title: "Power Rule (Derivative)", formula: "d/dx(xⁿ) = n·xⁿ⁻¹", description: "Basic differentiation rule", category: "calculus" },
  { id: 32, title: "Derivative of sin", formula: "d/dx(sin x) = cos x", description: "Derivative of sine", category: "calculus" },
  { id: 33, title: "Derivative of cos", formula: "d/dx(cos x) = -sin x", description: "Derivative of cosine", category: "calculus" },
  { id: 34, title: "Derivative of eˣ", formula: "d/dx(eˣ) = eˣ", description: "Exponential derivative", category: "calculus" },
  { id: 35, title: "Derivative of ln(x)", formula: "d/dx(ln x) = 1/x", description: "Natural logarithm derivative", category: "calculus" },
  { id: 36, title: "Power Rule (Integral)", formula: "∫xⁿ dx = xⁿ⁺¹/(n+1) + C", description: "Basic integration rule (n ≠ -1)", category: "calculus" },
  { id: 37, title: "Integral of sin", formula: "∫sin x dx = -cos x + C", description: "Indefinite integral of sine", category: "calculus" },
  { id: 38, title: "Integral of cos", formula: "∫cos x dx = sin x + C", description: "Indefinite integral of cosine", category: "calculus" },
  { id: 39, title: "Integral of eˣ", formula: "∫eˣ dx = eˣ + C", description: "Exponential integral", category: "calculus" },
  { id: 40, title: "Fundamental Theorem", formula: "∫[a→b] f'(x) dx = f(b) - f(a)", description: "Fundamental theorem of calculus", category: "calculus" },
  { id: 41, title: "Arithmetic Mean", formula: "μ = Σxᵢ / N", description: "Average value of dataset", category: "statistics" },
  { id: 42, title: "Population Variance", formula: "σ² = Σ(xᵢ - μ)² / N", description: "Average squared deviation", category: "statistics" },
  { id: 43, title: "Standard Deviation", formula: "σ = √(Σ(xᵢ - μ)² / N)", description: "Spread of data around mean", category: "statistics" },
  { id: 44, title: "Z-Score", formula: "z = (x - μ) / σ", description: "Standardized score", category: "statistics" },
  { id: 45, title: "Combinations", formula: "ⁿCᵣ = n! / (r!(n - r)!)", description: "Unordered selections", category: "statistics" },
  { id: 46, title: "Permutations", formula: "ⁿPᵣ = n! / (n - r)!", description: "Ordered arrangements", category: "statistics" },
  { id: 47, title: "Bayes' Theorem", formula: "P(A|B) = P(B|A)P(A) / P(B)", description: "Conditional probability", category: "statistics" },
  { id: 48, title: "Expected Value", formula: "E(X) = Σ[xᵢ · P(xᵢ)]", description: "Weighted mean of random variable", category: "statistics" },
  { id: 49, title: "Binomial Probability", formula: "P(X=k) = ⁿCₖ pᵏ (1 - p)ⁿ⁻ᵏ", description: "k successes in n trials", category: "statistics" },
  { id: 50, title: "Normal Distribution PDF", formula: "f(x) = 1/(σ√(2π)) e^(-(x-μ)²/(2σ²))", description: "Gaussian bell curve", category: "statistics" },
];

const CATEGORIES = ["all", "algebra", "geometry", "trigonometry", "calculus", "statistics"];

export default function MathFormulasPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const filtered = FORMULAS.filter(
    (f) =>
      (category === "all" || f.category === category) &&
      (f.title.toLowerCase().includes(search.toLowerCase()) ||
        f.formula.toLowerCase().includes(search.toLowerCase()) ||
        f.description.toLowerCase().includes(search.toLowerCase())),
  );

  function copyFormula(f: Formula) {
    navigator.clipboard.writeText(f.formula);
    setCopiedId(f.id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  return (
    <div className="mx-auto max-w-6xl p-6 md:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-3xl font-bold text-slate-900">
            <Sigma className="h-7 w-7 text-purple-400" />
            Math Formulas
          </h1>
          <p className="mt-1 text-sm text-slate-600">50 essential formulas ready offline with one-click copy.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search formulas…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-full px-4 py-1.5 text-xs font-medium capitalize transition ${
              category === cat
                ? "bg-violet-600 text-white"
                : "border border-slate-300 bg-white text-slate-700 hover:border-violet-500"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.length > 0 ? (
          filtered.map((f) => (
            <div key={f.id} className="flex flex-col justify-between rounded-2xl border border-indigo-100 bg-white shadow-sm p-5">
              <div>
                <div className="mb-3 flex items-start justify-between gap-2">
                  <h2 className="font-semibold text-slate-900">{f.title}</h2>
                  <span className="shrink-0 rounded-full border border-purple-500/30 bg-purple-500/10 px-2.5 py-0.5 text-xs capitalize text-purple-700">
                    {f.category}
                  </span>
                </div>
                <div className="mb-3 rounded-lg border border-indigo-100 bg-slate-50 px-3 py-2 font-mono text-sm text-indigo-700">
                  {f.formula}
                </div>
                <p className="text-sm text-slate-600">{f.description}</p>
              </div>
              <button
                type="button"
                onClick={() => copyFormula(f)}
                className="mt-4 inline-flex items-center gap-1.5 self-start text-xs font-medium text-slate-600 hover:text-indigo-700"
              >
                {copiedId === f.id ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedId === f.id ? "Copied!" : "Copy formula"}
              </button>
            </div>
          ))
        ) : (
          <p className="col-span-full rounded-xl border border-dashed border-indigo-100 p-8 text-center text-sm text-slate-500">
            No formulas match your filter.
          </p>
        )}
      </div>
    </div>
  );
}
