import { readFocus, type FirstAction } from './focus';
import { readPayday, type PaydayPlan } from './payday';
import { contributeToGoal, readPlan, topicOrder, type PlanEntry, type Topic } from "./planner";
export type SpendingIntent = 'need' | 'want';
export type Expense = { note?: string; id: string; category: string; amount: number; time: string; day: string; currency?: string; intent?: SpendingIntent };
export type FinancialProfile = { monthlyIncome: number | null; workHours: number | null; fixedCosts: number | null };
export type Temptation = { currency?: string; setAside?: number; goalId?: string; itemName?: string; id: string; category: string; amount: number; createdAt: string; claimedAt: string | null };
export type CheckIn = { day: string; answer: string };
export type Deposit = { id: string; day: string; amount: number; spent: number; allowance: number };
export type Wallet = {
  todayView: 'small' | 'full' | null;
  focus: FirstAction | null;
  payday: PaydayPlan | null; version: 1; plan: PlanEntry[]; planNext: Topic | null; sampleBudget: boolean; onboarded: boolean; currency: string; budget: number; day: string;
  expenses: Expense[]; deposits: Deposit[]; streak: number; bestStreak: number;
  dayStartStreak: number; xp: number; coins: number; theme: string; unlocked: string[];
  muted: boolean; customCategories: string[]; profile: FinancialProfile; temptations: Temptation[]; checkIns: CheckIn[];
  trialStartDate: string; referralClaimed: boolean;
};
export const round = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
export function dayKey(date = new Date()) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`; }
export function nextDay(day: string) { const d = new Date(`${day}T12:00:00`); d.setDate(d.getDate() + 1); return dayKey(d); }
export function initialWallet(now = new Date()): Wallet { return { version: 1, todayView: null, focus: null, payday: null, plan: [], planNext: "income", sampleBudget: false, onboarded: false, currency: '$', budget: 1500, day: dayKey(now), expenses: [], deposits: [], streak: 0, bestStreak: 0, dayStartStreak: 0, xp: 0, coins: 0, theme: 'emerald', unlocked: ['emerald'], muted: true, customCategories: [], profile: { monthlyIncome: null, workHours: null, fixedCosts: null }, temptations: [], checkIns: [], trialStartDate: now.toISOString(), referralClaimed: false }; }
export const allowance = (s: Wallet) => round(s.profile.monthlyIncome !== null && s.profile.fixedCosts !== null ? Math.max(0, s.profile.monthlyIncome - s.profile.fixedCosts) / 30 : s.budget / 30);
export const hourlyWage = (s: Wallet) => s.profile.monthlyIncome !== null && s.profile.workHours !== null && s.profile.workHours > 0 ? s.profile.monthlyIncome / (s.profile.workHours * 52 / 12) : null;
export const lifeMinutes = (s: Wallet, amount: number) => { const wage = hourlyWage(s); return wage !== null && wage > 0 ? amount / wage * 60 : null; };
export const futureValue = (amount: number) => round(amount * Math.pow(1.08, 10));
export const spentToday = (s: Wallet) => round(s.expenses.filter(e => e.day === s.day).reduce((n, e) => n + e.amount, 0));
export const remaining = (s: Wallet) => round(allowance(s) - spentToday(s));
export const vaultTotal = (s: Wallet) => round(s.deposits.reduce((n, d) => n + d.amount, 0) + s.temptations.filter(t => t.claimedAt !== null && (t.currency ?? s.currency) === s.currency).reduce((n, t) => n + (t.setAside ?? 0), 0));
export const freedomDays = (s: Wallet) => s.profile.fixedCosts !== null && s.profile.fixedCosts > 0 ? vaultTotal(s) / (s.profile.fixedCosts / 30) : null;
export function freedomRunway(s: Wallet): { days: number | null; estimated: boolean } {
  const actual = freedomDays(s);
  if (actual !== null) return { days: actual, estimated: false };
  if (s.profile.fixedCosts !== null) return { days: null, estimated: false };
  const estimatedDailyCost = allowance(s) * 0.5;
  if (estimatedDailyCost === 0) return { days: vaultTotal(s) === 0 ? 0 : null, estimated: true };
  return { days: vaultTotal(s) / estimatedDailyCost, estimated: true };
}
export function projectedDailySavings(dailyAllowance: number): number {
  if (!Number.isFinite(dailyAllowance) || dailyAllowance <= 0) return 0;
  const dailyRate = Math.pow(1.08, 1 / 365) - 1;
  return round(dailyAllowance * 0.3 * (Math.pow(1 + dailyRate, 3650) - 1) / dailyRate);
}
export function intentBreakdown(expenses: Expense[]) {
  const totals = { need: 0, want: 0 };
  expenses.forEach(e => { if (e.intent && Number.isFinite(e.amount) && e.amount > 0) totals[e.intent] = round(totals[e.intent] + e.amount); });
  const total = round(totals.need + totals.want);
  return { needs: totals.need, wants: totals.want, total, needPercent: total ? totals.need / total * 100 : 0, wantPercent: total ? totals.want / total * 100 : 0 };
}
export function trialDaysLeft(s: Wallet, now = new Date()): number {
  const start = Date.parse(s.trialStartDate); const time = now.getTime();
  if (!Number.isFinite(start) || !Number.isFinite(time)) return 0;
  const totalDays = 7 + (s.referralClaimed ? 7 : 0);
  return Math.min(totalDays, Math.max(0, Math.ceil((start + totalDays * 86400000 - time) / 86400000)));
}
export function claimReferral(s: Wallet): Wallet { return s.referralClaimed ? s : { ...s, referralClaimed: true }; }
export const coolOffMs = 48 * 60 * 60 * 1000;
export function purchaseLabel(item: Temptation) {
  return (typeof item.itemName === 'string' && item.itemName.trim().slice(0, 80)) || item.category;
}
export function parkTemptation(s: Wallet, item: Temptation): Wallet {
  if (!Number.isFinite(item.amount) || item.amount <= 0 || !Number.isFinite(Date.parse(item.createdAt)) || item.claimedAt !== null || s.temptations.some(t => t.id === item.id)) return s;
  return { ...s, temptations: [{ ...item, currency: s.currency }, ...s.temptations] };
}
export function claimTemptation(s: Wallet, id: string, now: string, resisted = false, amount = '0', goalId = ''): Wallet {
  const item = s.temptations.find(t => t.id === id);
  const time = Date.parse(now);
  if (!item || item.claimedAt !== null || !Number.isFinite(time) || time < Date.parse(item.createdAt) || (!resisted && time - Date.parse(item.createdAt) < coolOffMs)) return s;
  const currency = item.currency ?? s.currency;
  const setAside = Number(amount);
  if (!/^\d+(?:\.\d{1,2})?$/.test(amount) || !Number.isFinite(setAside) || setAside > item.amount) return s;
  let plan = s.plan;
  if (setAside > 0) {
    const goal = plan.find(entry => entry.id === goalId && entry.currency === currency);
    if (!goal) return s;
    const updated = contributeToGoal(goal, amount, time);
    if (updated === goal) return s;
    plan = plan.map(entry => entry.id === goalId ? updated : entry);
  }
  return { ...s, plan, temptations: s.temptations.map(t => t.id === id
    ? { ...t, currency, claimedAt: now, setAside, ...(setAside > 0 ? { goalId } : {}) } : t), xp: s.xp + 100, coins: s.coins + 100 };
}
export function completeCheckIn(s: Wallet, answer: string): Wallet {
  if (!answer.trim() || s.checkIns.some(c => c.day === s.day)) return s;
  return { ...s, checkIns: [{ day: s.day, answer }, ...s.checkIns], xp: s.xp + 25, coins: s.coins + 25 };
}
export const vaultLevels = [
  { id: 'starter', name: 'Starter Safe', threshold: 0 },
  { id: 'bronze', name: 'Bronze Safe', threshold: 50 },
  { id: 'titanium', name: 'Titanium Vault', threshold: 250 },
  { id: 'gold', name: 'Gold Reserve', threshold: 1000 },
  { id: 'sovereign', name: 'Sovereign Treasury', threshold: 5000 },
] as const;
export function vaultLevel(amount: number) { return [...vaultLevels].reverse().find(l => amount >= l.threshold) ?? vaultLevels[0]; }
export function defaultIntent(category: string): SpendingIntent {
  return ['Groceries', 'Fuel/Gas', 'Parking', 'Public Transit', 'Car Maintenance', 'Tolls', 'Pharmacy & Meds', 'Doctor/Dental', 'Mobile Data/Internet', 'Utilities', 'Laundry/Dry Clean', 'Stationery', 'Pet Supplies'].includes(category) ? 'need' : 'want';
}
export function logExpense(s: Wallet, e: Expense): Wallet {
  const expenses = [e, ...s.expenses];
  const over = expenses.filter(x => x.day === s.day).reduce((n, x) => n + x.amount, 0) > allowance(s);
  const deposits = e.day === s.day ? s.deposits : s.deposits.map(d => {
    if (d.day !== e.day) return d;
    const spent = round(d.spent + e.amount);
    return { ...d, spent, amount: round(Math.max(0, d.allowance - spent)) };
  });
  return { ...s, expenses, deposits, streak: over ? 0 : s.streak };
}
export function deleteExpense(s: Wallet, id: string): Wallet {
  const removed = s.expenses.find(e => e.id === id);
  if (!removed) return s;
  const expenses = s.expenses.filter(e => e.id !== id);
  const deposits = s.deposits.map(d => d.day === removed.day ? { ...d, spent: round(d.spent - removed.amount), amount: round(Math.max(0, d.allowance - (d.spent - removed.amount))) } : d);
  const todaySpent = expenses.filter(e => e.day === s.day).reduce((n, e) => n + e.amount, 0);
  return { ...s, expenses, deposits, streak: removed.day === s.day && todaySpent <= allowance(s) ? s.dayStartStreak : s.streak };
}
export function editExpense(s: Wallet, updated: Expense): Wallet {
  if (!s.expenses.some(e => e.id === updated.id)) return s;
  return logExpense(deleteExpense(s, updated.id), updated);
}
export function rollover(s: Wallet): Wallet {
  if (s.sampleBudget) return { ...s, day: nextDay(s.day) };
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
    const base = initialWallet();
    const numberOrNull = (value: unknown, positive = false) => typeof value === 'number' && Number.isFinite(value) && (positive ? value > 0 : value >= 0) ? value : null;
    const profile = { monthlyIncome: numberOrNull(s.profile?.monthlyIncome, true), workHours: numberOrNull(s.profile?.workHours, true), fixedCosts: numberOrNull(s.profile?.fixedCosts) };
    const temptations = Array.isArray(s.temptations) ? s.temptations.filter(t => typeof t.id === 'string' && typeof t.category === 'string' && Number.isFinite(t.amount) && t.amount > 0 && Number.isFinite(Date.parse(t.createdAt)) && (t.claimedAt === null || Number.isFinite(Date.parse(t.claimedAt))))
      .map(t => {
        const item = { ...t, currency: t.currency || s.currency };
        if (typeof item.setAside !== "number" || !Number.isFinite(item.setAside) || item.setAside < 0 || item.setAside > item.amount) delete item.setAside;
        return item;
      }) : [];
    const checkIns = Array.isArray(s.checkIns) ? s.checkIns.filter(c => typeof c.day === 'string' && typeof c.answer === 'string') : [];
    const trialStartDate = typeof s.trialStartDate === 'string' && Number.isFinite(Date.parse(s.trialStartDate)) ? s.trialStartDate : base.trialStartDate;
    return catchUp({ ...base, ...s, todayView: s.todayView === 'small' || s.todayView === 'full' ? s.todayView : null, focus: readFocus(s.focus), payday: readPayday(s.payday), plan: readPlan(s.plan), planNext: s.planNext === null || topicOrder.includes(s.planNext) ? s.planNext : "income", sampleBudget: s.sampleBudget === true, profile, temptations, checkIns, trialStartDate, referralClaimed: s.referralClaimed === true }, dayKey());
  } catch { return initialWallet(); }
}
