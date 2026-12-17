import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { FileText } from "lucide-react";

import { PageHero, PublicLayout } from "@/components/layout/PublicLayout";
import { Note } from "@/components/shared/ui";
import { Button } from "@/components/ui/button";
import { legalPages } from "@/config/brand";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

const summaries: Record<string, string[]> = {
  terms: ["Who can use GGFUNDED and how accounts are opened", "What a challenge is and is not", "Trading rules, breaches and account status", "Fees, eligibility for rewards and termination"],
  privacy: ["What personal information is collected", "How it is used and how long it is kept", "Who it is shared with", "Your rights and how to exercise them"],
  refunds: ["When a challenge fee can and cannot be refunded", "The non-refundable Pay Later activation fee", "How to request a refund"],
  risk: ["The nature of challenge and funded accounts", "No guarantee of results, payouts or funded status", "Risks of trading leveraged instruments"],
  "pay-later": ["The $5 non-refundable activation fee", "When the balance of the challenge fee becomes due", "What happens if the balance is not paid"],
  complaints: ["How to raise a complaint", "How it will be handled and in what time frame", "What to do if you are not satisfied with the outcome"],
};

export const Route = createFileRoute("/legal/$slug")({
  loader: ({ params }) => {
    const page = legalPages.find((p) => p.slug === params.slug);
    if (!page) throw notFound();
    return page;
  },
  head: ({ loaderData }) =>
    loaderData
      ? pageHead(loaderData.title, `${loaderData.title} for GGFUNDED challenges. Placeholder pending legal review.`)
      : { meta: [{ title: "Not found | GGFUNDED" }, { name: "robots", content: "noindex" }] },
  component: Legal,
  notFoundComponent: () => (
    <PublicLayout>
      <div className="container-page pb-24 pt-40 text-center">
        <h1 className="text-3xl font-semibold">Document not found</h1>
        <p className="mt-2 text-muted-foreground">That legal document does not exist.</p>
        <Button asChild className="mt-6">
          <Link to="/">Go home</Link>
        </Button>
      </div>
    </PublicLayout>
  ),
  errorComponent: () => (
    <PublicLayout>
      <div className="container-page pb-24 pt-40 text-center">
        <h1 className="text-3xl font-semibold">This document did not load</h1>
        <Button asChild className="mt-6">
          <Link to="/">Go home</Link>
        </Button>
      </div>
    </PublicLayout>
  ),
});

function Legal() {
  const page = Route.useLoaderData();
  return (
    <PublicLayout>
      <PageHero eyebrow="Legal" title={page.title} description="This document is a placeholder. The final text is being prepared with legal counsel." />
      <div className="container-page grid gap-10 pb-16 lg:grid-cols-[240px_minmax(0,1fr)]">
        <nav aria-label="Legal documents" className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
          {legalPages.map((p) => (
            <Link key={p.slug} to="/legal/$slug" params={{ slug: p.slug }} className={cn("shrink-0 rounded-md px-3 py-2 text-sm transition-colors", p.slug === page.slug ? "bg-surface-2 text-foreground" : "text-muted-foreground hover:text-foreground")}>
              {p.title}
            </Link>
          ))}
        </nav>
        <article className="max-w-3xl">
          <Note tone="amber">Placeholder — not legal text. Nothing on this page forms part of an agreement.</Note>
          <div className="mt-6 rounded-lg border border-dashed border-border bg-surface/60 p-7">
            <p className="flex items-center gap-2 font-medium">
              <FileText className="size-4 text-primary-soft" /> What this document will cover
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              {(summaries[page.slug] ?? []).map((s) => (
                <li key={s} className="flex gap-2">
                  <span className="mt-2 size-1 shrink-0 rounded-full bg-muted-foreground" />
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </article>
      </div>
    </PublicLayout>
  );
}
