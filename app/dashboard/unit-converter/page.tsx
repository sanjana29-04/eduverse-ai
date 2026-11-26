"use client";

import { useState } from "react";

const UNIT_FACTORS = {
  length: {
    Meters: 1,
    Kilometers: 1000,
    Centimeters: 0.01,
    Miles: 1609.344,
    Feet: 0.3048,
  },
  mass: {
    Kilograms: 1,
    Grams: 0.001,
    Pounds: 0.45359237,
    Ounces: 0.028349523125,
  },
  temperature: {
    Celsius: 1,
    Fahrenheit: 1,
    Kelvin: 1,
  },
  volume: {
    Liters: 1,
    Milliliters: 0.001,
    "US gallons": 3.785411784,
    "US cups": 0.2365882365,
  },
  time: {
    Seconds: 1,
    Milliseconds: 0.001,
    Minutes: 60,
    Hours: 3600,
    Days: 86400,
  },
} as const;

type Category = keyof typeof UNIT_FACTORS;

function convert(value: number, category: Category, from: string, to: string) {
  if (category === "temperature") {
    const celsius = from === "Fahrenheit"
      ? (value - 32) * 5 / 9
      : from === "Kelvin" ? value - 273.15 : value;
    return to === "Fahrenheit"
      ? celsius * 9 / 5 + 32
      : to === "Kelvin" ? celsius + 273.15 : celsius;
  }
  const factors = UNIT_FACTORS[category] as Record<string, number>;
  return value * factors[from] / factors[to];
}

export default function UnitConverterPage() {
  const [category, setCategory] = useState<Category>("length");
  const [from, setFrom] = useState("Meters");
  const [to, setTo] = useState("Kilometers");
  const [value, setValue] = useState("1");
  const units = Object.keys(UNIT_FACTORS[category]);
  const numericValue = value.trim() ? Number(value) : Number.NaN;
  const result = Number.isFinite(numericValue) ? convert(numericValue, category, from, to) : null;

  function changeCategory(nextCategory: Category) {
    const nextUnits = Object.keys(UNIT_FACTORS[nextCategory]);
    setCategory(nextCategory);
    setFrom(nextUnits[0]);
    setTo(nextUnits[1]);
  }

  return (
    <div className="mx-auto max-w-2xl p-6 md:p-8">
      <h1 className="mb-2 text-3xl font-bold text-slate-900">Unit Converter</h1>
      <p className="mb-8 text-slate-600">Convert common measurements instantly, right in your browser.</p>

      <section className="space-y-5 rounded-2xl border border-indigo-100 bg-white shadow-sm p-5 md:p-6">
        <label className="block text-sm font-medium text-slate-700">
          Measurement
          <select value={category} onChange={(event) => changeCategory(event.target.value as Category)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-slate-900 focus:border-violet-500 focus:outline-none">
            <option value="length">Length</option>
            <option value="mass">Mass</option>
            <option value="temperature">Temperature</option>
            <option value="volume">Volume</option>
            <option value="time">Time</option>
          </select>
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Value
          <input type="number" value={value} onChange={(event) => setValue(event.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-slate-900 focus:border-violet-500 focus:outline-none" />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700">
            From
            <select value={from} onChange={(event) => setFrom(event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-slate-900 focus:border-violet-500 focus:outline-none">
              {units.map((unit) => <option key={unit}>{unit}</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium text-slate-700">
            To
            <select value={to} onChange={(event) => setTo(event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-slate-900 focus:border-violet-500 focus:outline-none">
              {units.map((unit) => <option key={unit}>{unit}</option>)}
            </select>
          </label>
        </div>

        <div className="rounded-xl border border-violet-500/30 bg-violet-500/10 p-4" aria-live="polite">
          <p className="text-sm text-slate-600">Result</p>
          <p className="mt-1 break-words text-2xl font-semibold text-indigo-700">
            {result === null ? "Enter a valid number" : `${result.toLocaleString(undefined, { maximumFractionDigits: 8 })} ${to}`}
          </p>
        </div>
      </section>
    </div>
  );
}
