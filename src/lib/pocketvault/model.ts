export type Expense = { id: string; category: string; amount: number; time: string; day: string };
export type Deposit = { id: string; day: string; amount: number; spent: number; allowance: number };
export type Wallet = {
  version: 1; onboarded: boolean; currency: string; budget: number; day: string;
  expenses: Expense[]; deposits: Deposit[]; streak: number; bestStreak: number;
  dayStartStreak: number; xp: number; coins: number; theme: string; unlocked: string[];
  muted: boolean; customCategories: string[];
};
export const round = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
export function dayKey(date = new Date()) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`; }
export function nextDay(day: string) { const d = new Date(`${day}T12:00:00`); d.setDate(d.getDate() + 1); return dayKey(d); }
export function initialWallet(): Wallet { return { version: 1, onboarded: false, currency: '$', budget: 1500, day: dayKey(), expenses: [], deposits: [], streak: 0, bestStreak: 0, dayStartStreak: 0, xp: 0, coins: 0, theme: 'emerald', unlocked: ['emerald'], muted: true, customCategories: [] }; }
export const allowance = (s: Wallet) => round(s.budget / 30);
export const spentToday = (s: Wallet) => round(s.expenses.filter(e => e.day === s.day).reduce((n, e) => n + e.amount, 0));
export const remaining = (s: Wallet) => round(allowance(s) - spentToday(s));
export const vaultTotal = (s: Wallet) => round(s.deposits.reduce((n, d) => n + d.amount, 0));
export function logExpense(s: Wallet, e: Expense): Wallet {
  const expenses = [e, ...s.expenses];
  const over = expenses.filter(x => x.day === s.day).reduce((n, x) => n + x.amount, 0) > allowance(s);
  return { ...s, expenses, streak: over ? 0 : s.streak };
}
export function deleteExpense(s: Wallet, id: string): Wallet {
  const removed = s.expenses.find(e => e.id === id);
  if (!removed) return s;
  const expenses = s.expenses.filter(e => e.id !== id);
  const deposits = s.deposits.map(d => d.day === removed.day ? { ...d, spent: round(d.spent - removed.amount), amount: round(Math.max(0, d.allowance - (d.spent - removed.amount))) } : d);
  const todaySpent = expenses.filter(e => e.day === s.day).reduce((n, e) => n + e.amount, 0);
  return { ...s, expenses, deposits, streak: removed.day === s.day && todaySpent <= allowance(s) ? s.dayStartStreak : s.streak };
}
export function rollover(s: Wallet): Wallet {
  const safe = remaining(s) >= 0;
  const streak = safe ? s.streak + 1 : 0;
  return { ...s, day: nextDay(s.day), deposits: [{ id: s.day, day: s.day, amount: Math.max(0, remaining(s)), spent: spentToday(s), allowance: allowance(s) }, ...s.deposits], streak, dayStartStreak: streak, bestStreak: Math.max(s.bestStreak, streak), xp: s.xp + (safe ? 50 : 0), coins: s.coins + (safe ? 50 : 0) };
}
export function catchUp(s: Wallet, today: string): Wallet { let updated = s; let count = 0; while (updated.onboarded && updated.day < today && count < 3660) { updated = rollover(updated); count++; } return updated; }
export const themes = [
  { id: 'emerald', name: 'Everyday Emerald', subtitle: 'A fresh start. A greener future.', cost: 0 },
  { id: 'cyber', name: 'Cyber Neon', subtitle: 'A little ahead of the game.', cost: 150 },
  { id: 'gold', name: 'Royal Gold', subtitle: 'Make every little win shine.', cost: 300 },
  { id: 'stealth', name: 'Obsidian Stealth', subtitle: 'Quiet moves. Big ambitions.', cost: 500 },
];
export function equipTheme(s: Wallet, id: string): Wallet {
  const theme = themes.find(t => t.id === id);
  if (!theme) return s;
  if (s.unlocked.includes(id)) return { ...s, theme: id };
  if (s.coins < theme.cost) return s;
  return { ...s, theme: id, coins: s.coins - theme.cost, unlocked: [...s.unlocked, id] };
}
export function readWallet(raw: string | null): Wallet {
  if (!raw) return initialWallet();
  try { const s = JSON.parse(raw) as Wallet;
    if (s.version !== 1 || !Number.isFinite(s.budget) || s.budget <= 0 || typeof s.currency !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s.day) || !Array.isArray(s.expenses) || !Array.isArray(s.deposits) || !Array.isArray(s.unlocked) || !Array.isArray(s.customCategories)) return initialWallet();
    return catchUp({ ...initialWallet(), ...s }, dayKey());
  } catch { return initialWallet(); }
}
