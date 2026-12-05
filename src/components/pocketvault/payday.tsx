import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { nextDay } from '@/lib/pocketvault/model';
import { daysUntil, paydayEstimate, readPayday, type PaydayPlan } from '@/lib/pocketvault/payday';

function money(currency: string, amount: number) {
  return currency + ' ' + amount.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

export function PaydayCard({ plan, today, edit }: { plan: PaydayPlan | null; today: string; edit: () => void }) {
  const days = plan && daysUntil(today, plan.payday);
  const estimate = plan && paydayEstimate(plan);
  return <section className="plan-launch">
    <div><h2>{days === null ? 'Plan until payday' : days <= 0 ? 'Time for your next payday plan' : days === 1 ? '1 day until payday' : days + ' days until payday'}</h2>
      {plan && estimate && days !== null && days > 0
        ? <><p>{money(plan.currency, estimate.daily)} per day in your plan · based on your balance on {plan.asOf}.</p>
            {estimate.shortfall > 0 && <p>Uncovered bills in this plan: {money(plan.currency, estimate.shortfall)}.</p>}</>
        : <p>{plan ? 'Enter your new payday and current balance.' : 'Estimate what you can spend each day after upcoming bills.'}</p>}
    </div>
    <Button variant="outline" onClick={edit}>{plan ? 'Update payday plan' : 'Set up payday plan'}</Button>
  </section>;
}

export function PaydayDialog({ plan, today, currency, save, close }: {
  plan: PaydayPlan | null; today: string; currency: string; save: (value: PaydayPlan) => void; close: () => void;
}) {
  const current = plan?.asOf === today;
  const [date, setDate] = useState(plan && plan.payday > today ? plan.payday : '');
  const [unit, setUnit] = useState(plan?.currency ?? currency);
  const [cash, setCash] = useState(current ? String(plan.cash) : '');
  const [bills, setBills] = useState(current ? String(plan.bills) : '');
  const draft = cash.trim() && bills.trim() ? readPayday({ payday: date, asOf: today, currency: unit, cash: Number(cash), bills: Number(bills) }) : null;
  const estimate = draft && paydayEstimate(draft);
  return <Dialog open onOpenChange={open => { if (!open) close(); }}>
    <DialogContent className="modal-content">
      <DialogTitle>Make my money last until payday</DialogTitle>
      <DialogDescription>Start with today’s balance. Set aside bills due before your next pay arrives.</DialogDescription>
      <form className="space-y-4" onSubmit={event => { event.preventDefault(); if (draft) save(draft); }}>
        <label className="form-label block">When is your next payday?
          <input className="form-input" type="date" min={nextDay(today)} value={date} required onChange={e => setDate(e.target.value)} />
        </label>
        <label className="form-label block">Currency for this plan
          <input className="form-input" maxLength={8} value={unit} required onChange={e => setUnit(e.target.value)} />
        </label>
        <label className="form-label block">How much money is available now?
          <input className="form-input" type="number" inputMode="decimal" min="0" max="1000000000000" step="0.01" value={cash} required onChange={e => setCash(e.target.value)} />
        </label>
        <label className="form-label block">How much is still due in bills before payday?
          <input className="form-input" type="number" inputMode="decimal" min="0" max="1000000000000" step="0.01" placeholder="Enter 0 if none" value={bills} required onChange={e => setBills(e.target.value)} />
        </label>
        <div aria-live="polite">{draft && estimate && <p>Estimated daily spending: <strong>{money(draft.currency, estimate.daily)}</strong> through the day before payday.
          {estimate.shortfall > 0 && ' Your bills exceed your available money by ' + money(draft.currency, estimate.shortfall) + '.'}</p>}</div>
        <p className="text-xs text-muted-foreground">Update the balance and unpaid bills when they change. Logged expenses are tracked separately.</p>
        <Button type="submit" variant="vault" disabled={!draft}>Save payday plan</Button>
        <Button type="button" variant="ghost" onClick={close}>{plan ? 'Cancel' : 'Skip for now'}</Button>
      </form>
    </DialogContent>
  </Dialog>;
}
