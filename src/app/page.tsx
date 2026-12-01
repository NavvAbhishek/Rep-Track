"use client";

import { useEffect, useState, useCallback } from "react";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function monthKey(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}

function dateKey(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

type Log = { date: string; normal: boolean; abs: boolean };
type DayState = { normal: boolean; abs: boolean };

export default function CalendarPage() {
  const [cursor, setCursor] = useState<Date | null>(null);
  const [days, setDays] = useState<Map<string, DayState>>(new Map());
  const [loading, setLoading] = useState(false);
  const [absMode, setAbsMode] = useState(false);

  useEffect(() => {
    setCursor(new Date());
  }, []);

  const load = useCallback(async (d: Date) => {
    setLoading(true);
    const res = await fetch(`/api/logs?month=${monthKey(d)}`);
    const logs: Log[] = await res.json();
    const map = new Map<string, DayState>();
    for (const l of logs) {
      map.set(l.date.slice(0, 10), { normal: l.normal, abs: l.abs });
    }
    setDays(map);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (cursor) load(cursor);
  }, [cursor, load]);

  async function toggle(day: number) {
    if (!cursor) return;
    const d = new Date(cursor.getFullYear(), cursor.getMonth(), day);
    const key = dateKey(d);
    const type = absMode ? "abs" : "normal";

    setDays((prev) => {
      const next = new Map(prev);
      const current = next.get(key) ?? { normal: false, abs: false };
      const updated = { ...current, [type]: !current[type] };
      if (!updated.normal && !updated.abs) next.delete(key);
      else next.set(key, updated);
      return next;
    });

    await fetch("/api/logs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date: key, type }),
    });
  }

  if (!cursor) return <p className="text-sm text-neutral-500">Loading…</p>;

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthLabel = cursor.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });

  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const todayKey = dateKey(new Date());
  const monthDaysWent = Array.from({ length: daysInMonth }, (_, i) => {
    const s = days.get(dateKey(new Date(year, month, i + 1)));
    return s && (s.normal || s.abs);
  }).filter(Boolean).length;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <button
          className="rounded border px-3 py-1 text-sm hover:bg-neutral-100"
          onClick={() => setCursor(new Date(year, month - 1, 1))}
        >
          ← Prev
        </button>
        <h1 className="text-lg font-semibold">{monthLabel}</h1>
        <button
          className="rounded border px-3 py-1 text-sm hover:bg-neutral-100"
          onClick={() => setCursor(new Date(year, month + 1, 1))}
        >
          Next →
        </button>
      </div>

      <div className="mb-4 flex items-center justify-center gap-3">
        <span
          className={`text-sm font-medium ${!absMode ? "text-green-600" : "text-neutral-400"}`}
        >
          Normal
        </span>
        <button
          role="switch"
          aria-checked={absMode}
          onClick={() => setAbsMode((v) => !v)}
          className={`relative h-6 w-11 rounded-full transition-colors ${
            absMode ? "bg-blue-500" : "bg-green-500"
          }`}
        >
          <span
            className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
              absMode ? "translate-x-5" : "translate-x-0.5"
            }`}
          />
        </button>
        <span className={`text-sm font-medium ${absMode ? "text-blue-600" : "text-neutral-400"}`}>
          Abs
        </span>
      </div>

      <p className="mb-3 text-sm text-neutral-500">
        {loading ? "Loading…" : `${monthDaysWent} gym day${monthDaysWent === 1 ? "" : "s"} this month`}
      </p>

      <div className="grid grid-cols-7 gap-1 text-center text-xs text-neutral-400">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <div key={i} className="py-1">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, i) => {
          if (day == null) return <div key={i} />;
          const key = dateKey(new Date(year, month, day));
          const state = days.get(key);
          const isToday = key === todayKey;

          let style: React.CSSProperties = {};
          let textClass = "";
          if (state?.normal && state?.abs) {
            style = { background: "linear-gradient(to right, #22c55e 50%, #3b82f6 50%)" };
            textClass = "text-white";
          } else if (state?.normal) {
            style = { background: "#22c55e" };
            textClass = "text-white";
          } else if (state?.abs) {
            style = { background: "#3b82f6" };
            textClass = "text-white";
          }

          return (
            <button
              key={i}
              onClick={() => toggle(day)}
              style={style}
              className={[
                "aspect-square rounded-lg border text-sm transition-colors",
                !state ? "bg-white hover:bg-neutral-100" : "border-transparent",
                textClass,
                isToday ? "ring-2 ring-offset-1 ring-blue-400" : "",
              ].join(" ")}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}
