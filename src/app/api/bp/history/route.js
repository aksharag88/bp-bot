import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getUserId } from "@/lib/auth";

export async function GET(req) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const take = Math.min(Number(searchParams.get("take") || 200), 1000);

  const rows = await prisma.bPReading.findMany({
    where: { userId },
    orderBy: { takenAt: "desc" },
    take,
    select: {
      id: true,
      takenAt: true,
      systolic: true,
      diastolic: true,
      pulse: true,
      notes: true,
    },
  });

  return NextResponse.json({ rows });
}