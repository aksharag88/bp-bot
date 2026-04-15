import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getUserId } from "@/lib/auth";

function startOfDayUTC(d) {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

export async function GET() {
  const userId = await getUserId();
  if (!userId)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const recentBP = await prisma.bPReading.findMany({
    where: { userId },
    orderBy: { takenAt: "desc" },
    take: 40,
    select: {
      id: true,
      takenAt: true,
      systolic: true,
      diastolic: true,
      pulse: true,
      notes: true,
    },
  });

  const now = new Date();
  const start = startOfDayUTC(
    new Date(now.getTime() - 29 * 24 * 60 * 60 * 1000)
  );
  const end = new Date(start.getTime() + 30 * 24 * 60 * 60 * 1000);

  const bp30 = await prisma.bPReading.findMany({
    where: {
      userId,
      takenAt: { gte: start, lt: end },
    },
    orderBy: { takenAt: "asc" },
    select: {
      takenAt: true,
      systolic: true,
      diastolic: true,
      pulse: true, 
    },
  });

  const bpBuckets = new Map();

  const dayKey = (d) =>
    startOfDayUTC(d).toISOString().slice(0, 10);

  for (const r of bp30) {
    const k = dayKey(r.takenAt);

    const bucket = bpBuckets.get(k) || {
      sSum: 0,
      dSum: 0,
      pSum: 0,
      n: 0,
    };

    bucket.sSum += r.systolic;
    bucket.dSum += r.diastolic;
    if (typeof r.pulse === "number") {
      bucket.pSum += r.pulse;
    }
    bucket.n += 1;

    bpBuckets.set(k, bucket);
  }

  const chart30 = [];

  for (let i = 0; i < 30; i++) {
    const d = new Date(start.getTime() + i * 24 * 60 * 60 * 1000);
    const k = d.toISOString().slice(0, 10);

    const bp = bpBuckets.get(k);

    chart30.push({
      day: k,
      systolicAvg: bp ? Math.round(bp.sSum / bp.n) : null,
      diastolicAvg: bp ? Math.round(bp.dSum / bp.n) : null,
      pulseAvg:
        bp && bp.pSum > 0
          ? Math.round(bp.pSum / bp.n)
          : null,
    });
  }

  const last7 = chart30.slice(23);
  const prev7 = chart30.slice(16, 23);

  const avg = (arr) => {
    const vals = arr
      .map((x) => x.systolicAvg)
      .filter((v) => typeof v === "number");
    if (vals.length < 3) return null;
    return vals.reduce((a, b) => a + b, 0) / vals.length;
  };

  const a1 = avg(last7);
  const a0 = avg(prev7);
  const systolicDelta7 =
    a1 == null || a0 == null ? null : Math.round(a1 - a0);

  return NextResponse.json({
    recentBP,
    chart30,
    trends: { systolicDelta7 },
  });
}