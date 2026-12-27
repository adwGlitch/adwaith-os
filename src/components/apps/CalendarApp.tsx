"use client";

import { useEffect, useMemo, useState } from "react";

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  allDay: boolean;
  startTime?: string;
  endTime?: string;
  color: string;
  notes?: string;
}

const STORAGE_KEY = "adwaithos:calendar:v1";
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const COLORS = ["#4ade80", "#60a5fa", "#f59e0b", "#f472b6", "#a78bfa"];

function fmtDateKey(y: number, m: number, d: number): string {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export function CalendarApp() {
  const today = useMemo(() => new Date(), []);
  const todayKey = fmtDateKey(today.getFullYear(), today.getMonth(), today.getDate());

  const [viewDate, setViewDate] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedKey, setSelectedKey] = useState(todayKey);
  const [events, setEvents] = useState<CalendarEvent[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CalendarEvent[]) : [];
    } catch {
      return [];
    }
  });
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("10:00");
  const [allDay, setAllDay] = useState(true);
  const [color, setColor] = useState(COLORS[0]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
    } catch {
      /* ignore storage errors */
    }
  }, [events]);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDow = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: Array<string | null> = [
    ...Array.from({ length: firstDow }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => fmtDateKey(year, month, i + 1)),
  ];

  const byDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const ev of events) {
      const list = map.get(ev.date) ?? [];
      list.push(ev);
      map.set(ev.date, list);
    }
    return map;
  }, [events]);

  const selectedEvents = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q) return events.filter((e) => e.title.toLowerCase().includes(q));
    return byDate.get(selectedKey) ?? [];
  }, [byDate, events, query, selectedKey]);

  const addEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const ev: CalendarEvent = {
      id: `ev-${Date.now()}`,
      title: title.trim(),
      date: selectedKey,
      allDay,
      startTime: allDay ? undefined : time,
      color,
    };
    setEvents((prev) => [...prev, ev]);
    setTitle("");
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-3 p-3 md:flex-row" style={{ background: "#0d1219", color: "#e5ecf5" }}>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <strong className="text-[16px]">
            {viewDate.toLocaleDateString([], { month: "long", year: "numeric" })}
          </strong>
          <div className="flex gap-1">
            <button type="button" className="btn btn-sm" onClick={() => setViewDate(new Date(year, month - 1, 1))}>Prev</button>
            <button type="button" className="btn btn-sm" onClick={() => { setViewDate(new Date(today.getFullYear(), today.getMonth(), 1)); setSelectedKey(todayKey); }}>Today</button>
            <button type="button" className="btn btn-sm" onClick={() => setViewDate(new Date(year, month + 1, 1))}>Next</button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-[11px]" style={{ color: "#94a3b8" }}>
          {WEEKDAYS.map((d) => <div key={d}>{d}</div>)}
        </div>

        <div className="grid flex-1 grid-cols-7 gap-1">
          {cells.map((key, idx) => {
            if (!key) return <div key={`empty-${idx}`} />;
            const dayNum = Number(key.slice(8));
            const dayEvents = byDate.get(key) ?? [];
            const isToday = key === todayKey;
            const isSel = key === selectedKey;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedKey(key)}
                className="flex min-h-[44px] flex-col items-start justify-between rounded p-1.5 text-left text-[12px]"
                style={{
                  background: isSel ? "rgba(74, 222, 128, 0.16)" : "#131922",
                  border: isToday ? "1px solid var(--os-accent, #4ade80)" : isSel ? "1px solid #64748b" : "1px solid #1f2836",
                  color: "#eef2f8",
                }}
              >
                <span className="font-medium">{dayNum}</span>
                {dayEvents.length > 0 && (
                  <span className="flex gap-0.5">
                    {dayEvents.slice(0, 3).map((ev) => (
                      <span key={ev.id} style={{ width: 6, height: 6, borderRadius: "50%", background: ev.color }} />
                    ))}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <aside className="flex shrink-0 flex-col gap-2 rounded p-3 md:w-[240px]" style={{ background: "#0a0e14", border: "1px solid #1f2836" }}>
        <strong className="text-[13px]">{query ? "Search results" : selectedKey}</strong>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search events…"
          aria-label="Search calendar events"
          className="rounded px-2 py-1 text-[12px]"
          style={{ background: "#141b25", color: "#eef2f8", border: "1px solid #2c384b" }}
        />

        <form onSubmit={addEvent} className="flex flex-col gap-1.5">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="New event title…"
            aria-label="Event title"
            className="rounded px-2 py-1 text-[12px]"
            style={{ background: "#141b25", color: "#eef2f8", border: "1px solid #2c384b" }}
          />
          <div className="flex items-center justify-between gap-2 text-[11.5px]">
            <label className="flex items-center gap-1">
              <input type="checkbox" checked={allDay} onChange={(e) => setAllDay(e.target.checked)} />
              All day
            </label>
            {!allDay && (
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="rounded px-1 py-0.5 text-[11px]"
                style={{ background: "#141b25", color: "#eef2f8", border: "1px solid #2c384b" }}
              />
            )}
          </div>
          <div className="flex items-center justify-between">
            <div className="flex gap-1">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={`Color ${c}`}
                  onClick={() => setColor(c)}
                  style={{ width: 16, height: 16, borderRadius: "50%", background: c, border: color === c ? "2px solid #fff" : "none" }}
                />
              ))}
            </div>
            <button type="submit" className="btn btn-sm btn-primary">Add</button>
          </div>
        </form>

        <div className="scroll-retro flex flex-1 flex-col gap-1.5 overflow-y-auto pt-1">
          {selectedEvents.length === 0 ? (
            <p className="m-0 text-[12px]" style={{ color: "#94a3b8" }}>No events.</p>
          ) : (
            selectedEvents.map((ev) => (
              <div key={ev.id} className="rounded p-2 text-[12px]" style={{ background: "#141b25", borderLeft: `3px solid ${ev.color}` }}>
                <div className="flex items-start justify-between gap-1">
                  <span className="font-medium">{ev.title}</span>
                  <button
                    type="button"
                    aria-label={`Delete ${ev.title}`}
                    onClick={() => setEvents((prev) => prev.filter((x) => x.id !== ev.id))}
                    style={{ color: "#94a3b8" }}
                  >
                    ×
                  </button>
                </div>
                <div className="text-[11px]" style={{ color: "#94a3b8" }}>
                  {ev.date} · {ev.allDay ? "All day" : ev.startTime}
                </div>
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}
