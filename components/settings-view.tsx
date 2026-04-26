"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";

import type { Goals, Rule, Rules } from "@/lib/schemas";

export function SettingsView({
  initialGoals,
  initialRules,
}: {
  initialGoals: Goals;
  initialRules: Rules;
}) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <GoalsCard initial={initialGoals} />
      <RulesCard initial={initialRules} />
    </div>
  );
}

function GoalsCard({ initial }: { initial: Goals }) {
  const [daily, setDaily] = useState(initial.dailyPnlTarget);
  const [weekly, setWeekly] = useState(initial.weeklyPnlTarget);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  async function save() {
    setBusy(true);
    try {
      const res = await fetch("/api/goals", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ dailyPnlTarget: Number(daily), weeklyPnlTarget: Number(weekly) }),
      });
      if (!res.ok) {
        alert("Failed to save");
        return;
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 1500);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="panel p-5">
      <h2 className="mb-4 text-lg font-semibold">Goals</h2>
      <div className="flex flex-col gap-4">
        <label className="block">
          <div className="mb-1 text-xs uppercase tracking-wider text-text-muted">Daily P&L target ($)</div>
          <input
            type="number"
            className="input w-full"
            value={daily}
            onChange={(e) => setDaily(Number(e.target.value))}
          />
        </label>
        <label className="block">
          <div className="mb-1 text-xs uppercase tracking-wider text-text-muted">Weekly P&L target ($)</div>
          <input
            type="number"
            className="input w-full"
            value={weekly}
            onChange={(e) => setWeekly(Number(e.target.value))}
          />
        </label>
        <div className="flex items-center justify-end gap-3">
          {saved ? <span className="text-xs text-accent">Saved</span> : null}
          <button className="btn-primary" disabled={busy} onClick={save}>
            {busy ? "Saving…" : "Save goals"}
          </button>
        </div>
      </div>
    </div>
  );
}

function RulesCard({ initial }: { initial: Rules }) {
  const [items, setItems] = useState<Rule[]>(initial.items);
  const [newLabel, setNewLabel] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  function addRule() {
    const label = newLabel.trim();
    if (!label) return;
    const id = label
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 40) || `rule-${Date.now()}`;
    if (items.some((r) => r.id === id)) {
      alert("A rule with that id already exists");
      return;
    }
    setItems((cur) => [...cur, { id, label, active: true }]);
    setNewLabel("");
  }

  async function save() {
    setBusy(true);
    try {
      const res = await fetch("/api/rules", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ items }),
      });
      if (!res.ok) {
        alert("Failed to save");
        return;
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 1500);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="panel p-5">
      <h2 className="mb-4 text-lg font-semibold">Rules checklist</h2>
      <div className="flex flex-col gap-2">
        {items.map((r, i) => (
          <div
            key={r.id}
            className="flex items-center gap-3 rounded-md border border-border-subtle bg-bg-base px-3 py-2"
          >
            <input
              type="checkbox"
              checked={r.active}
              onChange={(e) => {
                const next = [...items];
                next[i] = { ...r, active: e.target.checked };
                setItems(next);
              }}
              className="h-4 w-4 accent-emerald-500"
            />
            <input
              className="input flex-1"
              value={r.label}
              onChange={(e) => {
                const next = [...items];
                next[i] = { ...r, label: e.target.value };
                setItems(next);
              }}
            />
            <button
              className="btn-ghost p-1.5"
              onClick={() => setItems((cur) => cur.filter((x) => x.id !== r.id))}
              title="Delete"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      <div className="mt-3 flex gap-2">
        <input
          className="input flex-1"
          placeholder="New rule…"
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addRule();
            }
          }}
        />
        <button className="btn-outline" onClick={addRule}>
          <Plus className="h-4 w-4" /> Add
        </button>
      </div>

      <div className="mt-4 flex items-center justify-end gap-3">
        {saved ? <span className="text-xs text-accent">Saved</span> : null}
        <button className="btn-primary" disabled={busy} onClick={save}>
          {busy ? "Saving…" : "Save rules"}
        </button>
      </div>
    </div>
  );
}
