"use client";

import { useState } from "react";

function utcDateKeyToday() {
  return new Date().toISOString().slice(0, 10);
}

export default function FoodExerciseQuickAdd({ onSaved }) {
  const [food, setFood] = useState("");
  const [exerciseNotes, setExerciseNotes] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  async function save() {
    if (saving) return;

    const foodTrim = food.trim();
    const exTrim = exerciseNotes.trim();
    const notesTrim = notes.trim();

    if (!foodTrim && !exTrim && !notesTrim) return;

    setSaving(true);
    try {
      const res = await fetch("/api/daily-logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          date: utcDateKeyToday(), // ✅ REQUIRED by your route.js
          food: foodTrim || "",
          exercise: exTrim || "",
          notes: notesTrim || "",
        }),
      });

      if (!res.ok) {
        // show server error if present
        let msg = "Something didn’t save. Try again.";
        try {
          const data = await res.json();
          if (data?.error) msg = data.error;
        } catch {}
        alert(msg);
        return;
      }

      setFood("");
      setExerciseNotes("");
      setNotes("");

      onSaved?.();
    } catch (e) {
      console.error(e);
      alert("Something didn’t save. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3">
        <div className="rounded-xl border p-4">
          <div className="text-sm font-medium text-zinc-900">Food</div>
          <textarea
            value={food}
            onChange={(e) => setFood(e.target.value)}
            placeholder="What did you eat?"
            rows={4}
            className="mt-2 w-full resize-none rounded-lg border px-3 py-2 text-sm"
          />
        </div>

        <div className="rounded-xl border p-4">
          <div className="text-sm font-medium text-zinc-900">Exercise Notes</div>
          <textarea
            value={exerciseNotes}
            onChange={(e) => setExerciseNotes(e.target.value)}
            placeholder="Any notes about exercise (walk, run, gym, how it felt, etc.)"
            rows={3}
            className="mt-2 w-full resize-none rounded-lg border px-3 py-2 text-sm"
          />
        </div>

        <div className="rounded-xl border p-4">
          <div className="text-sm font-medium text-zinc-900">Notes</div>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Anything else (sleep, symptoms, etc.)"
            rows={3}
            className="mt-2 w-full resize-none rounded-lg border px-3 py-2 text-sm"
          />
        </div>
      </div>

      <button
        onClick={save}
        disabled={saving}
        className="w-full rounded-xl bg-black py-3 text-sm font-medium text-white disabled:opacity-60"
      >
        {saving ? "Saving…" : "Save"}
      </button>
    </div>
  );
}