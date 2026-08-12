import CategoryIcon from "./CategoryIcon";

export function CategoryBadge({ category, className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${className}`}
      style={{
        backgroundColor: `${category.color}14`,
        borderColor: `${category.color}33`,
        color: category.color,
      }}
    >
      <CategoryIcon name={category.icon} className="size-3.5" />
      {category.label}
    </span>
  );
}

export function TypePill({ type }) {
  const isIncome = type === "income";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-mono font-semibold uppercase tracking-wide ${
        isIncome ? "bg-emerald-soft text-emerald" : "bg-rust-soft text-rust"
      }`}
    >
      {isIncome ? "In" : "Out"}
    </span>
  );
}
