// Category configuration shared across charts, forms, filters and budgets.
// Colors are drawn from the ledger palette so every chart, chip and gauge agrees.

export const EXPENSE_CATEGORIES = [
  { id: "housing", label: "Housing", icon: "Home", color: "#1F4D3A" },
  { id: "food", label: "Food & Dining", icon: "UtensilsCrossed", color: "#B5533C" },
  { id: "transport", label: "Transportation", icon: "Car", color: "#C99A3A" },
  { id: "utilities", label: "Utilities", icon: "Zap", color: "#2E7D5B" },
  { id: "entertainment", label: "Entertainment", icon: "Clapperboard", color: "#7A5AA8" },
  { id: "healthcare", label: "Healthcare", icon: "HeartPulse", color: "#B23A5E" },
  { id: "shopping", label: "Shopping", icon: "ShoppingBag", color: "#3E7CB1" },
  { id: "education", label: "Education", icon: "GraduationCap", color: "#4C5F57" },
  { id: "travel", label: "Travel", icon: "Plane", color: "#D97E3B" },
  { id: "personal", label: "Personal Care", icon: "Sparkles", color: "#8A988F" },
  { id: "other", label: "Other", icon: "MoreHorizontal", color: "#93711F" },
];

export const INCOME_CATEGORIES = [
  { id: "salary", label: "Salary", icon: "Briefcase", color: "#1F4D3A" },
  { id: "freelance", label: "Freelance", icon: "Laptop", color: "#2E7D5B" },
  { id: "investments", label: "Investments", icon: "TrendingUp", color: "#C99A3A" },
  { id: "gifts", label: "Gifts", icon: "Gift", color: "#7A5AA8" },
  { id: "other_income", label: "Other", icon: "MoreHorizontal", color: "#93711F" },
];

export const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

export function getCategory(id) {
  return ALL_CATEGORIES.find((c) => c.id === id) || EXPENSE_CATEGORIES.at(-1);
}

export const PAYMENT_METHODS = [
  "Debit Card",
  "Credit Card",
  "Bank Transfer",
  "Cash",
  "Digital Wallet",
];

// Monthly budget ceiling per expense category — used by the budget gauges.
export const MONTHLY_BUDGETS = {
  housing: 1200,
  food: 550,
  transport: 250,
  utilities: 220,
  entertainment: 150,
  healthcare: 180,
  shopping: 320,
  education: 120,
  travel: 300,
  personal: 90,
  other: 120,
};
