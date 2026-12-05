import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { initialWallet, readWallet } from '@/lib/pocketvault/model';
import { contributeToGoal, type PlanEntry } from '@/lib/pocketvault/planner';
import { MoneyPlan } from './money-plan';
import { VaultGoals } from './vault-goals';

const goal: PlanEntry = { id: 'laptop', topic: 'goals', currency: '$', updatedAt: 1, deleted: false, answers: { name: 'Laptop for university', target: '800' } };

it('records one contribution and shows the updated balance in both views', () => {
  function App() {
    const [wallet, setWallet] = useState({ ...initialWallet(), plan: [goal] });
    const [planner, open] = useState(false);
    return planner ? <MoneyPlan wallet={wallet} setWallet={setWallet} initialSection="goals" close={() => open(false)} />
      : <VaultGoals wallet={wallet} setWallet={setWallet} openPlanner={() => open(true)} />;
  }
  render(<App />);
  fireEvent.click(screen.getByText('Record contribution'));
  fireEvent.change(screen.getByLabelText('Amount ($)'), { target: { value: '25' } });
  fireEvent.click(screen.getByText('Save contribution'));
  expect(screen.getByText(/25 saved of.*800.*775 left/)).toBeInTheDocument();
  fireEvent.click(screen.getByText('Manage goals'));
  expect(screen.getByText('25')).toBeInTheDocument();
  expect(screen.getByText(/\$ 775/)).toBeInTheDocument();
});

it('preserves decimals, newer timestamps, and the goal on reload', () => {
  const first = contributeToGoal(goal, '0.10', 2);
  const next = contributeToGoal(first, '0.20', 2);
  const restored = readWallet(JSON.stringify({ ...initialWallet(), plan: [next] }));
  expect(restored.plan[0]?.answers['saved']).toBe('0.3');
  expect(next.updatedAt).toBe(3);
});

it('rejects invalid amounts and ignores deleted goals and other topics', () => {
  for (const amount of ['0', '-1', '0.001', '', '1000000000001']) expect(contributeToGoal(goal, amount, 3)).toBe(goal);
  for (const entry of [{ ...goal, deleted: true }, { ...goal, topic: 'reserves' as const }]) {
    expect(contributeToGoal(entry, '5', 3)).toBe(entry);
  }
});

it('opens the planner to create a first goal', () => {
  const open = vi.fn();
  render(<VaultGoals wallet={initialWallet()} setWallet={vi.fn()} openPlanner={open} />);
  fireEvent.click(screen.getByText('Create a goal'));
  expect(open).toHaveBeenCalledOnce();
});
