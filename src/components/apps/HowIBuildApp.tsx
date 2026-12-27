"use client";

import { useState } from "react";
import { workflow } from "@/data/profile";
import { Pane } from "./common";

export function HowIBuildApp() {
  const [i, setI] = useState(0);
  const cur = workflow[i];
  return (
    <Pane label="How I build">
      <h1>HOW_I_BUILD.exe</h1>
      <p className="!mt-0">
        From physical sensor constraints to intelligence layers — an iterative loop connecting hardware, algorithms, and
        interfaces.
      </p>

      <ol className="m-0 grid list-none grid-cols-2 gap-x-2 gap-y-3 p-0 sm:grid-cols-3" style={{ maxWidth: "none" }} aria-label="Workflow steps">
        {workflow.map((w, idx) => (
          <li key={w.step} className="relative">
            <button
              type="button"
              className="btn w-full !justify-start !py-3 text-left"
              aria-pressed={i === idx}
              aria-label={`Step ${idx + 1}: ${w.step}`}
              onClick={() => setI(idx)}
            >
              <span className="inline-grid h-6 w-6 shrink-0 place-items-center bg-[var(--c-navy)] text-[12px] text-white">
                {idx + 1}
              </span>
              {w.step}
            </button>
          </li>
        ))}
      </ol>

      <div className="groupbox mt-4" role="region" aria-live="polite" aria-label="Selected step">
        <span className="groupbox-label">
          {i + 1}. {cur.step}
        </span>
        <p className="!mt-0 text-[16px]">{cur.text}</p>
        {cur.evidence ? (
          <p className="!mb-0 text-[14px]">
            <b>In practice:</b> {cur.evidence}
          </p>
        ) : null}
      </div>
    </Pane>
  );
}
