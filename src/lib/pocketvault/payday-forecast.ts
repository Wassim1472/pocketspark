import type { Wallet } from './model';
import { daysUntil, livePayday } from './payday';

type ForecastEvent = {
  day: string;
  kind: 'reserve' | 'bill' | 'income' | 'payday';
  label: string;
  cents: number;
};

export function paydayForecast(wallet: Wallet, today: string) {
  const plan = wallet.payday;
  if (!plan) return null;
  const live = livePayday(plan, wallet, today);
  if (!live) return null;

  const events: ForecastEvent[] = [];
  if (plan.bills > 0) events.push({
    day: today, kind: 'reserve', label: 'Reserve for undated bills', cents: -Math.round(plan.bills * 100),
  });
  for (const bill of plan.items ?? []) {
    if (bill.paid || bill.due > plan.payday) continue;
    const overdue = bill.due < today;
    events.push({ day: overdue ? today : bill.due, kind: 'bill',
      label: overdue ? bill.name + ' (overdue since ' + bill.due + ')' : bill.name,
      cents: -Math.round(bill.amount * 100) });
  }
  for (const entry of wallet.plan) {
    const { due, amount, name } = entry.answers;
    const value = Number(amount);
    if (entry.deleted || entry.topic !== 'income' || entry.currency !== plan.currency ||
        !due || !(daysUntil(today, due) > 0) || due > plan.payday ||
        !Number.isFinite(value) || value <= 0) continue;
    events.push({ day: due, kind: 'income', label: name?.trim() || 'Expected income', cents: Math.round(value * 100) });
  }
  if (!events.some(event => event.kind === 'income' && event.day === plan.payday)) {
    events.push({ day: plan.payday, kind: 'payday', label: 'Payday · amount unknown', cents: 0 });
  }

  const order = { reserve: 0, bill: 1, income: 2, payday: 3 };
  events.sort((a, b) => a.day.localeCompare(b.day) || order[a.kind] - order[b.kind]);
  let balance = Math.round(live.cash * 100);
  let lowest = { day: today, amount: balance / 100 };
  const rows = events.map(event => {
    balance += event.cents;
    if (balance / 100 < lowest.amount) lowest = { day: event.day, amount: balance / 100 };
    return { ...event, balance: balance / 100 };
  });
  return { opening: live.cash, lowest, rows };
}
