"use client";

import { useCallback, useEffect, useState } from "react";
import { evaluateExpression, type AngleMode } from "@/lib/calculator/eval";

const STD_KEYS = [
  "C", "⌫", "%", "/",
  "7", "8", "9", "*",
  "4", "5", "6", "-",
  "1", "2", "3", "+",
  "±", "0", ".", "=",
];

const SCI_KEYS = ["sin(", "cos(", "tan(", "sqrt(", "asin(", "acos(", "atan(", "ln(", "log(", "(", ")", "^", "pi", "e"];

export function CalculatorApp() {
  const [expr, setExpr] = useState("");
  const [display, setDisplay] = useState("0");
  const [error, setError] = useState<string | null>(null);
  const [sci, setSci] = useState(false);
  const [angle, setAngle] = useState<AngleMode>("deg");
  const [history, setHistory] = useState<Array<{ expr: string; result: string }>>([]);

  const runEval = useCallback(() => {
    const source = expr || display;
    try {
      const res = evaluateExpression(source, angle);
      const formatted = String(res);
      setDisplay(formatted);
      setHistory((prev) => [{ expr: source, result: formatted }, ...prev.slice(0, 14)]);
      setExpr(formatted);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid expression");
    }
  }, [angle, display, expr]);

  const press = useCallback((k: string) => {
    setError(null);
    if (k === "C") {
      setExpr("");
      setDisplay("0");
      return;
    }
    if (k === "⌫") {
      setExpr((e) => {
        const next = e.slice(0, -1);
        setDisplay(next || "0");
        return next;
      });
      return;
    }
    if (k === "±") {
      setExpr((e) => {
        const next = e.startsWith("-") ? e.slice(1) : `-${e || display}`;
        setDisplay(next);
        return next;
      });
      return;
    }
    if (k === "=") {
      runEval();
      return;
    }
    setExpr((e) => {
      const next = e + k;
      setDisplay(next);
      return next;
    });
  }, [display, runEval]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;
      if (/^[0-9+\-*/%.^()]$/.test(e.key)) {
        press(e.key);
      } else if (e.key === "Enter") {
        e.preventDefault();
        runEval();
      } else if (e.key === "Backspace") {
        press("⌫");
      } else if (e.key === "Escape") {
        press("C");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [press, runEval]);

  return (
    <div className="flex h-full min-h-0 flex-col gap-2 p-3" style={{ background: "#0d1219", color: "#e5ecf5" }}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-1.5">
          <button type="button" className={`btn btn-sm ${!sci ? "btn-primary" : ""}`} onClick={() => setSci(false)}>Standard</button>
          <button type="button" className={`btn btn-sm ${sci ? "btn-primary" : ""}`} onClick={() => setSci(true)}>Scientific</button>
        </div>
        {sci && (
          <button type="button" className="btn btn-sm" onClick={() => setAngle((a) => (a === "deg" ? "rad" : "deg"))}>
            {angle.toUpperCase()}
          </button>
        )}
      </div>

      <div className="rounded p-3 text-right" style={{ background: "#080b10", border: "1px solid #243041", fontFamily: "var(--font-mono)" }}>
        <div className="min-h-[16px] truncate text-[12px]" style={{ color: error ? "#f87171" : "#94a3b8" }}>
          {error ?? (expr || " ")}
        </div>
        <div className="truncate text-[26px] font-semibold" style={{ color: "#f8fafc" }}>
          {display}
        </div>
      </div>

      {sci && (
        <div className="grid grid-cols-5 gap-1 sm:grid-cols-7">
          {SCI_KEYS.map((k) => (
            <button key={k} type="button" className="btn btn-sm min-h-[38px] text-[11px]" onClick={() => press(k)}>
              {k}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-4 gap-1.5">
        {STD_KEYS.map((k) => (
          <button
            key={k}
            type="button"
            className={`btn py-2.5 text-[15px] font-medium ${k === "=" ? "btn-primary" : ""}`}
            onClick={() => press(k)}
          >
            {k}
          </button>
        ))}
      </div>

      {history.length > 0 && (
        <div className="scroll-retro mt-1 flex-1 overflow-y-auto rounded p-2 text-[12px]" style={{ background: "#10161f", border: "1px solid #1f2836", fontFamily: "var(--font-mono)" }}>
          <div className="mb-1 text-[10.5px] uppercase tracking-wider" style={{ color: "#94a3b8" }}>History</div>
          {history.map((h, i) => (
            <div key={i} className="flex justify-between gap-2 py-0.5">
              <span className="truncate" style={{ color: "#94a3b8" }}>{h.expr}</span>
              <span style={{ color: "var(--os-accent, #4ade80)" }}>= {h.result}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
