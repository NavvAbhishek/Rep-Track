import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { exerciseId, weight, date } = body ?? {};

  if (!exerciseId || weight == null || weight === "" || Number.isNaN(Number(weight))) {
    return NextResponse.json(
      { error: "exerciseId and a numeric weight are required" },
      { status: 400 }
    );
  }

  const entry = await prisma.exerciseEntry.create({
    data: {
      exerciseId,
      weight: Number(weight),
      date: date ? new Date(date) : undefined,
    },
  });
  return NextResponse.json(entry);
}
