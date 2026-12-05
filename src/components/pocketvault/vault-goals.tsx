import { useState, type Dispatch, type SetStateAction } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { contributeToGoal, entryName, type PlanEntry } from '@/lib/pocketvault/planner';
import type { Wallet } from '@/lib/pocketvault/model';

function money(goal: PlanEntry, value: number) {
  return goal.currency + ' ' + value.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

export function VaultGoals({ wallet, setWallet, openPlanner }: {
  wallet: Wallet; setWallet: Dispatch<SetStateAction<Wallet>>; openPlanner: () => void;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const [amount, setAmount] = useState('');
  const goals = wallet.plan.filter(entry => entry.topic === 'goals' && !entry.deleted);
  const goal = goals.find(entry => entry.id === selected);
  const valid = goal && contributeToGoal(goal, amount, goal.updatedAt) !== goal;

  function record() {
    if (!goal || !valid) return;
    const now = Date.now();
    setWallet(current => ({
      ...current,
      plan: current.plan.map(entry => entry.id === goal.id && entry.currency === goal.currency
        ? contributeToGoal(entry, amount, now) : entry),
    }));
    setSelected(null);
  }

  return <section className="activity-section" aria-label="Savings goals">
    <div className="section-heading">
      <h2>Savings goals</h2>
      <Button variant="outline" size="sm" onClick={openPlanner}>{goals.length ? 'Manage goals' : 'Create a goal'}</Button>
    </div>
    {goals.map(entry => {
      const saved = Number(entry.answers['saved'] || 0);
      const target = entry.answers['target'];
      return <article className="plan-record" key={entry.id}>
        <h3>{entryName(entry)}</h3>
        <p>{money(entry, saved)} saved{target && <> of {money(entry, Number(target))} · {money(entry, Math.max(0, Number(target) - saved))} left</>}</p>
        <Button variant="outline" onClick={() => { setAmount(''); setSelected(entry.id); }}>Record contribution</Button>
      </article>;
    })}
    {goal && <Dialog open onOpenChange={open => { if (!open) setSelected(null); }}>
      <DialogContent className="modal-content">
        <DialogTitle>Contribute to {entryName(goal)}</DialogTitle>
        <DialogDescription>Record money you’ve already set aside for this goal.</DialogDescription>
        <form className="space-y-4" onSubmit={e => { e.preventDefault(); record(); }}>
          <label className="form-label block">Amount ({goal.currency})
            <input className="form-input" type="number" min="0.01" step="0.01" required
              inputMode="decimal" value={amount} onChange={e => setAmount(e.target.value)} />
          </label>
          <Button variant="vault" type="submit" disabled={!valid}>Save contribution</Button>
          <Button variant="ghost" type="button" onClick={() => setSelected(null)}>Cancel</Button>
        </form>
      </DialogContent>
    </Dialog>}
  </section>;
}
