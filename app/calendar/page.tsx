import { PageHeader } from "@/components/page-header";
import { CalendarHeatmap } from "@/components/calendar-heatmap";
import { readTrades } from "@/lib/store";
import { bucketByDay, computeAll } from "@/lib/stats";

export const dynamic = "force-dynamic";

export default async function CalendarPage() {
  const trades = await readTrades();
  const computed = computeAll(trades);
  const buckets = bucketByDay(computed);

  return (
    <>
      <PageHeader
        title="Calendar"
        subtitle="Daily P&L heatmap. Click a day to drill into trades and journal."
      />
      <CalendarHeatmap buckets={Array.from(buckets.values())} />
    </>
  );
}
