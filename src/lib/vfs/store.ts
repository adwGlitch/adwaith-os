"use client";

import { idbDelete, idbGet, idbGetAll, idbPut, STORES } from "@/lib/storage/idb";
import { buildWorkspaceNodes, V1_UPGRADABLE_CONTENT } from "./seed-workspace";

export type VfsKind = "folder" | "file";

export interface VfsNode {
  id: string;
  name: string;
  parentId: string | null;
  kind: VfsKind;
  mimeType?: string;
  size: number;
  createdAt: number;
  updatedAt: number;
  textContent?: string;
  blob?: Blob;
  favorite?: boolean;
}

export type VfsSortKey = "name" | "updatedAt" | "kind" | "size";

export const ROOT_ID = "vfs-root";

const INITIAL_DIRS: Array<{ id: string; name: string }> = [
  { id: "dir-desktop", name: "Desktop" },
  { id: "dir-documents", name: "Documents" },
  { id: "dir-downloads", name: "Downloads" },
  { id: "dir-pictures", name: "Pictures" },
  { id: "dir-projects", name: "Projects" },
  { id: "dir-games", name: "Games" },
];

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
export const subscribeVfs = (cb: () => void): (() => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

function uid(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

/** Ensures default top-level folders exist without overwriting user data. */
export async function ensureVfsInitialized(): Promise<void> {
  const existing = await idbGetAll<VfsNode>(STORES.vfs);
  const byId = new Set(existing.map((n) => n.id));
  const now = Date.now();

  if (!byId.has(ROOT_ID)) {
    await idbPut<VfsNode>(STORES.vfs, {
      id: ROOT_ID,
      name: "/",
      parentId: null,
      kind: "folder",
      size: 0,
      createdAt: now,
      updatedAt: now,
    });
  }

  for (const d of INITIAL_DIRS) {
    if (!byId.has(d.id)) {
      await idbPut<VfsNode>(STORES.vfs, {
        id: d.id,
        name: d.name,
        parentId: ROOT_ID,
        kind: "folder",
        size: 0,
        createdAt: now,
        updatedAt: now,
      });
    }
  }

  if (!byId.has("file-readme")) {
    const welcome = [
      "# ADWAITH.OS Virtual Filesystem",
      "",
      "All files and folders live locally inside your browser's IndexedDB (`adwaithos-db`).",
      "No data leaves your device.",
      "",
      "- Create folders and Markdown/text notes",
      "- Import local images, PDFs, or text files",
      "- Right-click any item for rename, copy, move, or delete",
    ].join("\n");
    await idbPut<VfsNode>(STORES.vfs, {
      id: "file-readme",
      name: "README.md",
      parentId: "dir-documents",
      kind: "file",
      mimeType: "text/markdown",
      size: welcome.length,
      createdAt: now,
      updatedAt: now,
      textContent: welcome,
    });
  }

  const byIdMap = new Map(existing.map((n) => [n.id, n]));
  for (const node of buildWorkspaceNodes(now)) {
    const prev = byIdMap.get(node.id);
    if (!prev) {
      await idbPut<VfsNode>(STORES.vfs, node);
    } else {
      const legacyContent = V1_UPGRADABLE_CONTENT[node.id];
      if (legacyContent !== undefined && prev.textContent === legacyContent) {
        await idbPut<VfsNode>(STORES.vfs, {
          ...prev,
          textContent: node.textContent,
          size: node.size,
          updatedAt: now,
        });
      }
    }
  }
}

export async function listAllNodes(): Promise<VfsNode[]> {
  await ensureVfsInitialized();
  return idbGetAll<VfsNode>(STORES.vfs);
}

export async function getNode(id: string): Promise<VfsNode | null> {
  return idbGet<VfsNode>(STORES.vfs, id);
}

export function listChildren(nodes: VfsNode[], parentId: string): VfsNode[] {
  return nodes.filter((n) => n.parentId === parentId);
}

export function sortNodes(nodes: VfsNode[], key: VfsSortKey = "name", asc = true): VfsNode[] {
  const dir = asc ? 1 : -1;
  return [...nodes].sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === "folder" ? -1 : 1;
    if (key === "name") return a.name.localeCompare(b.name) * dir;
    if (key === "size") return (a.size - b.size) * dir;
    if (key === "updatedAt") return (a.updatedAt - b.updatedAt) * dir;
    return (a.mimeType ?? a.kind).localeCompare(b.mimeType ?? b.kind) * dir;
  });
}

