import { Button } from '@/components/ui/button';
import { dayKey, type Wallet } from '@/lib/pocketvault/model';
import { previewPurchase } from '@/lib/pocketvault/purchase-preview';

export function PurchasePreview({ wallet, money, price, setPrice, openPurchase, openPayday }: {
  wallet: Wallet; money: (value: number) => string; price: string; setPrice: (price: string) => void;
  openPurchase: (amount: number, pauseOnly: boolean) => void; openPayday: () => void;
}) {
  const result = previewPurchase(wallet, price, dayKey());
  return <details className="mb-5 rounded-lg border border-border bg-card p-4"
    onToggle={event => { if (!event.currentTarget.open) setPrice(''); }}>
    <summary className="cursor-pointer font-semibold">Can I afford this?</summary>
    <p className="mt-3 text-sm text-muted-foreground">Try a price before you buy. This preview won’t log an expense.</p>
    <label className="form-label mt-3 block">Purchase price ({wallet.currency})
      <input className="form-input" type="text" inputMode="decimal" placeholder="0.00"
        value={price} onChange={event => setPrice(event.target.value)} />
    </label>
    <div role="status" className="mt-3 space-y-2 text-sm">
      {price && !result && <p>Enter a positive price with up to two decimal places.</p>}
      {result && <>
        {result.dailyLeft === null ? <p>Today’s expenses include another currency, so a daily comparison is unavailable.</p>
          : <p>{wallet.sampleBudget ? 'Sample daily budget' : 'Today’s budget'}: <strong>{money(Math.abs(result.dailyLeft))} {result.dailyLeft < 0 ? 'over budget' : 'left'}</strong> after this purchase.</p>}
        {result.payday ? <p>Using {wallet.payday?.tracking ? 'your updated payday balance and reserved bills' : 'the balance and bills saved today'}, this purchase would leave
          {' '}{result.payday.shortfall > 0 ? <strong>a {money(result.payday.shortfall)} shortfall before payday</strong>
            : <strong>{money(result.payday.daily)} per day until payday</strong>}.</p>
          : <p>For a payday estimate, use a current payday plan with today’s balance in {wallet.currency}.</p>}
      </>}
    </div>
    {result && <div className="mt-3 flex flex-wrap gap-2">
      <Button onClick={() => openPurchase(Number(price), false)}>Log this purchase</Button>
      <Button variant="outline" onClick={() => openPurchase(Number(price), true)}>Pause for 48 hours</Button>
      {!result.payday && <Button variant="ghost" onClick={openPayday}>
        {wallet.payday ? 'Update payday plan' : 'Set up payday plan'}
      </Button>}
    </div>}
  </details>;
}
