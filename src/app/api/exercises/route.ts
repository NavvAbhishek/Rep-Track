import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const exercises = await prisma.exercise.findMany({
    orderBy: [{ day: "asc" }, { order: "asc" }, { name: "asc" }],
    include: { entries: { orderBy: { date: "desc" } } },
  });
  return NextResponse.json(exercises);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const name = body?.name?.trim();
  if (!name) {
    return NextResponse.json({ error: "name is required" }, { status: 400 });
  }
  const day = body?.day?.trim() || null;
  const target = body?.target?.trim() || null;
  const order = body?.order != null ? Number(body.order) : 0;

  const exercise = await prisma.exercise.create({ data: { name, day, target, order } });
  return NextResponse.json(exercise);
}
