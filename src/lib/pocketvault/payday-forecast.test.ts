import { expect, it } from 'vitest';
import { initialWallet } from './model';
import { confirmPayday } from './payday';
import type { PlanEntry } from './planner';
import { paydayForecast } from './payday-forecast';

const today = '2026-12-06';
const payday = '2026-12-10';
const wallet = initialWallet();
const bill = { id: 'rent', name: 'Rent', due: payday, amount: 100, paid: false };
const plan = confirmPayday({ asOf: today, payday, cash: 100, bills: 10, currency: '$',
  items: [bill, { ...bill, id: 'old', due: '2026-12-04', amount: 5 }] }, wallet);
const income: PlanEntry = { topic: 'income', currency: '$', answers: { name: 'Salary', due: payday, amount: '200' },
  updatedAt: 1, deleted: false, id: 'salary' };

it('reserves undated bills and shows a same-day shortfall before pay arrives', () => {
  const result = paydayForecast({ ...wallet, payday: plan, plan: [income] }, today);
  expect(result?.lowest).toEqual({ day: payday, amount: -15 });
  expect(result?.rows.map(row => [row.day, row.balance])).toEqual([[today, 90], [today, 85], [payday, -15], [payday, 185]]);
});

it('starts with live cash and omits paid bills, later bills and unusable income', () => {
  const result = paydayForecast({ ...wallet, payday: { ...plan, items: [{ ...bill, paid: true }, { ...bill, due: '2026-12-11' }] },
    expenses: [{ id: 'x', amount: 11.25, category: 'Food', day: today, time: today }],
    plan: [{ ...income, currency: 'LBP' }, { ...income, deleted: true },
      ...[today, '2026-12-11', 'invalid'].map(due => ({ ...income, answers: { ...income.answers, due } }))] }, today);
  expect(result?.opening).toBe(88.75);
  expect(result?.rows.map(row => row.kind)).toEqual(['reserve', 'payday']);
  expect(result?.lowest).toEqual({ day: today, amount: 78.75 });
});

it('treats an unknown payday amount as a marker and requires an active confirmed balance', () => {
  expect(paydayForecast(wallet, today)).toBeNull();
  const legacy = { ...plan };
  delete legacy.tracking;
  expect(paydayForecast({ ...wallet, payday: legacy }, today)).toBeNull();
  expect(paydayForecast({ ...wallet, payday: plan }, payday)).toBeNull();
  expect(paydayForecast({ ...wallet, payday: plan }, today)?.rows.at(-1)?.cents).toBe(0);
});
