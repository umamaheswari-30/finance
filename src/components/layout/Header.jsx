import { Plus } from "lucide-react";
import { initials } from "../../utils/formatters";
import { USER } from "../../data/dummyData";
import { TODAY } from "../../utils/date";

const VIEW_META = {
  overview: { title: "Overview", sub: "Your full financial picture at a glance" },
  transactions: { title: "Ledger", sub: "Every income and expense, searchable and sortable" },
  budgets: { title: "Budgets", sub: "Track category spending against your monthly limits" },
};

export default function Header({ activeView, onAdd }) {
  const meta = VIEW_META[activeView] || VIEW_META.overview;
  const today = TODAY.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <header className="sticky top-0 z-30 bg-canvas/90 backdrop-blur-sm border-b border-rule">
      <div className="flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 h-16">
        <div className="min-w-0">
          <h1 className="font-display text-lg sm:text-xl font-semibold text-ink tracking-tight truncate">
            {meta.title}
          </h1>
          <p className="hidden sm:block text-xs text-ink-faint font-mono">{today} · {meta.sub}</p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={onAdd}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-forest text-white pl-3 pr-4 py-2 text-sm font-semibold hover:bg-forest-600 active:scale-[0.98] transition-all shadow-sm"
          >
            <Plus className="size-4" strokeWidth={2.5} />
            New Transaction
          </button>
          <div
            className="size-9 rounded-full bg-gold-soft text-gold-deep font-display font-semibold text-xs flex items-center justify-center border border-gold/30"
            title={USER.name}
          >
            {initials(USER.name)}
          </div>
        </div>
      </div>
    </header>
  );
}
