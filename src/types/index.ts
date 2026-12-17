export type PlanId = "alpha" | "delta" | "omega";

export interface ChallengePlan {
  id: PlanId;
  name: string;
  tagline: string;
  dailyDrawdownPct: number;
  maxDrawdownPct: number;
  /** Fee in USD for the $5,000 account. Owner-approved pricing. */
  feeUsd5k: number;
}

export interface AccountSize {
  size: number;
  /** false = hidden from sale. */
  priced: boolean;
  /** Fee in USD per plan for this size. The $5,000 size uses each plan's feeUsd5k instead. */
  fees?: Record<PlanId, number>;
}

export interface ChallengeRules {
  challengeType: string;
  phase1TargetPct: number;
  phase2TargetPct: number;
  minTradingDays: number;
  /** null = no time limit. */
  maxTradingPeriodDays: number | null;
  leverage: string;
  newsTrading: boolean;
  weekendHolding: boolean;
  expertAdvisors: boolean;
  consistencyRule: string;
  rewardCycleDays: number;
  rewardMethods: string;
  platform: string;
  profitSplitTraderPct: number;
  dailyReset: string;
  drawdownBasis: string;
}

export interface PayLaterConfig {
  activationFeeUsd: number;
}

export interface ChallengeConfig {
  plans: ChallengePlan[];
  sizes: AccountSize[];
  rules: ChallengeRules;
  payLater: PayLaterConfig;
}

export type AccountStatus =
  | "active"
  | "review"
  | "payment_required"
  | "funded"
  | "breached"
  | "suspended"
  | "closed";

export type AccountStage = "phase1" | "phase2" | "funded";

export interface Trade {
  id: string;
  accountId: string;
  symbol: string;
  direction: "buy" | "sell";
  volume: number;
  entryPrice: number;
  exitPrice: number;
  stopLoss: number | null;
  takeProfit: number | null;
  pnl: number;
  openedAt: string;
  closedAt: string;
}

export interface Position {
  id: string;
  symbol: string;
  direction: "buy" | "sell";
  volume: number;
  entryPrice: number;
  stopLoss: number | null;
  takeProfit: number | null;
  openedAt: string;
}

export interface TradingAccount {
  id: string;
  number: string;
  traderId: string;
  planId: PlanId;
  size: number;
  stage: AccountStage;
  status: AccountStatus;
  balance: number;
  equity: number;
  /** Closed P/L booked today (UTC). */
  todayPnl: number;
  tradingDays: number;
  createdAt: string;
  payLater: boolean;
}

export interface Trader {
  id: string;
  name: string;
  email: string;
  country: string;
  joinedAt: string;
  status: "active" | "inactive" | "suspended";
}

export type PayoutStatus = "pending" | "approved" | "completed" | "rejected";

export interface Payout {
  id: string;
  accountId: string;
  traderId: string;
  amount: number;
  status: PayoutStatus;
  requestedAt: string;
  processedAt: string | null;
  method: string;
}

export interface Certificate {
  id: string;
  accountId: string;
  title: string;
  issuedAt: string;
  traderName: string;
  detail: string;
}

export type TicketStatus = "open" | "pending" | "resolved";
export type TicketPriority = "low" | "medium" | "high";

export interface TicketMessage {
  from: "trader" | "support";
  body: string;
  at: string;
}

export interface Ticket {
  id: string;
  traderId: string;
  subject: string;
  category: string;
  status: TicketStatus;
  priority: TicketPriority;
  createdAt: string;
  messages: TicketMessage[];
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export interface Instrument {
  symbol: string;
  name: string;
  group: "Forex" | "Metals" | "Indices" | "Crypto";
  price: number;
  digits: number;
  /** Units per 1.00 lot, used for sample P/L only. */
  contractSize: number;
  spread: number;
}

export interface Candle {
  t: number;
  o: number;
  h: number;
  l: number;
  c: number;
}

export type Role = "trader" | "admin";

export interface Session {
  role: Role;
  name: string;
  email: string;
}
