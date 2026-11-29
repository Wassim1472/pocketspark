import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Search, Plus, ArrowLeft, Delete, AlertTriangle, Check, CircleEllipsis } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { categories, categoryFor } from '@/lib/pocketvault/categories';
import { remaining, type Wallet } from '@/lib/pocketvault/model';
export function ExpenseLogger({ wallet, initialCategory, close, save, money, custom }: { wallet: Wallet; initialCategory: string | null; close: () => void; save: (category: string, amount: number) => void; money: (n: number) => string; custom: (name: string) => void }) {
 const [category, setCategory] = useState(initialCategory); const [search, setSearch] = useState(''); const [amount, setAmount] = useState(''); const [warning, setWarning] = useState(false); const [waiting, setWaiting] = useState(false); const reduced = useReducedMotion();
 const all = [...categories, ...wallet.customCategories.map(categoryFor)];
 const filtered = all.filter(c => `${c.name} ${c.group}`.toLowerCase().includes(search.toLowerCase()));
 function key(k: string) { setWarning(false); if(k === 'back') setAmount(a => a.slice(0, -1)); else setAmount(a => { if(k === '.' && a.includes('.')) return a; if(a.length > 9 || (a.includes('.') && (a.split('.')[1]?.length ?? 0) >= 2)) return a; return a === '0' && k !== '.' ? k : a + k; }); }
 function submit() { if (!category || Number(amount) <= 0) return; if (Number(amount) > remaining(wallet) && !warning) { setWarning(true); setWaiting(true); window.setTimeout(() => setWaiting(false), 2000); return; } save(category, Number(amount)); }
 return <Dialog open onOpenChange={open => { if(!open) close(); }}><DialogContent className="modal-content logger-modal">
 <DialogTitle>{category ? 'Log an expense' : 'Find your category'}</DialogTitle><DialogDescription>{category ? 'Little purchases count. You’ve got this.' : 'Whatever the day brings, there’s a place for it.'}</DialogDescription>
 {!category ? <><div className="search-wrap"><Search /><input className="form-input" placeholder="Search coffee, fuel, groceries…" aria-label="Search categories" value={search} onChange={e => setSearch(e.target.value)} autoFocus /></div><div className="category-list">{[...new Set(filtered.map(c => c.group))].map(group => <div className="category-group" key={group}><h3>{group}</h3>{filtered.filter(c => c.group === group).map(c => <Button key={c.name} variant="ghost" className="category-choice" onClick={() => setCategory(c.name)}><span className={`icon-tile tone-${c.tone}`}><c.icon /></span>{c.name}</Button>)}</div>)}{search.trim() && !all.some(c => c.name.toLowerCase() === search.trim().toLowerCase()) && <Button variant="outline" className="w-full mt-4" onClick={() => { const name = search.trim().slice(0, 50); custom(name); setCategory(name); }}><Plus />Create “{search.trim().slice(0, 30)}”</Button>}</div><Button variant="ghost" onClick={() => setSearch('Custom Category')}><CircleEllipsis />Custom category</Button></> : <>
 <Button variant="ghost" className="justify-start text-primary" onClick={() => { setCategory(null); setWarning(false); }}><ArrowLeft />{category}</Button>
 <div className="amount-display">{wallet.currency}{amount || '0'}<span className="text-muted-foreground">{amount.includes('.') ? '' : '.00'}</span></div>
 <div className="text-center text-xs text-muted-foreground">{money(remaining(wallet))} available today</div>
 <div className="grid grid-cols-4 gap-2 my-2">{[1,5,10,20].map(n => <Button variant="outline" key={n} onClick={() => { setAmount(String(Math.round((Number(amount) + n) * 100) / 100)); setWarning(false); }}>+{n}</Button>)}</div>
 <div className="keypad">{['1','2','3','4','5','6','7','8','9','.','0','back'].map(k => <Button variant="secondary" key={k} aria-label={k === 'back' ? 'Backspace' : k} onClick={() => key(k)}>{k === 'back' ? <Delete /> : k}</Button>)}</div>
 {warning ? <motion.div className="guardrail" animate={reduced ? {} : { x: [0,-6,6,-6,6,0] }} transition={{ duration: 2 }}><div className="flex gap-2 items-center text-warning text-sm font-semibold"><AlertTriangle />A little pause before you spend</div><p>This breaks your {wallet.streak}-day under-budget streak! Log anyway?</p><div className="grid grid-cols-2 gap-2"><Button variant="outline" onClick={() => { setWarning(false); setAmount(''); }}>Keep My Streak</Button><Button variant="destructive" disabled={waiting} onClick={submit}>{waiting ? 'Take a breath…' : 'Log & Break Streak'}</Button></div></motion.div> : <Button variant="vault" className="h-12 w-full" onClick={submit} disabled={Number(amount) <= 0}><Check />Log {Number(amount) > 0 ? money(Number(amount)) : 'expense'}</Button>}
 </>}
 </DialogContent></Dialog>;
}
