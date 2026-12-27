"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { idbDelete, idbGetAll, idbPut, STORES } from "@/lib/storage/idb";
import { useDialog } from "@/components/os/DialogHost";
import { playSound } from "@/lib/sound";

export interface NoteRecord {
  id: string;
  title: string;
  content: string;
  folder: string;
  pinned: boolean;
  archived: boolean;
  createdAt: number;
  updatedAt: number;
}

/** Safe, zero-XSS Markdown preview rendered directly as React nodes (no dangerouslySetInnerHTML). */
function SafeMarkdownPreview({ text }: { text: string }) {
  const lines = text.split(/\r?\n/);
  return (
    <div className="flex flex-col gap-1.5 text-[13.5px] leading-relaxed" style={{ color: "#e2e8f0" }}>
      {lines.map((line, i) => {
        if (line.startsWith("### ")) return <h3 key={i} className="m-0 text-[15px] font-semibold">{line.slice(4)}</h3>;
        if (line.startsWith("## ")) return <h2 key={i} className="m-0 text-[17px] font-semibold">{line.slice(3)}</h2>;
        if (line.startsWith("# ")) return <h1 key={i} className="m-0 text-[20px] font-bold">{line.slice(2)}</h1>;
        if (/^- \[[xX]\] /.test(line)) return <div key={i}>☑ {line.slice(6)}</div>;
        if (/^- \[ \] /.test(line)) return <div key={i}>☐ {line.slice(6)}</div>;
        if (line.startsWith("- ")) return <div key={i}>• {line.slice(2)}</div>;
        if (line.startsWith("```")) return <hr key={i} style={{ borderColor: "#263041" }} />;
        if (!line.trim()) return <div key={i} className="h-1.5" />;
        return <p key={i} className="m-0">{line}</p>;
      })}
    </div>
  );
}

