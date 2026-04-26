import { NextResponse } from "next/server";
import { ulid } from "ulid";

import { TradeInputSchema, TradeSchema } from "@/lib/schemas";
import { readTrades, writeTrades } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const trades = await readTrades();
  return NextResponse.json({ trades });
}

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = TradeInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const now = new Date().toISOString();
  const trade = TradeSchema.parse({
    ...parsed.data,
    id: ulid(),
    createdAt: now,
    updatedAt: now,
  });
  const trades = await readTrades();
  trades.push(trade);
  await writeTrades(trades);
  return NextResponse.json({ trade }, { status: 201 });
}
