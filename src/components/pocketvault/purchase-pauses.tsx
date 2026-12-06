import { Button } from '@/components/ui/button';
import { coolOffMs, purchaseLabel, type Temptation } from '@/lib/pocketvault/model';

export function PurchasePauses({ items, money, start, openVault }: {
  items: Temptation[];
  money: (amount: number) => string;
  start: () => void;
  openVault: () => void;
}) {
  const pending = items.filter(item => item.claimedAt === null);
  return <section className="activity-section" aria-label="Paused purchases">
    <div className="section-heading">
      <h2>Paused purchases</h2>
      <Button variant="outline" size="sm" onClick={start}>Pause a purchase</Button>
    </div>
    {pending.map(item => {
      const revisit = new Date(Date.parse(item.createdAt) + coolOffMs);
      return <div className="expense-row" key={item.id}>
        <div className="expense-copy">
          <strong>{purchaseLabel(item)}</strong>
          <p>Revisit from <time dateTime={revisit.toISOString()}>{revisit.toLocaleString(undefined, {
            weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
          })}</time></p>
        </div>
        <span className="expense-amount">{item.currency ? item.currency + item.amount.toLocaleString(undefined, { minimumFractionDigits: 2 }) : money(item.amount)}</span>
      </div>;
    })}
    {pending.length > 0 && <Button variant="ghost" onClick={openVault}>Review in Vault</Button>}
  </section>;
}
