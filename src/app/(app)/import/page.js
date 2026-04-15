"use client";

import { useState } from "react";
import Papa from "papaparse";

function parseCSV(file) {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => resolve(results.data),
      error: reject,
    });
  });
}

export default function ImportPage() {
  const [bpFile, setBpFile] = useState(null);
  const [foodFile, setFoodFile] = useState(null);
  const [exFile, setExFile] = useState(null);
  const [status, setStatus] = useState("");

  async function upload(kind, rows) {
    const res = await fetch("/api/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, rows }),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(text || "Import failed");
    }
  }

  async function runImport() {
    setStatus("Importing…");

    try {
      if (bpFile) {
        const rows = await parseCSV(bpFile);
        await upload("bp", rows);
      }
      if (foodFile) {
        const rows = await parseCSV(foodFile);
        await upload("food", rows);
      }
      if (exFile) {
        const rows = await parseCSV(exFile);
        await upload("exercise", rows);
      }

      setStatus("Done ✅ Refresh your Dashboard.");
    } catch (e) {
      setStatus(`Error: ${e.message}`);
    }
  }

  return (
    <main className="min-h-screen px-6 py-8">
      <div className="mx-auto w-full max-w-3xl">
        <h1 className="text-3xl font-semibold text-zinc-900">Import Data</h1>
        <p className="mt-2 text-zinc-500">
          Upload CSV exports for BP, food, and exercise. (You can do one or all.)
        </p>

        <div className="mt-6 flex flex-col gap-5">
          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <div className="font-semibold">BP CSV</div>
            <div className="mt-1 text-sm text-zinc-500">
              Columns: takenAt, systolic, diastolic, pulse(optional), notes(optional)
            </div>
            <input
              className="mt-3"
              type="file"
              accept=".csv"
              onChange={(e) => setBpFile(e.target.files?.[0] || null)}
            />
          </div>

          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <div className="font-semibold">Food CSV</div>
            <div className="mt-1 text-sm text-zinc-500">
              Columns: eatenAt, summary, calories(optional), notes(optional)
            </div>
            <input
              className="mt-3"
              type="file"
              accept=".csv"
              onChange={(e) => setFoodFile(e.target.files?.[0] || null)}
            />
          </div>

          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <div className="font-semibold">Exercise CSV</div>
            <div className="mt-1 text-sm text-zinc-500">
              Columns: performedAt, minutes, type(optional), intensity(optional), notes(optional)
            </div>
            <input
              className="mt-3"
              type="file"
              accept=".csv"
              onChange={(e) => setExFile(e.target.files?.[0] || null)}
            />
          </div>

          <button
            onClick={runImport}
            className="rounded-xl bg-black px-4 py-2 text-sm font-medium text-white hover:opacity-90"
          >
            Import
          </button>

          {status ? (
            <div className="rounded-xl border bg-white p-4 text-sm text-zinc-700">
              {status}
            </div>
          ) : null}
        </div>
      </div>
    </main>
  );
}