export type PowerPhase =
  | "POWERED_OFF"
  | "POWERING_ON"
  | "POST"
  | "KERNEL_LOADING"
  | "DESKTOP_STARTING"
  | "RUNNING"
  | "SHUTTING_DOWN";

export type PowerAction =
  | { type: "POWER_PRESS" }
  | { type: "POWER_EFFECT_DONE" }
  | { type: "POST_DONE" }
  | { type: "KERNEL_DONE" }
  | { type: "STARTUP_DONE" }
  | { type: "SKIP_BOOT" }
  | { type: "BEGIN_SHUTDOWN" }
  | { type: "FINISH_SHUTDOWN" }
  | { type: "RESTART" }
  | { type: "SHUTDOWN" }
  | { type: "HYDRATE_RUNNING" };

export const INITIAL_POWER_PHASE: PowerPhase = "POWERED_OFF";

const BOOTING_PHASES = new Set<PowerPhase>([
  "POWERING_ON",
  "POST",
  "KERNEL_LOADING",
  "DESKTOP_STARTING",
]);

export const isBootingPhase = (phase: PowerPhase): boolean =>
  BOOTING_PHASES.has(phase);

/**
 * Pure state machine managing the ADWAITH.OS hardware/power lifecycle:
 * POWERED_OFF -> POWERING_ON -> POST -> KERNEL_LOADING -> DESKTOP_STARTING -> RUNNING
 * SHUTDOWN and RESTART transition from RUNNING back to POWERED_OFF.
 */
export function powerReducer(phase: PowerPhase, action: PowerAction): PowerPhase {
  switch (action.type) {
    case "POWER_PRESS":
      return phase === "POWERED_OFF" ? "POWERING_ON" : phase;

    case "POWER_EFFECT_DONE":
      return phase === "POWERING_ON" ? "POST" : phase;

    case "POST_DONE":
      return phase === "POST" ? "KERNEL_LOADING" : phase;

    case "KERNEL_DONE":
      return phase === "KERNEL_LOADING" ? "DESKTOP_STARTING" : phase;

    case "STARTUP_DONE":
      return phase === "DESKTOP_STARTING" ? "RUNNING" : phase;

    case "SKIP_BOOT":
      return isBootingPhase(phase) ? "RUNNING" : phase;

    case "BEGIN_SHUTDOWN":
      return phase === "RUNNING" ? "SHUTTING_DOWN" : phase;

    case "FINISH_SHUTDOWN":
      return phase === "SHUTTING_DOWN" ? "POWERED_OFF" : phase;

    case "RESTART":
    case "SHUTDOWN":
      return phase === "RUNNING" || phase === "SHUTTING_DOWN" ? "POWERED_OFF" : phase;

    case "HYDRATE_RUNNING":
      return phase === "POWERED_OFF" ? "RUNNING" : phase;

    default:
      return phase;
  }
}
