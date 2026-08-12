import { useMemo } from "react";
import { useExpenses } from "../../context/ExpenseContext";
import { computeBudgetUsage } from "../../utils/calculations";
import Card, { CardHeader } from "../ui/Card";
import BudgetGauge from "./BudgetGauge";

export default function BudgetTracker({ limit, editable = false, showHeader = true }) {
  const { transactions, budgets } = useExpenses();
  const usage = useMemo(() => computeBudgetUsage(transactions, budgets), [transactions, budgets]);
  const rows = limit ? usage.slice(0, limit) : usage;
  const overCount = usage.filter((c) => c.status === "over").length;

  return (
    <Card>
      {showHeader && (
        <CardHeader
          eyebrow="August 2026, month to date"
          title="Budget tracker"
          action={
            overCount > 0 ? (
              <span className="text-[11px] font-mono font-semibold text-rust bg-rust-soft rounded-full px-2.5 py-1">
                {overCount} over budget
              </span>
            ) : null
          }
        />
      )}
      <div className="px-5 pb-5 pt-2 divide-y divide-rule">
        {rows.map((cat) => (
          <BudgetGauge key={cat.id} category={cat} editable={editable} />
        ))}
      </div>
    </Card>
  );
}
