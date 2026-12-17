import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { PageHero, PublicLayout } from "@/components/layout/PublicLayout";
import { Field } from "@/components/shared/form";
import { Note, Panel } from "@/components/shared/ui";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { pct, sizeLabel, usd } from "@/lib/format";
import { challengeFee, paymentBreakdown } from "@/lib/rules";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { fieldErrors } from "@/lib/validation";
import { checkoutService } from "@/services";
import { useAppState } from "@/store/app-state";
import type { PlanId } from "@/types";

export const Route = createFileRoute("/checkout")({
  validateSearch: z.object({ plan: z.string().optional().catch(undefined), size: z.number().optional().catch(undefined), pay: z.string().optional().catch(undefined) }),
  head: () => pageHead("Checkout", "Demo checkout for a GGFUNDED challenge. No payment is taken."),
  component: Checkout,
});

const schema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(80, "Name is too long"),
  email: z.string().trim().email("Enter a valid email address").max(160),
  country: z.string().trim().min(2, "Enter your country of residence").max(60),
  terms: z.literal(true, { error: "You need to accept the terms to continue" }),
});

function Checkout() {
  const { config, session, addDemoAccount } = useAppState();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const size = config.sizes.find((s) => s.priced && s.size === search.size)?.size ?? 5000;
  const plan = config.plans.find((p) => p.id === search.plan) ?? config.plans[0];
  const payLater = search.pay === "later";

  const [form, setForm] = useState({ name: "", email: "", country: "", terms: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ orderRef: string; account: string; planName: string; dueNow: number; dueLater: number } | null>(null);

  if (!plan) return null;
  const fee = challengeFee(config, plan.id, size);
  if (fee === null) return null;
  const pay = paymentBreakdown(config, fee, payLater);

  const setSearch = (next: { plan?: PlanId; size?: number; pay?: "later" | undefined }) =>
    navigate({ to: ".", search: (prev) => ({ ...prev, ...next }), replace: true, resetScroll: false });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      const { orderRef } = await checkoutService.placeOrder({ planId: plan.id, size, payLater, name: parsed.data.name, email: parsed.data.email, country: parsed.data.country });
      const account = addDemoAccount(plan.id, size, payLater);
      setDone({ orderRef, account: account.number, planName: plan.name, dueNow: pay.dueNow, dueLater: pay.dueAfterPassing });
      toast.success("Demo order placed. No payment was taken.");
      window.scrollTo({ top: 0 });
    } catch {
      toast.error("The demo order could not be placed. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <PublicLayout>
        <div className="container-page max-w-2xl pb-20 pt-40">
          <div className="rounded-xl border border-border bg-surface p-8 text-center shadow-card">
            <CheckCircle2 className="mx-auto size-12 text-success" />
            <h1 className="mt-4 text-3xl font-semibold">Demo order confirmed</h1>
            <p className="mt-2 text-muted-foreground">
              Your {done.planName} {sizeLabel(size)} challenge has been added to the demo dashboard.
            </p>
            <dl className="mt-6 grid gap-px overflow-hidden rounded-lg border border-border bg-border text-left sm:grid-cols-2">
              {[
                ["Order reference", done.orderRef],
                ["Trading account", done.account],
                ["Charged today", `${usd(0)} (demo)`],
                ["Balance after passing", done.dueLater > 0 ? usd(done.dueLater) : "None"],
              ].map(([k, v]) => (
                <div key={k} className="bg-background/60 px-4 py-3">
                  <dt className="text-xs text-muted-foreground">{k}</dt>
                  <dd className="tabular mt-0.5 font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <Note tone="amber" className="mt-6 text-left">This is a demonstration. No payment was taken, no real account was created and the order exists only in this browser.</Note>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button asChild variant="cta" size="lg">
                <Link to={session ? "/dashboard" : "/login"}>{session ? "Go to dashboard" : "Sign in to the demo dashboard"}</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/challenges">Back to challenges</Link>
              </Button>
            </div>
          </div>
        </div>
      </PublicLayout>
    );
  }

  const option = "flex w-full items-start gap-3 rounded-lg border p-4 text-left transition-colors";
  const input = (id: "name" | "email" | "country") => ({
    id,
    value: form[id],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [id]: e.target.value })),
    "aria-invalid": Boolean(errors[id]),
    ...(errors[id] ? { "aria-describedby": `${id}-error` } : {}),
  });

  return (
    <PublicLayout>
      <PageHero eyebrow="Checkout" title="Get Funded" description="Choose your account and how you want to pay, then enter your details." />
      <div className="container-page grid gap-8 pb-16 lg:grid-cols-[minmax(0,1fr)_380px]">
        <form onSubmit={submit} noValidate className="space-y-6">
          <Note tone="amber">
            <strong className="font-semibold">Demo checkout — no payment is taken.</strong> There are no card fields and nothing is charged.
          </Note>

          <Panel title="1. Plan">
            <div role="radiogroup" aria-label="Plan" className="grid gap-3 sm:grid-cols-3">
              {config.plans.map((p) => {
                const on = p.id === plan.id;
                return (
                  <button key={p.id} type="button" role="radio" aria-checked={on} onClick={() => setSearch({ plan: p.id })} className={cn(option, "flex-col gap-1", on ? "border-primary bg-primary/10" : "border-border hover:border-primary/40")}>
                    <span className="font-display font-semibold">{p.name}</span>
                    <span className="tabular text-sm">{usd(challengeFee(config, p.id, size) ?? fee, 0)}</span>
                    <span className="text-xs text-muted-foreground">
                      {pct(p.dailyDrawdownPct, 0)} daily · {pct(p.maxDrawdownPct, 0)} max
                    </span>
                  </button>
                );
              })}
            </div>
          </Panel>

          <Panel title="2. Account size">
            <div role="radiogroup" aria-label="Account size" className="flex flex-wrap gap-2">
              {config.sizes
                .filter((s) => s.priced)
                .map((s) => {
                  const on = s.size === size;
                  return (
                    <button key={s.size} type="button" role="radio" aria-checked={on} onClick={() => setSearch({ size: s.size })} className={cn("rounded-lg border px-4 py-2.5 font-display font-semibold transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring", on ? "border-primary bg-primary/10" : "border-border hover:border-primary/40")}>
                      {sizeLabel(s.size)}
                    </button>
                  );
                })}
            </div>
          </Panel>

          <Panel title="3. Payment option">
            <div role="radiogroup" aria-label="Payment option" className="grid gap-3 sm:grid-cols-2">
              {[
                { later: false, title: "Pay in full", body: `${usd(fee)} today. Nothing further is due.` },
                { later: true, title: "Pay Later", body: `${usd(paymentBreakdown(config, fee, true).dueNow)} non-refundable activation fee today. ${usd(paymentBreakdown(config, fee, true).dueAfterPassing)} balance due only after you pass.` },
              ].map((o) => {
                const on = o.later === payLater;
                return (
                  <button key={o.title} type="button" role="radio" aria-checked={on} onClick={() => setSearch({ pay: o.later ? "later" : undefined })} className={cn(option, on ? "border-primary bg-primary/10" : "border-border hover:border-primary/40")}>
                    <span className={cn("mt-1 grid size-4 shrink-0 place-items-center rounded-full border", on ? "border-primary" : "border-muted-foreground")}>{on && <span className="size-2 rounded-full bg-primary" />}</span>
                    <span>
                      <span className="block font-medium">{o.title}</span>
                      <span className="mt-0.5 block text-sm text-muted-foreground">{o.body}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </Panel>

          <Panel title="4. Your details">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="name" label="Full name" error={errors["name"]}>
                <Input {...input("name")} autoComplete="name" />
              </Field>
              <Field id="email" label="Email address" error={errors["email"]}>
                <Input {...input("email")} type="email" autoComplete="email" />
              </Field>
              <Field id="country" label="Country of residence" error={errors["country"]} className="sm:col-span-2">
                <Input {...input("country")} autoComplete="country-name" />
              </Field>
            </div>
            <div className="mt-5 flex items-start gap-3">
              <Checkbox id="terms" checked={form.terms} onCheckedChange={(v) => setForm((f) => ({ ...f, terms: v === true }))} aria-invalid={Boolean(errors["terms"])} className="mt-0.5" />
              <div>
                <label htmlFor="terms" className="text-sm text-muted-foreground">
                  I have read and accept the{" "}
                  <Link to="/legal/$slug" params={{ slug: "terms" }} className="text-primary-soft underline-offset-4 hover:underline">Terms &amp; Conditions</Link>,{" "}
                  <Link to="/legal/$slug" params={{ slug: "refunds" }} className="text-primary-soft underline-offset-4 hover:underline">Refund Policy</Link> and{" "}
                  <Link to="/legal/$slug" params={{ slug: "risk" }} className="text-primary-soft underline-offset-4 hover:underline">Risk Disclosure</Link>
                  {payLater && (
                    <>
                      , and the{" "}
                      <Link to="/legal/$slug" params={{ slug: "pay-later" }} className="text-primary-soft underline-offset-4 hover:underline">Pay Later Terms</Link>
                    </>
                  )}
                  .
                </label>
                {errors["terms"] && <p role="alert" className="mt-1 text-xs text-danger">{errors["terms"]}</p>}
              </div>
            </div>
          </Panel>

          <Button type="submit" variant="cta" size="xl" className="w-full sm:w-auto" disabled={busy}>
            {busy && <Loader2 className="animate-spin" />}
            {busy ? "Placing demo order…" : "Place demo order"}
          </Button>
        </form>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <Panel title="Order summary">
            <dl className="space-y-3 text-sm">
              {[
                ["Plan", plan.name],
                ["Account", `${sizeLabel(size)} · ${config.rules.challengeType}`],
                ["Daily drawdown", pct(plan.dailyDrawdownPct, 0)],
                ["Maximum drawdown", pct(plan.maxDrawdownPct, 0)],
                ["Challenge fee", usd(fee)],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="tabular text-right font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 space-y-2 border-t border-border pt-4">
              <div className="flex items-baseline justify-between gap-4">
                <span className="font-medium">Due today</span>
                <span className="tabular font-display text-2xl font-semibold">{usd(pay.dueNow)}</span>
              </div>
              {payLater && (
                <div className="flex justify-between gap-4 text-sm text-muted-foreground">
                  <span>Due after passing</span>
                  <span className="tabular">{usd(pay.dueAfterPassing)}</span>
                </div>
              )}
            </div>
            {payLater && <p className="mt-3 text-xs text-muted-foreground">The activation fee is non-refundable.</p>}
          </Panel>
        </aside>
      </div>
    </PublicLayout>
  );
}
