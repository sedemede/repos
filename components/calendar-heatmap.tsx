"use client";

import { useMemo, useState } from "react";

import type { DayBucket } from "@/lib/stats";
import { fmtUsd } from "@/lib/utils";

function ymd(d: Date) {
  return d.toISOString().slice(0, 10);
}

function startOfMonth(d: Date) {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1));
}

function addMonths(d: Date, n: number) {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1));
}

function daysInMonth(d: Date) {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
}

const DOW = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function CalendarHeatmap({ buckets }: { buckets: DayBucket[] }) {
  const [cursor, setCursor] = useState<Date>(() => startOfMonth(new Date()));

  const byDate = useMemo(() => {
    const m = new Map<string, DayBucket>();
    for (const b of buckets) m.set(b.date, b);
    return m;
  }, [buckets]);

  const max = useMemo(() => {
    let m = 0;
    for (const b of buckets) m = Math.max(m, Math.abs(b.pnlNet));
    return m || 1;
  }, [buckets]);

  const monthName = cursor.toLocaleString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  const dim = daysInMonth(cursor);
  const firstDow = (new Date(Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth(), 1)).getUTCDay() + 6) % 7;

  const cells: Array<{ date: string; bucket: DayBucket | undefined } | null> = [];
  for (let i = 0; i < firstDow; i++) cells.push(null);
  for (let day = 1; day <= dim; day++) {
    const d = new Date(Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth(), day));
    const date = ymd(d);
    cells.push({ date, bucket: byDate.get(date) });
  }
  while (cells.length % 7 !== 0) cells.push(null);

  const monthTotal = cells.reduce(
    (s, c) => (c?.bucket ? s + c.bucket.pnlNet : s),
    0,
  );
  const monthTrades = cells.reduce(
    (s, c) => (c?.bucket ? s + c.bucket.tradeCount : s),
    0,
  );

  return (
    <div className="panel p-5">
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button className="btn-outline" onClick={() => setCursor((c) => addMonths(c, -1))}>
            ←
          </button>
          <h2 className="text-lg font-semibold">{monthName}</h2>
          <button className="btn-outline" onClick={() => setCursor((c) => addMonths(c, 1))}>
            →
          </button>
        </div>
        <div className="text-sm text-text-secondary">
          <span className="font-mono tabular-nums">
            {monthTrades} trades · <span className={monthTotal > 0 ? "text-pnl-up" : monthTotal < 0 ? "text-pnl-down" : ""}>{fmtUsd(monthTotal)}</span>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2 text-xs text-text-muted">
        {DOW.map((d) => (
          <div key={d} className="px-1 py-1">
            {d}
          </div>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-2">
        {cells.map((c, i) =>
          c == null ? (
            <div key={i} className="h-20 rounded-md bg-bg-base/40" />
          ) : (
            <DayCell key={i} cell={c} max={max} />
          ),
        )}
      </div>
    </div>
  );
}

function DayCell({
  cell,
  max,
}: {
  cell: { date: string; bucket: DayBucket | undefined };
  max: number;
}) {
  const b = cell.bucket;
  const intensity = b ? Math.min(1, Math.abs(b.pnlNet) / max) : 0;
  const bg = !b
    ? "bg-bg-elevated"
    : b.pnlNet > 0
      ? `rgba(34,197,94,${0.12 + 0.55 * intensity})`
      : b.pnlNet < 0
        ? `rgba(239,68,68,${0.12 + 0.55 * intensity})`
        : "bg-bg-elevated";

  const day = Number(cell.date.slice(8, 10));
  const tooltip = b
    ? `${cell.date} • ${b.tradeCount} trade${b.tradeCount === 1 ? "" : "s"} • ${fmtUsd(b.pnlNet)}${b.bestR != null ? ` • best ${b.bestR.toFixed(2)}R` : ""}`
    : cell.date;

  return (
    <div
      title={tooltip}
      className="h-20 rounded-md border border-border-subtle p-2 text-xs"
      style={typeof bg === "string" && bg.startsWith("rgba") ? { backgroundColor: bg } : undefined}
    >
      <div className="text-text-secondary">{day}</div>
      {b ? (
        <>
          <div
            className={
              "mt-1 font-mono text-sm tabular-nums " +
              (b.pnlNet > 0 ? "text-pnl-up" : b.pnlNet < 0 ? "text-pnl-down" : "")
            }
          >
            {fmtUsd(b.pnlNet)}
          </div>
          <div className="text-[10px] text-text-muted">
            {b.tradeCount} · {b.bestR != null ? `${b.bestR.toFixed(1)}R` : "—"}
          </div>
        </>
      ) : null}
    </div>
  );
}
