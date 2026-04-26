import { z } from "zod";

export const SideSchema = z.enum(["long", "short"]);
export type Side = z.infer<typeof SideSchema>;

export const RatingSchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal(5),
]);
export type Rating = z.infer<typeof RatingSchema>;

export const TradeInputSchema = z.object({
  exchange: z.string().min(1),
  pair: z.string().min(1),
  side: SideSchema,
  leverage: z.number().positive(),
  entryPrice: z.number().positive(),
  exitPrice: z.number().positive(),
  size: z.number().positive(),
  entryAt: z.string().datetime(),
  exitAt: z.string().datetime(),
  feesUsd: z.number().nonnegative().default(0),
  fundingUsd: z.number().default(0),
  liqPrice: z.number().positive().optional(),
  setup: z.string().default(""),
  mistakes: z.array(z.string()).default([]),
  emotion: RatingSchema.default(3),
  conviction: RatingSchema.default(3),
  screenshotUrl: z.string().url().optional().or(z.literal("")),
  notes: z.string().default(""),
  // Optional: user-supplied stop distance to compute R-multiple. If omitted,
  // we fall back to (entry - liqPrice) or null.
  stopPrice: z.number().positive().optional(),
});
export type TradeInput = z.infer<typeof TradeInputSchema>;

export const TradeSchema = TradeInputSchema.extend({
  id: z.string().min(1),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});
export type Trade = z.infer<typeof TradeSchema>;

export const JournalAmSchema = z.object({
  bias: z.string().default(""),
  levels: z.string().default(""),
  news: z.string().default(""),
  plan: z.string().default(""),
});
export type JournalAm = z.infer<typeof JournalAmSchema>;

export const JournalPmSchema = z.object({
  wentWell: z.string().default(""),
  wentWrong: z.string().default(""),
  lesson: z.string().default(""),
  mood: RatingSchema.default(3),
  rulesFollowed: z.array(z.string()).default([]),
});
export type JournalPm = z.infer<typeof JournalPmSchema>;

export const JournalDaySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  am: JournalAmSchema.optional(),
  pm: JournalPmSchema.optional(),
  body: z.string().default(""),
});
export type JournalDay = z.infer<typeof JournalDaySchema>;

export const GoalsSchema = z.object({
  dailyPnlTarget: z.number().default(0),
  weeklyPnlTarget: z.number().default(0),
});
export type Goals = z.infer<typeof GoalsSchema>;

export const RuleSchema = z.object({
  id: z.string(),
  label: z.string(),
  active: z.boolean().default(true),
});
export type Rule = z.infer<typeof RuleSchema>;

export const RulesSchema = z.object({
  items: z.array(RuleSchema).default([]),
});
export type Rules = z.infer<typeof RulesSchema>;
