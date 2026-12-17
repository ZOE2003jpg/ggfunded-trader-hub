import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { pct, sizeLabel, usd0 } from "@/lib/format";
import { allowed, challengeFee, paymentBreakdown, timeLimitLabel } from "@/lib/rules";
import { cn } from "@/lib/utils";
import { useAppState } from "@/store/app-state";
import type { PlanId } from "@/types";

const label = "text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground";
const chip = (on: boolean) =>
  cn(
    "rounded-xl border px-4 py-3 text-left transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
    on ? "border-primary bg-primary/15 shadow-glow" : "border-border bg-background/40 hover:border-primary/50",
  );

/**
 * "Choose your account" builder: plan, size and payment on the left, live rules and price on the right.
 * Size and payment are controlled so a page can keep them in the URL.
 */
export function AccountConfigurator({ size, payLater, onSize, onPayLater }: { size: number; payLater: boolean; onSize: (size: number) => void; onPayLater: (payLater: boolean) => void }) {
  const { config } = useAppState();
  const [planId, setPlanId] = useState<PlanId>("delta");
  const plan = config.plans.find((p) => p.id === planId) ?? config.plans[0];
  if (!plan) return null;

  const r = config.rules;
  const fee = challengeFee(config, plan.id, size);
  const pay = fee === null ? null : paymentBreakdown(config, fee, payLater);
  const money = (p: number) => usd0((size * p) / 100);

  const challengeRules: [string, string][] = [
    ["Profit Target Phase 1", pct(r.phase1TargetPct, 0)],
    ["Profit Target Phase 2", pct(r.phase2TargetPct, 0)],
    ["Max Daily Loss", `${pct(plan.dailyDrawdownPct, 0)} · ${money(plan.dailyDrawdownPct)}`],
    ["Max Loss", `${pct(plan.maxDrawdownPct, 0)} · ${money(plan.maxDrawdownPct)}`],
    ["Min Trading Days", `${r.minTradingDays} per phase`],
    ["Time Limit", timeLimitLabel(config)],
    ["Leverage", r.leverage],
  ];
  const fundedRules: [string, string][] = [
    ["Profit Split", `${r.profitSplitTraderPct}%`],
    ["Max Daily Loss", `${pct(plan.dailyDrawdownPct, 0)} · ${money(plan.dailyDrawdownPct)}`],
    ["Max Loss", `${pct(plan.maxDrawdownPct, 0)} · ${money(plan.maxDrawdownPct)}`],
    ["Drawdown Type", "Static"],
    ["Rewards", `Every ${r.rewardCycleDays} days`],
    ["Consistency Rule", r.consistencyRule],
    ["Daily Reset", r.dailyReset],
  ];

  return (
    <div className="glass-card overflow-hidden rounded-[2rem] bg-surface/70">
      <div className="grid lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-8 p-6 sm:p-9">
          <div>
            <p className={label}>Model</p>
            <div role="group" aria-label="Model" className="mt-3 grid gap-3 sm:grid-cols-3">
              {config.plans.map((p) => (
                <button key={p.id} type="button" aria-pressed={p.id === plan.id} onClick={() => setPlanId(p.id)} className={chip(p.id === plan.id)}>
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-display text-lg font-bold">{p.name}</span>
                    {p.id === "delta" && <span className="rounded-full bg-orange px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-orange-foreground">Popular</span>}
                  </span>
                  <span className="mt-1 block text-xs text-muted-foreground">
                    {p.dailyDrawdownPct}% daily · {p.maxDrawdownPct}% max loss
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-8 sm:grid-cols-[minmax(0,1fr)_auto]">
            <div>
              <p className={label}>Account size</p>
              <div role="group" aria-label="Account size" className="mt-3 flex flex-wrap gap-2">
                {config.sizes.filter((s) => s.priced).map((s) => (
                  <button key={s.size} type="button" aria-pressed={s.size === size} onClick={() => onSize(s.size)} className={cn(chip(s.size === size), "px-3.5 py-2.5")}>
                    <span className="block font-display font-bold">{sizeLabel(s.size)}</span>
                    <span className="tabular block text-[11px] text-muted-foreground">{(() => { const f = challengeFee(config, plan.id, s.size); return f === null ? "—" : usd0(f); })()}</span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className={label}>Payment</p>
              <div role="group" aria-label="Payment option" className="mt-3 inline-flex rounded-full border border-border bg-background/40 p-1">
                {[false, true].map((later) => (
                  <button
                    key={String(later)}
                    type="button"
                    aria-pressed={later === payLater}
                    onClick={() => onPayLater(later)}
                    className={cn("rounded-full px-4 py-2 text-sm font-medium transition-colors", later === payLater ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground")}
                  >
                    {later ? "Pay Later" : "Pay in full"}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <ul className="flex flex-wrap gap-2 text-sm">
            {[
              ["News Trading", r.newsTrading],
              ["Weekend Holding", r.weekendHolding],
              ["Expert Advisors", r.expertAdvisors],
              ["Unlimited Trading Period", r.maxTradingPeriodDays === null],
            ]
              .filter(([, on]) => on)
              .map(([t]) => (
                <li key={String(t)} className="flex items-center gap-1.5 rounded-full border border-border bg-background/40 px-3 py-1.5 font-medium">
                  <Check className="size-3.5 text-success" />
                  {t}
                </li>
              ))}
          </ul>

          <div className="grid gap-6 md:grid-cols-2">
            {(
              [
                ["Challenge rules", challengeRules],
                ["Funded & reward rules", fundedRules],
              ] as const
            ).map(([title, rows]) => (
              <div key={title} className="rounded-2xl border border-border bg-background/40 p-5">
                <p className="text-sm font-semibold">{title}</p>
                <dl className="mt-3 divide-y divide-border/60 text-sm">
                  {rows.map(([k, v]) => (
                    <div key={k} className="flex items-center justify-between gap-4 py-2.5">
                      <dt className="text-muted-foreground">{k}</dt>
                      <dd className="tabular text-right font-semibold">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </div>

        <aside className="flex flex-col border-t border-border bg-background/50 p-6 sm:p-9 lg:border-l lg:border-t-0">
          <p className={label}>Your account</p>
          <p className="mt-3 font-display text-2xl font-bold">
            {plan.name} {sizeLabel(size)}
          </p>
          <p className="text-sm text-muted-foreground">{r.challengeType} challenge</p>

          <div className="mt-6 border-y border-border py-6">
            {pay ? (
              <>
                <p className="tabular font-display text-6xl font-extrabold">{usd0(pay.dueNow)}</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {payLater ? `Today. ${usd0(pay.dueAfterPassing)} only after you pass` : `One-time fee · or start for ${usd0(config.payLater.activationFeeUsd)}`}
                </p>
              </>
            ) : (
              <>
                <p className="font-display text-3xl font-bold">Not available</p>
                <p className="mt-2 text-sm text-muted-foreground">Pick another account size to see the fee.</p>
              </>
            )}
          </div>

          <ul className="mt-6 flex-1 space-y-3 text-sm">
            {[`${r.profitSplitTraderPct}% profit split`, "One-time fee, no recurring costs", "You're not liable for any losses", "Every rule on screen before you buy"].map((t) => (
              <li key={t} className="flex items-center gap-2.5">
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-success/15 text-success">
                  <Check className="size-3" />
                </span>
                {t}
              </li>
            ))}
          </ul>

          {pay ? (
            <Button asChild variant="cta" size="xl" className="mt-8 w-full">
              <Link to="/checkout" search={payLater ? { plan: plan.id, size, pay: "later" } : { plan: plan.id, size }}>
                Get Funded <ArrowRight />
              </Link>
            </Button>
          ) : (
            <Button variant="glass" size="xl" className="mt-8 w-full" onClick={() => onSize(5000)}>
              Switch to $5K
            </Button>
          )}
        </aside>
      </div>
    </div>
  );
}
