import { promises as fs } from "node:fs";
import path from "node:path";
import { z } from "zod";

import {
  GoalsSchema,
  JournalAmSchema,
  JournalDay,
  JournalDaySchema,
  JournalPmSchema,
  RulesSchema,
  TradeSchema,
  type Goals,
  type Rules,
  type Trade,
} from "@/lib/schemas";

const DATA_DIR = path.join(process.cwd(), "data");
const TRADES_FILE = path.join(DATA_DIR, "trades.json");
const GOALS_FILE = path.join(DATA_DIR, "goals.json");
const RULES_FILE = path.join(DATA_DIR, "rules.json");
const JOURNAL_DIR = path.join(DATA_DIR, "journal");

async function ensureDir(dir: string) {
  await fs.mkdir(dir, { recursive: true });
}

async function readJsonOr<S extends z.ZodTypeAny>(
  file: string,
  schema: S,
  fallback: z.output<S>,
): Promise<z.output<S>> {
  try {
    const raw = await fs.readFile(file, "utf8");
    return schema.parse(JSON.parse(raw));
  } catch (err: unknown) {
    if ((err as NodeJS.ErrnoException)?.code === "ENOENT") return fallback;
    throw err;
  }
}

async function writeJsonAtomic(file: string, value: unknown) {
  await ensureDir(path.dirname(file));
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(value, null, 2), "utf8");
  await fs.rename(tmp, file);
}

// ---------- Trades ----------

const TradesArraySchema = z.array(TradeSchema);

export async function readTrades(): Promise<Trade[]> {
  return readJsonOr(TRADES_FILE, TradesArraySchema, []);
}

export async function writeTrades(trades: Trade[]): Promise<void> {
  await writeJsonAtomic(TRADES_FILE, trades);
}

// ---------- Goals ----------

export async function readGoals(): Promise<Goals> {
  return readJsonOr(GOALS_FILE, GoalsSchema, {
    dailyPnlTarget: 0,
    weeklyPnlTarget: 0,
  });
}

export async function writeGoals(goals: Goals): Promise<void> {
  await writeJsonAtomic(GOALS_FILE, goals);
}

// ---------- Rules ----------

export const SCALPER_RULES_SEED: Rules = {
  items: [
    { id: "stop-set", label: "Set a hard stop before entry", active: true },
    { id: "size-fixed", label: "Risked ≤ planned $ per trade", active: true },
    { id: "no-revenge", label: "No revenge trade after a loss", active: true },
    { id: "session-only", label: "Traded only in my edge session", active: true },
    { id: "setup-listed", label: "Setup matches my A+ list", active: true },
    { id: "no-fomo", label: "Did not chase extended moves", active: true },
    { id: "max-trades", label: "Stayed under daily trade cap", active: true },
    { id: "loss-cap", label: "Stopped at daily loss cap", active: true },
  ],
};

export async function readRules(): Promise<Rules> {
  return readJsonOr(RULES_FILE, RulesSchema, SCALPER_RULES_SEED);
}

export async function writeRules(rules: Rules): Promise<void> {
  await writeJsonAtomic(RULES_FILE, rules);
}

// ---------- Journal ----------

const FRONTMATTER_RE = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/;

function parseJournalFile(text: string, date: string): JournalDay {
  const match = FRONTMATTER_RE.exec(text);
  if (!match) {
    return JournalDaySchema.parse({ date, body: text });
  }
  const [, frontmatter, body] = match;
  let parsed: Record<string, unknown> = {};
  try {
    parsed = JSON.parse(frontmatter);
  } catch {
    parsed = {};
  }
  const am = parsed.am ? JournalAmSchema.parse(parsed.am) : undefined;
  const pm = parsed.pm ? JournalPmSchema.parse(parsed.pm) : undefined;
  return JournalDaySchema.parse({ date, am, pm, body });
}

function serializeJournal(day: JournalDay): string {
  const fm: Record<string, unknown> = {};
  if (day.am) fm.am = day.am;
  if (day.pm) fm.pm = day.pm;
  return `---\n${JSON.stringify(fm, null, 2)}\n---\n${day.body ?? ""}`;
}

function journalFile(date: string) {
  return path.join(JOURNAL_DIR, `${date}.md`);
}

export async function readJournalDay(date: string): Promise<JournalDay | null> {
  try {
    const raw = await fs.readFile(journalFile(date), "utf8");
    return parseJournalFile(raw, date);
  } catch (err: unknown) {
    if ((err as NodeJS.ErrnoException)?.code === "ENOENT") return null;
    throw err;
  }
}

export async function writeJournalDay(day: JournalDay): Promise<void> {
  await ensureDir(JOURNAL_DIR);
  const file = journalFile(day.date);
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, serializeJournal(day), "utf8");
  await fs.rename(tmp, file);
}

export async function listJournalDays(): Promise<string[]> {
  try {
    const files = await fs.readdir(JOURNAL_DIR);
    return files
      .filter((f) => /^\d{4}-\d{2}-\d{2}\.md$/.test(f))
      .map((f) => f.slice(0, -3))
      .sort()
      .reverse();
  } catch (err: unknown) {
    if ((err as NodeJS.ErrnoException)?.code === "ENOENT") return [];
    throw err;
  }
}
