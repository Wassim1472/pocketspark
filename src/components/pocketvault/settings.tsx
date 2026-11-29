import { useState } from 'react';
import { ArrowRight, ShieldCheck, Wallet, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import type { Wallet as WalletState } from '@/lib/pocketvault/model';
export function Settings({ wallet, onboarding, close, save, reset }: { wallet: WalletState; onboarding: boolean; close: () => void; save: (budget: number, currency: string) => void; reset: () => void }) {
 const [budget, setBudget] = useState(String(wallet.budget)); const [currency, setCurrency] = useState(wallet.currency); const [confirmReset, setConfirmReset] = useState(false);
 const valid = Number(budget) > 0 && Number(budget) <= 1e12 && currency.trim().length > 0;
 return <Dialog open onOpenChange={open => { if(!open && !onboarding) close(); }}><DialogContent className={`modal-content ${onboarding ? 'onboarding-modal' : ''}`} onEscapeKeyDown={e => { if(onboarding) e.preventDefault(); }} onPointerDownOutside={e => { if(onboarding) e.preventDefault(); }}>
 <div className="w-12 h-12 rounded-lg bg-primary/10 text-primary grid place-items-center"><Wallet size={25} /></div>
 <DialogTitle className="font-display text-2xl">{onboarding ? 'Your little vault starts here.' : 'Make it yours.'}</DialogTitle>
 <DialogDescription>{onboarding ? 'A little more mindful spending. A little more money for you.' : 'Set a budget that fits your everyday life.'}</DialogDescription>
 <form className="space-y-5 mt-2" onSubmit={e => { e.preventDefault(); if(valid) save(Number(budget), currency.trim()); }}>
 <div><label className="form-label" htmlFor="currency">Your currency</label><div className="currency-options">{['$','€','£','LBP','AED','SAR'].map(c => <Button type="button" variant="outline" size="sm" aria-pressed={currency === c} onClick={() => setCurrency(c)} key={c}>{c}</Button>)}</div><input id="currency" className="form-input" value={currency} onChange={e => setCurrency(e.target.value.slice(0, 8))} placeholder="Custom currency symbol" maxLength={8} required /></div>
 <div><label className="form-label" htmlFor="monthly-budget">Monthly guilt-free spending budget</label><input id="monthly-budget" className="form-input tabular-nums" inputMode="decimal" type="number" min="0.01" max="1000000000000" step="0.01" required value={budget} onChange={e => setBudget(e.target.value)} /><p className="text-xs text-muted-foreground mt-2">What’s left after rent, bills, and the essentials.</p></div>
 <div className="allowance-note"><span>Your daily allowance</span><strong className="text-primary tabular-nums">{currency}{(Number(budget) / 30 || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></div>
 <Button type="submit" variant="vault" disabled={!valid} className="w-full h-12">{onboarding ? 'Let’s build good habits' : 'Save settings'}<ArrowRight /></Button>
 </form><div className="text-xs text-muted-foreground flex items-center justify-center gap-2"><ShieldCheck size={14} />Only on your device. Always yours.</div>
 {!onboarding && <div className="border-t border-border pt-4">{confirmReset ? <div><p className="text-xs text-muted-foreground mb-3">Delete all expenses, savings, rewards, and settings? This can’t be undone.</p><div className="flex gap-2"><Button variant="destructive" onClick={reset}>Yes, reset everything</Button><Button variant="ghost" onClick={() => setConfirmReset(false)}>Cancel</Button></div></div> : <Button variant="ghost" className="text-muted-foreground text-xs" onClick={() => setConfirmReset(true)}><RotateCcw />Reset Demo Data</Button>}</div>}
 </DialogContent></Dialog>;
}
