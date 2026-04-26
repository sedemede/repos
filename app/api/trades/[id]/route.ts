import { NextResponse } from "next/server";

import { TradeInputSchema, TradeSchema } from "@/lib/schemas";
import { readTrades, writeTrades } from "@/lib/store";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Params) {
  const { id } = await params;
  const body = await req.json();
  const parsed = TradeInputSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const trades = await readTrades();
  const idx = trades.findIndex((t) => t.id === id);
  if (idx < 0) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  const merged = TradeSchema.parse({
    ...trades[idx],
    ...parsed.data,
    updatedAt: new Date().toISOString(),
  });
  trades[idx] = merged;
  await writeTrades(trades);
  return NextResponse.json({ trade: merged });
}

export async function DELETE(_req: Request, { params }: Params) {
  const { id } = await params;
  const trades = await readTrades();
  const next = trades.filter((t) => t.id !== id);
  if (next.length === trades.length) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  await writeTrades(next);
  return NextResponse.json({ ok: true });
}
