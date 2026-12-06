import { describe, expect, it } from 'vitest';
import { initialWallet } from './model';
import { previewPurchase } from './purchase-preview';

const today = '2026-12-06';
const wallet = { ...initialWallet(), day: today, payday: { payday: '2026-12-10', asOf: today,
  cash: 100, bills: 10, currency: '$', items: [{ id: '1', name: 'Phone', amount: 30, due: today, paid: false }] },
  expenses: [{ id: '2', category: 'Lunch', amount: 10, day: today, time: today }] };

describe('purchase preview', () => {
  it('uses remaining daily money and reserves bills without modifying the wallet', () => {
    const original = structuredClone(wallet);
    expect(previewPurchase(wallet, '20', today)).toEqual({ dailyLeft: 20, payday: { daily: 10, shortfall: 0 } });
    expect(wallet).toEqual(original);
  });
  it('shows an exact fit, overspending and a shortfall', () => {
    expect(previewPurchase(wallet, '40', today)?.dailyLeft).toBe(0);
    expect(previewPurchase(wallet, '100.01', today)).toEqual({ dailyLeft: -60.01, payday: { daily: 0, shortfall: 40.01 } });
  });
  it('omits incompatible or stale estimates', () => {
    for (const change of [{ currency: 'LBP' }, { asOf: '2026-12-05' }, { payday: today }]) {
      expect(previewPurchase({ ...wallet, payday: { ...wallet.payday, ...change } }, '1', today)?.payday).toBeNull();
    }
    expect(previewPurchase({ ...wallet, expenses: wallet.expenses.map(expense => ({ ...expense, currency: 'LBP' })) }, '1', today)?.dailyLeft).toBeNull();
  });
  it('rejects invalid prices', () => {
    for (const value of ['', '0', '-1', '0.001', 'Infinity', '1e3', '1,2']) expect(previewPurchase(wallet, value, today)).toBeNull();
  });
});
