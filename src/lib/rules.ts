import type { AccountStage, AccountStatus, ChallengeConfig, PlanId, TradingAccount } from "@/types";

/** Pure rule calculations. Everything the UI shows about fees and objectives is derived here. */

export function getPlan(config: ChallengeConfig, planId: PlanId) {
  const plan = config.plans.find((p) => p.id === planId);
  if (!plan) throw new Error(`Unknown plan: ${planId}`);
  return plan;
}

/** Fee for a plan at a size, or null when that size has no approved price. */
export function challengeFee(config: ChallengeConfig, planId: PlanId, size: number): number | null {
  const entry = config.sizes.find((s) => s.size === size);
  if (!entry || !entry.priced) return null;
  if (size === 5000) return getPlan(config, planId).feeUsd5k;
  return entry.fees?.[planId] ?? null;
}

/** Lowest fee across every plan and size on sale. */
export function lowestFee(config: ChallengeConfig): number {
  const fees = config.sizes.flatMap((s) => config.plans.map((p) => challengeFee(config, p.id, s.size))).filter((f): f is number => f !== null);
  return fees.length ? Math.min(...fees) : 0;
}

export const timeLimitLabel = (config: ChallengeConfig) => (config.rules.maxTradingPeriodDays === null ? "Unlimited" : `${config.rules.maxTradingPeriodDays} days`);
export const allowed = (on: boolean) => (on ? "Allowed" : "Not allowed");

export interface PaymentBreakdown {
  dueNow: number;
  dueAfterPassing: number;
  total: number;
}

/** Pay Later: activation fee now, the rest of the fee after passing. */
export function paymentBreakdown(config: ChallengeConfig, fee: number, payLater: boolean): PaymentBreakdown {
  if (!payLater) return { dueNow: fee, dueAfterPassing: 0, total: fee };
  const dueNow = Math.min(config.payLater.activationFeeUsd, fee);
  return { dueNow, dueAfterPassing: fee - dueNow, total: fee };
}

export function targetPctForStage(config: ChallengeConfig, stage: AccountStage): number | null {
  if (stage === "phase1") return config.rules.phase1TargetPct;
  if (stage === "phase2") return config.rules.phase2TargetPct;
  return null;
}

export interface Objective {
  /** 0–100 */
  progress: number;
  used: number;
  limit: number;
  remaining: number;
}

export interface AccountObjectives {
  profit: (Objective & { targetPct: number }) | null;
  dailyLoss: Objective & { limitPct: number };
  maxLoss: Objective & { limitPct: number };
  tradingDays: { done: number; required: number; progress: number };
  totalPnl: number;
  totalPnlPct: number;
}

const clampPct = (n: number) => Math.max(0, Math.min(100, n));

/** Drawdown is measured from the starting balance. */
export function accountObjectives(config: ChallengeConfig, account: TradingAccount): AccountObjectives {
  const plan = getPlan(config, account.planId);
  const start = account.size;
  const totalPnl = account.equity - start;

  const dailyLimit = (start * plan.dailyDrawdownPct) / 100;
  const dailyUsed = Math.max(0, -account.todayPnl);
  const maxLimit = (start * plan.maxDrawdownPct) / 100;
  const maxUsed = Math.max(0, start - account.equity);

  const targetPct = targetPctForStage(config, account.stage);
  let profit: AccountObjectives["profit"] = null;
  if (targetPct !== null) {
    const limit = (start * targetPct) / 100;
    const used = Math.max(0, totalPnl);
    profit = {
      targetPct,
      limit,
      used,
      remaining: Math.max(0, limit - used),
      progress: clampPct((used / limit) * 100),
    };
  }

  const required = config.rules.minTradingDays;
  return {
    profit,
    dailyLoss: {
      limitPct: plan.dailyDrawdownPct,
      limit: dailyLimit,
      used: dailyUsed,
      remaining: Math.max(0, dailyLimit - dailyUsed),
      progress: clampPct((dailyUsed / dailyLimit) * 100),
    },
    maxLoss: {
      limitPct: plan.maxDrawdownPct,
      limit: maxLimit,
      used: maxUsed,
      remaining: Math.max(0, maxLimit - maxUsed),
      progress: clampPct((maxUsed / maxLimit) * 100),
    },
    tradingDays: {
      done: account.tradingDays,
      required,
      progress: clampPct((account.tradingDays / required) * 100),
    },
    totalPnl,
    totalPnlPct: (totalPnl / start) * 100,
  };
}

export const statusLabels: Record<AccountStatus, string> = {
  active: "Active challenge",
  review: "Pass under review",
  payment_required: "Payment required",
  funded: "Funded",
  breached: "Breached",
  suspended: "Suspended",
  closed: "Closed",
};

export const stageLabels: Record<AccountStage, string> = {
  phase1: "Phase 1",
  phase2: "Phase 2",
  funded: "Funded",
};

/**
 * Reward a funded account can request: the trader's share of profit above the
 * starting balance, less requests still pending or approved.
 */
export function rewardAvailable(config: ChallengeConfig, account: TradingAccount, requested: { accountId: string; amount: number; status: string }[]): number {
  if (account.status !== "funded") return 0;
  const share = (Math.max(0, account.balance - account.size) * config.rules.profitSplitTraderPct) / 100;
  const held = requested.filter((p) => p.accountId === account.id && (p.status === "pending" || p.status === "approved")).reduce((s, p) => s + p.amount, 0);
  return Math.max(0, Math.round((share - held) * 100) / 100);
}
