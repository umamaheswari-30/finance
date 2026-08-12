import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  LayoutDashboard,
  Receipt,
  PiggyBank,
  ChevronsLeft,
  Wallet,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { useExpenses } from "../../context/ExpenseContext";
import { useToast } from "../../context/ToastContext";
import { computeSummary } from "../../utils/calculations";
import { TODAY, toDateStr } from "../../utils/date";
import { formatCurrency, initials } from "../../utils/formatters";
import { USER } from "../../data/dummyData";

const NAV = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "transactions", label: "Ledger", icon: Receipt },
  { id: "budgets", label: "Budgets", icon: PiggyBank },
];

const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
const CURRENT_MONTH_KEY = toDateStr(TODAY).slice(0, 7);

// Counts up from 0 to `target` on mount/change — respects reduced-motion.
function useCountUp(target, duration = 900) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      setValue(target);
      return;
    }

    let raf;
    const start = performance.now();
    function tick(now) {
      const elapsed = now - start;
      const t = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(target * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return () => raf && cancelAnimationFrame(raf);
  }, [target, duration]);

  return value;
}

export default function Sidebar({ activeView, onNavigate, collapsed, onToggleCollapsed, onAdd }) {
  const { transactions, budgets } = useExpenses();
  const { toast } = useToast();

  const itemRefs = useRef({});
  const [indicator, setIndicator] = useState({ top: 0, height: 0 });

  useLayoutEffect(() => {
    const el = itemRefs.current[activeView];
    if (el) {
      const barHeight = 20;
      setIndicator({
        top: el.offsetTop + (el.offsetHeight - barHeight) / 2,
        height: barHeight,
      });
    }
  }, [activeView, collapsed]);

  const monthSummary = useMemo(() => {
    const monthTx = transactions.filter((t) => t.date.slice(0, 7) === CURRENT_MONTH_KEY);
    return computeSummary(monthTx);
  }, [transactions]);

  const totalBudget = useMemo(() => Object.values(budgets).reduce((sum, v) => sum + v, 0), [budgets]);

  const budgetPercent = totalBudget > 0 ? Math.min((monthSummary.expense / totalBudget) * 100, 100) : 0;
  const budgetTone = budgetPercent >= 100 ? "bg-rust" : budgetPercent >= 80 ? "bg-gold" : "bg-emerald";

  const animatedBalance = useCountUp(monthSummary.balance);

  const [barWidth, setBarWidth] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setBarWidth(budgetPercent));
    return () => cancelAnimationFrame(id);
  }, [budgetPercent]);

  return (
    <aside
      className={`hidden md:flex flex-col shrink-0 bg-forest-700 text-white/90 transition-[width] duration-200 ${
        collapsed ? "w-[76px]" : "w-56"
      }`}
    >
      {/* Brand */}
      <div
        className={`flex items-center gap-2.5 px-5 h-16 border-b border-white/10 transition-all duration-200 ${
          collapsed ? "px-0 justify-center" : ""
        }`}
      >
        <div className="size-8 rounded-lg bg-gold flex items-center justify-center shrink-0 transition-transform duration-300 hover:rotate-[-8deg]">
          <Wallet className="size-4.5 text-forest-700" strokeWidth={2.5} />
        </div>
        <span
          className={`font-display font-semibold text-[17px] tracking-tight text-white overflow-hidden whitespace-nowrap transition-all duration-200 ${
            collapsed ? "max-w-0 opacity-0" : "max-w-[140px] opacity-100"
          }`}
        >
          Ledger
        </span>
      </div>

      {/* Nav */}
      <nav className="relative flex flex-col gap-1 px-3 pt-4">
        <span
          className="absolute left-0 w-1 rounded-r bg-gold transition-transform duration-300"
          style={{
            transform: `translateY(${indicator.top}px)`,
            height: `${indicator.height}px`,
            opacity: indicator.height ? 1 : 0,
            transitionTimingFunction: EASE,
          }}
          aria-hidden="true"
        />
        {NAV.map((item, i) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              ref={(el) => {
                itemRefs.current[item.id] = el;
              }}
              onClick={() => onNavigate(item.id)}
              title={item.label}
              aria-current={active ? "page" : undefined}
              className={`animate-slide-in group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                collapsed ? "justify-center" : "hover:translate-x-0.5"
              } ${active ? "bg-white/10 text-white" : "text-white/60 hover:text-white hover:bg-white/[0.06]"}`}
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <Icon className="size-[18px] shrink-0" strokeWidth={2} />
              <span
                className={`overflow-hidden whitespace-nowrap transition-all duration-200 ${
                  collapsed ? "max-w-0 opacity-0" : "max-w-[140px] opacity-100"
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}

        {/* Quick add */}
        <button
          onClick={onAdd}
          title="Add transaction"
          className={`animate-slide-in group mt-2 flex items-center gap-3 rounded-xl border border-dashed border-gold/40 px-3 py-2.5 text-sm font-semibold text-gold hover:bg-gold/10 hover:border-gold/70 active:scale-[0.98] transition-all duration-150 ${
            collapsed ? "justify-center" : ""
          }`}
          style={{ animationDelay: "150ms" }}
        >
          <Plus className="size-[18px] shrink-0 transition-transform duration-300 group-hover:rotate-90" strokeWidth={2.5} />
          <span
            className={`overflow-hidden whitespace-nowrap transition-all duration-200 ${
              collapsed ? "max-w-0 opacity-0" : "max-w-[140px] opacity-100"
            }`}
          >
            Add transaction
          </span>
        </button>
      </nav>

      {/* This month snapshot */}
      <div
        className={`transition-all duration-200 overflow-hidden ${
          collapsed ? "max-h-0 opacity-0" : "max-h-56 opacity-100"
        }`}
      >
        <div
          className="animate-in-up mx-3 mt-4 rounded-xl bg-white/[0.04] border border-white/10 px-3.5 py-3.5"
          style={{ animationDelay: "220ms" }}
        >
          <div className="flex items-center justify-between mb-2">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/40">This Month</p>
            <span className="size-5 rounded-md bg-gold/15 text-gold flex items-center justify-center">
              <Wallet className="size-3" strokeWidth={2.5} />
            </span>
          </div>

          <p
            className={`font-mono text-xl font-semibold tabular-nums leading-none mb-3 ${
              monthSummary.balance < 0 ? "text-rust" : "text-white"
            }`}
          >
            {formatCurrency(animatedBalance, { compact: true })}
          </p>

          <div className="space-y-1.5 mb-3">
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className="flex items-center gap-1 text-white/50">
                <ArrowUpRight className="size-3 text-emerald" strokeWidth={2.5} />
                Income
              </span>
              <span className="text-white/80">{formatCurrency(monthSummary.income, { compact: true })}</span>
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className="flex items-center gap-1 text-white/50">
                <ArrowDownRight className="size-3 text-rust" strokeWidth={2.5} />
                Spent
              </span>
              <span className="text-white/80">{formatCurrency(monthSummary.expense, { compact: true })}</span>
            </div>
          </div>

          <div className="relative h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div
              className={`absolute inset-y-0 left-0 rounded-full transition-[width] duration-700 ${budgetTone}`}
              style={{ width: `${barWidth}%`, transitionTimingFunction: EASE }}
            />
          </div>
          <p className="text-[10px] font-mono text-white/40 mt-1.5">{budgetPercent.toFixed(0)}% of monthly budget spent</p>
        </div>
      </div>

      <div className="flex-1" />

      {/* Profile */}
      <button
        onClick={() => toast.info(`Profile settings for ${USER.name} — coming soon`)}
        title={USER.name}
        className={`flex items-center gap-2.5 mx-3 mb-1 rounded-xl px-2.5 py-2 hover:bg-white/[0.06] transition-colors ${
          collapsed ? "justify-center" : ""
        }`}
      >
        <div className="size-8 rounded-full bg-gold-soft text-gold-deep font-display font-semibold text-[11px] flex items-center justify-center border border-gold/30 shrink-0">
          {initials(USER.name)}
        </div>
        <span
          className={`overflow-hidden whitespace-nowrap text-left transition-all duration-200 ${
            collapsed ? "max-w-0 opacity-0" : "max-w-[130px] opacity-100"
          }`}
        >
          <span className="block text-[13px] font-medium text-white leading-tight truncate">{USER.name}</span>
          <span className="block text-[11px] text-white/40 leading-tight truncate">{USER.handle}</span>
        </span>
      </button>

      {/* Collapse toggle */}
      <button
        onClick={onToggleCollapsed}
        className={`flex items-center gap-2 mx-3 mb-4 rounded-xl px-3 py-2.5 text-xs font-medium text-white/50 hover:text-white hover:bg-white/[0.06] transition-colors ${
          collapsed ? "justify-center" : ""
        }`}
      >
        <ChevronsLeft
          className="size-4 shrink-0 transition-transform duration-300"
          style={{ transform: collapsed ? "rotate(180deg)" : "rotate(0deg)", transitionTimingFunction: EASE }}
        />
        <span
          className={`overflow-hidden whitespace-nowrap transition-all duration-200 ${
            collapsed ? "max-w-0 opacity-0" : "max-w-[80px] opacity-100"
          }`}
        >
          Collapse
        </span>
      </button>
    </aside>
  );
}