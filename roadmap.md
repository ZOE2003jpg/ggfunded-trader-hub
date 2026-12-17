# GGFUNDED roadmap

Frontend only. Mock data and frontend state. See HANDOFF.md for every decision and fact.

## Done
- [x] Project created (TanStack Start, React 19, TypeScript, Tailwind v4, shadcn/ui)
- [x] Eagle logo processed: site logo, eagle mark, browser-tab icon (public/favicon.png)
- [x] Brand colours and fonts as design tokens (src/styles.css)
- [x] Types (src/types), brand config (src/config/brand.ts), challenge config (src/config/challenges.ts)
- [x] Rule calculations and their tests (src/lib/rules.ts, src/test/rules.test.ts), formatters (src/lib/format.ts)

## To do, in build order
- [x] Root layout: fonts, page title, favicon link, toasts, app state provider
- [x] Mock data (traders, accounts, trades, payouts, certificates, tickets, FAQ, sample candles)
- [x] App state store + service boundaries (auth, checkout, accounts, market data, execution)
- [x] Shared UI pieces (status badge, stat card, progress bar, data table, page header, empty state)
- [x] Public: header, mobile menu, footer with risk disclosure
- [x] Public: home page
- [x] Public: challenges/pricing with plan + size picker and comparison table
- [x] Public: mock checkout (full payment or Pay Later) with success screen
- [x] Public: how it works, about, searchable FAQ, contact, legal placeholders, 404
- [x] Mock sign-in / sign-up (trader or admin demo)
- [x] Trader dashboard: layout, overview, my accounts, account details, objectives, trading history, rewards and payouts, certificates, settings
- [x] Admin dashboard: layout, overview, traders, trader profile, challenge editor, accounts, payouts, support tickets
- [x] Trading terminal: instrument list, replaceable candlestick chart, order ticket, positions, pending orders, history
- [x] Check every page on desktop and phone, fix errors


## Redesign (Dec 2026)
- [x] Public site redesigned in the style of Goat Funded Trader, Atlas Funded and AquaFunded
- [x] Wording rewritten in their style, repeated "simulated" removed, their payout claims not copied
- [x] Benchmark firms' names never appear; GGFUNDED colours kept

## Waiting on the owner
- [ ] Original logo and eagle PNG files (header currently shows a stand-in made from the tab icon)
- [ ] Answers to the open questions in HANDOFF.md section 9 (Pay Later balance, max trading period, instruments, payout rules, larger-size prices, contact email, legal text)
