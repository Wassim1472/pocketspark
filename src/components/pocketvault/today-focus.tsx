import { Button } from '@/components/ui/button';
import { choices, type FirstAction } from '@/lib/pocketvault/focus';
import { dayKey, purchaseLabel, remaining, spentToday, type Wallet } from '@/lib/pocketvault/model';
import { livePayday, paydayEstimate } from '@/lib/pocketvault/payday';
import { entryName } from '@/lib/pocketvault/planner';

function amount(currency: string, value: number) {
  return currency + ' ' + value.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function focusSummary(wallet: Wallet) {
  const { focus, payday, currency } = wallet;
  if (focus === 'budget') {
    if (!payday) return 'Add your balance and upcoming bills to estimate a daily amount.';
    if (payday.payday <= dayKey()) return 'Your last plan has ended. Set your next payday.';
    const live = livePayday(payday, wallet, dayKey());
    if (live) return amount(payday.currency, live.estimate.daily) + ' per day until payday after logged spending and bills.';
    return amount(payday.currency, paydayEstimate(payday).daily) + ' per day in your plan as of ' + payday.asOf;
  }
  if (focus === 'goals') {
    const goal = wallet.plan.find(entry => entry.topic === 'goals' && !entry.deleted);
    if (!goal) return 'Create your first savings goal.';
    return entryName(goal) + ' · ' + amount(goal.currency, Number(goal.answers['saved'] || 0)) + ' set aside';
  }
  if (focus === 'pause') {
    const item = wallet.temptations.find(entry => entry.claimedAt === null);
    return item ? purchaseLabel(item) + ' · ' + amount(item.currency ?? currency, item.amount) + ' on pause' : 'No purchases on pause.';
  }
  if (focus === 'expense') return amount(currency, spentToday(wallet)) + ' logged today';
  const balance = remaining(wallet);
  const source = wallet.sampleBudget ? 'sample daily budget' : 'daily budget';
  return amount(currency, Math.abs(balance)) + (balance < 0 ? ' over your ' : ' left in your ') + source;
}

export function TodayFocus({ wallet, selectView, open, change }: {
  wallet: Wallet;
  selectView: (view: 'small' | 'full') => void;
  open: (focus: FirstAction) => void;
  change: () => void;
}) {
  const focus = wallet.focus;
  const actions = { budget: 'Open payday plan', goals: 'View savings goals', pause: 'Pause a purchase', expense: 'Log expense' };
  return <>
    <div role="group" aria-label="Today view" className="mb-4 flex flex-wrap gap-2">
      {(['small', 'full'] as const).map(view => {
        const selected = (wallet.todayView ?? 'full') === view;
        return <Button key={view} variant={selected ? 'default' : 'outline'} aria-pressed={selected}
          onClick={() => selectView(view)}>{view === 'small' ? 'One small step' : 'Full overview'}</Button>;
      })}
    </div>
    <section aria-label="Your focus" className="mb-5 rounded-lg border border-border bg-card p-4">
      <h2 className="font-semibold">{choices.find(([key]) => key === focus)?.[1] ?? 'Your daily budget'}</h2>
      <p className="my-3">{focusSummary(wallet)}</p>
      <div className="flex flex-wrap gap-2">
        {focus && focus !== 'explore' && <Button onClick={() => open(focus)}>{actions[focus]}</Button>}
        {focus !== 'expense' && <Button variant="outline" onClick={() => open('expense')}>Log expense</Button>}
        <Button variant="ghost" onClick={change}>{focus && focus !== 'explore' ? 'Change my focus' : 'Choose my focus'}</Button>
      </div>
    </section>
  </>;
}
