import { describe, expect, it } from "vitest";
import { BACKUP_FORMAT, BACKUP_VERSION, validateBackupJson } from "./backup";
import { isValidWindowEntry } from "@/lib/session/store";
import { powerReducer } from "@/lib/power/state-machine";

describe("M5 backup validation, session safety & SHUTTING_DOWN", () => {
  it("validates a well-formed ADWAITH.OS backup envelope", () => {
    const raw = JSON.stringify({
      format: BACKUP_FORMAT,
      version: BACKUP_VERSION,
      exportedAt: "2026-12-27T00:00:00.000Z",
      buildCommit: "test",
      categories: ["settings", "notes"],
      notes: [{ id: "n1", title: "Hi", content: "Body" }],
    });
    const res = validateBackupJson(raw);
    expect(res.valid).toBe(true);
    expect(res.errors).toEqual([]);
    expect(res.counts.notes).toBe(1);
  });

  it("rejects corrupted JSON, wrong format, and unsupported backup versions", () => {
    expect(validateBackupJson("{not json").valid).toBe(false);
    expect(validateBackupJson(JSON.stringify({ format: "other", version: 1, categories: [] })).valid).toBe(false);
    expect(validateBackupJson(JSON.stringify({ format: BACKUP_FORMAT, version: 99, categories: [] })).valid).toBe(false);
  });

  it("validates restored session windows and rejects hidden or broken app ids", () => {
    expect(
      isValidWindowEntry({
        id: "projects",
        appId: "projects",
        title: "PROJECTS.exe",
        icon: "folder",
        rect: { x: 40, y: 40, w: 800, h: 600 },
        minimized: false,
        maximized: false,
      }),
    ).toBe(true);

    expect(
      isValidWindowEntry({
        id: "hidden",
        appId: "hidden",
        title: "Secret",
        icon: "lock",
        rect: { x: 0, y: 0, w: 500, h: 400 },
        minimized: false,
        maximized: false,
      }),
    ).toBe(false);

    expect(
      isValidWindowEntry({
        id: "nonexistent",
        appId: "nonexistent",
        title: "Nope",
        icon: "folder",
        rect: { x: 0, y: 0, w: 500, h: 400 },
        minimized: false,
        maximized: false,
      }),
    ).toBe(false);
  });

  it("supports deterministic SHUTTING_DOWN transition before POWERED_OFF", () => {
    expect(powerReducer("RUNNING", { type: "BEGIN_SHUTDOWN" })).toBe("SHUTTING_DOWN");
    expect(powerReducer("SHUTTING_DOWN", { type: "FINISH_SHUTDOWN" })).toBe("POWERED_OFF");
    expect(powerReducer("POWERED_OFF", { type: "BEGIN_SHUTDOWN" })).toBe("POWERED_OFF");
  });

  it("rejects duplicate IDs and corrupted Base64 wallpaper payloads", () => {
    const dupNotes = JSON.stringify({
      format: BACKUP_FORMAT,
      version: BACKUP_VERSION,
      categories: ["notes"],
      notes: [
        { id: "dup", title: "A", content: "" },
        { id: "dup", title: "B", content: "" },
      ],
    });
    expect(validateBackupJson(dupNotes).valid).toBe(false);
    expect(validateBackupJson(dupNotes).errors[0]).toMatch(/Duplicate/);

    const badWp = JSON.stringify({
      format: BACKUP_FORMAT,
      version: BACKUP_VERSION,
      categories: ["wallpapers"],
      wallpapers: [{ id: "wp1", name: "Bad", category: "Custom", mimeType: "image/png", size: 4, createdAt: 1, base64: "%%%NOT_B64%%%" }],
    });
    expect(validateBackupJson(badWp).valid).toBe(false);
    expect(validateBackupJson(badWp).errors[0]).toMatch(/Base64/);
  });
});
