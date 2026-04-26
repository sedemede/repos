import { NextResponse } from "next/server";

import { RulesSchema } from "@/lib/schemas";
import { readRules, writeRules } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const rules = await readRules();
  return NextResponse.json({ rules });
}

export async function PUT(req: Request) {
  const body = await req.json();
  const parsed = RulesSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  await writeRules(parsed.data);
  return NextResponse.json({ rules: parsed.data });
}