export function searchNodes(nodes: VfsNode[], query: string): VfsNode[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return nodes.filter((n) => n.id !== ROOT_ID && n.name.toLowerCase().includes(q));
}

export function isDescendant(nodes: VfsNode[], ancestorId: string, candidateId: string): boolean {
  if (ancestorId === candidateId) return true;
  const map = new Map(nodes.map((n) => [n.id, n]));
  let cur: VfsNode | undefined = map.get(candidateId);
  const visited = new Set<string>();
  while (cur && cur.parentId) {
    if (visited.has(cur.id)) return false;
    visited.add(cur.id);
    if (cur.parentId === ancestorId) return true;
    cur = map.get(cur.parentId);
  }
  return false;
}

export function buildBreadcrumbs(nodes: VfsNode[], folderId: string): VfsNode[] {
  const map = new Map(nodes.map((n) => [n.id, n]));
  const chain: VfsNode[] = [];
  let cur = map.get(folderId);
  const seen = new Set<string>();
  while (cur && !seen.has(cur.id)) {
    seen.add(cur.id);
    chain.unshift(cur);
    cur = cur.parentId ? map.get(cur.parentId) : undefined;
  }
  return chain;
}

export function calculateFolderSize(nodes: VfsNode[], folderId: string): number {
  let total = 0;
  const stack = [folderId];
  const seen = new Set<string>();
  while (stack.length > 0) {
    const id = stack.pop()!;
    if (seen.has(id)) continue;
    seen.add(id);
    for (const n of nodes) {
      if (n.parentId === id) {
        if (n.kind === "folder") stack.push(n.id);
        else total += n.size || 0;
      }
    }
  }
  return total;
}

function assertUniqueName(nodes: VfsNode[], parentId: string, name: string, excludeId?: string) {
  const clean = name.trim();
  if (!clean) throw new Error("Name cannot be empty.");
  if (/[\\/]/.test(clean)) throw new Error("Name cannot contain slash characters.");
  const dup = nodes.some(
    (n) => n.parentId === parentId && n.id !== excludeId && n.name.toLowerCase() === clean.toLowerCase(),
  );
  if (dup) throw new Error(`An item named "${clean}" already exists in this folder.`);
}

export async function createFolder(parentId: string, name: string): Promise<VfsNode> {
  const nodes = await listAllNodes();
  const parent = nodes.find((n) => n.id === parentId && n.kind === "folder");
  if (!parent) throw new Error("Destination folder does not exist.");
  assertUniqueName(nodes, parentId, name);
  const now = Date.now();
  const node: VfsNode = {
    id: uid("dir"),
    name: name.trim(),
    parentId,
    kind: "folder",
    size: 0,
    createdAt: now,
    updatedAt: now,
  };
  await idbPut(STORES.vfs, node);
  emit();
  return node;
}

export async function createFile(
  parentId: string,
  name: string,
  textContent = "",
  mimeType = "text/plain",
): Promise<VfsNode> {
  const nodes = await listAllNodes();
  const parent = nodes.find((n) => n.id === parentId && n.kind === "folder");
  if (!parent) throw new Error("Destination folder does not exist.");
  assertUniqueName(nodes, parentId, name);
  const now = Date.now();
  const node: VfsNode = {
    id: uid("file"),
    name: name.trim(),
    parentId,
    kind: "file",
    mimeType,
    size: textContent.length,
    createdAt: now,
    updatedAt: now,
    textContent,
  };
  await idbPut(STORES.vfs, node);
  emit();
  return node;
}

