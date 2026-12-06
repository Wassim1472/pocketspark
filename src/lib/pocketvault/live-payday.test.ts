import { expect, it } from 'vitest';
import { deleteExpense, editExpense, initialWallet, logExpense, type Expense } from './model';
import { confirmPayday, livePayday, readPayday } from './payday';
import { previewPurchase } from './purchase-preview';

const today = '2026-12-06';
const wallet = { ...initialWallet(), day: today };
const plan = { asOf: today, payday: '2026-12-10', cash: 100, currency: '$', bills: 40 };
const lunch: Expense = { id: 'lunch', category: 'Food', time: today, day: today, amount: 12 };

it('tracks a purchase, correction and deletion from the confirmed balance', () => {
  const confirmed = confirmPayday(plan, wallet);
  const logged = logExpense(wallet, lunch);
  const edited = editExpense(logged, { ...lunch, amount: 8 });
  for (const [state, daily] of [[wallet, 15], [logged, 12], [edited, 13], [deleteExpense(edited, lunch.id), 15]] as const) {
    expect(livePayday(confirmed, state, today)?.estimate.daily).toBe(daily);
  }
});

it('keeps confirmed entries, earlier dates and other currencies out of new spending', () => {
  const original = logExpense(wallet, lunch);
  const confirmed = confirmPayday(plan, original);
  const expenses = [lunch, { ...lunch, id: 'foreign', currency: 'LBP' },
    { ...lunch, id: 'earlier', day: '2026-12-05' }, { ...lunch, id: 'new', amount: 0.99 }];
  const state = { ...wallet, expenses };
  expect(livePayday(confirmed, state, today)?.cash).toBe(99.01);
  expect(livePayday(confirmPayday({ ...plan, cash: 99.01 }, state), state, today)?.cash).toBe(99.01);
});

it('uses refunds, remaining days and the live balance in the purchase preview', () => {
  const confirmed = confirmPayday(plan, wallet);
  const payday = { ...confirmed, tracking: { includedIds: [], refunds: 6 } };
  const state = { ...logExpense(wallet, lunch), payday };
  expect(readPayday(JSON.parse(JSON.stringify(payday)))).toEqual(payday);
  expect(livePayday(payday, state, '2026-12-07')?.estimate.daily).toBe(18);
  expect(previewPurchase(state, '9', '2026-12-07')?.payday?.daily).toBe(15);
  expect(livePayday(payday, state, plan.payday)).toBeNull();
  expect(livePayday(plan, state, today)).toBeNull();
});

it('carries a deficit into the shortfall and keeps previews read-only', () => {
  const payday = confirmPayday(plan, wallet);
  const state = { ...logExpense(wallet, { ...lunch, amount: 125 }), payday };
  expect(previewPurchase(state, '1', today)?.payday).toEqual({ daily: 0, shortfall: 66 });
  expect(livePayday(payday, state, today)?.cash).toBe(-25);
});
