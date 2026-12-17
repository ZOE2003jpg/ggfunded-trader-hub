import { cn } from "@/lib/utils";

/** Eagle mark. Uses the tab icon until the owner supplies the original artwork. */
export function EagleMark({ className }: { className?: string }) {
  return <img src="/favicon.png" alt="" width={64} height={64} className={cn("size-8", className)} />;
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <EagleMark className="size-8 shrink-0" />
      <span className="font-display text-lg font-extrabold tracking-tight">
        <span className="text-primary-soft">GG</span>FUNDED
      </span>
    </span>
  );
}
