"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";

import { computeAll } from "@/lib/stats";
import type { Trade, TradeInput } from "@/lib/schemas";
import { fmtDuration, fmtUsd } from "@/lib/utils";

import { TradeForm } from "./trade-form";

export function TradesView({ initial }: { initial: Trade[] }) {
  const [trades, setTrades] = useState<Trade[]>(initial);
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState("");

  const computed = useMemo(() => computeAll(trades), [trades]);

  const filtered = useMemo(() => {
    if (!filter.trim()) return computed;
    const f = filter.toLowerCase();
    return computed.filter((t) =>
      [t.pair, t.exchange, t.setup, ...t.mistakes, t.notes]
        .filter(Boolean)
        .some((s) => s.toLowerCase().includes(f)),
    );
  }, [computed, filter]);

  async function createTrade(input: TradeInput) {
    const res = await fetch("/api/trades", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
    });
    if (!res.ok) {
      alert("Failed to add trade");
      return;
    }
    const { trade } = (await res.json()) as { trade: Trade };
    setTrades((cur) => [...cur, trade]);
    setOpen(false);
  }

  async function deleteTrade(id: string) {
    if (!confirm("Delete this trade?")) return;
    const res = await fetch(`/api/trades/${id}`, { method: "DELETE" });
    if (!res.ok) {
      alert("Failed to delete trade");
      return;
    }
    setTrades((cur) => cur.filter((t) => t.id !== id));
  }

  return (
    <>
      <div className="mb-4 flex items-center gap-3">
        <input
          className="input flex-1 max-w-xs"
          placeholder="Filter pair, setup, mistake…"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
        <button className="btn-primary" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" /> Add trade
        </button>
      </div>

      <div className="panel overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-bg-elevated text-xs uppercase tracking-wider text-text-muted">
            <tr className="text-left">
              <th className="px-4 py-3 font-normal">Time</th>
              <th className="px-4 py-3 font-normal">Pair</th>
              <th className="px-4 py-3 font-normal">Side</th>
              <th className="px-4 py-3 font-normal">Exchange</th>
              <th className="px-4 py-3 font-normal">Setup</th>
              <th className="px-4 py-3 font-normal text-right">Size</th>
              <th className="px-4 py-3 font-normal text-right">Lev</th>
              <th className="px-4 py-3 font-normal text-right">Hold</th>
              <th className="px-4 py-3 font-normal text-right">P&L</th>
              <th className="px-4 py-3 font-normal text-right">R</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={11}
                  className="px-4 py-12 text-center text-sm text-text-secondary"
                >
                  No trades yet — click <span className="text-accent">Add trade</span> to get started.
                </td>
              </tr>
            ) : (
              [...filtered]
                .sort(
                  (a, b) =>
                    new Date(b.exitAt).getTime() - new Date(a.exitAt).getTime(),
                )
                .map((t) => (
                  <tr key={t.id} className="border-t border-border-subtle hover:bg-bg-elevated/40">
                    <td className="px-4 py-3 text-text-secondary">
                      {new Date(t.entryAt).toISOString().replace("T", " ").slice(0, 16)}
                    </td>
                    <td className="px-4 py-3 font-mono">{t.pair}</td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          "rounded px-2 py-0.5 text-xs " +
                          (t.side === "long"
                            ? "bg-pnl-upBg text-pnl-up"
                            : "bg-pnl-downBg text-pnl-down")
                        }
                      >
                        {t.side}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-text-secondary">{t.exchange}</td>
                    <td className="px-4 py-3 text-text-secondary">{t.setup || "—"}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">{t.size}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">{t.leverage}×</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-text-secondary">
                      {fmtDuration(t.durationSec)}
                    </td>
                    <td
                      className={
                        "px-4 py-3 text-right font-mono tabular-nums " +
                        (t.pnlNet > 0
                          ? "text-pnl-up"
                          : t.pnlNet < 0
                            ? "text-pnl-down"
                            : "")
                      }
                    >
                      {fmtUsd(t.pnlNet)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-text-secondary">
                      {t.rMultiple == null ? "—" : `${t.rMultiple.toFixed(2)}R`}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        className="btn-ghost p-1.5"
                        title="Delete"
                        onClick={() => deleteTrade(t.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
            )}
          </tbody>
        </table>
      </div>

      {open ? <TradeForm onSubmit={createTrade} onCancel={() => setOpen(false)} /> : null}
    </>
  );
}
