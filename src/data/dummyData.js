import { INCOME_CATEGORIES, PAYMENT_METHODS } from "./categories";
import { TODAY, daysAgoStr } from "../utils/date";

// Small seeded PRNG (mulberry32) so the dummy ledger is stable across reloads
// instead of reshuffling every render.
function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20260810);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const range = (min, max) => Math.round((min + rand() * (max - min)) * 100) / 100;
const daysAgo = (n) => daysAgoStr(n, TODAY);

const EXPENSE_DESCRIPTIONS = {
  housing: ["Monthly rent", "Renters insurance", "HOA fee", "Home repair — plumber"],
  food: ["Groceries — Whole Foods", "Farmers market", "Dinner with friends", "Coffee run", "Takeout — Thai food", "Weekly grocery haul"],
  transport: ["Fuel top-up", "Metro card top-up", "Rideshare to airport", "Car service & oil change", "Parking garage"],
  utilities: ["Electricity bill", "Water & sewage", "Internet & broadband", "Mobile plan"],
  entertainment: ["Movie night", "Concert tickets", "Streaming subscription", "Video game purchase"],
  healthcare: ["Pharmacy — prescriptions", "Dental cleaning", "Gym membership", "Annual check-up copay"],
  shopping: ["New running shoes", "Winter jacket", "Home decor", "Electronics accessory", "Bookstore haul"],
  education: ["Online course", "Textbooks", "Workshop registration"],
  travel: ["Flight — weekend trip", "Hotel stay", "Travel insurance", "Airbnb booking"],
  personal: ["Haircut", "Skincare restock", "Spa visit"],
  other: ["Charitable donation", "Bank service fee", "Miscellaneous purchase"],
};

const INCOME_DESCRIPTIONS = {
  salary: ["Monthly salary — Acme Corp"],
  freelance: ["Freelance web project", "Design consulting", "Freelance retainer"],
  investments: ["Dividend payout", "Index fund distribution"],
  gifts: ["Birthday gift", "Cash gift"],
  other_income: ["Marketplace resale", "Referral bonus"],
};

let id = 1;
const nextId = () => `txn_${String(id++).padStart(4, "0")}`;

const transactions = [];

// --- Recurring monthly salary, last 4 months ---
[0, 1, 2, 3].forEach((m) => {
  transactions.push({
    id: nextId(),
    type: "income",
    category: "salary",
    description: INCOME_DESCRIPTIONS.salary[0],
    amount: 5200,
    date: daysAgo(m * 30 + 4),
    paymentMethod: "Bank Transfer",
    notes: "",
  });
  transactions.push({
    id: nextId(),
    type: "expense",
    category: "housing",
    description: "Monthly rent",
    amount: 1250,
    date: daysAgo(m * 30 + 2),
    paymentMethod: "Bank Transfer",
    notes: "",
  });
});

// --- Scattered freelance / investment / gift income across ~110 days ---
for (let i = 0; i < 9; i++) {
  const cat = pick(INCOME_CATEGORIES.filter((c) => c.id !== "salary"));
  transactions.push({
    id: nextId(),
    type: "income",
    category: cat.id,
    description: pick(INCOME_DESCRIPTIONS[cat.id]),
    amount: range(60, 900),
    date: daysAgo(Math.floor(rand() * 110)),
    paymentMethod: pick(PAYMENT_METHODS),
    notes: "",
  });
}

// --- General expenses across ~110 days, weighted toward everyday categories ---
const weightedCategories = [
  ...Array(6).fill("food"),
  ...Array(3).fill("transport"),
  ...Array(2).fill("utilities"),
  ...Array(3).fill("entertainment"),
  ...Array(2).fill("healthcare"),
  ...Array(3).fill("shopping"),
  ...Array(1).fill("education"),
  ...Array(2).fill("travel"),
  ...Array(2).fill("personal"),
  ...Array(1).fill("other"),
];

const AMOUNT_RANGES = {
  food: [8, 95],
  transport: [6, 80],
  utilities: [30, 140],
  entertainment: [10, 120],
  healthcare: [15, 180],
  shopping: [18, 220],
  education: [25, 260],
  travel: [80, 650],
  personal: [12, 90],
  other: [5, 150],
};

for (let i = 0; i < 78; i++) {
  const cat = pick(weightedCategories);
  const [min, max] = AMOUNT_RANGES[cat];
  transactions.push({
    id: nextId(),
    type: "expense",
    category: cat,
    description: pick(EXPENSE_DESCRIPTIONS[cat]),
    amount: range(min, max),
    date: daysAgo(Math.floor(rand() * 110)),
    paymentMethod: pick(PAYMENT_METHODS),
    notes: "",
  });
}

// A couple of extra utilities entries per month (bill splits)
for (let i = 0; i < 4; i++) {
  transactions.push({
    id: nextId(),
    type: "expense",
    category: "utilities",
    description: pick(EXPENSE_DESCRIPTIONS.utilities),
    amount: range(35, 110),
    date: daysAgo(i * 28 + 9),
    paymentMethod: "Debit Card",
    notes: "",
  });
}

transactions.sort((a, b) => new Date(b.date) - new Date(a.date));

export const DUMMY_TRANSACTIONS = transactions;

export const USER = {
  name: "Uma",
  handle: "@uma",
  currency: "USD",
};
