// Coach detectors. Step 2 ships the data layer + signatures so the data model
// captures what these need; the Step 3 Review tab will surface their output.

import type { JournalDay } from "@/lib/schemas";
import type { ComputedTrade } from "@/lib/stats";

export type CoachSignal = {
  kind: "tilt" | "rule-violation" | "time-pattern";
  severity: "info" | "warn" | "alert";
  title: string;
  detail: string;
  tradeIds?: string[];
  date?: string;
};

const REVENGE_WINDOW_MIN = 10;

export function detectTilt(trades: ComputedTrade[]): CoachSignal[] {
  if (trades.length < 2) return [];
  const sorted = [...trades].sort(
    (a, b) => new Date(a.entryAt).getTime() - new Date(b.entryAt).getTime(),
  );
  const signals: CoachSignal[] = [];
  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i - 1];
    const cur = sorted[i];
    if (prev.pnlNet >= 0) continue;

    const gapMin =
      (new Date(cur.entryAt).getTime() - new Date(prev.exitAt).getTime()) / 60000;

    if (gapMin >= 0 && gapMin <= REVENGE_WINDOW_MIN) {
      signals.push({
        kind: "tilt",
        severity: "warn",
        title: "Possible revenge trade",
        detail: `Re-entered ${gapMin.toFixed(1)} min after a losing ${prev.pair} trade.`,
        tradeIds: [prev.id, cur.id],
        date: cur.dateKey,
      });
    }
    const sizeJump = cur.size / Math.max(prev.size, 1e-9);
    if (sizeJump >= 1.5) {
      signals.push({
        kind: "tilt",
        severity: "alert",
        title: "Size-up after loss",
        detail: `Size grew ${sizeJump.toFixed(2)}× immediately after a loser.`,
        tradeIds: [prev.id, cur.id],
        date: cur.dateKey,
      });
    }
  }
  return signals;
}

export function detectRuleViolations(
  trades: ComputedTrade[],
  journal: JournalDay[],
): CoachSignal[] {
  const signals: CoachSignal[] = [];

  const journalByDay = new Map(journal.map((j) => [j.date, j]));

  // Group trades by day.
  const byDay = new Map<string, ComputedTrade[]>();
  for (const t of trades) {
    const arr = byDay.get(t.dateKey) ?? [];
    arr.push(t);
    byDay.set(t.dateKey, arr);
  }

  for (const [date, dayTrades] of byDay.entries()) {
    const noStop = dayTrades.filter((t) => !t.stopPrice && !t.liqPrice);
    if (noStop.length > 0) {
      signals.push({
        kind: "rule-violation",
        severity: "warn",
        title: "Trades without a stop",
        detail: `${noStop.length} trade(s) on ${date} had no stop or liq recorded.`,
        tradeIds: noStop.map((t) => t.id),
        date,
      });
    }

    const j = journalByDay.get(date);
    if (j?.pm?.rulesFollowed && j.pm.rulesFollowed.length === 0 && dayTrades.length > 0) {
      signals.push({
        kind: "rule-violation",
        severity: "info",
        title: "No rules checked off",
        detail: `Traded on ${date} but PM checklist had no rules followed.`,
        date,
      });
    }
  }

  return signals;
}

export type SessionStat = {
  bucket: string;
  trades: number;
  winRate: number;
  expectancy: number;
};

export function detectTimePatterns(trades: ComputedTrade[]): {
  bySession: SessionStat[];
  byHour: SessionStat[];
  signals: CoachSignal[];
} {
  const groupBy = (key: (t: ComputedTrade) => string): SessionStat[] => {
    const map = new Map<string, ComputedTrade[]>();
    for (const t of trades) {
      const k = key(t);
      const arr = map.get(k) ?? [];
      arr.push(t);
      map.set(k, arr);
    }
    return [...map.entries()].map(([bucket, ts]) => {
      const wins = ts.filter((t) => t.pnlNet > 0).length;
      const total = ts.reduce((s, t) => s + t.pnlNet, 0);
      return {
        bucket,
        trades: ts.length,
        winRate: ts.length ? wins / ts.length : 0,
        expectancy: ts.length ? total / ts.length : 0,
      };
    });
  };

  const bySession = groupBy((t) => t.session);
  const byHour = groupBy((t) =>
    String(new Date(t.entryAt).getUTCHours()).padStart(2, "0"),
  );

  const signals: CoachSignal[] = [];
  for (const s of bySession) {
    if (s.trades >= 5 && s.expectancy < 0) {
      signals.push({
        kind: "time-pattern",
        severity: "warn",
        title: `Negative edge in ${s.bucket}`,
        detail: `${s.trades} trades, ${(s.winRate * 100).toFixed(0)}% win rate, expectancy ${s.expectancy.toFixed(2)}.`,
      });
    }
  }
  return { bySession, byHour, signals };
}
