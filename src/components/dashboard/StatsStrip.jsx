import { ArrowUpRight, ArrowDownRight, Wallet, TrendingUp, TrendingDown, PiggyBank } from "lucide-react";
import { formatCurrency } from "../../utils/formatters";

function Delta({ value, invert = false }) {
  if (!Number.isFinite(value) || value === 0) return <span className="text-ink-faint text-[11px] font-mono">flat vs prior 30d</span>;
  const isUp = value > 0;
  const good = invert ? !isUp : isUp;
  const Icon = isUp ? ArrowUpRight : ArrowDownRight;
  return (
    <span className={`inline-flex items-center gap-0.5 text-[11px] font-mono font-semibold ${good ? "text-emerald" : "text-rust"}`}>
      <Icon className="size-3" />
      {Math.abs(value).toFixed(0)}% vs prior 30d
    </span>
  );
}

function ReceiptStat({ eyebrow, value, icon: Icon, delta, invertDelta, caption, tone }) {
  const toneClasses = {
    forest: "text-forest",
    emerald: "text-emerald",
    rust: "text-rust",
    gold: "text-gold-deep",
  };
  return (
    <div className="shrink-0 w-[210px] md:w-auto snap-start">
      <div className="bg-surface border border-b-0 border-rule rounded-t-2xl shadow-card px-4 pt-4 pb-4">
        <div className="flex items-center justify-between mb-3">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink-faint">{eyebrow}</p>
          <Icon className={`size-4 ${toneClasses[tone]}`} strokeWidth={2} />
        </div>
        <p className="font-mono text-2xl md:text-[26px] font-semibold text-ink tabular-nums leading-none mb-3">
          {value}
        </p>
        {caption ? (
          <span className="text-[11px] font-mono text-ink-faint">{caption}</span>
        ) : (
          <Delta value={delta} invert={invertDelta} />
        )}
      </div>
      <div className="h-3.5 bg-surface border-x border-rule receipt-edge" aria-hidden="true" />
      <div className="h-1.5 mx-3 barcode" aria-hidden="true" />
    </div>
  );
}

export default function StatsStrip({ summary, comparison }) {
  return (
    <div className="flex md:grid md:grid-cols-4 gap-4 overflow-x-auto pb-1 px-4 sm:px-6 lg:px-8 snap-x scrollbar-none">
      <ReceiptStat
        eyebrow="Total Balance"
        value={formatCurrency(summary.balance)}
        icon={Wallet}
        delta={comparison.balanceDelta}
        tone="forest"
      />
      <ReceiptStat
        eyebrow="Total Income"
        value={formatCurrency(summary.income)}
        icon={TrendingUp}
        delta={comparison.incomeDelta}
        tone="emerald"
      />
      <ReceiptStat
        eyebrow="Total Expenses"
        value={formatCurrency(summary.expense)}
        icon={TrendingDown}
        delta={comparison.expenseDelta}
        invertDelta
        tone="rust"
      />
      <ReceiptStat
        eyebrow="Savings Rate"
        value={`${summary.savingsRate.toFixed(1)}%`}
        icon={PiggyBank}
        caption="of all-time income kept"
        tone="gold"
      />
    </div>
  );
}
