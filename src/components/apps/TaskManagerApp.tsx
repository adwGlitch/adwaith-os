"use client";

import { useActiveId, useWm, useWmState } from "@/components/os/WindowManager";
import { PixelIcon } from "@/components/os/PixelIcon";

/** Deterministic simulated estimate so values never flicker wildly on every render. */
function simulatedCpu(id: string, active: boolean): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 97;
  return active ? 2 + (h % 9) : Number(((h % 14) / 10).toFixed(1));
}

function simulatedRamMb(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 17 + id.charCodeAt(i)) % 120;
  return 24 + h;
}

export function TaskManagerApp() {
  const state = useWmState();
  const activeId = useActiveId();
  const { focus, minimize, restore, close } = useWm();

  const wins = Object.values(state.windows).sort((a, b) => a.openedAt - b.openedAt);
  const minimizedCount = wins.filter((w) => w.minimized).length;

  return (
    <div className="flex h-full min-h-0 flex-col gap-3 p-3" style={{ background: "#0d1219", color: "#e5ecf5" }}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <strong className="text-[16px]">TASKMGR.exe</strong>
          <p className="m-0 text-[11.5px]" style={{ color: "#94a3b8" }}>
            CPU and memory figures are simulated browser estimates — not host OS telemetry.
          </p>
        </div>
        <div className="flex gap-2 text-[12px]">
          <span className="rounded px-2 py-1" style={{ background: "#141b25", border: "1px solid #263041" }}>
            Running: <strong>{wins.length}</strong>
          </span>
          <span className="rounded px-2 py-1" style={{ background: "#141b25", border: "1px solid #263041" }}>
            Minimized: <strong>{minimizedCount}</strong>
          </span>
        </div>
      </div>

      <div className="scroll-retro min-h-0 flex-1 overflow-y-auto rounded" style={{ background: "#0a0e14", border: "1px solid #1f2836" }}>
        {wins.length === 0 ? (
          <p className="p-3 text-[13px]" style={{ color: "#94a3b8" }}>No running windows.</p>
        ) : (
          <table className="w-full border-collapse text-left text-[12.5px]">
            <thead>
              <tr style={{ color: "#94a3b8", borderBottom: "1px solid #243041" }}>
                <th className="p-2 font-medium">Application</th>
                <th className="p-2 font-medium">State</th>
                <th className="p-2 font-medium">CPU (est.)</th>
                <th className="p-2 font-medium">RAM (est.)</th>
                <th className="p-2 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {wins.map((w) => {
                const isAct = activeId === w.id;
                return (
                  <tr key={w.id} style={{ borderBottom: "1px solid #18202c" }}>
                    <td className="flex items-center gap-2 p-2">
                      <PixelIcon name={w.icon} size={16} />
                      <span className="font-medium">{w.title}</span>
                    </td>
                    <td className="p-2" style={{ color: w.minimized ? "#94a3b8" : isAct ? "var(--os-accent, #4ade80)" : "#cbd5e1" }}>
                      {w.minimized ? "Minimized" : isAct ? "Active" : "Running"}
                    </td>
                    <td className="p-2" style={{ fontFamily: "var(--font-mono)" }}>
                      {simulatedCpu(w.id, isAct)}%
                    </td>
                    <td className="p-2" style={{ fontFamily: "var(--font-mono)" }}>
                      {simulatedRamMb(w.id)} MB
                    </td>
                    <td className="p-2 text-right">
                      <div className="inline-flex gap-1">
                        {w.minimized ? (
                          <button type="button" className="btn btn-sm" onClick={() => restore(w.id)}>Restore</button>
                        ) : (
                          <>
                            <button type="button" className="btn btn-sm" onClick={() => focus(w.id)}>Focus</button>
                            <button type="button" className="btn btn-sm" onClick={() => minimize(w.id)}>Min</button>
                          </>
                        )}
                        <button type="button" className="btn btn-sm" onClick={() => close(w.id)}>End</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
