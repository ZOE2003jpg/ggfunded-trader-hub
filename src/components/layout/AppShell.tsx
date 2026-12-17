import { useEffect, useState, type ReactNode } from "react";
import { Link, Outlet, useNavigate } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import { LogOut, Menu } from "lucide-react";
import { toast } from "sonner";

import { Pill } from "@/components/shared/ui";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { brand } from "@/config/brand";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useAppState } from "@/store/app-state";
import type { Role } from "@/types";

import { EagleMark, Logo } from "./Logo";

export interface ShellNavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

/** Shared frame for the trader and admin areas. The two differ in navigation, accent and top bar. */
export function AppShell({ role, nav, extra }: { role: Role; nav: ShellNavItem[]; extra?: ReactNode }) {
  const { session, signOut } = useAppState();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const admin = role === "admin";
  const allowed = session?.role === role;

  useEffect(() => {
    if (session === null) void navigate({ to: "/login" });
  }, [session, navigate]);

  const links = (onClick?: () => void) => (
    <nav aria-label={admin ? "Admin" : "Dashboard"} className="flex flex-col gap-0.5">
      {nav.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          {...(onClick ? { onClick } : {})}
          activeOptions={{ exact: item.exact ?? false }}
          className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground"
          activeProps={{ className: cn("bg-surface-2 text-foreground", admin ? "shadow-[inset_2px_0_0_var(--orange)]" : "shadow-[inset_2px_0_0_var(--primary)]") }}
        >
          <item.icon className="size-4 shrink-0" />
          {item.label}
        </Link>
      ))}
    </nav>
  );

  const side = (onClick?: () => void) => (
    <div className="flex h-full flex-col gap-6 p-4">
      <Link to="/" aria-label="GGFUNDED home" className="flex items-center gap-2 px-2 pt-1">
        {admin ? (
          <>
            <EagleMark />
            <span className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-orange">Operations</span>
          </>
        ) : (
          <Logo className="h-8" />
        )}
      </Link>
      {links(onClick)}
      {extra && <div className="px-1">{extra}</div>}
      <div className="mt-auto space-y-3 border-t border-border pt-4">
        {session && (
          <div className="flex items-center gap-3 px-2">
            <span className={cn("grid size-9 shrink-0 place-items-center rounded-full text-xs font-semibold", admin ? "bg-orange/15 text-orange" : "bg-primary/15 text-primary-soft")}>{initials(session.name)}</span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{session.name}</p>
              <p className="truncate text-xs text-muted-foreground">{session.email}</p>
            </div>
          </div>
        )}
        <Button
          variant="ghost"
          className="w-full justify-start text-muted-foreground"
          onClick={() => {
            signOut();
            toast.success("Signed out");
          }}
        >
          <LogOut /> Sign out
        </Button>
      </div>
    </div>
  );

  if (session === undefined || session === null) {
    return (
      <div className="container-page space-y-4 py-10" aria-busy="true" aria-label="Loading">
        <Skeleton className="h-8 w-56" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
        <Skeleton className="h-72" />
      </div>
    );
  }

  if (!allowed) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="max-w-sm text-center">
          <h1 className="text-2xl font-semibold">{admin ? "Admin access only" : "Trader area"}</h1>
          <p className="mt-2 text-sm text-muted-foreground">You are signed in to the {session.role} demo. Sign in with the {role} demo to open this area.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Button asChild>
              <Link to="/login">Switch demo</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to={session.role === "admin" ? "/admin" : "/dashboard"}>Back to my area</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("min-h-screen lg:grid", admin ? "lg:grid-cols-[232px_minmax(0,1fr)]" : "lg:grid-cols-[256px_minmax(0,1fr)]")}>
      <aside className={cn("sticky top-0 hidden h-screen border-r border-border lg:block", admin ? "bg-background" : "bg-surface/60")}>{side()}</aside>
      <div className="flex min-w-0 flex-col">
        <header className={cn("sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border px-4 backdrop-blur-md sm:px-6", admin ? "bg-surface/95" : "bg-background/90")}>
          <div className="flex min-w-0 items-center gap-3">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="lg:hidden" aria-label="Open menu">
                  <Menu />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[84vw] max-w-xs border-border bg-surface p-0">
                <SheetTitle className="sr-only">Menu</SheetTitle>
                <SheetDescription className="sr-only">{admin ? "Admin navigation" : "Dashboard navigation"}</SheetDescription>
                {side(() => setOpen(false))}
              </SheetContent>
            </Sheet>
            <Pill tone={admin ? "orange" : "blue"}>{admin ? "Admin console · sample data" : "Demo data"}</Pill>
          </div>
          <div className="flex items-center gap-2">
            {admin ? (
              <Button asChild variant="outline" size="sm">
                <Link to="/challenges">View public pricing</Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
                  <Link to="/trading">Open terminal</Link>
                </Button>
                <Button asChild variant="cta" size="sm">
                  <Link to="/checkout">New challenge</Link>
                </Button>
              </>
            )}
          </div>
        </header>
        <main className={cn("flex-1 px-4 py-6 sm:px-6", admin ? "lg:px-8" : "lg:px-10 lg:py-8")}>
          <Outlet />
        </main>
        <footer className="border-t border-border px-4 py-4 text-xs leading-relaxed text-muted-foreground sm:px-6">
          <span className="font-semibold text-foreground">Risk disclosure. </span>
          {brand.riskDisclosure}
        </footer>
      </div>
    </div>
  );
}
