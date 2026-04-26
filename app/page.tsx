import Link from "next/link";

import { KpiTile } from "@/components/kpi-tile";
import { PageHeader } from "@/components/page-header";
import { readGoals, readTrades } from "@/lib/store";
import { computeAll, computeKpis, todayKey, weekStartKey } from "@/lib/stats";
import { fmtNum, fmtPct, fmtUsd } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [trades, goals] = await Promise.all([readTrades(), readGoals()]);
  const computed = computeAll(trades);
  const kpis = computeKpis(computed);

  const today = todayKey();
  const weekStart = weekStartKey();
  const todayPnl = computed
    .filter((t) => t.dateKey === today)
    .reduce((s, t) => s + t.pnlNet, 0);
  const weekPnl = computed
    .filter((t) => t.dateKey >= weekStart)
    .reduce((s, t) => s + t.pnlNet, 0);

  const recent = [...computed]
    .sort((a, b) => new Date(b.exitAt).getTime() - new Date(a.exitAt).getTime())
    .slice(0, 8);

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Crypto perp scalping — live P&L, edge, and today's focus."
        actions={
          <Link href="/trades" className="btn-primary">
            Add today
          </Link>
        }
      />

      <section className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        <KpiTile
          label="Total P&L"
          value={fmtUsd(kpis.totalPnl)}
          tone={kpis.totalPnl > 0 ? "up" : kpis.totalPnl < 0 ? "down" : "neutral"}
          hint={`${kpis.tradeCount} trade${kpis.tradeCount === 1 ? "" : "s"}`}
        />
        <KpiTile label="Win Rate" value={fmtPct(kpis.winRate)} hint={`avg win ${fmtUsd(kpis.avgWin)}`} />
        <KpiTile
          label="Profit Factor"
          value={isFinite(kpis.profitFactor) ? fmtNum(kpis.profitFactor) : "∞"}
          hint={`avg loss ${fmtUsd(kpis.avgLoss)}`}
        />
        <KpiTile
          label="Expectancy"
          value={fmtUsd(kpis.expectancy)}
          tone={kpis.expectancy > 0 ? "up" : kpis.expectancy < 0 ? "down" : "neutral"}
          hint="per trade"
        />
        <KpiTile
          label="Max Drawdown"
          value={fmtUsd(-kpis.maxDrawdown)}
          tone={kpis.maxDrawdown > 0 ? "down" : "neutral"}
          hint="peak-to-trough"
        />
      </section>

      <section className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="panel p-5 lg:col-span-1">
          <div className="text-xs uppercase tracking-wider text-text-muted">Today</div>
          <div
            className={
              "mt-2 font-mono text-3xl font-semibold tabular-nums " +
              (todayPnl > 0 ? "text-pnl-up" : todayPnl < 0 ? "text-pnl-down" : "")
            }
          >
            {fmtUsd(todayPnl)}
          </div>
          <GoalBar label="Daily goal" value={todayPnl} target={goals.dailyPnlTarget} />
          <GoalBar label="Weekly goal" value={weekPnl} target={goals.weeklyPnlTarget} />
        </div>

        <div className="panel p-5 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <div className="text-xs uppercase tracking-wider text-text-muted">Recent trades</div>
            <Link href="/trades" className="text-xs text-text-secondary hover:text-text-primary">
              View all →
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="text-sm text-text-secondary">
              No trades yet. Head over to{" "}
              <Link href="/trades" className="text-accent hover:underline">
                Trades
              </Link>{" "}
              to log your first one.
            </p>
          ) : (
            <table className="w-full text-sm">
              <thead className="text-xs uppercase tracking-wider text-text-muted">
                <tr className="text-left">
                  <th className="py-2 font-normal">Pair</th>
                  <th className="py-2 font-normal">Side</th>
                  <th className="py-2 font-normal">Exchange</th>
                  <th className="py-2 font-normal text-right">P&L</th>
                  <th className="py-2 font-normal text-right">R</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((t) => (
                  <tr key={t.id} className="border-t border-border-subtle">
                    <td className="py-2 font-mono">{t.pair}</td>
                    <td className="py-2 capitalize">{t.side}</td>
                    <td className="py-2 text-text-secondary">{t.exchange}</td>
                    <td
                      className={
                        "py-2 text-right font-mono tabular-nums " +
                        (t.pnlNet > 0 ? "text-pnl-up" : t.pnlNet < 0 ? "text-pnl-down" : "")
                      }
                    >
                      {fmtUsd(t.pnlNet)}
                    </td>
                    <td className="py-2 text-right font-mono tabular-nums text-text-secondary">
                      {t.rMultiple == null ? "—" : `${t.rMultiple.toFixed(2)}R`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </>
  );
}

function GoalBar({ label, value, target }: { label: string; value: number; target: number }) {
  const pct = target > 0 ? Math.max(0, Math.min(1, value / target)) : 0;
  return (
    <div className="mt-4">
      <div className="flex items-center justify-between text-xs text-text-secondary">
        <span>{label}</span>
        <span className="font-mono tabular-nums">
          {fmtUsd(value)} / {fmtUsd(target)}
        </span>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-bg-elevated">
        <div
          className="h-full bg-accent transition-all"
          style={{ width: `${pct * 100}%` }}
        />
      </div>
    </div>
  );
}
