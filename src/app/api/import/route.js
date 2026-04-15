import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getUserId } from "@/lib/auth";

function asDate(v) {
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return null;
  return d;
}

export async function POST(req) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { kind, rows } = await req.json();

  if (!kind || !Array.isArray(rows)) {
    return NextResponse.json({ error: "Bad payload" }, { status: 400 });
  }

  if (kind === "bp") {
    const data = rows
      .map((r) => {
        const takenAt = asDate(r.takenAt);
        const systolic = Number(r.systolic);
        const diastolic = Number(r.diastolic);
        if (!takenAt || !systolic || !diastolic) return null;

        return {
          userId,
          takenAt,
          systolic,
          diastolic,
          pulse: r.pulse ? Number(r.pulse) : null,
          notes: r.notes ? String(r.notes) : null,
        };
      })
      .filter(Boolean);

    if (!data.length) return NextResponse.json({ ok: true, inserted: 0 });

    await prisma.bPReading.createMany({ data, skipDuplicates: true });
    return NextResponse.json({ ok: true, inserted: data.length });
  }

  if (kind === "food") {
    const data = rows
      .map((r) => {
        const eatenAt = asDate(r.eatenAt);
        if (!eatenAt || !r.summary) return null;
        return {
          userId,
          eatenAt,
          summary: String(r.summary),
          calories: r.calories ? Number(r.calories) : null,
          notes: r.notes ? String(r.notes) : null,
        };
      })
      .filter(Boolean);

    if (!data.length) return NextResponse.json({ ok: true, inserted: 0 });

    await prisma.foodLog.createMany({ data, skipDuplicates: true });
    return NextResponse.json({ ok: true, inserted: data.length });
  }

  if (kind === "exercise") {
    const data = rows
      .map((r) => {
        const performedAt = asDate(r.performedAt);
        const minutes = Number(r.minutes);
        if (!performedAt || !minutes) return null;

        return {
          userId,
          performedAt,
          minutes,
          type: r.type ? String(r.type) : null,
          intensity: r.intensity ? String(r.intensity) : null,
          notes: r.notes ? String(r.notes) : null,
        };
      })
      .filter(Boolean);

    if (!data.length) return NextResponse.json({ ok: true, inserted: 0 });

    await prisma.exerciseLog.createMany({ data, skipDuplicates: true });
    return NextResponse.json({ ok: true, inserted: data.length });
  }

  return NextResponse.json({ error: "Unknown kind" }, { status: 400 });
}