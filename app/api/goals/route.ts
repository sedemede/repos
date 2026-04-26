import { NextResponse } from "next/server";

import { GoalsSchema } from "@/lib/schemas";
import { readGoals, writeGoals } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const goals = await readGoals();
  return NextResponse.json({ goals });
}

export async function PUT(req: Request) {
  const body = await req.json();
  const parsed = GoalsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  await writeGoals(parsed.data);
  return NextResponse.json({ goals: parsed.data });
}
