import { describe, expect, it } from 'vitest';
import { daysUntil, paydayEstimate, readPayday } from './payday';
import { initialWallet, readWallet } from './model';
import { mergeGuest } from './account-model';

const plan = { asOf: '2026-03-07', payday: '2026-03-14', cash: 400, bills: 120, currency: '$' };
describe('payday plans', () => {
  it('counts calendar dates across a clock change and excludes payday', () => {
    expect(daysUntil(plan.asOf, plan.payday)).toBe(7);
    expect(paydayEstimate(plan)).toEqual({ daily: 40, shortfall: 0 });
  });
  it('rounds down and identifies uncovered bills', () => {
    expect(paydayEstimate({ ...plan, cash: 1, bills: 0 }).daily).toBe(0.14);
    expect(paydayEstimate({ ...plan, cash: 90 })).toEqual({ daily: 0, shortfall: 30 });
  });
  it('accepts zero and rejects invalid dates, missing cash and non-future paydays', () => {
    expect(readPayday({ ...plan, cash: 0 })).toBeTruthy();
    for (const extra of [{ cash: null }, { payday: plan.asOf }, { bills: -1 }, { asOf: '2026-02-30' }]) {
      expect(readPayday({ ...plan, ...extra })).toBeNull();
    }
  });
  it('restores the plan from a snapshot and opens old wallets normally', () => {
    const wallet = initialWallet();
    expect(readWallet(JSON.stringify({ ...wallet, payday: plan })).payday).toEqual(plan);
    expect(readWallet(JSON.stringify({ ...wallet, payday: undefined })).payday).toBeNull();
  });
  it('imports a guest plan while giving an existing account plan priority', () => {
    const wallet = initialWallet();
    const guest = { ...wallet, payday: plan };
    expect(mergeGuest(wallet, guest).payday).toEqual(plan);
    expect(mergeGuest({ ...wallet, payday: { ...plan, bills: 0 } }, guest).payday?.bills).toBe(0);
  });
});

it('includes overdue bills and keeps later bills for the next pay period', () => {
  const bill = { id: 'a', name: 'Internet', amount: 70, due: '2026-03-03', paid: false };
  const saved = readPayday({ ...plan, items: [bill, { ...bill, id: 'b', due: plan.payday }] });
  expect(saved?.items).toHaveLength(2);
  expect(paydayEstimate(saved!).daily).toBe(30);
});
