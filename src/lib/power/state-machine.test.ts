import { describe, expect, it } from "vitest";
import {
  INITIAL_POWER_PHASE,
  isBootingPhase,
  powerReducer,
  type PowerPhase,
} from "./state-machine";

describe("ADWAITH.OS power state machine", () => {
  it("starts in POWERED_OFF and never auto-boots", () => {
    expect(INITIAL_POWER_PHASE).toBe("POWERED_OFF");
    expect(powerReducer("POWERED_OFF", { type: "POST_DONE" })).toBe("POWERED_OFF");
    expect(powerReducer("POWERED_OFF", { type: "SKIP_BOOT" })).toBe("POWERED_OFF");
  });

  it("walks sequentially through the complete power-on lifecycle", () => {
    let phase: PowerPhase = INITIAL_POWER_PHASE;
    phase = powerReducer(phase, { type: "POWER_PRESS" });
    expect(phase).toBe("POWERING_ON");
    expect(isBootingPhase(phase)).toBe(true);

    phase = powerReducer(phase, { type: "POWER_EFFECT_DONE" });
    expect(phase).toBe("POST");

    phase = powerReducer(phase, { type: "POST_DONE" });
    expect(phase).toBe("KERNEL_LOADING");

    phase = powerReducer(phase, { type: "KERNEL_DONE" });
    expect(phase).toBe("DESKTOP_STARTING");

    phase = powerReducer(phase, { type: "STARTUP_DONE" });
    expect(phase).toBe("RUNNING");
    expect(isBootingPhase(phase)).toBe(false);
  });

  it("allows skipping only after power-on has started", () => {
    expect(powerReducer("POWERED_OFF", { type: "SKIP_BOOT" })).toBe("POWERED_OFF");
    expect(powerReducer("POST", { type: "SKIP_BOOT" })).toBe("RUNNING");
    expect(powerReducer("KERNEL_LOADING", { type: "SKIP_BOOT" })).toBe("RUNNING");
  });

  it("transitions from RUNNING back to POWERED_OFF on SHUTDOWN and RESTART", () => {
    expect(powerReducer("RUNNING", { type: "SHUTDOWN" })).toBe("POWERED_OFF");
    expect(powerReducer("RUNNING", { type: "RESTART" })).toBe("POWERED_OFF");
  });

  it("hydrates RUNNING during same-session navigation without disrupting active boot", () => {
    expect(powerReducer("POWERED_OFF", { type: "HYDRATE_RUNNING" })).toBe("RUNNING");
    expect(powerReducer("POST", { type: "HYDRATE_RUNNING" })).toBe("POST");
  });
});
