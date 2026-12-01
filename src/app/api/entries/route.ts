import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { exerciseId, weight, reps, sets, notes, date } = body ?? {};

  if (!exerciseId || weight == null || reps == null) {
    return NextResponse.json(
      { error: "exerciseId, weight and reps are required" },
      { status: 400 }
    );
  }

  const entry = await prisma.exerciseEntry.create({
    data: {
      exerciseId,
      weight: Number(weight),
      reps: Number(reps),
      sets: sets != null ? Number(sets) : 1,
      notes: notes || null,
      date: date ? new Date(date) : undefined,
    },
  });
  return NextResponse.json(entry);
}
