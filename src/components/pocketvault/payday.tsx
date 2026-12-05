import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { nextDay } from '@/lib/pocketvault/model';
import { daysUntil, paydayEstimate, readPayday, type PaydayBill, type PaydayPlan } from '@/lib/pocketvault/payday';

function money(currency: string, amount: number) {
  return currency + ' ' + amount.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

export function PaydayCard({ plan, today, edit }: { plan: PaydayPlan | null; today: string; edit: () => void }) {
  const days = plan && daysUntil(today, plan.payday);
  const estimate = plan && paydayEstimate(plan);
  const upcoming = (plan?.items ?? []).filter(bill => !bill.paid && plan && bill.due < plan.payday)
    .sort((a, b) => a.due.localeCompare(b.due));
  return <section className="plan-launch">
    <div><h2>{days === null ? 'Plan until payday' : days <= 0 ? 'Time for your next payday plan' : days === 1 ? '1 day until payday' : days + ' days until payday'}</h2>
      {plan && estimate && days !== null && days > 0
        ? <><p>{money(plan.currency, estimate.daily)} per day in your plan · based on your balance on {plan.asOf}.</p>
            {estimate.shortfall > 0 && <p>Uncovered bills in this plan: {money(plan.currency, estimate.shortfall)}.</p>}</>
        : <p>{plan ? 'Enter your new payday and current balance.' : 'Estimate what you can spend each day after upcoming bills.'}</p>}
      {plan && upcoming.length > 0 && <ul className="mt-2 text-sm">{upcoming.map(bill =>
        <li key={bill.id}>{bill.name} · {money(plan.currency, bill.amount)} · {bill.due < today ? 'Overdue since' : 'Due'} {bill.due}</li>
      )}</ul>}
    </div>
    <Button variant="outline" onClick={edit}>{plan ? 'Update payday plan' : 'Set up payday plan'}</Button>
  </section>;
}

export function PaydayDialog({ plan, today, currency, save, close }: {
  plan: PaydayPlan | null; today: string; currency: string; save: (value: PaydayPlan) => void; close: () => void;
}) {
  const [late, setLate] = useState(false);
  const current = plan?.asOf === today;
  const [date, setDate] = useState(plan && plan.payday > today ? plan.payday : '');
  const [unit, setUnit] = useState(plan?.currency ?? currency);
  const [cash, setCash] = useState(current ? String(plan.cash) : '');
  const [bills, setBills] = useState(plan && plan.payday > today ? String(plan.bills) : '0');
  const [items, setItems] = useState(() => (plan?.items ?? []).map(bill => ({ ...bill, amount: String(bill.amount) })));
  const [confirmBalance, setConfirmBalance] = useState(false);
  function updateBill(id: string, changes: Partial<Omit<PaydayBill, 'amount'>> & { amount?: string }) {
    setItems(current => current.map(bill => bill.id === id ? { ...bill, ...changes } : bill));
  }
  const earliestPayday = nextDay(late && plan && plan.payday > today ? plan.payday : today);
  const draft = date >= earliestPayday && cash.trim() && bills.trim() ? readPayday({ payday: date, asOf: today, currency: unit, cash: Number(cash), bills: Number(bills), items: items.map(bill => ({ ...bill, name: bill.name.trim(), amount: Number(bill.amount) })) }) : null;
  const estimate = draft && paydayEstimate(draft);
  return <Dialog open onOpenChange={open => { if (!open) close(); }}>
    <DialogContent className="modal-content max-h-[85dvh] overflow-y-auto">
      <DialogTitle>{late ? 'Adjust for a late payday' : 'Make my money last until payday'}</DialogTitle>
      <DialogDescription>{late && plan
        ? 'Your previous payday was ' + plan.payday + '. Enter the new expected date and the money you have today. Review the bills due before then.'
        : 'Start with today’s balance. Set aside bills due before your next pay arrives.'}</DialogDescription>
      {plan && !late && <Button type="button" variant="outline" onClick={() => {
        setLate(true);
        setDate('');
        setCash('');
        if (plan.payday <= today) setBills(String(plan.bills));
      }}>My payday is delayed</Button>}
      <form className="space-y-4" onSubmit={event => { event.preventDefault(); if (draft) save(draft); }}>
        <label className="form-label block">{late ? 'New expected payday' : 'When is your next payday?'}
          <input className="form-input" type="date" min={earliestPayday} value={date} required onChange={e => setDate(e.target.value)} />
        </label>
        <label className="form-label block">Currency for this plan
          <input className="form-input" maxLength={8} value={unit} required onChange={e => setUnit(e.target.value)} />
        </label>
        <label className="form-label block">How much money is available now?
          <input className="form-input" type="number" inputMode="decimal" min="0" max="1000000000000" step="0.01" value={cash} required onChange={e => setCash(e.target.value)} />
        </label>
        {confirmBalance && <p role="status">Enter your current balance after the payment so the estimate uses the money you have now.</p>}
        <label className="form-label block">How much is still due in other bills before payday?
          <input className="form-input" type="number" inputMode="decimal" min="0" max="1000000000000" step="0.01" placeholder="Enter 0 if none" value={bills} required onChange={e => setBills(e.target.value)} />
        </label>
        <fieldset className="space-y-3"><legend className="font-semibold">Individual bills</legend>
          <p className="text-sm text-muted-foreground">If a bill is already in the other bills total, subtract it there when you list it here. Unpaid bills due before payday count toward this plan, including overdue bills.</p>
          {items.map(bill => <div key={bill.id} className="space-y-2 rounded border border-border p-3">
            <label className="form-label block">Bill name<input className="form-input" value={bill.name} maxLength={100} required onChange={e => updateBill(bill.id, { name: e.target.value })} /></label>
            <label className="form-label block">Bill amount ({unit})<input className="form-input" type="number" min="0.01" step="0.01" required value={bill.amount} onChange={e => updateBill(bill.id, { amount: e.target.value })} /></label>
            <label className="form-label block">Due date<input className="form-input" type="date" required value={bill.due} onChange={e => updateBill(bill.id, { due: e.target.value })} /></label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={bill.paid} onChange={e => {
              updateBill(bill.id, { paid: e.target.checked }); setCash(''); setConfirmBalance(true);
            }} />Paid</label>
            <Button variant="ghost" type="button" onClick={() => setItems(current => current.filter(item => item.id !== bill.id))}>Remove bill</Button>
          </div>)}
          <Button variant="outline" type="button" onClick={() => setItems(current => [...current, { id: crypto.randomUUID(), name: '', due: today, amount: '', paid: false }])}>Add a bill</Button>
        </fieldset>
        <div aria-live="polite">{draft && estimate && <p>Estimated daily spending: <strong>{money(draft.currency, estimate.daily)}</strong> through the day before payday.
          {estimate.shortfall > 0 && ' Your bills exceed your available money by ' + money(draft.currency, estimate.shortfall) + '.'}</p>}</div>
        <p className="text-xs text-muted-foreground">Update the balance and unpaid bills when they change. Logged expenses are tracked separately.</p>
        <Button type="submit" variant="vault" disabled={!draft}>Save payday plan</Button>
        <Button type="button" variant="ghost" onClick={close}>{plan ? 'Cancel' : 'Skip for now'}</Button>
      </form>
    </DialogContent>
  </Dialog>;
}
