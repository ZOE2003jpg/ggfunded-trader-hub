import { createFileRoute } from "@tanstack/react-router";
import { Award, History, LayoutDashboard, Settings, Target, Wallet, WalletCards } from "lucide-react";

import { AppShell, type ShellNavItem } from "@/components/layout/AppShell";
import { pageHead } from "@/lib/seo";

const nav: ShellNavItem[] = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/dashboard/accounts", label: "My accounts", icon: WalletCards },
  { to: "/dashboard/objectives", label: "Objectives", icon: Target },
  { to: "/dashboard/history", label: "Trading history", icon: History },
  { to: "/dashboard/payouts", label: "Rewards & payouts", icon: Wallet },
  { to: "/dashboard/certificates", label: "Certificates", icon: Award },
  { to: "/dashboard/settings", label: "Profile & settings", icon: Settings },
];

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [...pageHead("Trader dashboard", "Demo trader dashboard for GGFUNDED trading accounts.").meta, { name: "robots", content: "noindex" }] }),
  component: () => <AppShell role="trader" nav={nav} />,
});
