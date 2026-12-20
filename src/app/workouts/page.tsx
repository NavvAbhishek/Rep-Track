"use client";

import { useEffect, useState } from "react";

type Entry = {
  id: string;
  weight: number;
  reps: number | null;
  sets: number | null;
  notes: string | null;
  date: string;
};

function describeEntry(e: Entry) {
  const parts = [`${e.weight} kg`];
  if (e.reps != null) parts.push(`${e.reps} reps`);
  if (e.sets != null) parts.push(`${e.sets} ${e.sets === 1 ? "set" : "sets"}`);
  return parts.join(" × ");
}

type Exercise = {
  id: string;
  name: string;
  day: string | null;
  order: number;
  target: string | null;
  entries: Entry[];
};

const NO_DAY = "Other";

const inputClass =
  "h-11 w-full rounded-xl border border-gray-300 bg-white px-3 text-base text-ink";

function splitDay(day: string) {
  const [title, ...rest] = day.split(" - ");
  return { title, subtitle: rest.join(" - ") };
}

function Chevron({ open }: { open: boolean }) {
  return (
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
      className="shrink-0 text-gray-500"
    >
      <path d={open ? "m18 15-6-6-6 6" : "m6 9 6 6 6-6"} />
    </svg>
  );
}

export default function WorkoutsPage() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeDay, setActiveDay] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [weight, setWeight] = useState("");
  const [formError, setFormError] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState("");

  async function load() {
    const res = await fetch("/api/exercises");
    setExercises(await res.json());
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  const dayNames: string[] = [];
  for (const ex of exercises) {
    const d = ex.day || NO_DAY;
    if (!dayNames.includes(d)) dayNames.push(d);
  }
  const selectedDay =
    activeDay && dayNames.includes(activeDay) ? activeDay : (dayNames[0] ?? null);
  const visible = exercises.filter((ex) => (ex.day || NO_DAY) === selectedDay);

  function toggleOpen(ex: Exercise) {
    if (openId === ex.id) {
      setOpenId(null);
      return;
    }
    const last = ex.entries[0];
    setWeight(last ? String(last.weight) : "");
    setFormError("");
    setOpenId(ex.id);
  }

  async function addEntry(exerciseId: string) {
    if (!weight || Number.isNaN(Number(weight))) {
      setFormError("Enter the weight to log it.");
      return;
    }
    const res = await fetch("/api/entries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ exerciseId, weight }),
    });
    if (!res.ok) {
      setFormError("Could not save. Try again.");
      return;
    }
    load();
  }

  async function deleteEntry(id: string) {
    await fetch(`/api/entries/${id}`, { method: "DELETE" });
    load();
  }

  async function deleteExercise(ex: Exercise) {
    if (!window.confirm(`Delete "${ex.name}" and all its logged sets?`)) return;
    await fetch(`/api/exercises/${ex.id}`, { method: "DELETE" });
    setOpenId(null);
    load();
  }

  async function addExercise() {
    const name = newName.trim();
    if (!name) return;
    const day = selectedDay && selectedDay !== NO_DAY ? selectedDay : null;
    const order =
      Math.max(-1, ...visible.map((ex) => ex.order)) + 1;
    await fetch("/api/exercises", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, day, order }),
    });
    setNewName("");
    setShowAdd(false);
    load();
  }

  return (
    <div className="flex flex-col gap-4">
      <header>
        <p className="text-[13px] text-gray-500">Gym Progress</p>
        <h1 className="text-[26px] font-bold leading-tight tracking-tight">Workouts</h1>
      </header>

      {loading ? (
        <p className="text-sm text-gray-500">Loading…</p>
      ) : exercises.length === 0 ? (
        <p className="rounded-2xl border border-gray-200 bg-white p-4 text-sm text-gray-600">
          No exercises yet. Add your first one below.
        </p>
      ) : (
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-0.5" role="tablist">
          {dayNames.map((d) => {
            const { title, subtitle } = splitDay(d);
            const active = d === selectedDay;
            return (
              <button
                key={d}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveDay(d);
                  setOpenId(null);
                }}
                className={`min-h-12 shrink-0 rounded-[14px] border px-3 py-1.5 text-left ${
                  active
                    ? "border-ink bg-ink text-white"
                    : "border-gray-200 bg-white text-ink"
                }`}
              >
                <span className="block text-sm font-bold">{title}</span>
                {subtitle && (
                  <span
                    className={`block text-xs ${active ? "text-gray-300" : "text-gray-500"}`}
                  >
                    {subtitle}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      <div className="flex flex-col gap-3">
        {visible.map((ex) => {
          const open = openId === ex.id;
          const last = ex.entries[0];
          return (
            <div
              key={ex.id}
              className={`overflow-hidden rounded-[18px] border bg-white ${
                open ? "border-ink" : "border-gray-200"
              }`}
            >
              <button
                type="button"
                aria-expanded={open}
                onClick={() => toggleOpen(ex)}
                className="flex min-h-14 w-full items-center justify-between gap-3 px-4 py-3 text-left"
              >
                <span>
                  <span className="block text-[17px] font-semibold leading-snug">{ex.name}</span>
                  {ex.target && (
                    <span className="block text-[13px] text-gray-500">Target {ex.target}</span>
                  )}
                  {last && !open && (
                    <span className="block text-[13px] text-gray-500">
                      Last {last.weight} kg
                    </span>
                  )}
                </span>
                <Chevron open={open} />
              </button>

              {open && (
                <div className="flex flex-col gap-3 border-t border-gray-200 px-4 py-3.5">
                  <div className="flex items-end gap-2">
                    <label className="flex flex-1 flex-col gap-1 text-xs font-semibold text-gray-500">
                      Weight (kg)
                      <input
                        type="number"
                        inputMode="decimal"
                        step="any"
                        min="0"
                        className={`${inputClass} h-12 text-lg font-semibold`}
                        value={weight}
                        onChange={(e) => {
                          setWeight(e.target.value);
                          setFormError("");
                        }}
                        onKeyDown={(e) => e.key === "Enter" && addEntry(ex.id)}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => addEntry(ex.id)}
                      className="h-12 rounded-xl bg-ink px-6 text-[15px] font-semibold text-white active:bg-gray-700"
                    >
                      Log
                    </button>
                  </div>
                  {formError && (
                    <p role="alert" className="-mt-1 text-[13px] text-red-700">
                      {formError}
                    </p>
                  )}

                  {ex.entries.length > 0 && (
                    <ul className="max-h-52 overflow-y-auto">
                      {ex.entries.map((entry) => (
                        <li
                          key={entry.id}
                          className="flex min-h-10 items-center justify-between gap-2 text-sm text-gray-700"
                        >
                          <span>
                            {new Date(entry.date).toLocaleDateString(undefined, {
                              month: "short",
                              day: "numeric",
                            })}{" "}
                            · {describeEntry(entry)}
                          </span>
                          <button
                            type="button"
                            onClick={() => deleteEntry(entry.id)}
                            className="py-2 pl-3 text-[13px] text-red-700"
                          >
                            Remove
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}

                  <button
                    type="button"
                    onClick={() => deleteExercise(ex)}
                    className="self-start py-1 text-[13px] text-gray-500 underline"
                  >
                    Delete exercise
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {showAdd ? (
        <div className="flex flex-col gap-2 rounded-[18px] border border-gray-200 bg-white p-4">
          <label className="flex flex-col gap-1 text-xs font-semibold text-gray-500">
            New exercise{selectedDay && selectedDay !== NO_DAY ? ` for ${splitDay(selectedDay).title}` : ""}
            <input
              autoFocus
              className={inputClass}
              placeholder="e.g. Bench Press"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addExercise()}
            />
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={addExercise}
              disabled={!newName.trim()}
              className="h-11 flex-1 rounded-xl bg-ink text-sm font-semibold text-white disabled:bg-gray-300 disabled:text-gray-600"
            >
              Add exercise
            </button>
            <button
              type="button"
              onClick={() => {
                setShowAdd(false);
                setNewName("");
              }}
              className="h-11 rounded-xl border border-gray-300 px-4 text-sm font-semibold"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="h-12 rounded-[18px] border border-dashed border-gray-400 text-sm font-semibold text-gray-700"
        >
          + Add exercise
        </button>
      )}
    </div>
  );
}
