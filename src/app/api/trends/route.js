import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getUserId } from "@/lib/auth";

export async function GET() {
  const userId = await getUserId();
  if (!userId)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const bpRows = await prisma.bpReading.findMany({
    where: { userId },
    orderBy: { takenAt: "asc" },
  });

  const daily = {};

  for (const r of bpRows) {
    const day = r.takenAt.toISOString().slice(0, 10);

    if (!daily[day]) {
      daily[day] = {
        day,
        systolicSum: 0,
        diastolicSum: 0,
        count: 0,
      };
    }

    daily[day].systolicSum += r.systolic;
    daily[day].diastolicSum += r.diastolic;
    daily[day].count += 1;
  }

  const result = Object.values(daily).map((d) => ({
    day: d.day,
    systolicAvg: Math.round(d.systolicSum / d.count),
    diastolicAvg: Math.round(d.diastolicSum / d.count),
    exerciseMinutes: 0, // add aggregation later
  }));

  return NextResponse.json({ rows: result });
}