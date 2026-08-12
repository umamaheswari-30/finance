import { ArrowRight } from "lucide-react";
import { useExpenses } from "../../context/ExpenseContext";
import { formatCurrency, relativeDate } from "../../utils/formatters";
import { getCategory } from "../../data/categories";
import Card, { CardHeader } from "../ui/Card";
import CategoryIcon from "../ui/CategoryIcon";

export default function RecentActivity({ onViewAll }) {
  const { transactions } = useExpenses();
  const recent = transactions.slice(0, 6);

  return (
    <Card>
      <CardHeader
        eyebrow="Latest entries"
        title="Recent activity"
        action={
          <button
            onClick={onViewAll}
            className="flex items-center gap-1 text-xs font-semibold text-forest hover:text-forest-600 transition-colors"
          >
            View ledger <ArrowRight className="size-3.5" />
          </button>
        }
      />
      <ul className="px-2 sm:px-3 pb-3 pt-2">
        {recent.map((t) => {
          const cat = getCategory(t.category);
          const isIncome = t.type === "income";
          return (
            <li key={t.id} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-canvas-soft transition-colors">
              <span
                className="size-9 rounded-full flex items-center justify-center shrink-0"
                style={{ backgroundColor: `${cat.color}18`, color: cat.color }}
              >
                <CategoryIcon name={cat.icon} className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-ink truncate">{t.description}</p>
                <p className="text-xs text-ink-faint">{cat.label} · {relativeDate(t.date)}</p>
              </div>
              <span className={`font-mono text-sm font-semibold shrink-0 ${isIncome ? "text-emerald" : "text-ink"}`}>
                {isIncome ? "+" : "−"}{formatCurrency(t.amount)}
              </span>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
