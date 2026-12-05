export type PaydayBill = { id: string; name: string; due: string; amount: number; paid: boolean };

export type PaydayPlan = {
  payday: string;
  asOf: string;
  currency: string;
  cash: number;
  bills: number; // Unitemized bills reserved for this pay period.
  items?: PaydayBill[];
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
  return { ...(plan.items?.length ? { items: plan.items } : {}), payday: plan.payday, asOf: plan.asOf, cash: plan.cash, bills: plan.bills, currency: plan.currency.trim() };
}

export function paydayEstimate(plan: PaydayPlan) {
  const reservedCents = (plan.items ?? [])
    .filter(bill => !bill.paid && bill.due < plan.payday)
    .reduce((total, bill) => total + Math.round(bill.amount * 100), Math.round(plan.bills * 100));
  const spareCents = Math.round(plan.cash * 100) - reservedCents;
  const days = daysUntil(plan.asOf, plan.payday);
  return {
    daily: Math.floor(Math.max(0, spareCents) / days) / 100,
    shortfall: Math.max(0, -spareCents) / 100,
  };
}
