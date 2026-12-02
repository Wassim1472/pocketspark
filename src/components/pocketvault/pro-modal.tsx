import { useState } from 'react';
import { Check, Copy, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { trialDaysLeft, vaultTotal, type Wallet } from '@/lib/pocketvault/model';

type Plan = 'monthly' | 'yearly';

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); return true; }
  } catch { /* Use the selection fallback below. */ }
  try {
    const field = document.createElement('textarea');
    field.value = text;
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.appendChild(field);
    field.select();
    const copied = document.execCommand('copy');
    field.remove();
    return copied;
  } catch { return false; }
}

export function ProModal({ wallet, money, close, notify, onReferral }: { wallet: Wallet; money: (value: number) => string; close: () => void; notify: (message: string) => void; onReferral: () => void }) {
  const [plan, setPlan] = useState<Plan>('yearly');
  const daysLeft = trialDaysLeft(wallet);
  const saved = vaultTotal(wallet);
  const referralText = 'I’m using PocketSpark to build better money habits, one small choice at a time. Come build your streak with me.';

  async function refer() {
    if (wallet.referralClaimed) return;
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share({ title: 'Join me on PocketSpark', text: referralText, url: window.location.origin });
      } else if (!await copyText(`${referralText} ${window.location.origin}`)) {
        notify('Sharing is unavailable in this browser. No referral days were added.');
        return;
      }
      onReferral();
      notify('Friend invite ready. +7 free Pro days added!');
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      notify('Sharing is unavailable here. No referral days were added.');
    }
  }

  return <Dialog open onOpenChange={open => { if (!open) close(); }}><DialogContent className="modal-content pro-modal">
    <div className="modal-icon"><Sparkles size={23} /></div>
    <DialogTitle className="font-display text-2xl">PocketSpark <span className="text-primary">Pro</span></DialogTitle>
    <DialogDescription>{daysLeft > 0 ? `Your free trial is active · ${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} left.` : 'Your free trial has ended. Your local spending history stays yours.'}</DialogDescription>
    <div className="pro-value"><span>You’ve already kept</span><strong>{money(saved)}</strong><p>in your Vault through mindful choices.</p></div>
    <p className="pro-comparison">A tiny plan for a habit that’s already adding up.</p>
    <div className="pro-plans" role="radiogroup" aria-label="Pro billing plan">
      <button type="button" role="radio" aria-checked={plan === 'monthly'} className="pro-plan" onClick={() => setPlan('monthly')}><span><strong>Monthly</strong><small>Flexible, cancel anytime</small></span><span><strong>$0.99</strong><small>/ month</small></span></button>
      <button type="button" role="radio" aria-checked={plan === 'yearly'} className="pro-plan" onClick={() => setPlan('yearly')}><span><strong>Yearly <em>Save 33%</em></strong><small>Less than $0.67 / month</small></span><span><strong>$7.99</strong><small>/ year</small></span></button>
    </div>
    <Button variant="vault" className="w-full h-12" onClick={() => notify(`Pro ${plan} checkout is not connected yet. No payment was taken.`)}><Check />Continue · {plan === 'monthly' ? '$0.99/month' : '$7.99/year'}</Button>
    <p className="checkout-note"><ShieldCheck size={12} />Preview only · no payment will be taken</p>
    <div className="referral-box"><Users size={20} /><div><strong>A friend makes it better.</strong><p>Share PocketSpark once and add 7 free days to your trial.</p></div></div>
    <Button variant="outline" className="w-full" disabled={wallet.referralClaimed} onClick={refer}>{wallet.referralClaimed ? <Check /> : <Copy />}{wallet.referralClaimed ? '+7 free days claimed' : 'Share with a Friend (+7 Free Days)'}</Button>
  </DialogContent></Dialog>;
}
