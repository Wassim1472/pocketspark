import { expect, it } from 'vitest';
import { initialWallet, readWallet } from './model';

it.each(['budget', 'pause', 'goals', 'expense', 'explore'])('restores the saved %s focus', focus => {
  expect(readWallet(JSON.stringify({ ...initialWallet(), focus })).focus).toBe(focus);
});

it.each([undefined, 'invalid'])('opens an older or unknown focus with the existing budget', focus => {
  const restored = readWallet(JSON.stringify({ ...initialWallet(), budget: 812, focus }));
  expect(restored.focus).toBeNull();
  expect(restored.budget).toBe(812);
});
