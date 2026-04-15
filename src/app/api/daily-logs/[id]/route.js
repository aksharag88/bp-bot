import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getUserId } from "@/lib/auth";

export async function PATCH(req, context) {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params; 

  const body = await req.json();

  const existing = await prisma.dailyLog.findUnique({
    where: { id },
  });

  if (!existing || existing.userId !== userId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const row = await prisma.dailyLog.update({
    where: { id },
    data: {
      food: body.food ?? null,
      exercise: body.exercise ?? null,
      notes: body.notes ?? null,
    },
  });

  return NextResponse.json({ row });
}

export async function DELETE(req, context) {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params; 

  const existing = await prisma.dailyLog.findUnique({
    where: { id },
  });

  if (!existing || existing.userId !== userId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.dailyLog.delete({
    where: { id },
  });

  return NextResponse.json({ success: true });
}