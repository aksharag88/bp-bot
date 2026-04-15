"use client";

import { useState } from "react";

export default function BPQuickAdd({ onSaved }) {
  const [systolic, setSystolic] = useState("");
  const [diastolic, setDiastolic] = useState("");
  const [pulse, setPulse] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit() {
    setError("");
    const s = Number(systolic);
    const d = Number(diastolic);
    const p = pulse ? Number(pulse) : null;

    if (!s || !d) {
      setError("Enter systolic + diastolic.");
      return;
    }

    setSaving(true);
    const res = await fetch("/api/bp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        takenAt: new Date().toISOString(),
        systolic: s,
        diastolic: d,
        pulse: p,
      }),
    });

    setSaving(false);

    if (!res.ok) {
      setError("Couldn’t save. Try again.");
      return;
    }

    setSystolic("");
    setDiastolic("");
    setPulse("");
    onSaved?.();
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-3 gap-3">
        <input
          className="rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-zinc-200"
          placeholder="Systolic"
          value={systolic}
          onChange={(e) => setSystolic(e.target.value)}
          inputMode="numeric"
        />
        <input
          className="rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-zinc-200"
          placeholder="Diastolic"
          value={diastolic}
          onChange={(e) => setDiastolic(e.target.value)}
          inputMode="numeric"
        />
        <input
          className="rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-zinc-200"
          placeholder="Pulse"
          value={pulse}
          onChange={(e) => setPulse(e.target.value)}
          inputMode="numeric"
        />
      </div>

      {error ? <div className="text-sm text-red-600">{error}</div> : null}

      <button
        onClick={submit}
        disabled={saving}
        className="rounded-xl bg-black px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60"
      >
        {saving ? "Saving…" : "Add BP"}
      </button>
    </div>
  );
}