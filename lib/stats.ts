import type { Trade } from "@/lib/schemas";

export type ComputedTrade = Trade & {
  pnlGross: number;
  pnlNet: number;
  rMultiple: number | null;
  durationSec: number;
  session: "Asia" | "EU" | "US" | "Off";
  dateKey: string; // YYYY-MM-DD (UTC)
};

function sessionFor(iso: string): ComputedTrade["session"] {
  const h = new Date(iso).getUTCHours();
  if (h >= 0 && h < 7) return "Asia";
  if (h >= 7 && h < 13) return "EU";
  if (h >= 13 && h < 21) return "US";
  return "Off";
}

function dateKey(iso: string): string {
  return iso.slice(0, 10);
}

export function computeTrade(t: Trade): ComputedTrade {
  const direction = t.side === "long" ? 1 : -1;
  const pnlGross = (t.exitPrice - t.entryPrice) * t.size * direction;
  const pnlNet = pnlGross - (t.feesUsd ?? 0) + (t.fundingUsd ?? 0);

  // R-multiple: needs a stop. Prefer explicit stopPrice, else fall back to liq.
  const stop = t.stopPrice ?? t.liqPrice;
  let rMultiple: number | null = null;
  if (stop && stop !== t.entryPrice) {
    const riskPerUnit = Math.abs(t.entryPrice - stop);
    const risk = riskPerUnit * t.size;
    if (risk > 0) rMultiple = pnlNet / risk;
  }

  const durationSec = Math.max(
    0,
    Math.round((new Date(t.exitAt).getTime() - new Date(t.entryAt).getTime()) / 1000),
  );

  return {
    ...t,
    pnlGross,
    pnlNet,
    rMultiple,
    durationSec,
    session: sessionFor(t.entryAt),
    dateKey: dateKey(t.entryAt),
  };
}

export function computeAll(trades: Trade[]): ComputedTrade[] {
  return trades.map(computeTrade);
}

export type Kpis = {
  totalPnl: number;
  tradeCount: number;
  winRate: number; // 0..1
  profitFactor: number; // gross wins / |gross losses|
  expectancy: number; // avg P&L per trade
  maxDrawdown: number; // worst peak-to-trough on cumulative P&L
  avgWin: number;
  avgLoss: number;
  bestTrade: number;
  worstTrade: number;
};

export function computeKpis(trades: ComputedTrade[]): Kpis {
  if (trades.length === 0) {
    return {
      totalPnl: 0,
      tradeCount: 0,
      winRate: 0,
      profitFactor: 0,
      expectancy: 0,
      maxDrawdown: 0,
      avgWin: 0,
      avgLoss: 0,
      bestTrade: 0,
      worstTrade: 0,
    };
  }

  const sorted = [...trades].sort(
    (a, b) => new Date(a.exitAt).getTime() - new Date(b.exitAt).getTime(),
  );

  const wins = sorted.filter((t) => t.pnlNet > 0);
  const losses = sorted.filter((t) => t.pnlNet < 0);
  const grossWin = wins.reduce((s, t) => s + t.pnlNet, 0);
  const grossLoss = losses.reduce((s, t) => s + t.pnlNet, 0);
  const totalPnl = sorted.reduce((s, t) => s + t.pnlNet, 0);

  let peak = 0;
  let cum = 0;
  let maxDrawdown = 0;
  for (const t of sorted) {
    cum += t.pnlNet;
    if (cum > peak) peak = cum;
    const dd = peak - cum;
    if (dd > maxDrawdown) maxDrawdown = dd;
  }

  return {
    totalPnl,
    tradeCount: sorted.length,
    winRate: wins.length / sorted.length,
    profitFactor: grossLoss === 0 ? (grossWin > 0 ? Infinity : 0) : grossWin / Math.abs(grossLoss),
    expectancy: totalPnl / sorted.length,
    maxDrawdown,
    avgWin: wins.length ? grossWin / wins.length : 0,
    avgLoss: losses.length ? grossLoss / losses.length : 0,
    bestTrade: Math.max(...sorted.map((t) => t.pnlNet)),
    worstTrade: Math.min(...sorted.map((t) => t.pnlNet)),
  };
}

export type DayBucket = {
  date: string;
  pnlNet: number;
  tradeCount: number;
  bestR: number | null;
};

export function bucketByDay(trades: ComputedTrade[]): Map<string, DayBucket> {
  const map = new Map<string, DayBucket>();
  for (const t of trades) {
    const cur = map.get(t.dateKey) ?? {
      date: t.dateKey,
      pnlNet: 0,
      tradeCount: 0,
      bestR: null,
    };
    cur.pnlNet += t.pnlNet;
    cur.tradeCount += 1;
    if (t.rMultiple != null) {
      cur.bestR = cur.bestR == null ? t.rMultiple : Math.max(cur.bestR, t.rMultiple);
    }
    map.set(t.dateKey, cur);
  }
  return map;
}

export function todayKey(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function weekStartKey(now = new Date()): string {
  // Monday-based ISO week start (UTC).
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const day = d.getUTCDay() || 7;
  if (day !== 1) d.setUTCDate(d.getUTCDate() - (day - 1));
  return d.toISOString().slice(0, 10);
}
