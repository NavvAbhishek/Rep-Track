import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const month = req.nextUrl.searchParams.get("month");
  if (!month) {
    return NextResponse.json({ error: "month is required, e.g. 2026-12" }, { status: 400 });
  }
  const start = new Date(`${month}-01T00:00:00.000Z`);
  const end = new Date(start);
  end.setUTCMonth(end.getUTCMonth() + 1);

  const logs = await prisma.workoutLog.findMany({
    where: { date: { gte: start, lt: end } },
  });
  return NextResponse.json(logs);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const date = body?.date;
  const type = body?.type === "abs" ? "abs" : "normal";
  if (!date) {
    return NextResponse.json({ error: "date is required, e.g. 2026-12-01" }, { status: 400 });
  }
  const dateOnly = new Date(`${date}T00:00:00.000Z`);

  const existing = await prisma.workoutLog.findUnique({ where: { date: dateOnly } });
  const current = existing ?? { normal: false, abs: false };
  const next = { ...current, [type]: !current[type] };

  if (!next.normal && !next.abs) {
    if (existing) await prisma.workoutLog.delete({ where: { date: dateOnly } });
    return NextResponse.json({ date, normal: false, abs: false });
  }

  await prisma.workoutLog.upsert({
    where: { date: dateOnly },
    update: { normal: next.normal, abs: next.abs },
    create: { date: dateOnly, normal: next.normal, abs: next.abs },
  });
  return NextResponse.json({ date, normal: next.normal, abs: next.abs });
}
