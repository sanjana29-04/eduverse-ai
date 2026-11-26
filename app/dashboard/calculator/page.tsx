"use client";

import { useState } from "react";

type Operator = "+" | "-" | "×" | "÷";

const KEYS = [
  "C", "±", "%", "÷",
  "7", "8", "9", "×",
  "4", "5", "6", "-",
  "1", "2", "3", "+",
  "0", ".", "⌫", "=",
];

export default function CalculatorPage() {
  const [display, setDisplay] = useState("0");
  const [storedValue, setStoredValue] = useState<number | null>(null);
  const [operator, setOperator] = useState<Operator | null>(null);
  const [startNewNumber, setStartNewNumber] = useState(false);

  function enterDigit(digit: string) {
    if (startNewNumber || display === "Error") {
      setDisplay(digit);
      setStartNewNumber(false);
      return;
    }
    setDisplay(display === "0" ? digit : display + digit);
  }

  function enterDecimal() {
    if (startNewNumber || display === "Error") {
      setDisplay("0.");
      setStartNewNumber(false);
      return;
    }
    if (!display.includes(".")) setDisplay(display + ".");
  }

  function compute(a: number, b: number, op: Operator): number | "Error" {
    switch (op) {
      case "+": return a + b;
      case "-": return a - b;
      case "×": return a * b;
      case "÷": return b === 0 ? "Error" : a / b;
    }
  }

  function chooseOperator(nextOperator: Operator) {
    const value = Number(display);
    if (!Number.isFinite(value)) return;
    if (storedValue !== null && operator !== null && !startNewNumber) {
      const res = compute(storedValue, value, operator);
      if (res === "Error") {
        setDisplay("Error");
        setStoredValue(null);
        setOperator(null);
        setStartNewNumber(true);
        return;
      }
      setDisplay(String(res));
      setStoredValue(res);
    } else {
      setStoredValue(value);
    }
    setOperator(nextOperator);
    setStartNewNumber(true);
  }

  function calculate() {
    if (storedValue === null || operator === null) return;
    const currentValue = Number(display);
    const res = compute(storedValue, currentValue, operator);
    setDisplay(String(res));
    setStoredValue(null);
    setOperator(null);
    setStartNewNumber(true);
  }

  function handleKey(key: string) {
    if (/^\d$/.test(key)) return enterDigit(key);
    if (key === ".") return enterDecimal();
    if (key === "C") {
      setDisplay("0");
      setStoredValue(null);
      setOperator(null);
      setStartNewNumber(false);
      return;
    }
    if (key === "⌫") {
      if (display.length <= 1 || display === "Error") setDisplay("0");
      else setDisplay(display.slice(0, -1));
      return;
    }
    if (key === "±") {
      const num = Number(display);
      if (Number.isFinite(num) && num !== 0) setDisplay(String(-num));
      return;
    }
    if (key === "%") {
      const num = Number(display);
      if (Number.isFinite(num)) setDisplay(String(num / 100));
      return;
    }
    if (key === "=") return calculate();
    chooseOperator(key as Operator);
  }

  return (
    <div className="mx-auto max-w-sm p-6 md:p-8">
      <h1 className="mb-2 text-3xl font-bold text-slate-900">Calculator</h1>
      <p className="mb-6 text-sm text-slate-600">Fast offline arithmetic with percentage and sign toggle.</p>

      <div className="rounded-2xl border border-indigo-100 bg-white shadow-sm p-5 shadow-xl">
        <div className="mb-2 h-5 text-right text-xs text-slate-600">
          {storedValue !== null && operator ? `${storedValue} ${operator}` : ""}
        </div>
        <input
          className="mb-4 w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-right font-mono text-2xl font-bold text-slate-900 focus:border-violet-500 focus:outline-none"
          type="text"
          value={display}
          onChange={(e) => setDisplay(e.target.value)}
          aria-label="Calculator display"
        />
        <div className="grid grid-cols-4 gap-2.5">
          {KEYS.map((key) => {
            const isOp = ["÷", "×", "-", "+", "="].includes(key);
            const isAction = ["C", "±", "%", "⌫"].includes(key);
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleKey(key)}
                className={`rounded-xl py-3.5 text-lg font-semibold transition ${
                  key === "="
                    ? "bg-violet-600 text-white hover:bg-violet-500"
                    : isOp
                    ? "border border-violet-500/30 bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                    : isAction
                    ? "border border-slate-300 bg-slate-100 text-slate-800 hover:bg-slate-200"
                    : "border border-indigo-100 bg-slate-50 text-slate-900 hover:border-slate-600 hover:bg-slate-100"
                }`}
              >
                {key}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
