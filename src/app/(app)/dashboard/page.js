"use client";

import { useEffect, useMemo, useState } from "react";
import BPQuickAdd from "@/components/dashboard/BPQuickAdd";
import FoodExerciseQuickAdd from "@/components/dashboard/FoodExerciseQuickAdd";
import RecentBP from "@/components/dashboard/RecentBP";
import TrendsChart from "@/components/dashboard/TrendsChart";

export default function DashboardPage() {
  const [recentBP, setRecentBP] = useState([]);
  const [chart30, setChart30] = useState([]);
  const [trends, setTrends] = useState({ systolicDelta7: null });
  const [loading, setLoading] = useState(true);

  async function loadSummary() {
    setLoading(true);

    const res = await fetch("/api/dashboard/summary", {
      credentials: "include",
      cache: "no-store",
    });

    if (!res.ok) {
      setLoading(false);
      return;
    }

    const data = await res.json();

    // IMPORTANT: console log to debug chart
    console.log("Dashboard summary:", data);

    setRecentBP(data.recentBP || []);
    setChart30(data.chart30 || []);
    setTrends(data.trends || { systolicDelta7: null });

    setLoading(false);
  }

  useEffect(() => {
    loadSummary();
  }, []);

  const trendLabel = useMemo(() => {
    if (trends?.systolicDelta7 == null) return "Not enough data yet";
    const n = trends.systolicDelta7;
    if (n > 0) return `Systolic up ~${n} vs prior week`;
    if (n < 0) return `Systolic down ~${Math.abs(n)} vs prior week`;
    return "Systolic flat vs prior week";
  }, [trends]);

  return (
    <main className="min-h-screen px-6 py-8">
      <div className="mx-auto w-full max-w-6xl">
        {/* Header */}
        <div className="flex flex-col gap-2">
          <h1 className="text-4xl font-semibold tracking-tight text-zinc-900">
            Welcome to your BP Bot!
          </h1>
          <p className="text-zinc-500">
            {loading ? "Loading your insights…" : trendLabel}
          </p>
        </div>

        {/* Grid */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* LEFT COLUMN */}
          <section className="lg:col-span-4 flex flex-col gap-6">
            <div className="rounded-2xl border bg-white p-5 shadow-sm">
              <h2 className="text-lg font-semibold text-zinc-900">
                Log BP
              </h2>
              <div className="mt-4">
                <BPQuickAdd onSaved={loadSummary} />
              </div>
            </div>

            <div className="rounded-2xl border bg-white p-5 shadow-sm">
              <h2 className="text-lg font-semibold text-zinc-900">
                Recent Readings
              </h2>
              <div className="mt-4">
                <RecentBP rows={recentBP} />
              </div>
            </div>
          </section>

          {/* RIGHT COLUMN */}
          <section className="lg:col-span-8 flex flex-col gap-6">
            <div className="rounded-2xl border bg-white p-5 shadow-sm">
              <h2 className="text-lg font-semibold text-zinc-900">
                Log Food & Exercise
              </h2>

              <div className="mt-4">
                <FoodExerciseQuickAdd onSaved={loadSummary} />
              </div>
            </div>

            <div className="rounded-2xl border bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-zinc-900">
                  30-Day Trends
                </h2>
                <span className="text-sm text-zinc-500">
                  BP averages & pulse
                </span>
              </div>

              <div className="mt-4 h-[360px]">
                <TrendsChart data={chart30} />
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}