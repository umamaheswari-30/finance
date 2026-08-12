// This app uses static/dummy data anchored to a fixed reference date rather than
// the visitor's real system clock. We use the numeric Date constructor (never a
// string) so the reference date is unambiguously local — no UTC/local drift.
export const TODAY = new Date(2026, 7, 10); // August 10, 2026 (month is 0-indexed)

// Converts a Date to a local 'YYYY-MM-DD' string. Deliberately avoids
// toISOString(), which normalizes to UTC first and can silently shift the
// date by a day for any visitor outside UTC (e.g. IST, US timezones).
export function toDateStr(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export const TODAY_STR = toDateStr(TODAY);

export function parseDateStr(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function daysAgoStr(n, from = TODAY) {
  const d = new Date(from);
  d.setDate(d.getDate() - n);
  return toDateStr(d);
}
