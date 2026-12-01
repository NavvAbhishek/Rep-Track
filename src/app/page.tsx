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

type Log = { date: string; went: boolean };

export default function CalendarPage() {
  const [cursor, setCursor] = useState<Date | null>(null);
  const [loggedDates, setLoggedDates] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setCursor(new Date());
  }, []);

  const load = useCallback(async (d: Date) => {
    setLoading(true);
    const res = await fetch(`/api/logs?month=${monthKey(d)}`);
    const logs: Log[] = await res.json();
    setLoggedDates(new Set(logs.map((l) => l.date.slice(0, 10))));
    setLoading(false);
  }, []);

  useEffect(() => {
    if (cursor) load(cursor);
  }, [cursor, load]);

  async function toggle(day: number) {
    if (!cursor) return;
    const d = new Date(cursor.getFullYear(), cursor.getMonth(), day);
    const key = dateKey(d);
    const went = !loggedDates.has(key);

    setLoggedDates((prev) => {
      const next = new Set(prev);
      if (went) next.add(key);
      else next.delete(key);
      return next;
    });

    await fetch("/api/logs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date: key }),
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
  const monthDaysWent = Array.from({ length: daysInMonth }, (_, i) =>
    loggedDates.has(dateKey(new Date(year, month, i + 1)))
  ).filter(Boolean).length;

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
          const went = loggedDates.has(key);
          const isToday = key === todayKey;
          return (
            <button
              key={i}
              onClick={() => toggle(day)}
              className={[
                "aspect-square rounded-lg border text-sm transition-colors",
                went
                  ? "bg-green-500 text-white border-green-500"
                  : "bg-white hover:bg-neutral-100",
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
