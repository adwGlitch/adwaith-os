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

const SAMPLE: VfsNode[] = [
  { id: ROOT_ID, name: "/", parentId: null, kind: "folder", size: 0, createdAt: 1, updatedAt: 1 },
  { id: "d1", name: "Documents", parentId: ROOT_ID, kind: "folder", size: 0, createdAt: 1, updatedAt: 1 },
  { id: "d2", name: "Notes", parentId: "d1", kind: "folder", size: 0, createdAt: 1, updatedAt: 1 },
  { id: "f1", name: "zeta.txt", parentId: "d1", kind: "file", size: 120, createdAt: 1, updatedAt: 3 },
  { id: "f2", name: "alpha.md", parentId: "d2", kind: "file", size: 80, createdAt: 1, updatedAt: 2 },
];

describe("VFS pure helpers", () => {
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
});
