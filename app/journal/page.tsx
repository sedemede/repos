import { PageHeader } from "@/components/page-header";
import { JournalView } from "@/components/journal-view";
import { listJournalDays, readJournalDay, readRules } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function JournalPage() {
  const [dates, rules] = await Promise.all([listJournalDays(), readRules()]);
  const days = await Promise.all(dates.map((d) => readJournalDay(d)));
  const filtered = days.filter((d): d is NonNullable<typeof d> => Boolean(d));
  return (
    <>
      <PageHeader
        title="Journal"
        subtitle="AM prep + PM reflection. One entry per day."
      />
      <JournalView initial={filtered} rules={rules.items} />
    </>
  );
}
