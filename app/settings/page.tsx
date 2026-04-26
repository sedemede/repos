import { PageHeader } from "@/components/page-header";
import { SettingsView } from "@/components/settings-view";
import { readGoals, readRules } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const [goals, rules] = await Promise.all([readGoals(), readRules()]);
  return (
    <>
      <PageHeader title="Settings" subtitle="Goals and rules checklist." />
      <SettingsView initialGoals={goals} initialRules={rules} />
    </>
  );
}
