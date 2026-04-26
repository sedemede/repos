"use client";

import { useState } from "react";

import type { Rating, Side, TradeInput } from "@/lib/schemas";

const EXCHANGES = ["Hyperliquid", "Bybit", "Binance", "OKX", "dYdX", "Other"];

function nowMinutes(): string {
  const d = new Date();
  d.setSeconds(0, 0);
  return d.toISOString().slice(0, 16);
}

export function TradeForm({
  onSubmit,
  onCancel,
}: {
  onSubmit: (t: TradeInput) => Promise<void>;
  onCancel: () => void;
}) {
  const [exchange, setExchange] = useState("Hyperliquid");
  const [pair, setPair] = useState("BTC-USD");
  const [side, setSide] = useState<Side>("long");
  const [leverage, setLeverage] = useState(10);
  const [entryPrice, setEntryPrice] = useState<number | "">("");
  const [exitPrice, setExitPrice] = useState<number | "">("");
  const [size, setSize] = useState<number | "">("");
  const [entryAt, setEntryAt] = useState(nowMinutes());
  const [exitAt, setExitAt] = useState(nowMinutes());
  const [feesUsd, setFeesUsd] = useState(0);
  const [fundingUsd, setFundingUsd] = useState(0);
  const [stopPrice, setStopPrice] = useState<number | "">("");
  const [setup, setSetup] = useState("");
  const [mistakesText, setMistakesText] = useState("");
  const [emotion, setEmotion] = useState<Rating>(3);
  const [conviction, setConviction] = useState<Rating>(3);
  const [screenshotUrl, setScreenshotUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (entryPrice === "" || exitPrice === "" || size === "") {
      alert("Entry, exit, and size are required");
      return;
    }
    setBusy(true);
    try {
      const payload: TradeInput = {
        exchange,
        pair,
        side,
        leverage: Number(leverage),
        entryPrice: Number(entryPrice),
        exitPrice: Number(exitPrice),
        size: Number(size),
        entryAt: new Date(entryAt).toISOString(),
        exitAt: new Date(exitAt).toISOString(),
        feesUsd: Number(feesUsd) || 0,
        fundingUsd: Number(fundingUsd) || 0,
        stopPrice: stopPrice === "" ? undefined : Number(stopPrice),
        setup: setup.trim(),
        mistakes: mistakesText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        emotion,
        conviction,
        screenshotUrl: screenshotUrl.trim() || undefined,
        notes: notes.trim(),
      };
      await onSubmit(payload);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-6">
      <form
        onSubmit={handleSubmit}
        className="panel-elevated w-full max-w-3xl p-6"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">New trade</h2>
          <button type="button" className="btn-ghost" onClick={onCancel}>
            Close
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Field label="Exchange">
            <select
              className="input w-full"
              value={exchange}
              onChange={(e) => setExchange(e.target.value)}
            >
              {EXCHANGES.map((x) => (
                <option key={x} value={x}>
                  {x}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Pair">
            <input className="input w-full" value={pair} onChange={(e) => setPair(e.target.value)} />
          </Field>

          <Field label="Side">
            <div className="flex gap-2">
              <button
                type="button"
                className={`btn flex-1 ${side === "long" ? "bg-pnl-upBg text-pnl-up" : "btn-outline"}`}
                onClick={() => setSide("long")}
              >
                Long
              </button>
              <button
                type="button"
                className={`btn flex-1 ${side === "short" ? "bg-pnl-downBg text-pnl-down" : "btn-outline"}`}
                onClick={() => setSide("short")}
              >
                Short
              </button>
            </div>
          </Field>

          <Field label="Entry price">
            <input
              className="input w-full"
              type="number"
              step="any"
              value={entryPrice}
              onChange={(e) => setEntryPrice(e.target.value === "" ? "" : Number(e.target.value))}
            />
          </Field>
          <Field label="Exit price">
            <input
              className="input w-full"
              type="number"
              step="any"
              value={exitPrice}
              onChange={(e) => setExitPrice(e.target.value === "" ? "" : Number(e.target.value))}
            />
          </Field>
          <Field label="Size (base units)">
            <input
              className="input w-full"
              type="number"
              step="any"
              value={size}
              onChange={(e) => setSize(e.target.value === "" ? "" : Number(e.target.value))}
            />
          </Field>

          <Field label="Leverage">
            <input
              className="input w-full"
              type="number"
              min="1"
              step="1"
              value={leverage}
              onChange={(e) => setLeverage(Number(e.target.value))}
            />
          </Field>
          <Field label="Stop price (optional, for R)">
            <input
              className="input w-full"
              type="number"
              step="any"
              value={stopPrice}
              onChange={(e) => setStopPrice(e.target.value === "" ? "" : Number(e.target.value))}
            />
          </Field>
          <Field label="Fees ($)">
            <input
              className="input w-full"
              type="number"
              step="any"
              value={feesUsd}
              onChange={(e) => setFeesUsd(Number(e.target.value))}
            />
          </Field>

          <Field label="Funding ($, +/-)">
            <input
              className="input w-full"
              type="number"
              step="any"
              value={fundingUsd}
              onChange={(e) => setFundingUsd(Number(e.target.value))}
            />
          </Field>
          <Field label="Entry at">
            <input
              className="input w-full"
              type="datetime-local"
              value={entryAt}
              onChange={(e) => setEntryAt(e.target.value)}
            />
          </Field>
          <Field label="Exit at">
            <input
              className="input w-full"
              type="datetime-local"
              value={exitAt}
              onChange={(e) => setExitAt(e.target.value)}
            />
          </Field>

          <Field label="Setup tag">
            <input
              className="input w-full"
              placeholder="e.g. liq-sweep"
              value={setup}
              onChange={(e) => setSetup(e.target.value)}
            />
          </Field>
          <Field label="Mistakes (comma-sep)">
            <input
              className="input w-full"
              placeholder="fomo, oversize"
              value={mistakesText}
              onChange={(e) => setMistakesText(e.target.value)}
            />
          </Field>
          <Field label="Screenshot URL">
            <input
              className="input w-full"
              placeholder="https://…"
              value={screenshotUrl}
              onChange={(e) => setScreenshotUrl(e.target.value)}
            />
          </Field>

          <Field label="Emotion (1-5)">
            <Rating1to5 value={emotion} onChange={setEmotion} />
          </Field>
          <Field label="Conviction (1-5)">
            <Rating1to5 value={conviction} onChange={setConviction} />
          </Field>
        </div>

        <Field label="Notes">
          <textarea
            className="input w-full min-h-[80px]"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </Field>

        <div className="mt-6 flex justify-end gap-2">
          <button type="button" className="btn-outline" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={busy}>
            {busy ? "Saving…" : "Save trade"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="mb-1 text-xs uppercase tracking-wider text-text-muted">{label}</div>
      {children}
    </label>
  );
}

function Rating1to5({
  value,
  onChange,
}: {
  value: Rating;
  onChange: (v: Rating) => void;
}) {
  return (
    <div className="flex gap-1">
      {([1, 2, 3, 4, 5] as Rating[]).map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          className={
            "h-9 w-9 rounded-md border text-sm font-mono " +
            (n === value
              ? "border-accent bg-accent/10 text-accent"
              : "border-border-subtle text-text-secondary hover:border-border-strong")
          }
        >
          {n}
        </button>
      ))}
    </div>
  );
}
