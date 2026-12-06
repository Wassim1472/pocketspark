import { Button } from '@/components/ui/button';
import type { Wallet } from '@/lib/pocketvault/model';
import { paydayForecast } from '@/lib/pocketvault/payday-forecast';

function dateLabel(day: string) {
  return new Date(day + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}

export function PaydayForecast({ wallet, today, edit, planner }: {
  wallet: Wallet; today: string; edit: () => void; planner: () => void;
}) {
  const forecast = paydayForecast(wallet, today);
  const plan = wallet.payday;
  const money = (amount: number) => (plan?.currency ?? wallet.currency) + ' ' +
    amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return <section className="mb-5 rounded-lg border border-border bg-card p-4" aria-label="Bill calendar">
    <h2 className="font-semibold">Bill calendar</h2>
    {plan && forecast ? <>
      <p className="my-2">Lowest projected amount available: <strong>{money(forecast.lowest.amount)}</strong> on {dateLabel(forecast.lowest.day)}.</p>
      {forecast.lowest.amount < 0 && <p className="text-sm">Projected shortfall: {money(-forecast.lowest.amount)}.</p>}
      <details className="mt-3">
        <summary className="cursor-pointer">View timeline through {dateLabel(plan.payday)}</summary>
        <p className="my-3 text-sm">Starting balance today: {money(forecast.opening)}. Undated bills are reserved now. On the same day, bills come before expected pay.</p>
        <ol className="space-y-2">{forecast.rows.map((event, i) =>
          <li key={i} className="border-t border-border py-2 text-sm">
            <time dateTime={event.day}>{dateLabel(event.day)}</time>
            <p className="font-semibold">{event.label}{event.kind === 'income' && ' · expected'}</p>
            {event.kind !== 'payday' && <p>{event.cents < 0 ? '−' : '+'}{money(Math.abs(event.cents) / 100)} · Available {money(event.balance)}</p>}
          </li>)}</ol>
        <p className="my-3 text-sm text-muted-foreground">Uses unpaid bills in your payday plan and future dated income in the same currency from your money plan. Confirm today’s balance after receiving pay. Everyday purchases enter the forecast when logged.</p>
        <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={edit}>Edit payday bills</Button>
          <Button variant="outline" onClick={planner}>Open income planner</Button></div>
      </details>
    </> : <p className="my-2 text-sm">Confirm your current balance and next payday to see your forecast. <Button variant="link" onClick={edit}>{plan ? 'Update plan' : 'Create plan'}</Button></p>}
  </section>;
}