export function NotesApp() {
  const showDialog = useDialog();
  const [notes, setNotes] = useState<NoteRecord[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [preview, setPreview] = useState(false);
  const [saveState, setSaveState] = useState<"saved" | "saving" | "idle">("idle");
  const saveTimer = useRef<number | null>(null);

  const loadNotes = useCallback(async () => {
    const rows = await idbGetAll<NoteRecord>(STORES.notes);
    if (rows.length === 0) {
      const now = Date.now();
      const seed: NoteRecord = {
        id: "note-welcome",
        title: "Welcome to NOTES.exe",
        content: "# ADWAITH.OS Notes\n\n- Stored locally in IndexedDB\n- Debounced autosave enabled\n- [ ] Try Markdown preview\n- [x] Zero cloud accounts required",
        folder: "General",
        pinned: true,
        archived: false,
        createdAt: now,
        updatedAt: now,
      };
      await idbPut(STORES.notes, seed);
      setNotes([seed]);
      setSelectedId(seed.id);
    } else {
      rows.sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt);
      setNotes(rows);
      setSelectedId((cur) => cur ?? rows[0].id);
    }
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => void loadNotes(), 0);
    return () => {
      window.clearTimeout(t);
      if (saveTimer.current) window.clearTimeout(saveTimer.current);
    };
  }, [loadNotes]);

  const active = useMemo(() => notes.find((n) => n.id === selectedId) ?? null, [notes, selectedId]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return notes.filter((n) => !q || n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q));
  }, [notes, query]);

  const persist = (note: NoteRecord) => {
    setSaveState("saving");
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      void idbPut(STORES.notes, note).then(() => setSaveState("saved"));
    }, 350);
  };

  const updateActive = (patch: Partial<NoteRecord>) => {
    if (!active) return;
    const next: NoteRecord = { ...active, ...patch, updatedAt: Date.now() };
    setNotes((prev) => prev.map((n) => (n.id === next.id ? next : n)));
    persist(next);
  };

  const createNote = async () => {
    const now = Date.now();
    const note: NoteRecord = {
      id: `note-${now}-${Math.random().toString(36).slice(2, 6)}`,
      title: "Untitled Note",
      content: "",
      folder: "General",
      pinned: false,
      archived: false,
      createdAt: now,
      updatedAt: now,
    };
    await idbPut(STORES.notes, note);
    setNotes((prev) => [note, ...prev]);
    setSelectedId(note.id);
    setPreview(false);
    playSound("open");
  };

  const duplicateNote = async (n: NoteRecord) => {
    const now = Date.now();
    const copy: NoteRecord = {
      ...n,
      id: `note-${now}-${Math.random().toString(36).slice(2, 6)}`,
      title: `${n.title} (Copy)`,
      createdAt: now,
      updatedAt: now,
    };
    await idbPut(STORES.notes, copy);
    setNotes((prev) => [copy, ...prev]);
    setSelectedId(copy.id);
    playSound("click");
  };

  const deleteNote = (n: NoteRecord) => {
    showDialog({
      title: "Delete Note",
      icon: "bin",
      heading: `Delete "${n.title}"?`,
      message: "This permanently removes the note from IndexedDB.",
      buttons: [
        {
          label: "Delete",
          primary: true,
          onClick: () => {
            void idbDelete(STORES.notes, n.id).then(() => {
              setNotes((prev) => {
                const rest = prev.filter((x) => x.id !== n.id);
                setSelectedId(rest[0]?.id ?? null);
                return rest;
              });
              playSound("close");
            });
          },
        },
        { label: "Cancel" },
      ],
    });
  };

  const insertSnippet = (snippet: string) => {
    if (!active) return;
    updateActive({ content: active.content + (active.content.endsWith("\n") || !active.content ? "" : "\n") + snippet });
  };

  return (
    <div className="flex h-full min-h-0 flex-col md:flex-row" style={{ background: "#0d1219", color: "#e5ecf5" }}>
      <aside className="flex max-h-[180px] shrink-0 flex-col gap-2 overflow-y-auto p-2.5 md:max-h-none md:w-[220px]" style={{ background: "#0a0e14", borderRight: "1px solid #1f2836", borderBottom: "1px solid #1f2836" }}>
        <div className="flex items-center justify-between gap-2">
          <strong style={{ fontFamily: "var(--font-pixel)", fontSize: 15 }}>NOTES.exe</strong>
          <button type="button" className="btn btn-sm btn-primary" onClick={() => void createNote()}>+ New</button>
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search notes…"
          aria-label="Search notes"
          className="rounded px-2 py-1 text-[12px]"
          style={{ background: "#141b25", color: "#eef2f8", border: "1px solid #2c384b" }}
        />
        <div className="scroll-retro flex flex-col gap-1 overflow-y-auto">
          {filtered.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => setSelectedId(n.id)}
              className="rounded px-2 py-1.5 text-left"
              style={{
                background: n.id === selectedId ? "rgba(74, 222, 128, 0.14)" : "transparent",
                borderLeft: n.id === selectedId ? "2px solid var(--os-accent, #4ade80)" : "2px solid transparent",
                color: "#eef2f8",
              }}
            >
              <div className="truncate text-[12.5px] font-medium">
                {n.pinned ? "★ " : ""}{n.title || "Untitled"}
              </div>
              <div className="text-[11px]" style={{ color: "#94a3b8" }}>
                {new Date(n.updatedAt).toLocaleDateString()}
              </div>
            </button>
          ))}
        </div>
      </aside>

      <main className="flex min-h-0 flex-1 flex-col p-3">
        {active ? (
          <>
            <div className="mb-2 flex flex-wrap items-center gap-1.5">
              <input
                type="text"
                value={active.title}
                onChange={(e) => updateActive({ title: e.target.value })}
                aria-label="Note title"
                className="w-full min-w-0 flex-1 rounded px-2 py-1 text-[15px] font-semibold sm:w-auto"
                style={{ background: "#141b25", color: "#f8fafc", border: "1px solid #2c384b" }}
              />
              <button type="button" className="btn btn-sm" onClick={() => updateActive({ pinned: !active.pinned })}>
                {active.pinned ? "Unpin" : "Pin"}
              </button>
              <button type="button" className="btn btn-sm" onClick={() => setPreview((v) => !v)}>
                {preview ? "Edit" : "Preview"}
              </button>
              <button type="button" className="btn btn-sm" onClick={() => void duplicateNote(active)}>Copy</button>
              <button type="button" className="btn btn-sm" onClick={() => deleteNote(active)}>Delete</button>
            </div>

            {!preview && (
              <div className="mb-2 flex flex-wrap gap-1">
                <button type="button" className="btn btn-sm" onClick={() => insertSnippet("# Heading")}>H1</button>
                <button type="button" className="btn btn-sm" onClick={() => insertSnippet("## Subheading")}>H2</button>
                <button type="button" className="btn btn-sm" onClick={() => insertSnippet("- Item")}>• List</button>
                <button type="button" className="btn btn-sm" onClick={() => insertSnippet("- [ ] Task")}>☐ Check</button>
                <button type="button" className="btn btn-sm" onClick={() => insertSnippet("```\ncode\n```")}>Code</button>
              </div>
            )}

            <div className="scroll-retro min-h-0 flex-1 overflow-y-auto rounded p-2.5" style={{ background: "#111722", border: "1px solid #243041" }}>
              {preview ? (
                <SafeMarkdownPreview text={active.content} />
              ) : (
                <textarea
                  value={active.content}
                  onChange={(e) => updateActive({ content: e.target.value })}
                  aria-label="Note content"
                  placeholder="Write Markdown notes…"
                  className="h-full min-h-[240px] w-full resize-none bg-transparent text-[13.5px] leading-relaxed outline-none"
                  style={{ color: "#e5ecf5", fontFamily: "var(--font-mono)" }}
                />
              )}
            </div>

            <div className="mt-1.5 flex items-center justify-between text-[11px]" style={{ color: "#94a3b8" }}>
              <span>{saveState === "saving" ? "Saving…" : saveState === "saved" ? "Saved locally" : "Ready"}</span>
              <span>Updated {new Date(active.updatedAt).toLocaleTimeString()}</span>
            </div>
          </>
        ) : (
          <p className="text-[13px]" style={{ color: "#94a3b8" }}>Select or create a note.</p>
        )}
      </main>
    </div>
  );
}
