import type { ChallengeConfig } from "@/types";

/**
 * Challenge configuration — the single place to edit plans, prices, sizes and rules.
 * The admin "Challenges" screen edits a copy of this in frontend state only.
 *
 * APPROVED: $5,000 Two-Step pricing for ALPHA / DELTA / OMEGA and their drawdown limits.
 * WORKING DRAFT (not final): targets, minimum days, split, reset time, drawdown basis.
 * PLACEHOLDER: every size above $5,000 (not priced) and the maximum trading period (not decided).
 */
export const defaultChallengeConfig: ChallengeConfig = {
  plans: [
    {
      id: "alpha",
      name: "ALPHA",
      tagline: "Tightest risk limits, lowest entry fee.",
      dailyDrawdownPct: 3,
      maxDrawdownPct: 6,
      feeUsd5k: 15,
    },
    {
      id: "delta",
      name: "DELTA",
      tagline: "Balanced drawdown room for most strategies.",
      dailyDrawdownPct: 4,
      maxDrawdownPct: 8,
      feeUsd5k: 18,
    },
    {
      id: "omega",
      name: "OMEGA",
      tagline: "The most drawdown room of the three.",
      dailyDrawdownPct: 5,
      maxDrawdownPct: 10,
      feeUsd5k: 20,
    },
  ],
  sizes: [
    { size: 5000, priced: true },
    { size: 10000, priced: false },
    { size: 25000, priced: false },
    { size: 50000, priced: false },
    { size: 100000, priced: false },
    { size: 200000, priced: false },
  ],
  rules: {
    challengeType: "Two-Step",
    phase1TargetPct: 8,
    phase2TargetPct: 5,
    minTradingDays: 5,
    maxTradingPeriodDays: null,
    profitSplitTraderPct: 80,
    dailyReset: "00:00 UTC",
    drawdownBasis: "Starting balance",
  },
  payLater: {
    activationFeeUsd: 5,
  },
};