export async function importBrowserFile(parentId: string, file: File): Promise<VfsNode> {
  const nodes = await listAllNodes();
  const parent = nodes.find((n) => n.id === parentId && n.kind === "folder");
  if (!parent) throw new Error("Destination folder does not exist.");
  if (file.size > 10 * 1024 * 1024) {
    throw new Error(`File "${file.name}" exceeds the 10 MB import limit.`);
  }
  let name = file.name.trim() || "imported-file";
  if (nodes.some((n) => n.parentId === parentId && n.name.toLowerCase() === name.toLowerCase())) {
    name = `${name} (${Date.now().toString().slice(-4)})`;
  }
  const isText = file.type.startsWith("text/") || /\.(md|txt|json|csv|js|ts|py)$/i.test(file.name);
  const textContent = isText ? await file.text() : undefined;
  const now = Date.now();
  const node: VfsNode = {
    id: uid("file"),
    name,
    parentId,
    kind: "file",
    mimeType: file.type || (isText ? "text/plain" : "application/octet-stream"),
    size: file.size,
    createdAt: now,
    updatedAt: now,
    textContent,
    blob: isText ? undefined : file,
  };
  await idbPut(STORES.vfs, node);
  emit();
  return node;
}

export async function updateFileContent(id: string, textContent: string): Promise<VfsNode> {
  const node = await getNode(id);
  if (!node || node.kind !== "file") throw new Error("File not found.");
  const next: VfsNode = { ...node, textContent, size: textContent.length, updatedAt: Date.now() };
  await idbPut(STORES.vfs, next);
  emit();
  return next;
}

export async function renameNode(id: string, newName: string): Promise<VfsNode> {
  if (id === ROOT_ID) throw new Error("Cannot rename root directory.");
  const nodes = await listAllNodes();
  const node = nodes.find((n) => n.id === id);
  if (!node || node.parentId === null) throw new Error("Item not found.");
  assertUniqueName(nodes, node.parentId, newName, id);
  const next: VfsNode = { ...node, name: newName.trim(), updatedAt: Date.now() };
  await idbPut(STORES.vfs, next);
  emit();
  return next;
}

export async function moveNode(id: string, targetFolderId: string): Promise<VfsNode> {
  if (id === ROOT_ID) throw new Error("Cannot move root directory.");
  const nodes = await listAllNodes();
  const node = nodes.find((n) => n.id === id);
  const target = nodes.find((n) => n.id === targetFolderId && n.kind === "folder");
  if (!node) throw new Error("Item not found.");
  if (!target) throw new Error("Destination folder not found.");
  if (node.kind === "folder" && isDescendant(nodes, node.id, targetFolderId)) {
    throw new Error("Cannot move a folder into itself or one of its subfolders.");
  }
  assertUniqueName(nodes, targetFolderId, node.name, node.id);
  const next: VfsNode = { ...node, parentId: targetFolderId, updatedAt: Date.now() };
  await idbPut(STORES.vfs, next);
  emit();
  return next;
}

export async function copyNode(id: string, targetFolderId: string): Promise<VfsNode> {
  const nodes = await listAllNodes();
  const node = nodes.find((n) => n.id === id);
  if (!node) throw new Error("Item not found.");
  if (node.kind === "folder") throw new Error("Copying entire folders is not yet supported.");
  let name = node.name;
  if (nodes.some((n) => n.parentId === targetFolderId && n.name.toLowerCase() === name.toLowerCase())) {
    name = `Copy of ${name}`;
  }
  const now = Date.now();
  const copy: VfsNode = {
    ...node,
    id: uid("file"),
    name,
    parentId: targetFolderId,
    createdAt: now,
    updatedAt: now,
  };
  await idbPut(STORES.vfs, copy);
  emit();
  return copy;
}

export async function deleteNode(id: string): Promise<number> {
  if (id === ROOT_ID) throw new Error("Cannot delete root directory.");
  const nodes = await listAllNodes();
  const target = nodes.find((n) => n.id === id);
  if (!target) return 0;

  const toDelete: string[] = [];
  const stack = [id];
  const seen = new Set<string>();
  while (stack.length > 0) {
    const cur = stack.pop()!;
    if (seen.has(cur)) continue;
    seen.add(cur);
    toDelete.push(cur);
    for (const n of nodes) {
      if (n.parentId === cur) stack.push(n.id);
    }
  }

  for (const key of toDelete) {
    await idbDelete(STORES.vfs, key);
  }
  emit();
  return toDelete.length;
}
