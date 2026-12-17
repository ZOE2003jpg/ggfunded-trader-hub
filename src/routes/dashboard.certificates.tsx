import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Award, Download, Eye } from "lucide-react";
import { toast } from "sonner";

import { EagleMark } from "@/components/layout/Logo";
import { EmptyState, Note, PageHeader, Panel } from "@/components/shared/ui";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { certificates } from "@/data/payouts";
import { fmtDate } from "@/lib/format";
import { pageHead } from "@/lib/seo";
import type { Certificate } from "@/types";

export const Route = createFileRoute("/dashboard/certificates")({
  head: () => pageHead("Certificates", "Preview and download certificates for completed challenge phases."),
  component: Certificates,
});

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

/** Builds the certificate as an image file in the browser. */
function download(c: Certificate) {
  const css = getComputedStyle(document.documentElement);
  const v = (name: string) => css.getPropertyValue(name).trim();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800" font-family="Arial, sans-serif" text-anchor="middle">
<rect width="1200" height="800" fill="${v("--background")}"/>
<rect x="40" y="40" width="1120" height="720" fill="none" stroke="${v("--primary")}" stroke-width="2"/>
<text x="600" y="170" fill="${v("--orange")}" font-size="22" letter-spacing="8">GGFUNDED</text>
<text x="600" y="270" fill="${v("--foreground")}" font-size="56" font-weight="700">${esc(c.title)}</text>
<text x="600" y="350" fill="${v("--muted-foreground")}" font-size="22">This certifies that</text>
<text x="600" y="420" fill="${v("--foreground")}" font-size="44" font-weight="700">${esc(c.traderName)}</text>
<text x="600" y="490" fill="${v("--muted-foreground")}" font-size="22">${esc(c.detail)}</text>
<text x="600" y="600" fill="${v("--muted-foreground")}" font-size="18">${esc(c.id)} · Issued ${fmtDate(c.issuedAt)}</text>
<text x="600" y="700" fill="${v("--muted-foreground")}" font-size="15">Sample certificate. Not evidence of real trading results.</text>
</svg>`;
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${c.id}.svg`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  toast.success("Certificate downloaded");
}

function Preview({ c }: { c: Certificate }) {
  return (
    <div className="flex aspect-[3/2] flex-col items-center justify-center rounded-md border border-primary/50 bg-background p-4 text-center">
      <EagleMark className="size-9" />
      <p className="mt-2 text-[10px] uppercase tracking-[0.3em] text-orange">GGFUNDED</p>
      <p className="mt-2 font-display text-xl font-semibold sm:text-2xl">{c.title}</p>
      <p className="mt-2 text-xs text-muted-foreground">This certifies that</p>
      <p className="font-display text-lg font-semibold">{c.traderName}</p>
      <p className="mt-1 text-xs text-muted-foreground">{c.detail}</p>
      <p className="mt-3 text-[10px] text-muted-foreground">
        {c.id} · Issued {fmtDate(c.issuedAt)}
      </p>
    </div>
  );
}

function Certificates() {
  const [open, setOpen] = useState<Certificate | null>(null);
  return (
    <>
      <PageHeader title="Certificates" description="A certificate is issued when you complete a phase of the challenge." />
      {certificates.length === 0 ? (
        <Panel>
          <EmptyState icon={Award} title="No certificates yet" description="Complete a phase to earn your first certificate." />
        </Panel>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {certificates.map((c) => (
            <article key={c.id} className="rounded-lg border border-border bg-surface p-4 shadow-card">
              <Preview c={c} />
              <div className="mt-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="truncate font-medium">{c.title}</h2>
                  <p className="text-xs text-muted-foreground">Issued {fmtDate(c.issuedAt)}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button variant="outline" size="sm" onClick={() => setOpen(c)}>
                    <Eye /> Preview
                  </Button>
                  <Button size="sm" onClick={() => download(c)}>
                    <Download /> Download
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
      <Note className="mt-6">Sample certificates. They are not evidence of real trading results.</Note>

      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-w-2xl border-border bg-surface">
          <DialogHeader>
            <DialogTitle>{open?.title}</DialogTitle>
            <DialogDescription>{open?.detail}</DialogDescription>
          </DialogHeader>
          {open && (
            <>
              <Preview c={open} />
              <Button className="justify-self-end" onClick={() => download(open)}>
                <Download /> Download
              </Button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
