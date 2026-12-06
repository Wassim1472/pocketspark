import { remaining, round, type Wallet } from './model';
import { livePayday, paydayEstimate } from './payday';

export function previewPurchase(wallet: Wallet, input: string, today: string) {
  const amount = Number(input);
  if (!/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(input.trim()) || amount <= 0 ||
      !Number.isSafeInteger(Math.round(amount * 100))) return null;

  const mixedCurrency = wallet.expenses.some(expense => expense.day === wallet.day &&
    expense.currency && expense.currency !== wallet.currency);
  const dailyLeft = mixedCurrency ? null : round(remaining(wallet) - amount);
  const plan = wallet.payday;
  const comparable = plan && plan.currency === wallet.currency && plan.asOf === today && plan.payday > today;
  const live = plan?.currency === wallet.currency && plan.tracking ? livePayday(plan, wallet, today, amount) : null;
  const payday = live ? live.estimate : comparable && !plan.tracking ? paydayEstimate({ ...plan, cash: round(plan.cash - amount) }) : null;
  return { dailyLeft, payday };
}
