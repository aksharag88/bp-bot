import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getUserId } from "@/lib/auth";

export async function GET(req) {
  const userId = await getUserId();
  if (!userId)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const dateParam = searchParams.get("date");

  if (!dateParam) {
    return NextResponse.json({ rows: [] });
  }

  const start = new Date(`${dateParam}T00:00:00.000Z`);
  const end = new Date(`${dateParam}T23:59:59.999Z`);

  const rows = await prisma.bPReading.findMany({
    where: {
      userId,
      takenAt: {
        gte: start,
        lte: end,
      },
    },
    orderBy: { takenAt: "asc" },
  });

  return NextResponse.json({ rows });
}

export async function POST(req) {
  const userId = await getUserId();
  if (!userId)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();

  if (!body.takenAt || !body.systolic || !body.diastolic) {
    return NextResponse.json(
      { error: "Missing required fields" },
      { status: 400 }
    );
  }

  const row = await prisma.bPReading.create({
    data: {
      userId,
      takenAt: new Date(body.takenAt),
      systolic: body.systolic,
      diastolic: body.diastolic,
      pulse: body.pulse ?? null,
    },
  });

  return NextResponse.json({ row });
}