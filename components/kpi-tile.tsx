import { cn } from "@/lib/utils";

export function KpiTile({
  label,
  value,
  hint,
  tone = "neutral",
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "neutral" | "up" | "down";
}) {
  return (
    <div className="panel p-5">
      <div className="text-xs uppercase tracking-wider text-text-muted">{label}</div>
      <div
        className={cn(
          "mt-2 font-mono text-2xl font-semibold tabular-nums",
          tone === "up" && "text-pnl-up",
          tone === "down" && "text-pnl-down",
        )}
      >
        {value}
      </div>
      {hint ? <div className="mt-1 text-xs text-text-secondary">{hint}</div> : null}
    </div>
  );
}
