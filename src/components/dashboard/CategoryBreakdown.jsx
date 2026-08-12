import { useMemo } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { useExpenses } from "../../context/ExpenseContext";
import { computeCategoryBreakdown } from "../../utils/calculations";
import { formatCurrency } from "../../utils/formatters";
import Card, { CardHeader } from "../ui/Card";
import CategoryIcon from "../ui/CategoryIcon";

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-forest-700 text-white rounded-lg px-3.5 py-2.5 shadow-pop border border-white/10">
      <p className="text-sm font-medium mb-0.5">{d.label}</p>
      <p className="font-mono font-semibold">{formatCurrency(d.amount)} · {d.percent.toFixed(1)}%</p>
    </div>
  );
}

export default function CategoryBreakdown({ title = "Where it goes", eyebrow = "All-time" }) {
  const { transactions } = useExpenses();
  const breakdown = useMemo(() => computeCategoryBreakdown(transactions, "expense"), [transactions]);
  const total = breakdown.reduce((s, c) => s + c.amount, 0);
  const top = breakdown.slice(0, 6);
  const other = breakdown.slice(6);
  const otherTotal = other.reduce((s, c) => s + c.amount, 0);

  const chartData = otherTotal > 0 ? [...top, { id: "__other", label: "Other categories", color: "#c7d0c4", amount: otherTotal, percent: (otherTotal / total) * 100 }] : top;

  return (
    <Card>
      <CardHeader eyebrow={eyebrow} title={title} />
      {total === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-ink-faint">No expenses logged yet.</p>
      ) : (
        <div className="flex flex-col sm:flex-row items-center gap-4 px-5 pb-5 pt-2">
          <div className="relative shrink-0 w-[168px] h-[168px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="amount"
                  nameKey="label"
                  innerRadius={54}
                  outerRadius={78}
                  paddingAngle={2}
                  stroke="var(--color-surface)"
                  strokeWidth={2}
                >
                  {chartData.map((entry) => (
                    <Cell key={entry.id} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="font-mono text-lg font-semibold text-ink">{formatCurrency(total, { compact: true })}</span>
              <span className="text-[10px] uppercase tracking-wide text-ink-faint">spent</span>
            </div>
          </div>

          <ul className="flex-1 w-full space-y-1.5 min-w-0">
            {top.map((c) => (
              <li key={c.id} className="flex items-center gap-2.5 text-sm">
                <span className="size-2.5 rounded-full shrink-0" style={{ backgroundColor: c.color }} />
                <CategoryIcon name={c.icon} className="size-3.5 shrink-0 text-ink-faint" />
                <span className="text-ink-soft truncate flex-1">{c.label}</span>
                <span className="font-mono text-xs text-ink-faint">{c.percent.toFixed(0)}%</span>
                <span className="font-mono font-medium text-ink w-[74px] text-right">{formatCurrency(c.amount)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}
