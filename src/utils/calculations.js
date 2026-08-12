import { EXPENSE_CATEGORIES, MONTHLY_BUDGETS, getCategory } from "../data/categories";
import { TODAY, toDateStr } from "./date";

export { TODAY };

const monthKey = (dateStr) => dateStr.slice(0, 7); // 'YYYY-MM'
const CURRENT_MONTH_KEY = monthKey(toDateStr(TODAY));

export function computeSummary(transactions) {
  let income = 0;
  let expense = 0;
  for (const t of transactions) {
    if (t.type === "income") income += t.amount;
    else expense += t.amount;
  }
  const balance = income - expense;
  const savingsRate = income > 0 ? (balance / income) * 100 : 0;
  return { income, expense, balance, savingsRate };
}

export function computeCategoryBreakdown(transactions, type = "expense") {
  const totals = new Map();
  let grandTotal = 0;
  for (const t of transactions) {
    if (t.type !== type) continue;
    totals.set(t.category, (totals.get(t.category) || 0) + t.amount);
    grandTotal += t.amount;
  }
  return [...totals.entries()]
    .map(([id, amount]) => ({
      id,
      ...getCategory(id),
      amount,
      percent: grandTotal > 0 ? (amount / grandTotal) * 100 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);
}

export function computeMonthlySeries(transactions, monthsBack = 5) {
  const buckets = [];
  for (let i = monthsBack - 1; i >= 0; i--) {
    const d = new Date(TODAY.getFullYear(), TODAY.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    buckets.push({
      key,
      label: d.toLocaleDateString("en-US", { month: "short" }),
      income: 0,
      expense: 0,
    });
  }
  const byKey = new Map(buckets.map((b) => [b.key, b]));
  for (const t of transactions) {
    const b = byKey.get(monthKey(t.date));
    if (!b) continue;
    if (t.type === "income") b.income += t.amount;
    else b.expense += t.amount;
  }
  return buckets.map((b) => ({
    ...b,
    income: Math.round(b.income),
    expense: Math.round(b.expense),
    net: Math.round(b.income - b.expense),
  }));
}

export function computeWeeklySeries(transactions, weeksBack = 8) {
  const buckets = [];
  for (let i = weeksBack - 1; i >= 0; i--) {
    const end = new Date(TODAY);
    end.setDate(end.getDate() - i * 7);
    const start = new Date(end);
    start.setDate(start.getDate() - 6);
    buckets.push({
      key: `${toDateStr(start)}_${toDateStr(end)}`,
      start,
      end,
      label: start.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      income: 0,
      expense: 0,
    });
  }
  for (const t of transactions) {
    const d = new Date(t.date + "T00:00:00");
    const b = buckets.find((bucket) => d >= bucket.start && d <= bucket.end);
    if (!b) continue;
    if (t.type === "income") b.income += t.amount;
    else b.expense += t.amount;
  }
  return buckets.map((b) => ({
    key: b.key,
    label: b.label,
    income: Math.round(b.income),
    expense: Math.round(b.expense),
    net: Math.round(b.income - b.expense),
  }));
}

export function computeBudgetUsage(transactions, budgets = MONTHLY_BUDGETS) {
  const spentByCategory = new Map();
  for (const t of transactions) {
    if (t.type !== "expense") continue;
    if (monthKey(t.date) !== CURRENT_MONTH_KEY) continue;
    spentByCategory.set(t.category, (spentByCategory.get(t.category) || 0) + t.amount);
  }
  return EXPENSE_CATEGORIES.map((cat) => {
    const spent = spentByCategory.get(cat.id) || 0;
    const limit = budgets[cat.id] || 0;
    const percent = limit > 0 ? Math.min((spent / limit) * 100, 999) : 0;
    let status = "on-track";
    if (percent >= 100) status = "over";
    else if (percent >= 80) status = "close";
    return { ...cat, spent, limit, percent, status };
  }).sort((a, b) => b.percent - a.percent);
}

export function computePeriodComparison(transactions, windowDays = 30) {
  const msDay = 24 * 60 * 60 * 1000;
  const currentStart = new Date(TODAY.getTime() - windowDays * msDay);
  const previousStart = new Date(TODAY.getTime() - windowDays * 2 * msDay);

  const bucket = (from, to) => {
    let income = 0;
    let expense = 0;
    for (const t of transactions) {
      const d = new Date(t.date + "T00:00:00");
      if (d > from && d <= to) {
        if (t.type === "income") income += t.amount;
        else expense += t.amount;
      }
    }
    return { income, expense, balance: income - expense };
  };

  const current = bucket(currentStart, TODAY);
  const previous = bucket(previousStart, currentStart);

  const pctChange = (curr, prev) => {
    if (prev === 0) return curr === 0 ? 0 : 100;
    return ((curr - prev) / Math.abs(prev)) * 100;
  };

  return {
    current,
    previous,
    incomeDelta: pctChange(current.income, previous.income),
    expenseDelta: pctChange(current.expense, previous.expense),
    balanceDelta: pctChange(current.balance, previous.balance),
  };
}

export function filterTransactions(transactions, { search = "", type = "all", category = "all", dateFrom, dateTo } = {}) {
  const q = search.trim().toLowerCase();
  return transactions.filter((t) => {
    if (type !== "all" && t.type !== type) return false;
    if (category !== "all" && t.category !== category) return false;
    if (dateFrom && t.date < dateFrom) return false;
    if (dateTo && t.date > dateTo) return false;
    if (q) {
      const hay = `${t.description} ${getCategory(t.category).label} ${t.paymentMethod}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function sortTransactions(transactions, sortKey = "date", direction = "desc") {
  const sorted = [...transactions].sort((a, b) => {
    let av = a[sortKey];
    let bv = b[sortKey];
    if (sortKey === "category") {
      av = getCategory(a.category).label;
      bv = getCategory(b.category).label;
    }
    if (typeof av === "string") return av.localeCompare(bv);
    return av - bv;
  });
  return direction === "asc" ? sorted : sorted.reverse();
}
