import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(__dirname, "..");

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (/\.(ts|tsx|css)$/.test(entry.name)) out.push(full);
  }
  return out;
}

describe("Global typography tokens & regression guard", () => {
  it("defines all centralized font tokens in globals.css", () => {
    const css = fs.readFileSync(path.join(ROOT, "app", "globals.css"), "utf8");
    for (const tok of ["--font-body", "--font-heading", "--font-ui", "--font-mono", "--font-pixel"]) {
      expect(css).toContain(`${tok}:`);
    }
  });

  it("forbids hardcoded rogue font families in components", () => {
    const banned = /fontFamily:\s*["'](?:system-ui|Arial|Georgia|Times New Roman|Comic Sans|Verdana)/i;
    const files = walk(path.join(ROOT, "components"));
    const offenders: string[] = [];
    for (const f of files) {
      const content = fs.readFileSync(f, "utf8");
      if (banned.test(content)) offenders.push(path.relative(ROOT, f));
    }
    expect(offenders).toEqual([]);
  });
});
