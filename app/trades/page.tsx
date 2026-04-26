import { PageHeader } from "@/components/page-header";
import { TradesView } from "@/components/trades-view";
import { readTrades } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function TradesPage() {
  const trades = await readTrades();
  return (
    <>
      <PageHeader
        title="Trades"
        subtitle="Every fill, the setup, and the lesson."
      />
      <TradesView initial={trades} />
    </>
  );
}
