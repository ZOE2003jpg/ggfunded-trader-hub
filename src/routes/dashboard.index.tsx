import { createFileRoute, Link } from "@tanstack/react-router";
import { Activity, CalendarDays, DollarSign, LineChart, WalletCards } from "lucide-react";

import { AccountPicker, EquityChart, ObjectiveMeters, tradeColumns } from "@/components/dashboard/parts";
import { DataTable } from "@/components/shared/DataTable";
import { AccountStatusBadge, EmptyState, Note, PageHeader, Panel, StatCard } from "@/components/shared/ui";
import { Button } from "@/components/ui/button";
import { tradesForAccount } from "@/data/trades";
import { pct, signedUsd, sizeLabel, usd } from "@/lib/format";
import { accountObjectives, getPlan, stageLabels } from "@/lib/rules";
import { pageHead } from "@/lib/seo";
import { accountSearch } from "@/lib/validation";
import { useAppState, useMyAccounts } from "@/store/app-state";

export const Route = createFileRoute("/dashboard/")({
  validateSearch: accountSearch,
  head: () => pageHead("Overview", "Balance, equity, drawdown and target progress for your accounts."),
  component: Overview,
});

function Overview() {
  const { config, session } = useAppState();
  const accounts = useMyAccounts();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const account = accounts.find((a) => a.id === search.account) ?? accounts[0];

  if (!account) {
    return (
      <Panel>
        <EmptyState icon={WalletCards} title="No accounts yet" description="Start a challenge to see your accounts here." action={<Button asChild variant="cta"><Link to="/checkout">Start Challenge</Link></Button>} />
      </Panel>
    );
  }

  const o = accountObjectives(config, account);
  const trades = tradesForAccount(account);
  const plan = getPlan(config, account.planId);

  return (
    <>
      <PageHeader
        title={`Welcome back, ${session?.name.split(" ")[0] ?? "trader"}`}
        description={`${account.number} · ${plan.name} ${sizeLabel(account.size)} · ${stageLabels[account.stage]}`}
        actions={
          <>
            <AccountStatusBadge status={account.status} />
            <AccountPicker accounts={accounts} value={account.id} config={config} onChange={(id) => navigate({ to: ".", search: { account: id }, replace: true, resetScroll: false })} />
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Balance" value={usd(account.balance)} hint={`Started at ${usd(account.size, 0)}`} icon={DollarSign} />
        <StatCard label="Equity" value={usd(account.equity)} hint={`Floating ${signedUsd(account.equity - account.balance)}`} icon={LineChart} />
        <StatCard label="Total profit / loss" value={signedUsd(o.totalPnl)} hint={pct(o.totalPnlPct)} icon={Activity} tone={o.totalPnl >= 0 ? "green" : "red"} />
        <StatCard label="Today's profit / loss" value={signedUsd(account.todayPnl)} hint={`Trading days ${o.tradingDays.done} of ${o.tradingDays.required}`} icon={CalendarDays} tone={account.todayPnl > 0 ? "green" : account.todayPnl < 0 ? "red" : "neutral"} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Panel title="Account balance" description="Balance after each closed trade">
          <EquityChart account={account} />
        </Panel>
        <Panel
          title="Objectives"
          action={
            <Button asChild variant="outline" size="sm">
              <Link to="/dashboard/objectives" search={{ account: account.id }}>Details</Link>
            </Button>
          }
        >
          <ObjectiveMeters config={config} account={account} />
        </Panel>
      </div>

      <Panel
        className="mt-6"
        title="Recent trades"
        bodyClassName="p-0"
        action={
          <Button asChild variant="outline" size="sm">
            <Link to="/dashboard/history">View all</Link>
          </Button>
        }
      >
        <DataTable caption="Recent closed trades" columns={tradeColumns()} rows={trades.slice(0, 6)} rowKey={(t) => t.id} emptyTitle="No closed trades yet" emptyDescription="Closed trades on this account will appear here." />
      </Panel>
      <Note className="mt-6">All figures on this dashboard are sample data for a trading account.</Note>
    </>
  );
}
