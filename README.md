# Trading Dashboard

Personal crypto-perp scalping journal. Local-first: data lives in `./data/` as JSON + per-day markdown.

## Stack

- Next.js 15 (App Router) + TypeScript
- Tailwind CSS (dark theme, TWI-inspired)
- Zod for schemas, ulid for IDs
- File-system store (`./data/`) — no DB

## Run

```bash
npm install
npm run dev
# http://localhost:3000
```

## Data

```
data/
├── trades.json            # Trade[] — git-ignored by default
├── goals.json             # daily/weekly $ targets — git-ignored
├── rules.json             # checklist — committed (your seed)
└── journal/
    └── YYYY-MM-DD.md      # AM + PM frontmatter + free-form body — git-ignored
```

To commit your trade log, edit `.gitignore` and remove the `data/*` lines.

## Tabs

- **Dashboard** — 5 hero KPIs (Total P&L · Win Rate · Profit Factor · Expectancy · Max DD), today's P&L, goal progress, recent trades.
- **Trades** — sortable table, add-trade dialog with all metadata (setup, mistakes, emotion, conviction, screenshot URL, notes, optional stop for R-multiple).
- **Calendar** — month grid coloured by net P&L, tooltip with trade count and best R.
- **Journal** — per-day AM prep + PM reflection + rules-followed checklist.
- **Settings** — goals + rules editor.

## Coach (Step 3)

`lib/coach.ts` exposes `detectTilt`, `detectRuleViolations`, `detectTimePatterns`. Step 2 ships the data model + signatures; Step 3 will surface output in a Review tab.

## Daily ritual (Step 4)

In-app wizard + a `.claude/commands/daily.md` slash command will land in Step 4. Both write through the same API routes / files.
