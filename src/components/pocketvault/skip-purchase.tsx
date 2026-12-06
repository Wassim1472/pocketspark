import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { purchaseLabel, type Temptation, type Wallet } from '@/lib/pocketvault/model';
import { contributeToGoal, entryName } from '@/lib/pocketvault/planner';

export function SkipPurchase({ wallet, item, open, close, save, createGoal }: {
  wallet: Wallet; item: Temptation; open: boolean; close: () => void; save: (value: string, goalId: string) => void; createGoal: () => void;
}) {
  const unit = item.currency ?? wallet.currency;
  const goals = wallet.plan.filter(entry => entry.topic === 'goals' && !entry.deleted && entry.currency === unit);
  const [amount, setAmount] = useState('0');
  const [goalId, setGoalId] = useState(goals[0]?.id ?? '');
  const goal = goals.find(entry => entry.id === goalId) ?? goals[0];
  const valid = /^\d+(?:\.\d{1,2})?$/.test(amount) && Number(amount) <= item.amount &&
    (Number(amount) === 0 || (goal && contributeToGoal(goal, amount, goal.updatedAt) !== goal));
  return <Dialog open={open} onOpenChange={open => { if (!open) close(); }}>
    <DialogContent className="modal-content">
      <DialogTitle>Did you set any of that money aside?</DialogTitle>
      <DialogDescription>Skipping {purchaseLabel(item)} avoids spending {unit}{item.amount}. Record only what you actually put toward a goal.</DialogDescription>
      <form className="space-y-3" onSubmit={event => { event.preventDefault(); if (valid) save(amount, goal?.id ?? ''); }}>
        <label className="form-label block">Amount set aside ({unit})
          <input type="number" inputMode="decimal" className="form-input" min="0" max={item.amount} step="0.01"
            value={amount} onChange={event => setAmount(event.target.value)} />
        </label>
        <div className="flex gap-2"><Button type="button" variant="outline" onClick={() => setAmount('0')}>None</Button>
          <Button type="button" variant="outline" onClick={() => setAmount(String(item.amount))}>All {unit}{item.amount}</Button></div>
        {Number(amount) > 0 && (goals.length ? <label className="form-label block">Savings goal
          <select className="form-input" value={goal?.id ?? ''} onChange={event => setGoalId(event.target.value)}>
            {goals.map(entry => <option key={entry.id} value={entry.id}>{entryName(entry)}</option>)}
          </select></label> : <div><p>Create a goal in {unit} to record this contribution.</p>
          <Button type="button" variant="outline" onClick={createGoal}>Create a goal</Button></div>)}
        <Button type="submit" disabled={!valid}>Confirm skipped purchase</Button>
      </form>
    </DialogContent>
  </Dialog>;
}

export function SkipSummary({ wallet }: { wallet: Wallet }) {
  const totals = new Map<string, { avoided: number; saved: number }>();
  for (const item of wallet.temptations) {
    if (!item.claimedAt) continue;
    const unit = item.currency ?? wallet.currency;
    const total = totals.get(unit) ?? { avoided: 0, saved: 0 };
    total.avoided += Math.round(item.amount * 100);
    total.saved += Math.round((item.setAside ?? 0) * 100);
    totals.set(unit, total);
  }
  if (!totals.size) return null;
  return <section className="activity-section" aria-label="Skipped purchases"><h2>Skipped purchases</h2>
    {[...totals].map(([unit, total]) => <div className="plan-record" key={unit}>
      <p>Spending avoided: <strong>{unit}{(total.avoided / 100).toLocaleString()}</strong></p>
      <p>Money set aside toward goals: <strong>{unit}{(total.saved / 100).toLocaleString()}</strong></p>
    </div>)}
  </section>;
}
