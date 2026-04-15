export default function RecentBP({ rows }) {
    if (!rows?.length) {
      return (
        <div className="rounded-xl border border-dashed p-4 text-sm text-zinc-500">
          No readings yet. Add one above.
        </div>
      );
    }
  
    return (
      <div className="flex flex-col gap-2">
        {rows.slice(0, 10).map((r) => (
          <div
            key={r.id}
            className="flex items-center justify-between rounded-xl border p-3"
          >
            <div className="text-sm text-zinc-700">
              {new Date(r.takenAt).toLocaleString()}
            </div>
            <div className="text-sm font-semibold text-zinc-900">
              {r.systolic}/{r.diastolic}
              {r.pulse ? <span className="ml-2 text-zinc-500">• {r.pulse} bpm</span> : null}
            </div>
          </div>
        ))}
      </div>
    );
  }