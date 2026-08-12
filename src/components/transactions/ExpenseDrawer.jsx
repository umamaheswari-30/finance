import { useEffect, useMemo, useRef, useState } from "react";
import { X, ArrowDownRight, ArrowUpRight } from "lucide-react";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, PAYMENT_METHODS } from "../../data/categories";
import { TODAY_STR } from "../../utils/date";
import CategoryIcon from "../ui/CategoryIcon";


const EMPTY_FORM = {
  type: "expense",
  category: "",
  description: "",
  amount: "",
  date: TODAY_STR,
  paymentMethod: PAYMENT_METHODS[0],
  notes: "",
};

function validate(form) {
  const errors = {};
  if (!form.description.trim()) errors.description = "Add a short description.";
  else if (form.description.trim().length < 2) errors.description = "Description is too short.";

  if (!form.category) errors.category = "Choose a category.";

  const amountNum = Number(form.amount);
  if (form.amount === "" || Number.isNaN(amountNum)) errors.amount = "Enter an amount.";
  else if (amountNum <= 0) errors.amount = "Amount must be greater than 0.";
  else if (amountNum > 1_000_000) errors.amount = "That amount looks too large.";

  if (!form.date) errors.date = "Pick a date.";
  else if (form.date > TODAY_STR) errors.date = "Date can't be in the future.";

  if (!form.paymentMethod) errors.paymentMethod = "Choose a payment method.";

  return errors;
}

export default function ExpenseDrawer({ open, onClose, onSubmit, editingTransaction }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [touched, setTouched] = useState({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const firstFieldRef = useRef(null);

  const isEdit = Boolean(editingTransaction);

  useEffect(() => {
    if (open) {
      setForm(
        editingTransaction
          ? {
              type: editingTransaction.type,
              category: editingTransaction.category,
              description: editingTransaction.description,
              amount: String(editingTransaction.amount),
              date: editingTransaction.date,
              paymentMethod: editingTransaction.paymentMethod,
              notes: editingTransaction.notes || "",
            }
          : EMPTY_FORM
      );
      setTouched({});
      setSubmitAttempted(false);
      setTimeout(() => firstFieldRef.current?.focus(), 50);
    }
  }, [open, editingTransaction]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && open) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const errors = useMemo(() => validate(form), [form]);
  const categoryOptions = form.type === "expense" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  const showError = (field) => (touched[field] || submitAttempted) && errors[field];

  function update(field, value) {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === "type") next.category = ""; // category list depends on type
      return next;
    });
  }

  function handleBlur(field) {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setSubmitAttempted(true);
    if (Object.keys(errors).length > 0) return;
    onSubmit({
      type: form.type,
      category: form.category,
      description: form.description.trim(),
      amount: Number(form.amount),
      date: form.date,
      paymentMethod: form.paymentMethod,
      notes: form.notes.trim(),
    });
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex justify-end">
      <div className="absolute inset-0 bg-ink/40 backdrop-blur-[2px] animate-in-up" onClick={onClose} aria-hidden="true" />

      <form
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        className="relative w-full max-w-md h-full bg-surface shadow-pop flex flex-col animate-slide-in"
      >
        <div className="flex items-center justify-between px-5 sm:px-6 h-16 border-b border-rule shrink-0">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-faint">
              {isEdit ? "Edit entry" : "New entry"}
            </p>
            <h2 id="drawer-title" className="font-display text-base font-semibold text-ink">
              {isEdit ? "Edit transaction" : "Log a transaction"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-ink-faint hover:text-ink hover:bg-canvas transition-colors"
            aria-label="Close"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-5">
          {/* Type toggle */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-canvas rounded-xl border border-rule">
            <button
              type="button"
              onClick={() => update("type", "expense")}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-semibold transition-colors ${
                form.type === "expense" ? "bg-rust text-white shadow-sm" : "text-ink-soft hover:text-ink"
              }`}
            >
              <ArrowDownRight className="size-4" /> Expense
            </button>
            <button
              type="button"
              onClick={() => update("type", "income")}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-semibold transition-colors ${
                form.type === "income" ? "bg-emerald text-white shadow-sm" : "text-ink-soft hover:text-ink"
              }`}
            >
              <ArrowUpRight className="size-4" /> Income
            </button>
          </div>

          <Field label="Description" error={showError("description")}>
            <input
              ref={firstFieldRef}
              type="text"
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              onBlur={() => handleBlur("description")}
              placeholder={form.type === "expense" ? "e.g. Groceries — Whole Foods" : "e.g. Monthly salary"}
              className={inputClass(showError("description"))}
              maxLength={80}
            />
          </Field>

          <Field label="Category" error={showError("category")}>
            <div className="grid grid-cols-3 gap-2">
              {categoryOptions.map((cat) => (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() => update("category", cat.id)}
                  className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-[11px] font-medium leading-tight transition-colors ${
                    form.category === cat.id
                      ? "border-forest bg-forest/[0.06] text-forest"
                      : "border-rule text-ink-soft hover:border-rule-strong"
                  }`}
                >
                  <CategoryIcon name={cat.icon} className="size-4" style={{ color: form.category === cat.id ? undefined : cat.color }} />
                  <span className="text-center">{cat.label}</span>
                </button>
              ))}
            </div>
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Amount" error={showError("amount")}>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint font-mono text-sm">$</span>
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  min="0"
                  value={form.amount}
                  onChange={(e) => update("amount", e.target.value)}
                  onBlur={() => handleBlur("amount")}
                  placeholder="0.00"
                  className={`${inputClass(showError("amount"))} pl-6 font-mono`}
                />
              </div>
            </Field>

            <Field label="Date" error={showError("date")}>
              <input
                type="date"
                value={form.date}
                max={TODAY_STR}
                onChange={(e) => update("date", e.target.value)}
                onBlur={() => handleBlur("date")}
                className={`${inputClass(showError("date"))} font-mono`}
              />
            </Field>
          </div>

          <Field label="Payment method" error={showError("paymentMethod")}>
            <select
              value={form.paymentMethod}
              onChange={(e) => update("paymentMethod", e.target.value)}
              onBlur={() => handleBlur("paymentMethod")}
              className={inputClass(showError("paymentMethod"))}
            >
              {PAYMENT_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Notes (optional)">
            <textarea
              value={form.notes}
              onChange={(e) => update("notes", e.target.value)}
              rows={3}
              maxLength={200}
              placeholder="Add any extra detail..."
              className={`${inputClass(false)} resize-none`}
            />
          </Field>
        </div>

        <div className="px-5 sm:px-6 py-4 border-t border-rule flex items-center gap-3 shrink-0 bg-canvas-soft">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-lg border border-rule text-ink-soft font-semibold text-sm py-2.5 hover:bg-canvas transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 rounded-lg bg-forest text-white font-semibold text-sm py-2.5 hover:bg-forest-600 active:scale-[0.98] transition-all"
          >
            {isEdit ? "Save changes" : "Add transaction"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="block text-xs font-semibold text-ink-soft mb-1.5">{label}</span>
      {children}
      {error && <span className="block mt-1 text-xs text-rust font-medium">{error}</span>}
    </label>
  );
}

function inputClass(hasError) {
  return `w-full rounded-lg border bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:ring-2 transition-shadow ${
    hasError ? "border-rust focus:ring-rust/20" : "border-rule focus:ring-forest/15 focus:border-forest"
  }`;
}
