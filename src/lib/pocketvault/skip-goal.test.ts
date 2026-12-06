import { expect, it } from 'vitest';
import { claimTemptation, initialWallet, parkTemptation, readWallet, vaultTotal } from './model';
import type { PlanEntry } from './planner';

const now = '2026-12-06T14:00:00Z';
const goal: PlanEntry = { id: 'trip', topic: 'goals', currency: '$', deleted: false,
  updatedAt: 1, answers: { name: 'Trip', saved: '5' } };
const item = { id: 'pause', amount: 40, category: 'Electronics', itemName: 'Headphones', claimedAt: null, createdAt: now };
const wallet = parkTemptation({ ...initialWallet(), plan: [goal] }, item);
it.each([0, 15.50, 40])('records a $40 skip and a %s contribution exactly once', amount => {
  const after = claimTemptation(wallet, item.id, now, true, String(amount), goal.id);
  expect(after.plan[0]?.answers['saved']).toBe(String(5 + amount));
  expect(after.temptations[0]).toMatchObject({ amount: 40, setAside: amount, claimedAt: now });
  expect(after.xp).toBe(100);
  expect(vaultTotal(after)).toBe(amount);
  expect(after.expenses).toEqual(wallet.expenses);
  expect(readWallet(JSON.stringify(after)).temptations).toEqual(after.temptations);
  expect(claimTemptation(after, item.id, now, true, '5', goal.id)).toBe(after);
});
it('requires a matching active goal for positive amounts and rejects over-allocation', () => {
  for (const changed of [{ ...goal, deleted: true }, { ...goal, currency: 'LBP' }]) {
    const state = { ...wallet, plan: [changed] };
    expect(claimTemptation(state, item.id, now, true, '10', goal.id)).toBe(state);
  }
  for (const amount of ['-1', '41', '0.001', 'NaN']) expect(claimTemptation(wallet, item.id, now, true, amount, goal.id)).toBe(wallet);
});
it('retains old skips as avoided spending with no inferred goal contribution', () => {
  const restored = readWallet(JSON.stringify({ ...wallet, temptations: [{ ...item, claimedAt: now }] }));
  expect(restored.temptations[0]?.amount).toBe(40);
  expect(restored.temptations[0]?.setAside).toBeUndefined();
  expect(vaultTotal(restored)).toBe(0);
});
