import { createContext, useContext, useMemo, useState, useCallback } from "react";
import { DUMMY_TRANSACTIONS } from "../data/dummyData";
import { MONTHLY_BUDGETS, getCategory } from "../data/categories";
import { useToast } from "./ToastContext";

const ExpenseContext = createContext(null);

let idCounter = 1000;
const genId = () => `txn_${idCounter++}`;

export function ExpenseProvider({ children }) {
  const [transactions, setTransactions] = useState(DUMMY_TRANSACTIONS);
  const [budgets, setBudgets] = useState(MONTHLY_BUDGETS);
  const { toast } = useToast();

  const addTransaction = useCallback(
    (data) => {
      const record = { id: genId(), ...data };
      setTransactions((prev) => [record, ...prev].sort((a, b) => new Date(b.date) - new Date(a.date)));
      toast.success(`${data.type === "income" ? "Income" : "Expense"} logged — ${getCategory(data.category).label}`);
      return record;
    },
    [toast]
  );

  const updateTransaction = useCallback(
    (id, data) => {
      setTransactions((prev) =>
        prev
          .map((t) => (t.id === id ? { ...t, ...data } : t))
          .sort((a, b) => new Date(b.date) - new Date(a.date))
      );
      toast.success("Transaction updated");
    },
    [toast]
  );

  const deleteTransaction = useCallback(
    (id) => {
      setTransactions((prev) => prev.filter((t) => t.id !== id));
      toast.info("Transaction deleted");
    },
    [toast]
  );

  const updateBudget = useCallback(
    (categoryId, limit) => {
      setBudgets((prev) => ({ ...prev, [categoryId]: limit }));
      toast.success(`Budget for ${getCategory(categoryId).label} set to ${limit}`);
    },
    [toast]
  );

  const value = useMemo(
    () => ({ transactions, budgets, addTransaction, updateTransaction, deleteTransaction, updateBudget }),
    [transactions, budgets, addTransaction, updateTransaction, deleteTransaction, updateBudget]
  );

  return <ExpenseContext.Provider value={value}>{children}</ExpenseContext.Provider>;
}

export function useExpenses() {
  const ctx = useContext(ExpenseContext);
  if (!ctx) throw new Error("useExpenses must be used within ExpenseProvider");
  return ctx;
}
