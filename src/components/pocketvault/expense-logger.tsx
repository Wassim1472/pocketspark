import { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Search, Plus, ArrowLeft, Delete, AlertTriangle, Check, CircleEllipsis, Snowflake, Clock, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { categories, categoryFor } from '@/lib/pocketvault/categories';
import { remaining, defaultIntent, lifeMinutes, futureValue, type SpendingIntent, type Expense, type Wallet } from '@/lib/pocketvault/model';
export function ExpenseLogger({ wallet, initialAmount, pauseOnly = false, source, editing = false, initialCategory, close, save, money, custom, park }: { initialAmount?: number; source?: Expense; editing?: boolean; pauseOnly?: boolean; wallet: Wallet; initialCategory: string | null; close: () => void; save: (category: string, amount: number, intent: SpendingIntent, day: string, note: string) => void; park: (category: string, amount: number, itemName?: string) => void; money: (n: number) => string; custom: (name: string) => void }) {
 const titleRef = useRef<HTMLHeadingElement>(null);
 const unit = editing ? source?.currency ?? wallet.currency : wallet.currency;
 const repeatInNewCurrency = source && !editing && source.currency && source.currency !== wallet.currency;
 const [day, setDay] = useState(editing && source ? source.day : wallet.day);
 const [note, setNote] = useState(source?.note ?? '');
 const validDay = /^\d{4}-\d{2}-\d{2}$/.test(day) && day <= wallet.day;
 const [itemName, setItemName] = useState('');
 const [category, setCategory] = useState(initialCategory); const [search, setSearch] = useState(''); const [amount, setAmount] = useState(source && !repeatInNewCurrency ? String(source.amount) : initialAmount?.toString() ?? ''); const [warning, setWarning] = useState(false); const [waiting, setWaiting] = useState(false); const reduced = useReducedMotion();
 const [intent, setIntent] = useState<SpendingIntent>(source?.intent ?? defaultIntent(initialCategory ?? ''));
 function selectCategory(name: string) { setCategory(name); setIntent(defaultIntent(name)); }
 const minutes = lifeMinutes(wallet, Number(amount));
 const all = [...categories, ...wallet.customCategories.map(categoryFor)];
 const filtered = all.filter(c => `${c.name} ${c.group}`.toLowerCase().includes(search.toLowerCase()));
 function key(k: string) { setWarning(false); if(k === 'back') setAmount(a => a.slice(0, -1)); else setAmount(a => { if(k === '.' && a.includes('.')) return a; if(a.length > 9 || (a.includes('.') && (a.split('.')[1]?.length ?? 0) >= 2)) return a; return a === '0' && k !== '.' ? k : a + k; }); }
 function submit() { if (!category || !validDay || !Number.isFinite(Number(amount)) || Number(amount) <= 0) return; if (day === wallet.day && Number(amount) > remaining(wallet) + (editing && source?.day === day ? source.amount : 0) && !warning) { setWarning(true); setWaiting(true); window.setTimeout(() => setWaiting(false), 2000); return; } save(category, Number(amount), intent, day, note.trim()); }
 return <Dialog open onOpenChange={open => { if(!open) close(); }}><DialogContent viewportSheet className="modal-content logger-modal" onOpenAutoFocus={event => {
   if (window.matchMedia?.('(max-width: 760px)').matches) {
     event.preventDefault();
     titleRef.current?.focus({ preventScroll: true });
   }
 }}>
 <DialogTitle ref={titleRef} tabIndex={-1}>{pauseOnly ? 'Pause a purchase' : editing ? 'Edit expense' : source ? 'Repeat expense' : category ? 'Log an expense' : 'Find your category'}</DialogTitle><DialogDescription>{pauseOnly ? 'Choose the category and price of something you want to think over for 48 hours.' : category ? 'Little purchases count. You’ve got this.' : 'Whatever the day brings, there’s a place for it.'}</DialogDescription>
 {!category ? <><div className="search-wrap"><Search /><input className="form-input" placeholder="Search coffee, fuel, groceries…" aria-label="Search categories" value={search} onChange={e => setSearch(e.target.value)} /></div><div className="category-list">{[...new Set(filtered.map(c => c.group))].map(group => <div className="category-group" key={group}><h3>{group}</h3>{filtered.filter(c => c.group === group).map(c => <Button key={c.name} variant="ghost" className="category-choice" onClick={() => selectCategory(c.name)}><span className={`icon-tile tone-${c.tone}`}><c.icon /></span>{c.name}</Button>)}</div>)}{search.trim() && !all.some(c => c.name.toLowerCase() === search.trim().toLowerCase()) && <Button variant="outline" className="w-full mt-4" onClick={() => { const name = search.trim().slice(0, 50); custom(name); selectCategory(name); }}><Plus />Create “{search.trim().slice(0, 30)}”</Button>}</div><Button variant="ghost" onClick={() => setSearch('Custom Category')}><CircleEllipsis />Custom category</Button></> : <>
 <Button variant="ghost" className="justify-start text-primary" onClick={() => { setCategory(null); setWarning(false); }}><ArrowLeft />{category}</Button>
 {pauseOnly && <label className="form-label">Purchase name (optional)
   <input className="form-input" value={itemName} maxLength={80} placeholder="e.g. Headphones" onChange={e => setItemName(e.target.value)} />
 </label>}
 {!pauseOnly && <div className="grid gap-2 sm:grid-cols-2">
   <label className="form-label">Purchase date<input type="date" className="form-input" value={day} max={wallet.day} onChange={e => { setDay(e.target.value); setWarning(false); }} /></label>
   <label className="form-label">Note (optional)<input className="form-input" value={note} maxLength={160} onChange={e => setNote(e.target.value)} placeholder="e.g. Bus to work" /></label>
 </div>}
 {repeatInNewCurrency && <p>Enter the amount in {unit} for this new expense.</p>}
 {(source || initialAmount !== undefined) && <Button variant="ghost" onClick={() => { setAmount(''); setWarning(false); }}>Clear amount</Button>}
 <div className="amount-display">{unit}{amount || '0'}<span className="text-muted-foreground">{amount.includes('.') ? '' : '.00'}</span></div>
 {!pauseOnly && <div className="intent-switch" role="group" aria-label="Need or want">{(['need', 'want'] as const).map(value => <Button key={value} variant="ghost" aria-pressed={intent === value} onClick={() => setIntent(value)}>{value === 'need' ? 'Need' : 'Want'}</Button>)}</div>}
 <div className="micro-tickers"><span><Clock size={12} />{minutes === null ? 'Life-time: add income & hours' : `Costs ${minutes.toLocaleString(undefined, { maximumFractionDigits: 1 })} mins of your life`}</span><span><TrendingUp size={12} />{money(futureValue(Number(amount)))} in 10 yrs at 8%</span></div>
 <div className="text-center text-xs text-muted-foreground">{money(remaining(wallet))} available today</div>
 <div className="grid grid-cols-4 gap-2 my-2">{[1,5,10,20].map(n => <Button variant="outline" key={n} onClick={() => { setAmount(String(Math.round((Number(amount) + n) * 100) / 100)); setWarning(false); }}>+{n}</Button>)}</div>
 <div className="keypad">{['1','2','3','4','5','6','7','8','9','.','0','back'].map(k => <Button variant="secondary" key={k} aria-label={k === 'back' ? 'Backspace' : k} onClick={() => key(k)}>{k === 'back' ? <Delete /> : k}</Button>)}</div>
 {warning ? <motion.div className="guardrail" animate={reduced ? {} : { x: [0,-6,6,-6,6,0] }} transition={{ duration: 2 }}><div className="flex gap-2 items-center text-warning text-sm font-semibold"><AlertTriangle />A little pause before you spend</div><p>This breaks your {wallet.streak}-day under-budget streak! Log anyway?</p><div className="grid grid-cols-2 gap-2"><Button variant="outline" onClick={() => { setWarning(false); setAmount(''); }}>Keep My Streak</Button><Button variant="destructive" disabled={waiting} onClick={submit}>{waiting ? 'Take a breath…' : 'Log & Break Streak'}</Button></div></motion.div> : <div className="logger-actions">{!pauseOnly && <Button variant="vault" className="h-12 w-full" onClick={submit} disabled={!validDay || !(Number(amount) > 0)}><Check />{editing ? 'Save' : 'Log'} {Number(amount) > 0 ? unit + Number(amount).toFixed(2) : 'expense'}</Button>}{!source && <Button variant="outline" className="h-12" disabled={Number(amount) <= 0} onClick={() => { if(category && Number(amount) > 0) park(category, Number(amount), itemName.trim()); }}><Snowflake />48h Cool-Off</Button>}</div>}
 </>}
 </DialogContent></Dialog>;
}
