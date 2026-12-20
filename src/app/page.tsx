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

const SPLIT = "linear-gradient(to right, var(--normal) 50%, var(--abs) 50%)";

function ChevronButton({
  dir,
  onClick,
}: {
  dir: "prev" | "next";
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={dir === "prev" ? "Previous month" : "Next month"}
      onClick={onClick}
      className="flex size-11 items-center justify-center rounded-full border border-gray-200 bg-white text-ink active:bg-gray-100"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d={dir === "prev" ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} />
      </svg>
    </button>
  );
}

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
    const key = dateKey(new Date(cursor.getFullYear(), cursor.getMonth(), day));
    const type = absMode ? "abs" : "normal";

    setDays((prev) => {
      const next = new Map(prev);
      const current = next.get(key) ?? { normal: false, abs: false };
      const updated = { ...current, [type]: !current[type] };
      if (!updated.normal && !updated.abs) next.delete(key);
      else next.set(key, updated);
      return next;
    });

    const res = await fetch("/api/logs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date: key, type }),
    });
    if (!res.ok) load(cursor);
  }

  if (!cursor) return <p className="text-sm text-gray-500">Loading…</p>;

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
  let normalCount = 0;
  let absCount = 0;
  let gymDays = 0;
  for (let d = 1; d <= daysInMonth; d++) {
    const s = days.get(dateKey(new Date(year, month, d)));
    if (!s) continue;
    if (s.normal) normalCount++;
    if (s.abs) absCount++;
    if (s.normal || s.abs) gymDays++;
  }

  return (
    <div className="flex flex-col gap-4">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-[13px] text-gray-500">Gym Progress</p>
          <h1 className="text-[26px] font-bold leading-tight tracking-tight">
            {monthLabel}
          </h1>
        </div>
        <div className="flex gap-2">
          <ChevronButton dir="prev" onClick={() => setCursor(new Date(year, month - 1, 1))} />
          <ChevronButton dir="next" onClick={() => setCursor(new Date(year, month + 1, 1))} />
        </div>
      </header>

      <section className="flex items-center justify-between rounded-2xl border border-gray-200 bg-white px-4 py-3">
        <div>
          <p className="text-[15px] font-semibold">Tap a day to log</p>
          <p className="text-[13px] text-gray-500">
            Logging {absMode ? "an abs" : "a normal"} workout
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <span
            className={`text-sm font-semibold ${absMode ? "text-gray-500" : "text-green-700"}`}
          >
            Normal
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={absMode}
            aria-label="Abs workout mode"
            onClick={() => setAbsMode((v) => !v)}
            className={`relative h-7 w-12 rounded-full transition-colors ${
              absMode ? "bg-abs" : "bg-normal"
            }`}
          >
            <span
              className={`absolute top-[3px] size-[22px] rounded-full bg-white transition-all ${
                absMode ? "left-[23px]" : "left-[3px]"
              }`}
            />
          </button>
          <span
            className={`text-sm font-semibold ${absMode ? "text-blue-700" : "text-gray-500"}`}
          >
            Abs
          </span>
        </div>
      </section>

      <section
        aria-busy={loading}
        aria-label="Month summary"
        className={`flex gap-2 transition-opacity ${loading ? "opacity-60" : ""}`}
      >
        <div className="flex-1 rounded-[14px] border border-gray-200 bg-white px-3 py-2.5">
          <p className="text-[22px] font-bold leading-tight">{gymDays}</p>
          <p className="text-xs text-gray-500">Gym days</p>
        </div>
        <div className="flex-1 rounded-[14px] border border-gray-200 bg-white px-3 py-2.5">
          <p className="text-[22px] font-bold leading-tight text-green-700">{normalCount}</p>
          <p className="text-xs text-gray-500">Normal</p>
        </div>
        <div className="flex-1 rounded-[14px] border border-gray-200 bg-white px-3 py-2.5">
          <p className="text-[22px] font-bold leading-tight text-blue-600">{absCount}</p>
          <p className="text-xs text-gray-500">Abs</p>
        </div>
      </section>

      <section className="flex flex-col gap-1.5 rounded-[20px] border border-gray-200 bg-white p-2">
        <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-gray-500">
          {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
            <span key={i} aria-hidden="true">
              {d}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {cells.map((day, i) => {
            if (day == null) return <div key={i} />;
            const key = dateKey(new Date(year, month, day));
            const state = days.get(key);
            const both = state?.normal && state?.abs;
            const logged = state?.normal || state?.abs;
            const isToday = key === todayKey;

            const label = new Date(year, month, day).toLocaleDateString(undefined, {
              month: "long",
              day: "numeric",
            });
            const status = both
              ? "normal and abs workouts logged"
              : state?.normal
                ? "normal workout logged"
                : state?.abs
                  ? "abs workout logged"
                  : "no workout";

            return (
              <button
                key={i}
                type="button"
                onClick={() => toggle(day)}
                aria-label={`${label}, ${status}`}
                style={both ? { background: SPLIT } : undefined}
                className={[
                  "aspect-square rounded-xl text-[15px] font-semibold",
                  logged
                    ? "text-white"
                    : "border border-gray-200 bg-white text-ink active:bg-gray-100",
                  !both && state?.normal ? "bg-normal" : "",
                  !both && !state?.normal && state?.abs ? "bg-abs" : "",
                  isToday ? "outline-2 outline-offset-2 outline-ink" : "",
                ].join(" ")}
              >
                {day}
              </button>
            );
          })}
        </div>
      </section>

      <div className="flex items-center gap-4 px-1 text-xs text-gray-600">
        <span className="flex items-center gap-1.5">
          <span className="size-3 rounded bg-normal" />
          Normal
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-3 rounded bg-abs" />
          Abs
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-3 rounded" style={{ background: SPLIT }} />
          Both
        </span>
      </div>
    </div>
  );
}
