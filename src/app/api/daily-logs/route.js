import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getUserId } from "@/lib/auth";

function appendWithComma(existing, addition) {
  if (!addition || addition.trim() === "") return existing ?? null;
  if (!existing) return addition;
  return `${existing}, ${addition}`;
}

export async function GET() {
  const userId = await getUserId();
  if (!userId)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rows = await prisma.dailyLog.findMany({
    where: { userId },
    orderBy: { date: "desc" },
  });

  return NextResponse.json({ rows });
}

export async function POST(req) {
  const userId = await getUserId();
  if (!userId)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const date = new Date(body.date);

  const existing = await prisma.dailyLog.findUnique({
    where: {
      userId_date: { userId, date },
    },
  });

  if (!existing) {
    const row = await prisma.dailyLog.create({
      data: {
        userId,
        date,
        food: body.food || null,
        exercise: body.exercise || null,
        notes: body.notes || null,
      },
    });

    return NextResponse.json({ row });
  }

  const updated = await prisma.dailyLog.update({
    where: {
      userId_date: { userId, date },
    },
    data: {
      food: appendWithComma(existing.food, body.food),
      exercise: appendWithComma(existing.exercise, body.exercise),
      notes: appendWithComma(existing.notes, body.notes),
    },
  });

  return NextResponse.json({ row: updated });
}