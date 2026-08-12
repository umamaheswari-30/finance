# Ledger — Finance & Expense Dashboard

A responsive personal finance dashboard built with React 19, Vite, and Tailwind CSS v4.
All data is static/dummy — there is no backend or API call anywhere in the app.

## Design concept

Most finance dashboards default to the same blue-corporate-SaaS look. This one leans
into the *physical vocabulary of money-tracking* instead — ledgers, receipts, bank
statements — without tipping into gimmick:

- **Palette** — deep forest green, brass gold, emerald (income), muted rust (expense)
  on a warm off-white "paper" canvas.
- **Type system** — Space Grotesk for headings, Inter for body copy, JetBrains Mono
  for every number (dates, currency, table figures) so financial data always reads
  as tabular and precise.
- **Signature element** — the four summary cards on the Overview page are shaped like
  torn receipt stubs (CSS mask, no images), with a barcode-style rule underneath.
- **Chart surfaces** use a subtle graph-paper grid background instead of a bare white
  card, so the trend chart reads as "plotted" rather than just dropped on a card.
- **Layout** — a collapsible icon-rail sidebar on desktop/tablet, replaced by a bottom
  tab bar with a center FAB on mobile, instead of a hamburger drawer.

## Features

- Dashboard overview with income/expense/balance/savings-rate summary and 30-day
  trend deltas
- Add / edit / delete transactions via a slide-in drawer with full inline validation
  (required fields, amount > 0, no future dates)
- Category-wise expense breakdown (donut chart)
- Weekly / monthly income vs. expense trend chart
- Full transaction ledger with search, type/category/date filters, and sortable columns
- Budget tracking per category with editable monthly limits and status coloring
  (on-track / nearing limit / over budget)
- Toast notifications for every create/update/delete action
- Fully responsive: desktop (icon-rail sidebar), tablet (collapsed rail), mobile
  (bottom tab bar + FAB, stacked cards instead of tables)

## Getting started

```bash
npm install
npm run dev      # start the dev server
npm run build    # production build to dist/
npm run preview  # preview the production build locally
```

## Project structure

```
src/
  components/
    layout/        Sidebar, MobileNav, Header, AppShell (view routing + modal/drawer state)
    dashboard/      StatsStrip, TrendChart, CategoryBreakdown, BudgetGauge/Tracker, RecentActivity
    transactions/   TransactionTable, ExpenseDrawer (add/edit form)
    ui/             Card, Badge, CategoryIcon, ConfirmModal, ToastStack
  context/
    ExpenseContext.jsx   transaction + budget state, CRUD actions
    ToastContext.jsx     toast queue
  data/
    categories.js   category + budget config (colors, icons, limits)
    dummyData.js    seeded, deterministic dummy transaction generator
  pages/
    Dashboard.jsx, Transactions.jsx, Budgets.jsx
  utils/
    calculations.js  summaries, category breakdown, trend series, budget usage, filter/sort
    formatters.js    currency/date formatting
    date.js          timezone-safe fixed "today" reference used throughout the app
```

## Notes on the data

The app is anchored to a fixed reference date (August 10, 2026) rather than the
visitor's real clock, since all data is static — this keeps "this month" budget
figures and the trend chart consistent no matter when the app is opened. It's defined
once in `utils/date.js` using the numeric `Date` constructor specifically to avoid a
classic JS pitfall: date-only ISO strings parse as UTC, while datetime ISO strings
parse as local time — mixing the two silently shifts dates by a day for anyone
outside UTC.

To swap in real, live data later: replace `DUMMY_TRANSACTIONS` in `src/data/dummyData.js`
with an API-backed fetch, and swap `utils/date.js`'s `TODAY` constant for `new Date()`.
