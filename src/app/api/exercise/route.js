import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getUserId } from "@/lib/auth";

export async function GET() {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rows = await prisma.exerciseLog.findMany({
    where: { userId },
    orderBy: { performedAt: "desc" },
    take: 200,
  });

  return NextResponse.json({ rows });
}

export async function POST(req) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const minutes = Number(body.minutes);
  if (!minutes) return NextResponse.json({ error: "Missing minutes" }, { status: 400 });

  const performedAt = body.performedAt ? new Date(body.performedAt) : new Date();

  const created = await prisma.exerciseLog.create({
    data: {
      userId,
      performedAt,
      minutes,
      type: body.type || null,
      intensity: body.intensity || null,
      notes: body.notes || null,
    },
  });

  return NextResponse.json({ row: created });
}