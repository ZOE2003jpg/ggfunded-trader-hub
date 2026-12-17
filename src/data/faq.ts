import type { FaqItem } from "@/types";

/**
 * Editable FAQ content. Answers describe the current working-draft rules;
 * final wording depends on the terms approved by legal counsel.
 */
export const faqCategories = ["General", "Challenge", "Rules", "Rewards", "Platform"] as const;

export const faqItems: FaqItem[] = [
  { id: "what-is", category: "General", question: "What is GGFUNDED?", answer: "GGFUNDED is a prop firm. You trade our capital, not your own money. Pass the two-step challenge by hitting the profit targets inside your drawdown limits, get funded, and earn rewards on the profits you make." },
  { id: "pay-later", category: "Challenge", question: "What is Pay Later, and how does the $5 work?", answer: "Pay Later lets you start a challenge for $5 instead of the full fee. You pay the rest only once you pass, to unlock your funded account. If you do not pass, the $5 is all you ever spend. The $5 activation fee is non-refundable." },
  { id: "plans", category: "Challenge", question: "Which account should I pick?", answer: "ALPHA, DELTA and OMEGA share the same profit targets. The difference is drawdown room: ALPHA gives you 3% daily and 6% max, DELTA 4% and 8%, OMEGA 5% and 10%. More room costs a little more: $15, $18 and $20 on a $5K account." },
  { id: "how-challenges", category: "Challenge", question: "How does the challenge work?", answer: "It is a two-step challenge. Hit an 8% profit target in Phase 1 and 5% in Phase 2, with a minimum of 5 trading days in each, while staying inside your daily and maximum drawdown. Every target, drawdown and fee is on screen before you buy." },
  { id: "sizes", category: "Challenge", question: "Which account sizes are available?", answer: "The $5K account is live now. Sizes from $10K to $200K are coming soon and will be priced when they launch." },
  { id: "after-pass", category: "Challenge", question: "What happens after I pass?", answer: "Once both phases are complete we review your trading against the rules. When it is approved, and any Pay Later balance is paid, your funded account is unlocked." },
  { id: "liable", category: "General", question: "Am I liable for any losses?", answer: "No. You never risk more than your challenge fee. If you hit a drawdown limit the account ends, and you can start a new challenge whenever you like." },
  { id: "broker", category: "General", question: "Is GGFUNDED a broker?", answer: "No. GGFUNDED is a prop firm, not a broker or a financial advisor, and we do not accept deposits. Challenge and funded accounts are demo accounts, and rewards are based on how you perform in them." },
  { id: "targets", category: "Rules", question: "How are profit targets calculated?", answer: "Targets are a percentage of the starting balance. On a $5K account the Phase 1 target of 8% is $400 and the Phase 2 target of 5% is $250. The target is reached when closed profit brings the balance to that level with no open positions." },
  { id: "daily-dd", category: "Rules", question: "What is the max daily loss?", answer: "It is the most you can lose in a single trading day, measured as a percentage of the starting balance. On a $5K ALPHA account the 3% limit is $150. The daily count resets at 00:00 UTC." },
  { id: "max-dd", category: "Rules", question: "What is the max loss?", answer: "It is the lowest your account equity may fall, measured from the starting balance. On a $5K ALPHA account the 6% limit means equity must stay above $4,700 at all times." },
  { id: "breach", category: "Rules", question: "What happens if I break a rule?", answer: "Break a drawdown limit and that account ends. Open positions are closed and the account can no longer be traded. The rules that apply to your account are the ones you saw when you bought it." },
  { id: "min-days", category: "Rules", question: "What counts as a trading day?", answer: "Any UTC day on which you open at least one trade. Each phase needs a minimum of 5 trading days before it can be completed, even if you hit the profit target sooner." },
  { id: "rewards", category: "Rewards", question: "How do rewards work?", answer: "Once you are funded you can request a reward from your dashboard, with a planned 80% profit split in your favour. Every request is reviewed against the rules. Reward schedule and withdrawal methods are still to be confirmed." },
  { id: "instruments", category: "Platform", question: "What can I trade?", answer: "Major forex pairs, metals, indices and crypto. The final instrument list and trading conditions will be published before launch." },
  { id: "platform", category: "Platform", question: "Which trading platform do you use?", answer: "The trading platform is being finalised. The terminal on this site is a preview that uses sample data and is not connected to any market or broker." },
];
