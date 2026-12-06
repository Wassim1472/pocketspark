import type { Expense, Wallet } from './model';

export type PaydayBill = { id: string; name: string; due: string; amount: number; paid: boolean };

export type PaydayPlan = {
  payday: string;
  asOf: string;
  currency: string;
  cash: number;
  bills: number; // Unitemized bills reserved for this pay period.
  items?: PaydayBill[];
  tracking?: { includedIds: string[]; refunds: number };
};

function calendarDay(value: unknown) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return NaN;
  const ms = Date.parse(value + 'T00:00:00Z');
  return Number.isFinite(ms) && new Date(ms).toISOString().slice(0, 10) === value
    ? ms / 86_400_000 : NaN;
}

export function daysUntil(start: string, end: string) {
  return calendarDay(end) - calendarDay(start);
}

export function readPayday(value: unknown): PaydayPlan | null {
  if (!value || typeof value !== 'object') return null;
  const plan = value as Partial<PaydayPlan>;
  const amount = (v: unknown): v is number =>
    typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1e12;
  if (typeof plan.payday !== 'string' || typeof plan.asOf !== 'string' ||
      !(daysUntil(plan.asOf, plan.payday) > 0) || !amount(plan.cash) || !amount(plan.bills) ||
      typeof plan.currency !== 'string' || !plan.currency.trim() || plan.currency.length > 8) return null;
  if (plan.items !== undefined && (!Array.isArray(plan.items) || plan.items.some(bill =>
    !bill || typeof bill.id !== 'string' || !bill.id || typeof bill.name !== 'string' || !bill.name.trim() ||
    !Number.isFinite(calendarDay(bill.due)) || !amount(bill.amount) || bill.amount <= 0 || typeof bill.paid !== 'boolean'
  ) || new Set(plan.items.map(bill => bill.id)).size !== plan.items.length)) return null;
  const tracking = plan.tracking;
  if (tracking !== undefined && (!tracking || !Array.isArray(tracking.includedIds) ||
      !tracking.includedIds.every(id => typeof id === 'string') || !amount(tracking.refunds))) return null;
  return { ...(tracking ? { tracking } : {}), ...(plan.items?.length ? { items: plan.items } : {}), payday: plan.payday, asOf: plan.asOf, cash: plan.cash, bills: plan.bills, currency: plan.currency.trim() };
}

function reservedBillCents(plan: PaydayPlan) {
  return (plan.items ?? [])
    .filter(bill => !bill.paid && bill.due < plan.payday)
    .reduce((total, bill) => total + Math.round(bill.amount * 100), Math.round(plan.bills * 100));
}

export function paydayEstimate(plan: PaydayPlan) {
  const spareCents = Math.round(plan.cash * 100) - reservedBillCents(plan);
  const days = daysUntil(plan.asOf, plan.payday);
  return {
    daily: Math.floor(Math.max(0, spareCents) / days) / 100,
    shortfall: Math.max(0, -spareCents) / 100,
  };
}

type Spending = Pick<Wallet, 'expenses' | 'currency'>;

export function confirmPayday(plan: PaydayPlan, wallet: Spending): PaydayPlan {
  // Entries already present are reflected in the manually confirmed cash balance.
  const includedIds = wallet.expenses.filter(e => e.day >= plan.asOf && e.day < plan.payday &&
    (e.currency ?? wallet.currency) === plan.currency).map(e => e.id);
  return { ...plan, tracking: { includedIds, refunds: 0 } };
}

export function livePayday(plan: PaydayPlan, wallet: Spending, today: string, purchase = 0) {
  if (!plan.tracking || today < plan.asOf || today >= plan.payday) return null;
  const included = new Set(plan.tracking.includedIds);
  const counts = (expense: Expense) => expense.day >= plan.asOf && expense.day <= today &&
    !included.has(expense.id) && (expense.currency ?? wallet.currency) === plan.currency;
  const spentCents = wallet.expenses.reduce((sum, e) => counts(e) ? sum + Math.round(e.amount * 100) : sum, 0);
  const cashCents = Math.round(plan.cash * 100) - spentCents + Math.round(plan.tracking.refunds * 100);
  const estimate = paydayEstimate({ ...plan, asOf: today, cash: (cashCents - Math.round(purchase * 100)) / 100 });
  return { cash: cashCents / 100, spent: spentCents / 100, reserved: reservedBillCents(plan) / 100, estimate };
}
