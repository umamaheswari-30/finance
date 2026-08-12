import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, ArrowUpDown, ArrowUp, ArrowDown, Pencil, Trash2, Receipt } from "lucide-react";
import { useExpenses } from "../../context/ExpenseContext";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, getCategory } from "../../data/categories";
import { filterTransactions, sortTransactions } from "../../utils/calculations";
import { formatCurrency, formatDate } from "../../utils/formatters";
import { CategoryBadge, TypePill } from "../ui/Badge";
import CategoryIcon from "../ui/CategoryIcon";
import Card from "../ui/Card";

const SORT_COLUMNS = [
  { key: "date", label: "Date" },
  { key: "description", label: "Description" },
  { key: "category", label: "Category" },
  { key: "amount", label: "Amount" },
];

export default function TransactionTable({ onEdit, onRequestDelete }) {
  const { transactions } = useExpenses();
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [category, setCategory] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortKey, setSortKey] = useState("date");
  const [sortDir, setSortDir] = useState("desc");

  const categoryOptions = useMemo(() => {
    if (type === "income") return INCOME_CATEGORIES;
    if (type === "expense") return EXPENSE_CATEGORIES;
    return [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];
  }, [type]);

  const filtered = useMemo(() => {
    const f = filterTransactions(transactions, { search, type, category, dateFrom, dateTo });
    return sortTransactions(f, sortKey, sortDir);
  }, [transactions, search, type, category, dateFrom, dateTo, sortKey, sortDir]);

  function toggleSort(key) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  }

  function handleTypeChange(next) {
    setType(next);
    setCategory("all");
  }

  const activeFilterCount = [type !== "all", category !== "all", dateFrom, dateTo].filter(Boolean).length;

  return (
    <Card className="overflow-hidden">
      {/* Toolbar */}
      <div className="p-4 sm:p-5 border-b border-rule space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-ink-faint" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search description, category or payment method…"
              className="w-full rounded-lg border border-rule bg-canvas-soft pl-9 pr-3 py-2.5 text-sm placeholder:text-ink-faint focus:outline-none focus:ring-2 focus:ring-forest/15 focus:border-forest transition-shadow"
            />
          </div>

          <div className="flex gap-2 shrink-0">
            <div className="flex p-0.5 bg-canvas rounded-lg border border-rule">
              {["all", "income", "expense"].map((t) => (
                <button
                  key={t}
                  onClick={() => handleTypeChange(t)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold capitalize transition-colors ${
                    type === t ? "bg-forest text-white" : "text-ink-soft hover:text-ink"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <button
              onClick={() => setShowFilters((s) => !s)}
              className={`relative flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                showFilters ? "border-forest text-forest bg-forest/5" : "border-rule text-ink-soft hover:text-ink"
              }`}
            >
              <SlidersHorizontal className="size-3.5" />
              Filters
              {activeFilterCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 size-4 rounded-full bg-gold text-forest-700 text-[9px] font-bold flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="flex flex-wrap gap-3 pt-1 animate-in-up">
            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-semibold text-ink-soft">Category</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="rounded-lg border border-rule bg-surface px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-forest/15 focus:border-forest"
              >
                <option value="all">All categories</option>
                {categoryOptions.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-semibold text-ink-soft">From</span>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="rounded-lg border border-rule bg-surface px-2.5 py-1.5 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-forest/15 focus:border-forest"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-semibold text-ink-soft">To</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="rounded-lg border border-rule bg-surface px-2.5 py-1.5 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-forest/15 focus:border-forest"
              />
            </label>
            {activeFilterCount > 0 && (
              <button
                onClick={() => {
                  setType("all");
                  setCategory("all");
                  setDateFrom("");
                  setDateTo("");
                }}
                className="self-end text-xs font-semibold text-rust hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        )}

        <p className="font-mono text-[11px] text-ink-faint">
          {filtered.length} transaction{filtered.length !== 1 && "s"}
        </p>
      </div>

      {filtered.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-rule">
                  {SORT_COLUMNS.map((col) => (
                    <th key={col.key} className="text-left px-5 py-3">
                      <button
                        onClick={() => toggleSort(col.key)}
                        className="flex items-center gap-1 text-[11px] font-mono uppercase tracking-wide text-ink-faint hover:text-ink transition-colors"
                      >
                        {col.label}
                        {sortKey === col.key ? (
                          sortDir === "asc" ? (
                            <ArrowUp className="size-3" />
                          ) : (
                            <ArrowDown className="size-3" />
                          )
                        ) : (
                          <ArrowUpDown className="size-3 opacity-40" />
                        )}
                      </button>
                    </th>
                  ))}
                  <th className="text-left px-5 py-3 text-[11px] font-mono uppercase tracking-wide text-ink-faint">Method</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {filtered.map((t) => (
                  <TransactionRow key={t.id} transaction={t} onEdit={onEdit} onRequestDelete={onRequestDelete} />
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <ul className="md:hidden divide-y divide-rule">
            {filtered.map((t) => (
              <TransactionCard key={t.id} transaction={t} onEdit={onEdit} onRequestDelete={onRequestDelete} />
            ))}
          </ul>
        </>
      )}
    </Card>
  );
}

function TransactionRow({ transaction: t, onEdit, onRequestDelete }) {
  const cat = getCategory(t.category);
  const isIncome = t.type === "income";
  return (
    <tr className="group hover:bg-canvas-soft transition-colors">
      <td className="px-5 py-3.5 font-mono text-xs text-ink-soft whitespace-nowrap">{formatDate(t.date, { style: "short" })}</td>
      <td className="px-5 py-3.5">
        <div className="flex items-center gap-2">
          <TypePill type={t.type} />
          <span className="font-medium text-ink truncate max-w-[220px]">{t.description}</span>
        </div>
      </td>
      <td className="px-5 py-3.5">
        <CategoryBadge category={cat} />
      </td>
      <td className="px-5 py-3.5 text-right font-mono font-semibold whitespace-nowrap">
        <span className={isIncome ? "text-emerald" : "text-ink"}>
          {isIncome ? "+" : "−"}
          {formatCurrency(t.amount)}
        </span>
      </td>
      <td className="px-5 py-3.5 text-xs text-ink-faint whitespace-nowrap">{t.paymentMethod}</td>
      <td className="px-5 py-3.5">
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(t)}
            className="p-1.5 rounded-lg text-ink-faint hover:text-forest hover:bg-forest/10 transition-colors"
            aria-label={`Edit ${t.description}`}
          >
            <Pencil className="size-3.5" />
          </button>
          <button
            onClick={() => onRequestDelete(t)}
            className="p-1.5 rounded-lg text-ink-faint hover:text-rust hover:bg-rust-soft transition-colors"
            aria-label={`Delete ${t.description}`}
          >
            <Trash2 className="size-3.5" />
          </button>
        </div>
      </td>
    </tr>
  );
}

function TransactionCard({ transaction: t, onEdit, onRequestDelete }) {
  const cat = getCategory(t.category);
  const isIncome = t.type === "income";
  return (
    <li className="px-4 py-3.5 flex items-center gap-3">
      <span
        className="size-10 rounded-full flex items-center justify-center shrink-0"
        style={{ backgroundColor: `${cat.color}18`, color: cat.color }}
      >
        <CategoryIcon name={cat.icon} className="size-4.5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-ink truncate">{t.description}</p>
        <p className="text-xs text-ink-faint font-mono">
          {formatDate(t.date, { style: "short" })} · {cat.label}
        </p>
      </div>
      <div className="flex flex-col items-end gap-1.5 shrink-0">
        <span className={`font-mono text-sm font-semibold ${isIncome ? "text-emerald" : "text-ink"}`}>
          {isIncome ? "+" : "−"}
          {formatCurrency(t.amount)}
        </span>
        <div className="flex items-center gap-2">
          <button onClick={() => onEdit(t)} className="text-ink-faint hover:text-forest" aria-label="Edit">
            <Pencil className="size-3.5" />
          </button>
          <button onClick={() => onRequestDelete(t)} className="text-ink-faint hover:text-rust" aria-label="Delete">
            <Trash2 className="size-3.5" />
          </button>
        </div>
      </div>
    </li>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="size-12 rounded-full bg-canvas flex items-center justify-center mb-3">
        <Receipt className="size-5 text-ink-faint" />
      </div>
      <p className="text-sm font-semibold text-ink mb-1">No transactions match</p>
      <p className="text-xs text-ink-faint max-w-xs">Try widening your search, or clear the filters to see everything in the ledger.</p>
    </div>
  );
}
