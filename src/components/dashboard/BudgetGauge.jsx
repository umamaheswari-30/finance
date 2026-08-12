import { useState } from "react";
import { Pencil, Check, X, AlertTriangle } from "lucide-react";
import { formatCurrency } from "../../utils/formatters";
import CategoryIcon from "../ui/CategoryIcon";
import { useExpenses } from "../../context/ExpenseContext";

const STATUS_STYLE = {
  "on-track": { bar: "bg-forest", text: "text-forest" },
  close: { bar: "bg-gold", text: "text-gold-deep" },
  over: { bar: "bg-rust", text: "text-rust" },
};

export default function BudgetGauge({ category, editable = false }) {
  const { updateBudget } = useExpenses();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(category.limit));
  const style = STATUS_STYLE[category.status];
  const widthPct = Math.min(category.percent, 100);

  function save() {
    const num = Number(draft);
    if (!Number.isNaN(num) && num > 0) {
      updateBudget(category.id, num);
    }
    setEditing(false);
  }

  return (
    <div className="py-3 first:pt-0 last:pb-0">
      <div className="flex items-center gap-2.5 mb-2">
        <span
          className="size-7 rounded-lg flex items-center justify-center shrink-0"
          style={{ backgroundColor: `${category.color}18`, color: category.color }}
        >
          <CategoryIcon name={category.icon} className="size-3.5" />
        </span>
        <span className="text-sm font-medium text-ink flex-1 truncate">{category.label}</span>

        {category.status === "over" && <AlertTriangle className="size-3.5 text-rust shrink-0" />}

        {editing ? (
          <div className="flex items-center gap-1 shrink-0">
            <span className="font-mono text-xs text-ink-faint">$</span>
            <input
              autoFocus
              type="number"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && save()}
              className="w-20 font-mono text-xs border border-rule rounded px-1.5 py-1 focus:outline-none focus:ring-2 focus:ring-forest/15 focus:border-forest"
            />
            <button onClick={save} className="p-1 text-forest hover:bg-canvas rounded" aria-label="Save budget">
              <Check className="size-3.5" />
            </button>
            <button onClick={() => setEditing(false)} className="p-1 text-ink-faint hover:bg-canvas rounded" aria-label="Cancel">
              <X className="size-3.5" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="font-mono text-xs text-ink-faint">
              <span className={`font-semibold ${style.text}`}>{formatCurrency(category.spent, { compact: true })}</span>
              {" / "}
              {formatCurrency(category.limit, { compact: true })}
            </span>
            {editable && (
              <button
                onClick={() => {
                  setDraft(String(category.limit));
                  setEditing(true);
                }}
                className="p-1 text-ink-faint hover:text-ink hover:bg-canvas rounded"
                aria-label={`Edit ${category.label} budget`}
              >
                <Pencil className="size-3" />
              </button>
            )}
          </div>
        )}
      </div>

      <div className="relative h-2 rounded-full bg-canvas overflow-hidden">
        <div className={`absolute inset-y-0 left-0 rounded-full transition-[width] duration-300 ${style.bar}`} style={{ width: `${widthPct}%` }} />
        {[25, 50, 75].map((tick) => (
          <span key={tick} className="absolute inset-y-0 w-px bg-surface/70" style={{ left: `${tick}%` }} />
        ))}
      </div>
    </div>
  );
}
