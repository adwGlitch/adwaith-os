import { describe, expect, it } from "vitest";
import {
  buildBreadcrumbs,
  calculateFolderSize,
  isDescendant,
  listChildren,
  ROOT_ID,
  searchNodes,
  sortNodes,
  type VfsNode,
} from "./store";
import {
  buildWorkspaceNodes,
  V1_UPGRADABLE_CONTENT,
  WORKSPACE_FILES,
  WORKSPACE_FOLDERS,
  WORKSPACE_SEED_VERSION,
} from "./seed-workspace";

const SAMPLE: VfsNode[] = [
  { id: ROOT_ID, name: "/", parentId: null, kind: "folder", size: 0, createdAt: 1, updatedAt: 1 },
  { id: "d1", name: "Documents", parentId: ROOT_ID, kind: "folder", size: 0, createdAt: 1, updatedAt: 1 },
  { id: "d2", name: "Notes", parentId: "d1", kind: "folder", size: 0, createdAt: 1, updatedAt: 1 },
  { id: "f1", name: "zeta.txt", parentId: "d1", kind: "file", size: 120, createdAt: 1, updatedAt: 3 },
  { id: "f2", name: "alpha.md", parentId: "d2", kind: "file", size: 80, createdAt: 1, updatedAt: 2 },
];

describe("VFS pure helpers & personal workspace seed", () => {
  it("lists children, sorts folders first, and searches by name", () => {
    const kids = sortNodes(listChildren(SAMPLE, "d1"), "name", true);
    expect(kids.map((n) => n.name)).toEqual(["Notes", "zeta.txt"]);
    expect(searchNodes(SAMPLE, "ALPHA").map((n) => n.id)).toEqual(["f2"]);
  });

  it("detects descendants to prevent invalid folder moves", () => {
    expect(isDescendant(SAMPLE, "d1", "d1")).toBe(true);
    expect(isDescendant(SAMPLE, "d1", "d2")).toBe(true);
    expect(isDescendant(SAMPLE, "d1", "f2")).toBe(true);
    expect(isDescendant(SAMPLE, "d2", "d1")).toBe(false);
  });

  it("builds breadcrumbs and calculates recursive folder size", () => {
    expect(buildBreadcrumbs(SAMPLE, "d2").map((n) => n.id)).toEqual([ROOT_ID, "d1", "d2"]);
    expect(calculateFolderSize(SAMPLE, "d1")).toBe(200);
    expect(calculateFolderSize(SAMPLE, "d2")).toBe(80);
  });

  it("seeds valid, unique, non-empty workspace folders and Markdown files under /Documents", () => {
    const nodes = buildWorkspaceNodes(1000);
    const ids = new Set(nodes.map((n) => n.id));
    expect(ids.size).toBe(nodes.length);
    expect(WORKSPACE_FOLDERS).toHaveLength(15);
    expect(WORKSPACE_FILES.length).toBe(44);
    expect(WORKSPACE_SEED_VERSION).toBe(2);
    expect(Object.keys(V1_UPGRADABLE_CONTENT)).toEqual(["ws-f-02-cert", "ws-f-05-awards"]);

    const validParents = new Set(["dir-documents", ...WORKSPACE_FOLDERS.map((f) => f.id)]);
    for (const n of nodes) {
      expect(validParents.has(n.parentId!)).toBe(true);
      if (n.kind === "file") {
        expect(n.textContent && n.textContent.trim().length).toBeGreaterThan(40);
        expect(n.size).toBe(n.textContent!.length);
      }
    }
  });
});
