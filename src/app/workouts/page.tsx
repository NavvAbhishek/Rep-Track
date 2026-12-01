"use client";

import { useEffect, useState } from "react";

type Entry = {
  id: string;
  weight: number;
  reps: number;
  sets: number;
  notes: string | null;
  date: string;
};

type Exercise = {
  id: string;
  name: string;
  day: string | null;
  target: string | null;
  entries: Entry[];
};

const UNASSIGNED = "Unassigned";

function groupByDay(exercises: Exercise[]) {
  const groups = new Map<string, Exercise[]>();
  for (const ex of exercises) {
    const key = ex.day || UNASSIGNED;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(ex);
  }
  return groups;
}

export default function WorkoutsPage() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [newName, setNewName] = useState("");
  const [newDay, setNewDay] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [form, setForm] = useState({ weight: "", reps: "", sets: "1", notes: "" });
  const [loading, setLoading] = useState(true);

  async function load() {
    const res = await fetch("/api/exercises");
    setExercises(await res.json());
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function addExercise() {
    const name = newName.trim();
    if (!name) return;
    setNewName("");
    await fetch("/api/exercises", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, day: newDay.trim() || null }),
    });
    load();
  }

  async function deleteExercise(id: string) {
    await fetch(`/api/exercises/${id}`, { method: "DELETE" });
    load();
  }

  async function addEntry(exerciseId: string) {
    if (!form.weight || !form.reps) return;
    await fetch("/api/entries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        exerciseId,
        weight: form.weight,
        reps: form.reps,
        sets: form.sets,
        notes: form.notes,
      }),
    });
    setForm({ weight: "", reps: "", sets: "1", notes: "" });
    load();
  }

  async function deleteEntry(id: string) {
    await fetch(`/api/entries/${id}`, { method: "DELETE" });
    load();
  }

  if (loading) return <p className="text-sm text-neutral-500">Loading…</p>;

  const groups = groupByDay(exercises);

  return (
    <div>
      <h1 className="mb-4 text-lg font-semibold">Workouts</h1>

      <div className="mb-6 flex gap-2">
        <input
          className="flex-1 rounded border px-3 py-2 text-sm"
          placeholder="New exercise, e.g. Bench Press"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addExercise()}
        />
        <input
          className="w-40 rounded border px-3 py-2 text-sm"
          placeholder="Day (optional)"
          value={newDay}
          onChange={(e) => setNewDay(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addExercise()}
        />
        <button
          className="rounded bg-neutral-900 px-4 py-2 text-sm text-white hover:bg-neutral-700"
          onClick={addExercise}
        >
          Add
        </button>
      </div>

      {exercises.length === 0 && (
        <p className="text-sm text-neutral-500">No exercises yet. Add one above.</p>
      )}

      <div className="space-y-6">
        {Array.from(groups.entries()).map(([day, list]) => (
          <div key={day}>
            <h2 className="mb-2 text-sm font-semibold text-neutral-500">{day}</h2>
            <div className="space-y-2">
              {list.map((ex) => {
                const open = openId === ex.id;
                const last = ex.entries[0];
                return (
                  <div key={ex.id} className="rounded-lg border bg-white">
                    <div
                      className="flex cursor-pointer items-center justify-between px-4 py-3"
                      onClick={() => setOpenId(open ? null : ex.id)}
                    >
                      <div>
                        <p className="font-medium">{ex.name}</p>
                        {ex.target && (
                          <p className="text-xs text-neutral-400">Target: {ex.target}</p>
                        )}
                        {last && (
                          <p className="text-xs text-neutral-500">
                            Last: {last.weight}kg × {last.reps} reps × {last.sets} sets
                          </p>
                        )}
                      </div>
                      <button
                        className="text-xs text-red-500 hover:underline"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteExercise(ex.id);
                        }}
                      >
                        Delete
                      </button>
                    </div>

                    {open && (
                      <div className="border-t px-4 py-3">
                        <div className="mb-3 grid grid-cols-4 gap-2">
                          <input
                            className="rounded border px-2 py-1 text-sm"
                            placeholder="kg"
                            type="number"
                            value={form.weight}
                            onChange={(e) => setForm({ ...form, weight: e.target.value })}
                          />
                          <input
                            className="rounded border px-2 py-1 text-sm"
                            placeholder="reps"
                            type="number"
                            value={form.reps}
                            onChange={(e) => setForm({ ...form, reps: e.target.value })}
                          />
                          <input
                            className="rounded border px-2 py-1 text-sm"
                            placeholder="sets"
                            type="number"
                            value={form.sets}
                            onChange={(e) => setForm({ ...form, sets: e.target.value })}
                          />
                          <button
                            className="rounded bg-green-600 px-2 py-1 text-sm text-white hover:bg-green-700"
                            onClick={() => addEntry(ex.id)}
                          >
                            Log
                          </button>
                        </div>

                        <ul className="space-y-1">
                          {ex.entries.map((entry) => (
                            <li
                              key={entry.id}
                              className="flex items-center justify-between text-sm text-neutral-600"
                            >
                              <span>
                                {new Date(entry.date).toLocaleDateString()} — {entry.weight}kg ×{" "}
                                {entry.reps} reps × {entry.sets} sets
                              </span>
                              <button
                                className="text-xs text-red-400 hover:underline"
                                onClick={() => deleteEntry(entry.id)}
                              >
                                remove
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
