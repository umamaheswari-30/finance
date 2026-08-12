import { useMemo, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { useExpenses } from "../../context/ExpenseContext";
import { computeMonthlySeries, computeWeeklySeries } from "../../utils/calculations";
import { formatCurrency } from "../../utils/formatters";
import Card, { CardHeader } from "../ui/Card";

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-forest-700 text-white rounded-lg px-3.5 py-2.5 shadow-pop border border-white/10 min-w-[150px]">
      <p className="font-mono text-[11px] uppercase tracking-wide text-white/60 mb-1.5">{label}</p>
      {payload.map((p) => (
        <div key={p.dataKey} className="flex items-center justify-between gap-4 text-sm">
          <span className="flex items-center gap-1.5 text-white/85">
            <span className="size-2 rounded-full" style={{ backgroundColor: p.fill }} />
            {p.name}
          </span>
          <span className="font-mono font-semibold">{formatCurrency(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

export default function TrendChart() {
  const { transactions } = useExpenses();
  const [granularity, setGranularity] = useState("monthly");

  const data = useMemo(() => {
    return granularity === "monthly" ? computeMonthlySeries(transactions, 5) : computeWeeklySeries(transactions, 8);
  }, [transactions, granularity]);

  return (
    <Card className="overflow-hidden">
      <CardHeader
        eyebrow="Cash Flow"
        title="Income vs. expenses"
        action={
          <div className="flex p-0.5 bg-canvas rounded-lg border border-rule">
            {["weekly", "monthly"].map((g) => (
              <button
                key={g}
                onClick={() => setGranularity(g)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold capitalize transition-colors ${
                  granularity === g ? "bg-forest text-white" : "text-ink-soft hover:text-ink"
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        }
      />
      <div className="graph-paper mt-4 mx-2 sm:mx-3 mb-3 rounded-xl border border-rule px-1 pt-4 pb-1">
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data} margin={{ top: 0, right: 8, left: -12, bottom: 0 }} barGap={4}>
            <CartesianGrid strokeDasharray="0" vertical={false} stroke="transparent" />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={{ stroke: "var(--color-rule-strong)" }}
              tick={{ fill: "var(--color-ink-soft)", fontSize: 11, fontFamily: "JetBrains Mono" }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={56}
              tick={{ fill: "var(--color-ink-faint)", fontSize: 10, fontFamily: "JetBrains Mono" }}
              tickFormatter={(v) => formatCurrency(v, { compact: true })}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(31,77,58,0.05)" }} />
            <Legend
              iconType="circle"
              iconSize={8}
              wrapperStyle={{ fontSize: 12, fontFamily: "Inter", color: "var(--color-ink-soft)", paddingTop: 8 }}
            />
            <Bar dataKey="income" name="Income" fill="var(--color-emerald)" radius={[4, 4, 0, 0]} maxBarSize={28} />
            <Bar dataKey="expense" name="Expense" fill="var(--color-rust)" radius={[4, 4, 0, 0]} maxBarSize={28} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
