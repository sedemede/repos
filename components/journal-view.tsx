"use client";

import { useMemo, useState } from "react";

import type { JournalAm, JournalDay, JournalPm, Rating, Rule } from "@/lib/schemas";
import { todayKey } from "@/lib/stats";

export function JournalView({
  initial,
  rules,
}: {
  initial: JournalDay[];
  rules: Rule[];
}) {
  const [days, setDays] = useState<JournalDay[]>(initial);
  const [date, setDate] = useState<string>(() => initial[0]?.date ?? todayKey());

  const current: JournalDay = useMemo(
    () =>
      days.find((d) => d.date === date) ?? {
        date,
        am: { bias: "", levels: "", news: "", plan: "" },
        pm: { wentWell: "", wentWrong: "", lesson: "", mood: 3, rulesFollowed: [] },
        body: "",
      },
    [days, date],
  );

  async function save(next: JournalDay) {
    const res = await fetch("/api/journal", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(next),
    });
    if (!res.ok) {
      alert("Failed to save journal");
      return;
    }
    setDays((cur) => {
      const others = cur.filter((d) => d.date !== next.date);
      return [next, ...others].sort((a, b) => (a.date < b.date ? 1 : -1));
    });
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[200px_1fr]">
      <aside className="panel p-3">
        <div className="mb-2 text-xs uppercase tracking-wider text-text-muted">Days</div>
        <div className="mb-3">
          <input
            type="date"
            className="input w-full"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1">
          {days.length === 0 ? (
            <p className="text-xs text-text-secondary">No entries yet.</p>
          ) : (
            days.map((d) => (
              <button
                key={d.date}
                onClick={() => setDate(d.date)}
                className={
                  "rounded-md px-2 py-1.5 text-left text-sm " +
                  (d.date === date
                    ? "bg-bg-elevated text-text-primary"
                    : "text-text-secondary hover:bg-bg-elevated")
                }
              >
                {d.date}
              </button>
            ))
          )}
        </div>
      </aside>

      <DayEditor key={date} day={current} rules={rules} onSave={save} />
    </div>
  );
}

function DayEditor({
  day,
  rules,
  onSave,
}: {
  day: JournalDay;
  rules: Rule[];
  onSave: (d: JournalDay) => Promise<void>;
}) {
  const [am, setAm] = useState<JournalAm>(
    day.am ?? { bias: "", levels: "", news: "", plan: "" },
  );
  const [pm, setPm] = useState<JournalPm>(
    day.pm ?? { wentWell: "", wentWrong: "", lesson: "", mood: 3, rulesFollowed: [] },
  );
  const [body, setBody] = useState(day.body ?? "");
  const [busy, setBusy] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);

  async function handleSave() {
    setBusy(true);
    try {
      await onSave({ date: day.date, am, pm, body });
      setSavedAt(new Date().toLocaleTimeString());
    } finally {
      setBusy(false);
    }
  }

  function toggleRule(id: string) {
    setPm((cur) => {
      const set = new Set(cur.rulesFollowed);
      if (set.has(id)) set.delete(id);
      else set.add(id);
      return { ...cur, rulesFollowed: Array.from(set) };
    });
  }

  return (
    <div className="panel p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold font-mono">{day.date}</h2>
        <div className="flex items-center gap-3">
          {savedAt ? (
            <span className="text-xs text-text-secondary">Saved {savedAt}</span>
          ) : null}
          <button className="btn-primary" disabled={busy} onClick={handleSave}>
            {busy ? "Saving…" : "Save"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section>
          <h3 className="mb-3 text-sm font-semibold text-accent">AM prep</h3>
          <div className="flex flex-col gap-3">
            <Labeled label="Market bias">
              <textarea
                className="input w-full min-h-[60px]"
                value={am.bias}
                onChange={(e) => setAm({ ...am, bias: e.target.value })}
              />
            </Labeled>
            <Labeled label="Key levels">
              <textarea
                className="input w-full min-h-[60px]"
                value={am.levels}
                onChange={(e) => setAm({ ...am, levels: e.target.value })}
              />
            </Labeled>
            <Labeled label="News / catalysts">
              <textarea
                className="input w-full min-h-[60px]"
                value={am.news}
                onChange={(e) => setAm({ ...am, news: e.target.value })}
              />
            </Labeled>
            <Labeled label="Plan">
              <textarea
                className="input w-full min-h-[80px]"
                value={am.plan}
                onChange={(e) => setAm({ ...am, plan: e.target.value })}
              />
            </Labeled>
          </div>
        </section>

        <section>
          <h3 className="mb-3 text-sm font-semibold text-accent">PM reflection</h3>
          <div className="flex flex-col gap-3">
            <Labeled label="What went well">
              <textarea
                className="input w-full min-h-[60px]"
                value={pm.wentWell}
                onChange={(e) => setPm({ ...pm, wentWell: e.target.value })}
              />
            </Labeled>
            <Labeled label="What went wrong">
              <textarea
                className="input w-full min-h-[60px]"
                value={pm.wentWrong}
                onChange={(e) => setPm({ ...pm, wentWrong: e.target.value })}
              />
            </Labeled>
            <Labeled label="Lesson">
              <textarea
                className="input w-full min-h-[60px]"
                value={pm.lesson}
                onChange={(e) => setPm({ ...pm, lesson: e.target.value })}
              />
            </Labeled>
            <Labeled label="Mood (1-5)">
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    type="button"
                    key={n}
                    onClick={() => setPm({ ...pm, mood: n as Rating })}
                    className={
                      "h-9 w-9 rounded-md border text-sm font-mono " +
                      (n === pm.mood
                        ? "border-accent bg-accent/10 text-accent"
                        : "border-border-subtle text-text-secondary hover:border-border-strong")
                    }
                  >
                    {n}
                  </button>
                ))}
              </div>
            </Labeled>
            <Labeled label="Rules followed">
              <div className="flex flex-col gap-1.5">
                {rules.length === 0 ? (
                  <p className="text-xs text-text-secondary">
                    No rules configured. Add some on the Settings page.
                  </p>
                ) : (
                  rules
                    .filter((r) => r.active)
                    .map((r) => (
                      <label key={r.id} className="flex items-start gap-2 text-sm">
                        <input
                          type="checkbox"
                          checked={pm.rulesFollowed.includes(r.id)}
                          onChange={() => toggleRule(r.id)}
                          className="mt-0.5 h-4 w-4 accent-emerald-500"
                        />
                        <span>{r.label}</span>
                      </label>
                    ))
                )}
              </div>
            </Labeled>
          </div>
        </section>
      </div>

      <div className="mt-6">
        <Labeled label="Free-form notes (markdown)">
          <textarea
            className="input w-full min-h-[160px] font-mono text-xs"
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
        </Labeled>
      </div>
    </div>
  );
}

function Labeled({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="mb-1 text-xs uppercase tracking-wider text-text-muted">{label}</div>
      {children}
    </label>
  );
}
