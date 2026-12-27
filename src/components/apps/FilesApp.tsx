"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  buildBreadcrumbs,
  calculateFolderSize,
  copyNode,
  createFile,
  createFolder,
  deleteNode,
  importBrowserFile,
  listAllNodes,
  listChildren,
  moveNode,
  renameNode,
  ROOT_ID,
  searchNodes,
  sortNodes,
  subscribeVfs,
  updateFileContent,
  type VfsNode,
  type VfsSortKey,
} from "@/lib/vfs/store";
import { useDialog } from "@/components/os/DialogHost";
import { PixelIcon } from "@/components/os/PixelIcon";
import { playSound } from "@/lib/sound";

function fmtSize(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

export function FilesApp() {
  const showDialog = useDialog();
  const [nodes, setNodes] = useState<VfsNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentId, setCurrentId] = useState<string>("dir-documents");
  const [history, setHistory] = useState<string[]>(["dir-documents"]);
  const [histIdx, setHistIdx] = useState(0);
  const [view, setView] = useState<"grid" | "list">("list");
  const [sortKey, setSortKey] = useState<VfsSortKey>("name");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [clipboard, setClipboard] = useState<{ id: string; mode: "copy" | "cut" } | null>(null);
  const [previewNode, setPreviewNode] = useState<VfsNode | null>(null);
  const [previewText, setPreviewText] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const reload = useCallback(async () => {
    try {
      const all = await listAllNodes();
      setNodes(all);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load virtual filesystem.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => void reload(), 0);
    const unsub = subscribeVfs(() => void reload());
    return () => {
      window.clearTimeout(t);
      unsub();
    };
  }, [reload]);

  useEffect(() => {
    if (!previewNode?.blob) {
      const t = window.setTimeout(() => setPreviewUrl(null), 0);
      return () => window.clearTimeout(t);
    }
    const url = URL.createObjectURL(previewNode.blob);
    const t = window.setTimeout(() => setPreviewUrl(url), 0);
    return () => {
      window.clearTimeout(t);
      URL.revokeObjectURL(url);
    };
  }, [previewNode]);

  const navigate = (folderId: string) => {
    setCurrentId(folderId);
    setSelectedId(null);
    setPreviewNode(null);
    setQuery("");
    const nextHist = history.slice(0, histIdx + 1);
    nextHist.push(folderId);
    setHistory(nextHist);
    setHistIdx(nextHist.length - 1);
  };

  const goBack = () => {
    if (histIdx <= 0) return;
    const i = histIdx - 1;
    setHistIdx(i);
    setCurrentId(history[i]);
    setPreviewNode(null);
  };

  const goForward = () => {
    if (histIdx >= history.length - 1) return;
    const i = histIdx + 1;
    setHistIdx(i);
    setCurrentId(history[i]);
    setPreviewNode(null);
  };

  const rootDirs = useMemo(() => sortNodes(listChildren(nodes, ROOT_ID), "name", true), [nodes]);
  const breadcrumbs = useMemo(() => buildBreadcrumbs(nodes, currentId), [nodes, currentId]);
  const items = useMemo(() => {
    const list = query.trim() ? searchNodes(nodes, query) : listChildren(nodes, currentId);
    return sortNodes(list, sortKey, true);
  }, [currentId, nodes, query, sortKey]);

  const openItem = (n: VfsNode) => {
    if (n.kind === "folder") {
      navigate(n.id);
      return;
    }
    setPreviewNode(n);
    setPreviewText(n.textContent ?? "");
  };

  const handleNewFolder = async () => {
    const name = window.prompt("New folder name:", "New Folder");
    if (!name) return;
    try {
      await createFolder(currentId, name);
      playSound("open");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create folder.");
    }
  };

  const handleNewFile = async () => {
    const name = window.prompt("New text file name:", "note.txt");
    if (!name) return;
    try {
      const f = await createFile(currentId, name, "", name.endsWith(".md") ? "text/markdown" : "text/plain");
      openItem(f);
      playSound("open");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create file.");
    }
  };

  const handleRename = async (n: VfsNode) => {
    const next = window.prompt("Rename item:", n.name);
    if (!next || next === n.name) return;
    try {
      await renameNode(n.id, next);
      playSound("click");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not rename item.");
    }
  };

  const handleDelete = (n: VfsNode) => {
    showDialog({
      title: "Delete Item",
      icon: "bin",
      heading: `Delete "${n.name}"?`,
      message: n.kind === "folder" ? "This permanently removes the folder and all items inside it from IndexedDB." : "This permanently removes the file from IndexedDB.",
      buttons: [
        {
          label: "Delete",
          primary: true,
          onClick: () => {
            void deleteNode(n.id).then(() => {
              if (previewNode?.id === n.id) setPreviewNode(null);
              if (selectedId === n.id) setSelectedId(null);
              playSound("close");
            });
          },
        },
        { label: "Cancel" },
      ],
    });
  };

  const handlePaste = async () => {
    if (!clipboard) return;
    try {
      if (clipboard.mode === "copy") await copyNode(clipboard.id, currentId);
      else await moveNode(clipboard.id, currentId);
      if (clipboard.mode === "cut") setClipboard(null);
      playSound("click");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Paste failed.");
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    for (const f of files) {
      try {
        await importBrowserFile(currentId, f);
      } catch (err) {
        setError(err instanceof Error ? err.message : `Failed to import ${f.name}`);
      }
    }
  };

  const handleSaveText = async () => {
    if (!previewNode) return;
    try {
      const updated = await updateFileContent(previewNode.id, previewText);
      setPreviewNode(updated);
      playSound("notify");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save file.");
    }
  };

  const handleDownload = (n: VfsNode) => {
    const blob = n.blob ?? new Blob([n.textContent ?? ""], { type: n.mimeType || "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = n.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const selectedNode = items.find((x) => x.id === selectedId) ?? null;

  return (
    <div
      className="flex h-full min-h-0 flex-col"
      style={{ background: "#0d1219", color: "#e5ecf5", fontFamily: "var(--font-body)" }}
    >
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1.5 p-2" style={{ background: "#0a0e14", borderBottom: "1px solid #1f2836" }}>
        <button type="button" className="btn btn-sm" disabled={histIdx <= 0} onClick={goBack} aria-label="Back">←</button>
        <button type="button" className="btn btn-sm" disabled={histIdx >= history.length - 1} onClick={goForward} aria-label="Forward">→</button>
        <button type="button" className="btn btn-sm" onClick={() => navigate(ROOT_ID)} aria-label="Root">↑</button>
        <button type="button" className="btn btn-sm" onClick={() => void handleNewFolder()}>+ Folder</button>
        <button type="button" className="btn btn-sm" onClick={() => void handleNewFile()}>+ File</button>
        <input ref={fileInputRef} type="file" multiple hidden onChange={handleImport} />
        <button type="button" className="btn btn-sm" onClick={() => fileInputRef.current?.click()}>Import</button>
        {clipboard && (
          <button type="button" className="btn btn-sm btn-primary" onClick={() => void handlePaste()}>
            Paste
          </button>
        )}
        <select
          aria-label="Sort files"
          value={sortKey}
          onChange={(e) => setSortKey(e.target.value as VfsSortKey)}
          className="rounded px-2 py-1 text-[12px]"
          style={{ background: "#141b25", color: "#eef2f8", border: "1px solid #2c384b" }}
        >
          <option value="name">Sort: Name</option>
          <option value="updatedAt">Sort: Modified</option>
          <option value="kind">Sort: Type</option>
          <option value="size">Sort: Size</option>
        </select>
        <button type="button" className="btn btn-sm" onClick={() => setView((v) => (v === "list" ? "grid" : "list"))}>
          {view === "list" ? "Grid" : "List"}
        </button>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search files…"
          aria-label="Search virtual filesystem"
          className="w-full rounded px-2 py-1 text-[12px] sm:ml-auto sm:w-[160px]"
          style={{ background: "#141b25", color: "#eef2f8", border: "1px solid #2c384b" }}
        />
      </div>

      {/* Breadcrumbs */}
      <div className="flex items-center gap-1 px-3 py-1.5 text-[12px]" style={{ background: "#10161f", borderBottom: "1px solid #1f2836", color: "#94a3b8" }}>
        {breadcrumbs.map((b, i) => (
          <span key={b.id} className="flex items-center gap-1">
            {i > 0 && <span>/</span>}
            <button type="button" className="hover:underline" style={{ color: i === breadcrumbs.length - 1 ? "var(--os-accent, #4ade80)" : "#cbd5e1" }} onClick={() => navigate(b.id)}>
              {b.id === ROOT_ID ? "ADWAITH.OS" : b.name}
            </button>
          </span>
        ))}
      </div>

      {error && (
        <div role="alert" className="px-3 py-1.5 text-[12px]" style={{ background: "#3b1719", color: "#fecaca" }}>
          {error}
        </div>
      )}

      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        {/* Sidebar */}
        <aside className="flex shrink-0 gap-1 overflow-x-auto p-2 md:w-[168px] md:flex-col" style={{ background: "#0a0e14", borderRight: "1px solid #1f2836" }}>
          {rootDirs.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => navigate(d.id)}
              className="flex items-center gap-2 rounded px-2 py-1.5 text-left text-[12.5px]"
              style={{
                background: currentId === d.id ? "rgba(74, 222, 128, 0.14)" : "transparent",
                color: currentId === d.id ? "var(--os-accent, #4ade80)" : "#cbd5e1",
              }}
            >
              <PixelIcon name="folder" size={16} />
              <span className="truncate">{d.name}</span>
            </button>
          ))}
        </aside>

        {/* Directory List / Grid */}
        <main className="scroll-retro min-h-0 flex-1 overflow-y-auto p-3">
          {loading ? (
            <p className="text-[13px]" style={{ color: "#94a3b8" }}>Loading virtual filesystem…</p>
          ) : items.length === 0 ? (
            <p className="text-[13px]" style={{ color: "#94a3b8" }}>This folder is empty. Create a folder/file or import one.</p>
          ) : view === "grid" ? (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {items.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setSelectedId(n.id)}
                  onDoubleClick={() => openItem(n)}
                  className="flex flex-col items-center gap-1 rounded p-3 text-center"
                  style={{
                    background: selectedId === n.id ? "rgba(74, 222, 128, 0.16)" : "#131a24",
                    border: selectedId === n.id ? "1px solid var(--os-accent, #4ade80)" : "1px solid #243041",
                    color: "#eef2f8",
                  }}
                >
                  <PixelIcon name={n.kind === "folder" ? "folder" : "doc"} size={30} />
                  <span className="w-full truncate text-[12px]">{n.name}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-[12.5px]">
              <thead>
                <tr style={{ color: "#94a3b8", borderBottom: "1px solid #243041" }}>
                  <th className="py-1.5 font-medium">Name</th>
                  <th className="py-1.5 font-medium">Type</th>
                  <th className="py-1.5 font-medium">Size</th>
                </tr>
              </thead>
              <tbody>
                {items.map((n) => (
                  <tr
                    key={n.id}
                    onClick={() => setSelectedId(n.id)}
                    onDoubleClick={() => openItem(n)}
                    style={{
                      background: selectedId === n.id ? "rgba(74, 222, 128, 0.12)" : "transparent",
                      borderBottom: "1px solid #18202c",
                      cursor: "pointer",
                    }}
                  >
                    <td className="flex items-center gap-2 py-1.5">
                      <PixelIcon name={n.kind === "folder" ? "folder" : "doc"} size={16} />
                      <span>{n.name}</span>
                    </td>
                    <td className="py-1.5" style={{ color: "#94a3b8" }}>{n.kind === "folder" ? "Folder" : n.mimeType || "File"}</td>
                    <td className="py-1.5" style={{ color: "#94a3b8" }}>
                      {fmtSize(n.kind === "folder" ? calculateFolderSize(nodes, n.id) : n.size)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          )}

          {selectedNode && (
            <div className="mt-3 flex flex-wrap gap-1.5 pt-2" style={{ borderTop: "1px solid #1f2836" }}>
              <button type="button" className="btn btn-sm" onClick={() => openItem(selectedNode)}>Open</button>
              <button type="button" className="btn btn-sm" onClick={() => void handleRename(selectedNode)}>Rename</button>
              {selectedNode.kind === "file" && (
                <>
                  <button type="button" className="btn btn-sm" onClick={() => setClipboard({ id: selectedNode.id, mode: "copy" })}>Copy</button>
                  <button type="button" className="btn btn-sm" onClick={() => handleDownload(selectedNode)}>Download</button>
                </>
              )}
              <button type="button" className="btn btn-sm" onClick={() => setClipboard({ id: selectedNode.id, mode: "cut" })}>Cut</button>
              <button type="button" className="btn btn-sm" onClick={() => handleDelete(selectedNode)}>Delete</button>
            </div>
          )}
        </main>

        {/* Preview Pane */}
        {previewNode && (
          <aside className="flex shrink-0 flex-col gap-2 p-3 md:w-[270px]" style={{ background: "#0a0e14", borderLeft: "1px solid #1f2836" }}>
            <div className="flex items-center justify-between gap-2">
              <strong className="truncate text-[13px]">{previewNode.name}</strong>
              <button type="button" className="btn btn-sm" onClick={() => setPreviewNode(null)}>Close</button>
            </div>
            {previewNode.mimeType?.startsWith("image/") && previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={previewUrl} alt={previewNode.name} className="max-h-48 w-full rounded object-contain" />
            ) : previewNode.textContent !== undefined ? (
              <>
                <textarea
                  value={previewText}
                  onChange={(e) => setPreviewText(e.target.value)}
                  className="min-h-[160px] flex-1 rounded p-2 text-[12px]"
                  style={{ background: "#141b25", color: "#eef2f8", border: "1px solid #2c384b", fontFamily: "var(--font-mono)" }}
                />
                <button type="button" className="btn btn-sm btn-primary" onClick={() => void handleSaveText()}>Save</button>
              </>
            ) : (
              <div className="text-[12px]" style={{ color: "#94a3b8" }}>
                <p>Type: {previewNode.mimeType || "Binary file"}</p>
                <p>Size: {fmtSize(previewNode.size)}</p>
                <button type="button" className="btn btn-sm" onClick={() => handleDownload(previewNode)}>Download</button>
              </div>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
