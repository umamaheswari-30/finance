import { useMemo } from "react";
import { useExpenses } from "../context/ExpenseContext";
import { computeSummary, computePeriodComparison } from "../utils/calculations";
import StatsStrip from "../components/dashboard/StatsStrip";
import TrendChart from "../components/dashboard/TrendChart";
import CategoryBreakdown from "../components/dashboard/CategoryBreakdown";
import BudgetTracker from "../components/dashboard/BudgetTracker";
import RecentActivity from "../components/dashboard/RecentActivity";

export default function Dashboard({ onNavigate }) {
  const { transactions } = useExpenses();
  const summary = useMemo(() => computeSummary(transactions), [transactions]);
  const comparison = useMemo(() => computePeriodComparison(transactions, 30), [transactions]);

  return (
    <div className="space-y-5 pt-5">
      <StatsStrip summary={summary} comparison={comparison} />

      <div className="grid lg:grid-cols-3 gap-5 px-4 sm:px-6 lg:px-8">
        <div className="lg:col-span-2">
          <TrendChart />
        </div>
        <CategoryBreakdown />
      </div>

      <div className="grid lg:grid-cols-2 gap-5 px-4 sm:px-6 lg:px-8 pb-8">
        <BudgetTracker limit={4} />
        <RecentActivity onViewAll={() => onNavigate("transactions")} />
      </div>
    </div>
  );
}
