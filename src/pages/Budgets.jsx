import { useMemo } from "react";
import { PiggyBank, AlertTriangle, CheckCircle2 } from "lucide-react";
import { useExpenses } from "../context/ExpenseContext";
import { computeBudgetUsage } from "../utils/calculations";
import { formatCurrency } from "../utils/formatters";
import Card from "../components/ui/Card";
import BudgetTracker from "../components/dashboard/BudgetTracker";

export default function Budgets() {
  const { transactions, budgets } = useExpenses();
  const usage = useMemo(() => computeBudgetUsage(transactions, budgets), [transactions, budgets]);

  const totalLimit = usage.reduce((s, c) => s + c.limit, 0);
  const totalSpent = usage.reduce((s, c) => s + c.spent, 0);
  const overCount = usage.filter((c) => c.status === "over").length;
  const closeCount = usage.filter((c) => c.status === "close").length;
  const overallPct = totalLimit > 0 ? Math.min((totalSpent / totalLimit) * 100, 100) : 0;

  return (
    <div className="px-4 sm:px-6 lg:px-8 pt-5 pb-8 space-y-5">
      <Card className="p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-6">
          <div className="flex items-center gap-4 shrink-0">
            <div className="size-12 rounded-xl bg-forest/10 text-forest flex items-center justify-center">
              <PiggyBank className="size-6" strokeWidth={2} />
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-faint mb-0.5">
                August 2026 · month to date
              </p>
              <p className="font-display text-xl font-semibold text-ink">
                {formatCurrency(totalSpent)} <span className="text-ink-faint font-normal text-base">of {formatCurrency(totalLimit)}</span>
              </p>
            </div>
          </div>

          <div className="flex-1 min-w-[160px]">
            <div className="h-2.5 rounded-full bg-canvas overflow-hidden">
              <div
                className={`h-full rounded-full transition-[width] duration-500 ${overallPct >= 100 ? "bg-rust" : overallPct >= 80 ? "bg-gold" : "bg-forest"}`}
                style={{ width: `${overallPct}%` }}
              />
            </div>
            <p className="mt-1.5 text-xs text-ink-faint font-mono">{overallPct.toFixed(0)}% of total monthly budget used</p>
          </div>

          <div className="flex gap-2 shrink-0">
            {overCount > 0 && (
              <span className="flex items-center gap-1.5 text-xs font-semibold text-rust bg-rust-soft rounded-full px-3 py-1.5">
                <AlertTriangle className="size-3.5" /> {overCount} over budget
              </span>
            )}
            {closeCount > 0 && (
              <span className="flex items-center gap-1.5 text-xs font-semibold text-gold-deep bg-gold-soft rounded-full px-3 py-1.5">
                {closeCount} nearing limit
              </span>
            )}
            {overCount === 0 && closeCount === 0 && (
              <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald bg-emerald-soft rounded-full px-3 py-1.5">
                <CheckCircle2 className="size-3.5" /> All on track
              </span>
            )}
          </div>
        </div>
      </Card>

      <BudgetTracker editable showHeader={false} />

      <p className="text-xs text-ink-faint font-mono px-1">
        Tap the pencil next to any category to adjust its monthly limit.
      </p>
    </div>
  );
}
