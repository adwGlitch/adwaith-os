"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { resolveOpenTarget } from "@/lib/terminal/commands";
import { PixelIcon } from "./PixelIcon";

interface RunDialogProps {
  onOpen: (target: string) => boolean;
  onClose: () => void;
}

/** Classic Windows 95 Run dialog triggered via Start -> Run or Ctrl+K. */
export function RunDialog({ onOpen, onClose }: RunDialogProps) {
  const [cmd, setCmd] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const raw = cmd.trim();
    if (!raw) return;
    const lowered = raw.toLowerCase();
    if (lowered === "snake" || lowered === "chip_snake" || lowered === "chip_snake.exe") {
      onOpen("snake");
      onClose();
      return;
    }
    const target = resolveOpenTarget(raw);
    if (!target) {
      setErr(`Cannot find '${raw}'. Try: agriguard, flowroute, dermaassist, anchor, galea-x, terminal, skills, journey.`);
      return;
    }
    onOpen(target);
    onClose();
  };

  return (
    <div className="dialog-scrim" onClick={onClose}>
      <div
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Run application"
        data-anim="open"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="win-title" style={{ background: "var(--title-active)", color: "#fff" }}>
          <PixelIcon name="terminal" size={16} />
          <span className="win-title-text">Run…</span>
          <button type="button" className="win-ctl" aria-label="Close Run dialog" onClick={onClose}>
            ✕
          </button>
        </div>
        <form onSubmit={submit} className="flex flex-col gap-3 bg-[var(--c-face)] p-4">
          <div className="flex items-start gap-3">
            <PixelIcon name="welcome" size={32} />
            <p className="m-0 text-[13.5px] leading-snug text-[var(--c-ink)]">
              Type the name of an application or project (e.g. <code>flowroute</code>, <code>agriguard</code>,{" "}
              <code>terminal</code>, <code>skills</code>) to launch it.
            </p>
          </div>
          <label className="flex items-center gap-2 text-[13px]">
            <span className="font-[family-name:var(--font-pixel)]">Open:</span>
            <input
              ref={inputRef}
              type="text"
              className="field flex-1"
              value={cmd}
              onChange={(e) => {
                setCmd(e.target.value);
                setErr(null);
              }}
              placeholder="projects"
            />
          </label>
          {err ? (
            <p className="m-0 text-[12.5px] text-[var(--c-red)]" role="alert">
              {err}
            </p>
          ) : null}
          <div className="flex justify-end gap-2">
            <button type="submit" className="btn btn-primary btn-sm">
              OK
            </button>
            <button type="button" className="btn btn-sm" onClick={onClose}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
