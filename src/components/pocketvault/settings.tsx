import { useState } from 'react';
import { ArrowRight, ShieldCheck, Wallet, RotateCcw, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { allowance, hourlyWage, trialDaysLeft, type FinancialProfile, type Wallet as WalletState } from '@/lib/pocketvault/model';
export function Settings({ wallet, onboarding, close, save, reset, openPro }: { wallet: WalletState; onboarding: boolean; close: () => void; save: (budget: number, currency: string, profile: FinancialProfile) => void; reset: () => void; openPro: () => void }) {
 const [budget, setBudget] = useState(String(wallet.budget)); const [currency, setCurrency] = useState(wallet.currency); const [confirmReset, setConfirmReset] = useState(false);
 const [income, setIncome] = useState(wallet.profile.monthlyIncome?.toString() ?? ''); const [hours, setHours] = useState(wallet.profile.workHours?.toString() ?? ''); const [costs, setCosts] = useState(wallet.profile.fixedCosts?.toString() ?? '');
 const optionalValid = (v: string, zero = false) => v === '' || (Number.isFinite(Number(v)) && (zero ? Number(v) >= 0 : Number(v) > 0) && Number(v) <= 1e12);
 const profile: FinancialProfile = { monthlyIncome: income === '' ? null : Number(income), workHours: hours === '' ? null : Number(hours), fixedCosts: costs === '' ? null : Number(costs) };
 const preview = { ...wallet, budget: Number(budget), profile }; const wage = hourlyWage(preview); const trialDays = trialDaysLeft(wallet);
 const valid = optionalValid(income) && optionalValid(hours) && optionalValid(costs, true) && Number(budget) > 0 && Number(budget) <= 1e12 && currency.trim().length > 0;
 return <Dialog open onOpenChange={open => { if(!open && !onboarding) close(); }}><DialogContent className={`modal-content ${onboarding ? 'onboarding-modal' : ''}`} onEscapeKeyDown={e => { if(onboarding) e.preventDefault(); }} onPointerDownOutside={e => { if(onboarding) e.preventDefault(); }}>
 <div className="w-12 h-12 rounded-lg bg-primary/10 text-primary grid place-items-center"><Wallet size={25} /></div>
 <DialogTitle className="font-display text-2xl">{onboarding ? 'Your little vault starts here.' : 'Make it yours.'}</DialogTitle>
 <DialogDescription>{onboarding ? 'A little more mindful spending. A little more money for you.' : 'Set a budget that fits your everyday life.'}</DialogDescription>
 {!onboarding && <Button type="button" variant="outline" size="sm" className="trial-pill" onClick={openPro}><Sparkles />{trialDays > 0 ? `Pro Trial: ${trialDays} ${trialDays === 1 ? 'day' : 'days'} left` : 'Pro Trial ended · View Pro'}<ArrowRight /></Button>}
 <form className="space-y-5 mt-2" onSubmit={e => { e.preventDefault(); if(valid) save(Number(budget), currency.trim(), profile); }}>
 <div><label className="form-label" htmlFor="currency">Your currency</label><div className="currency-options">{['$','€','£','LBP','AED','SAR'].map(c => <Button type="button" variant="outline" size="sm" aria-pressed={currency === c} onClick={() => setCurrency(c)} key={c}>{c}</Button>)}</div><input id="currency" className="form-input" value={currency} onChange={e => setCurrency(e.target.value.slice(0, 8))} placeholder="Custom currency symbol" maxLength={8} required /></div>
 <div><label className="form-label" htmlFor="monthly-budget">Monthly guilt-free spending budget</label><input id="monthly-budget" className="form-input tabular-nums" inputMode="decimal" type="number" min="0.01" max="1000000000000" step="0.01" required value={budget} onChange={e => setBudget(e.target.value)} /><p className="text-xs text-muted-foreground mt-2">What’s left after rent, bills, and the essentials.</p></div>
 <fieldset className="financial-fields"><legend>Financial picture <span>Optional</span></legend>
 <div><label className="form-label" htmlFor="monthly-income">Monthly net income</label><input id="monthly-income" className="form-input" type="number" inputMode="decimal" min="0.01" max="1000000000000" step="0.01" placeholder="After tax" value={income} onChange={e => setIncome(e.target.value)} /></div>
 <div><label className="form-label" htmlFor="work-hours">Work hours / week</label><input id="work-hours" className="form-input" type="number" inputMode="decimal" min="0.01" max="168" step="0.01" placeholder="e.g. 40" value={hours} onChange={e => setHours(e.target.value)} /></div>
 <div className="fixed-cost-field"><label className="form-label" htmlFor="fixed-costs">Essential fixed costs / month</label><input id="fixed-costs" className="form-input" type="number" inputMode="decimal" min="0" max="1000000000000" step="0.01" placeholder="Rent, bills & essentials" value={costs} onChange={e => setCosts(e.target.value)} /></div>
 <p className="fixed-cost-field text-xs text-muted-foreground">{income !== '' && costs !== '' ? 'Your daily pocket uses (net income − essentials) ÷ 30.' : 'Your spending budget stays in use until income and essentials are both filled in.'}</p>
 </fieldset>
 <div className="allowance-note"><span>Your daily allowance</span><strong className="text-primary tabular-nums">{currency}{(allowance(preview) || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></div>
 {wage !== null && <div className="profile-wage"><span>After-tax hourly wage</span><strong>{currency}{wage.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / hr</strong></div>}
 <Button type="submit" variant="vault" disabled={!valid} className="w-full h-12">{onboarding ? 'Let’s build good habits' : 'Save settings'}<ArrowRight /></Button>
 </form><div className="text-xs text-muted-foreground flex items-center justify-center gap-2"><ShieldCheck size={14} />Only on your device. Always yours.</div>
 {!onboarding && <div className="border-t border-border pt-4">{confirmReset ? <div><p className="text-xs text-muted-foreground mb-3">Delete all expenses, savings, rewards, and settings? This can’t be undone.</p><div className="flex gap-2"><Button variant="destructive" onClick={reset}>Yes, reset everything</Button><Button variant="ghost" onClick={() => setConfirmReset(false)}>Cancel</Button></div></div> : <Button variant="ghost" className="text-muted-foreground text-xs" onClick={() => setConfirmReset(true)}><RotateCcw />Reset Demo Data</Button>}</div>}
 </DialogContent></Dialog>;
}
