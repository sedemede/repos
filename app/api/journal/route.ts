import { NextResponse } from "next/server";

import { JournalDaySchema } from "@/lib/schemas";
import { listJournalDays, readJournalDay, writeJournalDay } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const date = url.searchParams.get("date");
  if (date) {
    const day = await readJournalDay(date);
    return NextResponse.json({ day });
  }
  const dates = await listJournalDays();
  const days = await Promise.all(dates.map((d) => readJournalDay(d)));
  return NextResponse.json({ days: days.filter(Boolean) });
}

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = JournalDaySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  await writeJournalDay(parsed.data);
  return NextResponse.json({ day: parsed.data }, { status: 201 });
}
