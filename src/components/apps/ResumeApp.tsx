"use client";

import { resume } from "@/data/resume";
import { PixelIcon } from "@/components/os/PixelIcon";
import { ResumeView } from "./ResumeView";

export function ResumeApp() {
  const triggerPrint = () => {
    const win = window.open("/resume/print", "_blank", "noopener");
    if (win) {
      win.addEventListener("load", () => {
        try {
          win.print();
        } catch {
          /* user can print manually from the opened page */
        }
      });
    } else {
      window.print();
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex flex-wrap items-center gap-2 bg-[var(--c-face)] px-2 py-1.5">
        {resume.pdfPath ? (
          <>
            <a className="btn btn-primary btn-sm" href={resume.pdfPath} download>
              <PixelIcon name="disk" size={14} /> Download PDF
            </a>
            <a className="btn btn-sm" href={resume.pdfPath} target="_blank" rel="noopener noreferrer">
              <PixelIcon name="external" size={14} /> Open PDF<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </>
        ) : (
          <button type="button" className="btn btn-primary btn-sm" onClick={triggerPrint}>
            <PixelIcon name="doc" size={14} /> Print / Save as PDF
          </button>
        )}
        <a className="btn btn-sm" href="/resume/print" target="_blank" rel="noopener noreferrer">
          Print view<span className="sr-only"> (opens in a new tab)</span>
        </a>
        <span className="text-[12px] text-[var(--c-ink-2)]">
          {resume.pdfPath
            ? "Verified PDF configured."
            : "PDF download activates when a verified PDF file is configured; Print / Save as PDF is ready."}
        </span>
      </div>
      <div className="pane" style={{ flex: 1, background: "#5c6875" }} role="region" aria-label="Résumé preview" tabIndex={0}>
        <div className="mx-auto my-3 max-w-[760px]" style={{ boxShadow: "4px 5px 0 rgba(0,0,0,.35)" }}>
          <ResumeView />
        </div>
      </div>
    </div>
  );
}
