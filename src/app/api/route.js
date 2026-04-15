import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const readings = await prisma.bPReading.findMany({
    orderBy: { takenAt: "desc" },
  });

  return NextResponse.json({ rows: readings });
}

export async function POST(req) {
  const body = await req.json();

  const reading = await prisma.bPReading.create({
    data: {
      takenAt: new Date(body.takenAt),
      systolic: body.systolic,
      diastolic: body.diastolic,
    },
  });

  return NextResponse.json({ row: reading });
}