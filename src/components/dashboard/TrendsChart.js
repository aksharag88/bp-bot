"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";

function shortDay(dayKey) {
  const [y, m, d] = dayKey.split("-");
  return `${m}/${d}`;
}

export default function TrendsChart({ data }) {
  if (!data?.length) {
    return (
      <div className="flex h-full items-center justify-center rounded-xl border border-dashed text-sm text-zinc-500">
        No trend data yet.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" />

        <XAxis
          dataKey="day"
          tickFormatter={shortDay}
          interval={4}
          tick={{ fontSize: 12 }}
        />

        <YAxis yAxisId="bp" tick={{ fontSize: 12 }} />
        <YAxis
          yAxisId="pulse"
          orientation="right"
          tick={{ fontSize: 12 }}
          allowDecimals={false}
        />

        <Tooltip
          formatter={(value, name) => [value, name]}
          labelFormatter={(label) => `Day: ${label}`}
        />

        <Legend
          payload={[
            { value: "Systolic (avg)", type: "line", id: "systolicAvg", color: "#2563eb" },
            { value: "Diastolic (avg)", type: "line", id: "diastolicAvg", color: "#16a34a" },
            { value: "Pulse (avg)", type: "line", id: "pulseAvg", color: "#dc2626" },
          ]}
        />

        { }
        <Line
          yAxisId="bp"
          type="monotone"
          dataKey="systolicAvg"
          name="Systolic (avg)"
          stroke="#2563eb"
          dot={false}
          strokeWidth={2}
          connectNulls
        />

        <Line
          yAxisId="bp"
          type="monotone"
          dataKey="diastolicAvg"
          name="Diastolic (avg)"
          stroke="#16a34a"
          dot={false}
          strokeWidth={2}
          connectNulls
        />

        <Line
          yAxisId="pulse"
          type="monotone"
          dataKey="pulseAvg"
          name="Pulse (avg)"
          stroke="#dc2626"
          dot={false}
          strokeWidth={2}
          connectNulls
        />
      </LineChart>
    </ResponsiveContainer>
  );
}