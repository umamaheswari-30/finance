import { TODAY } from "./date";

export function formatCurrency(amount, { signed = false, compact = false } = {}) {
  const value = Number(amount) || 0;
  const sign = signed && value > 0 ? "+" : "";
  if (compact && Math.abs(value) >= 1000) {
    return (
      sign +
      new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        notation: "compact",
        maximumFractionDigits: 1,
      }).format(value)
    );
  }
  return (
    sign +
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value)
  );
}

export function formatDate(dateStr, { style = "medium" } = {}) {
  const d = new Date(dateStr + "T00:00:00");
  if (style === "short") {
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }
  if (style === "weekday") {
    return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  }
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function relativeDate(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  const diff = Math.round((TODAY - d) / (1000 * 60 * 60 * 24));
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  if (diff < 7) return `${diff} days ago`;
  return formatDate(dateStr, { style: "short" });
}

export function initials(name) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}
