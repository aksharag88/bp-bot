"use client";

import { useEffect, useState } from "react";

function prettyDate(dateValue) {
  const d = new Date(dateValue);
  return d.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function DailyPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const [newDate, setNewDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [newFood, setNewFood] = useState("");
  const [newExercise, setNewExercise] = useState("");
  const [newNotes, setNewNotes] = useState("");

  const [newSystolic, setNewSystolic] = useState("");
  const [newDiastolic, setNewDiastolic] = useState("");
  const [newPulse, setNewPulse] = useState("");

  async function load() {
    const res = await fetch("/api/daily-logs", {
      cache: "no-store",
      credentials: "include",
    });

    const data = await res.json();
    setRows(data.rows || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function createLog() {
    const dateOnly = newDate;
    const takenAt = new Date(`${dateOnly}T12:00:00`);

    if (newSystolic && newDiastolic) {
      await fetch("/api/bp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          takenAt,
          systolic: Number(newSystolic),
          diastolic: Number(newDiastolic),
          pulse: newPulse ? Number(newPulse) : null,
        }),
      });
    }

    if (newFood || newExercise || newNotes) {
      await fetch("/api/daily-logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          date: dateOnly,
          food: newFood,
          exercise: newExercise,
          notes: newNotes,
        }),
      });
    }

    setNewFood("");
    setNewExercise("");
    setNewNotes("");
    setNewSystolic("");
    setNewDiastolic("");
    setNewPulse("");

    await load();
  }

  async function updateRow(id, patch) {
    const res = await fetch(`/api/daily-logs/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(patch),
    });

    if (!res.ok) throw new Error("Update failed");
    await load();
  }

  async function deleteRow(id) {
    const res = await fetch(`/api/daily-logs/${id}`, {
      method: "DELETE",
      credentials: "include",
    });

    if (!res.ok) throw new Error("Delete failed");
    await load();
  }

  if (loading) return <div className="p-6">Loading…</div>;

  return (
    <main className="min-h-screen px-6 py-8">
      <div className="mx-auto max-w-5xl space-y-8">
        <h1 className="text-3xl font-semibold">Daily Logs</h1>

        {}
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <h2 className="font-semibold mb-4">Add Daily Log or BP</h2>

          <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
            <input
              type="date"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              className="border rounded-lg px-3 py-2"
            />

            <input
              placeholder="Food"
              value={newFood}
              onChange={(e) => setNewFood(e.target.value)}
              className="border rounded-lg px-3 py-2"
            />

            <input
              placeholder="Exercise"
              value={newExercise}
              onChange={(e) => setNewExercise(e.target.value)}
              className="border rounded-lg px-3 py-2"
            />

            <input
              placeholder="Notes"
              value={newNotes}
              onChange={(e) => setNewNotes(e.target.value)}
              className="border rounded-lg px-3 py-2"
            />

            <input
              placeholder="Systolic"
              value={newSystolic}
              onChange={(e) => setNewSystolic(e.target.value)}
              className="border rounded-lg px-3 py-2"
            />

            <input
              placeholder="Diastolic"
              value={newDiastolic}
              onChange={(e) => setNewDiastolic(e.target.value)}
              className="border rounded-lg px-3 py-2"
            />

            <input
              placeholder="Pulse"
              value={newPulse}
              onChange={(e) => setNewPulse(e.target.value)}
              className="border rounded-lg px-3 py-2"
            />
          </div>

          <button
            onClick={createLog}
            className="mt-4 px-4 py-2 border rounded-lg"
          >
            Add
          </button>
        </div>

        {}
        {rows.map((r) => (
          <DailyRow
            key={r.id}
            row={r}
            onSave={(patch) => updateRow(r.id, patch)}
            onDelete={() => deleteRow(r.id)}
          />
        ))}
      </div>
    </main>
  );
}

function DailyRow({ row, onSave, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [food, setFood] = useState(row.food || "");
  const [exercise, setExercise] = useState(row.exercise || "");
  const [notes, setNotes] = useState(row.notes || "");

  async function handleSave() {
    await onSave({ food, exercise, notes });
    setIsEditing(false);
  }

  async function handleDelete() {
    if (!confirm("Delete this log?")) return;
    await onDelete();
  }

  return (
    <div className="rounded-xl border bg-white p-5 shadow-sm">
      <div className="flex justify-between items-center">
        <div className="text-xl font-semibold">
          {prettyDate(row.date)}
        </div>

        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            className="border px-3 py-1 rounded-lg text-sm"
          >
            Edit
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              className="border px-3 py-1 rounded-lg text-sm"
            >
              Save
            </button>
            <button
              onClick={handleDelete}
              className="border px-3 py-1 rounded-lg text-sm text-red-600"
            >
              Delete
            </button>
            <button
              onClick={() => setIsEditing(false)}
              className="border px-3 py-1 rounded-lg text-sm"
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      {}
      <BPSection rowDate={row.date} />

      <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-3">
        <textarea
          value={food}
          onChange={(e) => setFood(e.target.value)}
          readOnly={!isEditing}
          className="border rounded-xl px-3 py-2 text-sm"
          rows={3}
        />
        <textarea
          value={exercise}
          onChange={(e) => setExercise(e.target.value)}
          readOnly={!isEditing}
          className="border rounded-xl px-3 py-2 text-sm"
          rows={3}
        />
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          readOnly={!isEditing}
          className="border rounded-xl px-3 py-2 text-sm"
          rows={3}
        />
      </div>
    </div>
  );
}

function BPSection({ rowDate }) {
  const [bpRows, setBpRows] = useState([]);
  const [systolic, setSystolic] = useState("");
  const [diastolic, setDiastolic] = useState("");
  const [pulse, setPulse] = useState("");

  const dateStr = new Date(rowDate).toISOString().slice(0, 10);

  async function loadBP() {
    const res = await fetch(`/api/bp?date=${dateStr}`, {
      credentials: "include",
    });
    if (!res.ok) return;
    const data = await res.json();
    setBpRows(data.rows || []);
  }

  useEffect(() => {
    loadBP();
  }, []);

  async function addBP() {
    if (!systolic || !diastolic) return;

    const takenAt = new Date(`${dateStr}T12:00:00`);

    const res = await fetch("/api/bp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        takenAt,
        systolic: Number(systolic),
        diastolic: Number(diastolic),
        pulse: pulse ? Number(pulse) : null,
      }),
    });

    if (!res.ok) {
      alert("Failed to save BP");
      return;
    }

    await loadBP();

    setSystolic("");
    setDiastolic("");
    setPulse("");
  }

  async function deleteBP(id) {
    await fetch(`/api/bp/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    await loadBP();
  }

  return (
    <div className="mt-5 space-y-3">
      <div className="flex gap-2">
        <input
          placeholder="Systolic"
          value={systolic}
          onChange={(e) => setSystolic(e.target.value)}
          className="border px-2 py-1 rounded w-24"
        />
        <input
          placeholder="Diastolic"
          value={diastolic}
          onChange={(e) => setDiastolic(e.target.value)}
          className="border px-2 py-1 rounded w-24"
        />
        <input
          placeholder="Pulse"
          value={pulse}
          onChange={(e) => setPulse(e.target.value)}
          className="border px-2 py-1 rounded w-24"
        />
        <button
          onClick={addBP}
          className="border px-3 py-1 rounded"
        >
          Add BP
        </button>
      </div>

      {bpRows.map((r) => (
        <div
          key={r.id}
          className="flex justify-between border rounded-xl px-4 py-2"
        >
          <div>
            BP Reading: {r.systolic}/{r.diastolic} | Pulse: {r.pulse}
          </div>
          <button
            onClick={() => deleteBP(r.id)}
            className="text-red-600 text-sm"
          >
            Delete
          </button>
        </div>
      ))}
    </div>
  );
}