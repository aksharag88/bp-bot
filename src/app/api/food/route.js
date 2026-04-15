import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getUserId } from "@/lib/auth";

export async function GET() {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rows = await prisma.foodLog.findMany({
    where: { userId },
    orderBy: { eatenAt: "desc" },
    take: 200,
  });

  return NextResponse.json({ rows });
}

export async function POST(req) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  if (!body.summary) return NextResponse.json({ error: "Missing summary" }, { status: 400 });

  const eatenAt = body.eatenAt ? new Date(body.eatenAt) : new Date();

  const created = await prisma.foodLog.create({
    data: {
      userId,
      eatenAt,
      summary: String(body.summary),
      calories: body.calories ? Number(body.calories) : null,
      proteinG: body.proteinG ? Number(body.proteinG) : null,
      carbsG: body.carbsG ? Number(body.carbsG) : null,
      fatG: body.fatG ? Number(body.fatG) : null,
      notes: body.notes || null,
    },
  });

  return NextResponse.json({ row: created });
}