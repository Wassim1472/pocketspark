import { PurchasePreview } from '@/components/pocketvault/purchase-preview';
import { SkipPurchase, SkipSummary } from '@/components/pocketvault/skip-purchase';
import { VaultGoals } from '@/components/pocketvault/vault-goals';
import { PurchasePauses } from '@/components/pocketvault/purchase-pauses';
import { confirmPayday } from '@/lib/pocketvault/payday';
import { PaydayForecast } from '@/components/pocketvault/payday-forecast';
import { PaydayCard, PaydayDialog } from '@/components/pocketvault/payday';
import { MoneyPlan } from '@/components/pocketvault/money-plan';
import { AccountDialog } from '@/components/pocketvault/account-dialog';
import { useAccount } from '@/components/pocketvault/account-provider';
import { useWalletSync } from '@/components/pocketvault/use-wallet-sync';
import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowDownLeft, ArrowRight, CalendarDays, Check, ChevronRight, CircleHelp, Coins, Flame, History, LayoutDashboard, LockKeyhole, Moon, Plus, Share2, Settings as SettingsIcon, ShieldCheck, Sparkles, TrendingUp, Undo2, Volume2, VolumeX, Wallet as WalletIcon, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { VaultArt } from '@/components/pocketvault/vault-art';
import { ExpenseLogger } from '@/components/pocketvault/expense-logger';
import { Welcome } from '@/components/pocketvault/welcome';
import { TodayFocus } from '@/components/pocketvault/today-focus';
import { type FirstAction } from '@/lib/pocketvault/focus';
import { Settings } from '@/components/pocketvault/settings';
import { DailyPulse, WealthMetrics, TemptationTimers, BehavioralTip, IntentRatio } from '@/components/pocketvault/behavior-panels';
import { ShareModal } from '@/components/pocketvault/share-modal';
import { ScrollReveal, useScrollReveal } from '@/components/motion/scroll-reveal';
import { useGlassDepth } from '@/components/motion/glass-depth';
import { ProModal } from '@/components/pocketvault/pro-modal';
import { categories, categoryFor, quickCategories, quickLabels } from '@/lib/pocketvault/categories';
import { allowance, catchUp, dayKey, deleteExpense, editExpense, equipTheme, initialWallet, logExpense, remaining, rollover, spentToday, themes, vaultTotal, vaultLevel, parkTemptation, claimTemptation, completeCheckIn, claimReferral, type SpendingIntent, type Expense } from '@/lib/pocketvault/model';

export const Route = createFileRoute('/')({
 head: () => ({ meta: [
  { title: 'PocketSpark — Your daily spending companion' },
  { name: 'description', content: 'Know what’s safe to spend today, turn little savings into a growing vault, and build rewarding money habits. Private, offline, and no login needed.' },
  { property: 'og:title', content: 'PocketSpark — Small saves. Big possibilities.' },
  { property: 'og:description', content: 'A daily spending companion with a savings vault, streaks, and rewards. Your money habits, made a little more fun.' },
  { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
 ] }), component: PocketVault,
});
type Tab = 'today' | 'vault' | 'streaks' | 'history';
const ranks = ['Penny Saver', 'Budget Ninja', 'Vault Guardian', 'Wealth Architect'];
function PocketVault() {
 const { user, ready } = useAccount();
 return ready ? <WalletScreen key={user?.id ?? "guest"} /> : <main className="app-shell py-10" aria-busy="true">Opening PocketSpark…</main>;
}
function WalletScreen() {
 const {wallet,setWallet,loaded,storageError,status,isPro,reconnect}=useWalletSync(); const {user,signOut}=useAccount(); const [account,setAccount]=useState(false); const [dismissBackup,setDismissBackup]=useState(false); const [tab, setTab] = useState<Tab>('today');
 const [previewPrice, setPreviewPrice] = useState('');
 const [logger, setLogger] = useState<{ category: string | null; initialAmount?: number; pauseOnly?: boolean; source?: Expense; editing?: boolean } | null>(null); const [settings, setSettings] = useState(false); const [onboarding, setOnboarding] = useState(false);
 const [skipId, setSkipId] = useState<string | null>(null);
 const skipping = wallet.temptations.find(t => t.id === skipId && t.claimedAt === null);
 const [planOpen, setPlanOpen] = useState<boolean | 'goals' | 'income'>(false);
 const [paydayOpen, setPaydayOpen] = useState(false);
 const [changingFocus, setChangingFocus] = useState(false);
 function openFocus(action: FirstAction) {
   if (action === 'budget') setPaydayOpen(true);
   if (action === 'goals') setPlanOpen('goals');
   if (action === 'expense' || action === 'pause') {
     setLogger({ category: null, pauseOnly: action === 'pause' });
   }
 }
 function startWith(action: FirstAction) {
   setWallet(current => ({ ...current, onboarded: true, sampleBudget: true, focus: action }));
   setOnboarding(false);
   openFocus(action);
 }
 const [share, setShare] = useState(false); const [pro, setPro] = useState(false);
 const [notice, setNotice] = useState(''); const [celebrate, setCelebrate] = useState(false);
 const reduced = useReducedMotion(); const audio = useRef<AudioContext | null>(null);
 useEffect(()=>{if(loaded)setOnboarding(!wallet.onboarded);},[loaded,wallet.onboarded]);
 useEffect(() => { if (!loaded) return; const advance = () => setWallet(s => catchUp(s, dayKey())); const interval = window.setInterval(advance, 30000); window.addEventListener('focus', advance); return () => { window.clearInterval(interval); window.removeEventListener('focus', advance); }; }, [loaded]);
 useEffect(() => { if(!notice) return; const timeout = window.setTimeout(() => setNotice(''), 3500); return () => window.clearTimeout(timeout); }, [notice]);
 const money = (n: number) => `${wallet.currency}${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
 const available = remaining(wallet); const daily = allowance(wallet); const spent = spentToday(wallet); const percent = daily > 0 ? Math.min(100, Math.max(0, (available / daily) * 100)) : 0;
 const level = Math.min(4, Math.floor(wallet.xp / 250) + 1); const rank = ranks[level - 1]; const xpPercent = level === 4 ? 100 : (wallet.xp % 250) / 250 * 100;
 const todaysExpenses = wallet.expenses.filter(e => e.day === wallet.day);
 const totals = wallet.expenses.reduce<Record<string, number>>((acc,e) => { acc[e.category] = (acc[e.category] ?? 0) + e.amount; return acc; }, {});
 const topCategories = Object.entries(totals).sort((a,b) => b[1] - a[1]).slice(0,3);
 const totalSpent = wallet.expenses.reduce((n,e) => n + e.amount,0);
 const usage = wallet.expenses.reduce<Record<string, number>>((acc,e) => { acc[e.category] = (acc[e.category] ?? 0) + 1; return acc; }, {});
 const topQuick = [...quickCategories, ...categories.filter(c => !quickCategories.some(q => q.name === c.name)), ...wallet.customCategories.map(categoryFor)].sort((a,b) => (usage[b.name] ?? 0) - (usage[a.name] ?? 0)).slice(0,6);
 const date = new Date(`${wallet.day}T12:00:00`);
 function sound(kind: 'tap' | 'coin' | 'thud') { if(wallet.muted) return; try { const ctx = audio.current ?? new AudioContext(); audio.current = ctx; void ctx.resume(); const notes = kind === 'coin' ? [659, 880, 1319] : kind === 'tap' ? [580] : [110]; notes.forEach((freq,i) => { const osc = ctx.createOscillator(); const gain = ctx.createGain(); osc.connect(gain); gain.connect(ctx.destination); osc.type = 'sine'; osc.frequency.value = freq; const t = ctx.currentTime + i * .075; gain.gain.setValueAtTime(.035,t); gain.gain.exponentialRampToValueAtTime(.001,t + .15); osc.start(t); osc.stop(t + .16); }); } catch { /* Sound is optional on unsupported devices. */ } }
 const [historyQuery, setHistoryQuery] = useState('');
 const [historyDay, setHistoryDay] = useState('');
 const query = historyQuery.trim().toLowerCase();
 const visibleExpenses = wallet.expenses.filter(e =>
   (!historyDay || e.day === historyDay) && [e.category, e.note ?? '', e.day].some(field => field.toLowerCase().includes(query))
 ).sort((a, b) => b.day.localeCompare(a.day) || b.time.localeCompare(a.time));
 function saveExpense(category: string, amount: number, intent: SpendingIntent, day: string, note: string) {
   const original = logger?.editing ? logger.source : undefined;
   const expense: Expense = { id: original?.id ?? crypto.randomUUID(), category, amount, intent, note, day,
     currency: original?.currency ?? wallet.currency, time: original?.time ?? new Date().toISOString() };
   sound(day === wallet.day && amount > available ? 'thud' : 'tap');
   setWallet(current => original ? editExpense(current, expense) : logExpense(current, expense));
   finishLogging();
   setNotice(original ? 'Expense updated.' : 'Expense logged.');
 }
 function finishLogging() {
   if (logger?.initialAmount !== undefined) setPreviewPrice('');
   setLogger(null);
 }
 function park(category: string, amount: number, itemName?: string) { setWallet(s => parkTemptation(s, { ...(itemName ? { itemName } : {}), id: crypto.randomUUID(), category, amount, createdAt: new Date().toISOString(), claimedAt: null })); finishLogging(); setNotice(`${money(amount)} on ice for 48 hours. Today’s pocket is unchanged.`); }
 function saveSkip(amount: string, goalId: string) {
   if (!skipping) return;
   const now = new Date().toISOString();
   const apply = (current: typeof wallet) => claimTemptation(current, skipping.id, now, true, amount, goalId);
   if (apply(wallet) === wallet) return;
   setWallet(apply);
   setSkipId(null);
   sound('coin');
 }
 function checkIn(answer: string) { setWallet(s => completeCheckIn(s, answer)); sound('coin'); setNotice('Daily check-in complete. +25 XP!'); }
 function midnight() { if (wallet.sampleBudget) { setSettings(true); return; } const deposit = Math.max(0, available); setWallet(rollover); sound('coin'); setCelebrate(true); window.setTimeout(() => setCelebrate(false), 2300); setNotice(available >= 0 ? `${money(deposit)} vaulted. +50 XP. A fresh day awaits!` : 'A fresh day, a fresh start. You’ve got this.'); }
 function undo(id: string) { setWallet(s => deleteExpense(s,id)); sound('tap'); setNotice('Expense undone. Balance updated.'); }
 function heading(title: string, subtitle: string) { return <ScrollReveal className="page-heading"><div><h1>{title}</h1><p>{subtitle}</p></div><span className="date-label"><CalendarDays size={14} />{date.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})}</span></ScrollReveal>; }
 function expensesList(expenses: Expense[]) { return expenses.length ? expenses.map(e => { const c = categoryFor(e.category); return <motion.div layout={!reduced} className="expense-row flex-wrap" key={e.id}><span className={`icon-tile tone-${c.tone}`}><c.icon size={17} /></span><div className="expense-copy"><strong>{e.category}</strong>{e.note && <p className="break-words">{e.note}</p>}<p>{e.intent && <>{e.intent === 'need' ? 'Need' : 'Want'} · </>}{e.day === wallet.day ? 'Today' : new Date(`${e.day}T12:00:00`).toLocaleDateString('en-US',{month:'short',day:'numeric'})} · {new Date(e.time).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})}</p></div><span className="expense-amount">−{e.currency ?? wallet.currency}{e.amount.toLocaleString(undefined,{minimumFractionDigits:2, maximumFractionDigits:2})}</span>{tab === 'history' && <div className="flex flex-wrap gap-1">
 <Button variant="outline" size="sm" onClick={() => setLogger({ category:e.category, source:e, editing:true })}>Edit</Button>
 <Button variant="outline" size="sm" onClick={() => setLogger({ category:e.category, source:e })}>Repeat</Button>
 </div>}<Button variant="ghost" size="icon" title="Undo expense" aria-label={`Undo ${e.category} expense`} className="text-muted-foreground" onClick={() => undo(e.id)}><Undo2 size={14} /></Button></motion.div>; }) : <div className="empty-state"><WalletIcon /><p>No expenses yet. A fresh start looks good on you.</p></div>; }
 const weekStart = new Date(date); weekStart.setDate(date.getDate() - ((date.getDay() + 6) % 7));
 const [mainEl, setMainEl] = useState<HTMLElement | null>(null);
 useScrollReveal(mainEl);
 useGlassDepth(mainEl);
 if (!loaded) return <main className="app-shell py-10" aria-busy="true">Opening your wallet…</main>;
 return <div data-theme={wallet.theme} className="min-h-screen bg-background">
 <div className="app-shell">
 <header className="app-header"><div className="brand"><svg viewBox="0 0 34 40" className="brand-symbol" aria-hidden="true"><path d="M3 4h28v21c0 7-14 12-14 12S3 32 3 25Z" fill="currentColor" opacity=".12" /><path d="M6 5h22v19c0 6-11 10-11 10S6 30 6 24Z" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M12 13h10v10H12Z" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M15 17h4v3h-4Z" fill="currentColor" /></svg><span>Pocket<span>Spark</span></span></div><div className="header-controls"><span className="header-badge text-gold"><Flame size={14} />{wallet.streak}d</span><span className="header-badge level-badge"><Zap size={12} className="text-primary" />Lv. {level}<span className="text-muted-foreground">· {wallet.xp} XP</span></span><Button variant="ghost" size="icon" title={wallet.muted ? 'Turn sound on' : 'Mute sound'} aria-label={wallet.muted ? 'Turn sound on' : 'Mute sound'} onClick={() => setWallet(s => ({...s,muted:!s.muted}))} className="text-muted-foreground">{wallet.muted ? <VolumeX /> : <Volume2 />}</Button><Button variant="ghost" size="icon" aria-label="Open settings" title="Settings" onClick={() => setSettings(true)} className="text-muted-foreground"><SettingsIcon /></Button></div></header>
 <AnimatePresence mode="wait"><motion.main ref={setMainEl} key={tab} initial={reduced ? false : {opacity:0,y:7}} animate={{opacity:1,y:0}} exit={{opacity:0}} transition={{duration:.18}}>
 {wallet.sampleBudget && <p className="plan-sample">Your daily pocket uses a sample budget. <button onClick={() => setSettings(true)}>Set my budget</button></p>}
 {tab === 'today' && <>
{heading('A little mindful. A lot more you.', 'Small choices today. Bigger possibilities tomorrow.')}
 <TodayFocus wallet={wallet} selectView={todayView => setWallet(current => ({ ...current, todayView }))}
   open={focus => focus === 'goals' ? setTab('vault') : openFocus(focus)} change={() => setChangingFocus(true)} />
 {loaded && !user && wallet.expenses.length>0 && !dismissBackup && <div className="flex flex-wrap justify-between items-center gap-3 border-y border-border py-3 mb-5"><span className="text-sm text-muted-foreground">Keep your first little wins safe.</span><div className="flex gap-2"><Button variant="outline" size="sm" onClick={()=>setAccount(true)}>Back up my vault</Button><Button variant="ghost" size="sm" onClick={()=>setDismissBackup(true)}>Not now</Button></div></div>}
 {loaded && <PurchasePreview wallet={wallet} money={money} price={previewPrice} setPrice={setPreviewPrice}
   openPurchase={(initialAmount, pauseOnly) => setLogger({ category: null, initialAmount, pauseOnly })}
   openPayday={() => setPaydayOpen(true)} />}
 {wallet.todayView !== 'small' && <>
 <PaydayCard wallet={wallet} saveRefunds={refunds => setWallet(current => {
   const plan = current.payday;
   if (!plan?.tracking || plan !== wallet.payday) return current;
   return { ...current, payday: { ...plan, tracking: { ...plan.tracking, refunds } } };
 })} plan={wallet.payday} today={dayKey()} edit={() => setPaydayOpen(true)} />
 <PaydayForecast wallet={wallet} today={dayKey()} edit={() => setPaydayOpen(true)} planner={() => setPlanOpen('income')} />
 <PurchasePauses items={wallet.temptations} money={money} start={() => setLogger({ category: null, pauseOnly: true })} openVault={() => setTab('vault')} />
 <section className="plan-launch"><div><h2>Your money plan</h2><p>Income, bills, goals and debt in one place.</p></div><Button variant="outline" onClick={() => setPlanOpen(true)}>Open money plan<ArrowRight size={15} /></Button></section>
 {loaded && <DailyPulse wallet={wallet} answer={checkIn} />}
 <div className="today-grid"><section className="balance-panel"><div className="section-label"><span>Your daily pocket</span><span className="live-label">Live balance</span></div>
 <div className={`balance-ring ${available < 0 ? 'danger' : percent < 25 ? 'warning' : ''}`}><svg viewBox="0 0 280 280" aria-hidden="true"><circle className="ring-track" cx="140" cy="140" r="127" strokeWidth="8" /><motion.circle className="ring-progress" cx="140" cy="140" r="127" strokeWidth="8" strokeDasharray="797.965" initial={false} animate={{strokeDashoffset:797.965 * (1-percent/100)}} transition={{duration: reduced ? 0 : 1.2,ease:'easeOut'}} /></svg><div className="ring-center"><span className="text-xs text-muted-foreground">{available < 0 ? (wallet.sampleBudget ? 'Over sample budget by' : 'Over daily budget by') : (wallet.sampleBudget ? 'Sample budget remaining' : 'Daily budget remaining')}</span><div className="balance-value"><small>{wallet.currency}</small>{Math.abs(available).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})}</div><span className="remaining-pill">{available < 0 ? <CircleHelp size={12} /> : <ShieldCheck size={12} />}{available < 0 ? 'Over your daily limit' : `${Math.round(percent)}% remaining`}</span><span className="text-[10px] text-muted-foreground mt-3">of your {money(daily)} daily allowance</span></div></div>
 <div className="balance-stats"><div><p>Spent today</p><strong>{money(spent)}</strong></div><div><p>Daily allowance</p><strong>{money(daily)}</strong></div></div><details className="border-t border-border py-3 text-sm">
   <summary className="cursor-pointer">How is this calculated?</summary>
   <div className="mt-2 space-y-1 text-muted-foreground">
     {wallet.profile.monthlyIncome !== null && wallet.profile.fixedCosts !== null
       ? <p>Monthly income of {money(wallet.profile.monthlyIncome)} minus fixed costs of {money(wallet.profile.fixedCosts)} gives {money(Math.max(0, wallet.profile.monthlyIncome - wallet.profile.fixedCosts))} to budget, with a minimum of zero.</p>
       : <p>{wallet.sampleBudget ? 'Sample monthly budget' : 'Monthly budget'}: {money(wallet.budget)}.</p>}
     <p>Dividing the monthly amount by 30 gives {money(daily)} per day. You logged {money(spent)} in spending for {wallet.day}.</p>
     <p>{available < 0 ? 'Amount over budget' : 'Budget remaining'}: {money(Math.abs(available))}.</p>
     <p>Your payday plan uses its own balance and upcoming bills.</p>
   </div>
 </details></section>
 <div className="right-stack"><section className="vault-preview"><div className="section-label"><span className="flex items-center gap-2"><LockKeyhole size={12} className="text-primary" />Your savings vault</span><span className="card-actions"><Button variant="ghost" size="icon" aria-label="Share vault progress" title="Share vault progress" onClick={() => setShare(true)} className="h-5 w-5 text-muted-foreground"><Share2 /></Button><Button variant="ghost" size="icon" aria-label="View vault" onClick={() => setTab('vault')} className="h-5 w-5 text-muted-foreground"><ArrowRight /></Button></span></div><div className="vault-preview-content"><div><p className="text-[11px] text-muted-foreground">Little saves, adding up.</p><div className="vault-number">{money(vaultTotal(wallet))}</div><div className="text-[10px] text-primary flex items-center gap-1"><TrendingUp size={11} />{wallet.deposits.length ? `${wallet.deposits.length} days of showing up` : 'Your first little save is ahead'}</div></div><VaultArt stage={vaultLevel(vaultTotal(wallet)).id} /></div><div className="border-t border-border pt-3 mt-1 flex justify-between items-center"><span className="text-[10px] text-muted-foreground">Today’s potential save</span><span className="text-xs text-primary font-semibold tabular-nums">+{money(Math.max(0,available))}</span></div></section>
 <section className="streak-preview"><div className="section-heading mb-0"><h2><Flame size={17} className="text-gold" />{wallet.streak ? `${wallet.streak}-day streak` : 'Your next good habit'}</h2><div className="card-actions"><span className="text-[10px] text-gold">Keep the spark alive</span><Button variant="ghost" size="icon" aria-label="Share streak progress" title="Share streak progress" onClick={() => setShare(true)} className="h-5 w-5 text-muted-foreground"><Share2 /></Button></div></div><div className="week-days">{['M','T','W','T','F','S','S'].map((d,i) => { const thisDate = new Date(weekStart); thisDate.setDate(weekStart.getDate()+i); const key = dayKey(thisDate); const complete = wallet.deposits.some(v => v.day === key && v.spent <= v.allowance); const current = key === wallet.day; return <div className="week-day" key={i}><span>{d}</span><span className={`day-dot ${complete ? 'complete' : current ? 'current' : ''}`}>{complete ? <Check size={13} /> : current ? <Flame size={13} /> : '·'}</span></div>; })}</div><p className="text-[10px] text-muted-foreground mt-4">Stay within your pocket. Grow your streak.</p></section></div></div>
 <section className="quick-section"><div className="section-heading"><h2><Plus size={16} className="text-primary" />Log a little spend</h2><span className="text-[10px] text-muted-foreground">Your everyday go-tos</span></div><div className="quick-grid">{topQuick.map(c => <Button variant="tile" className="quick-tile" key={c.name} onClick={() => { setNotice(''); setLogger({category:c.name}); }}><span className={`icon-tile tone-${c.tone}`}><c.icon size={19} /></span>{quickLabels[quickCategories.findIndex(q => q.name === c.name)] ?? c.name.split(' & ')[0]}</Button>)}</div><Button variant="outline" className="all-categories" onClick={() => { setNotice(''); setLogger({category:null}); }}><Plus size={14} />All categories / search<ChevronRight size={13} /></Button></section>
 <section className="activity-section"><div className="section-heading"><h2>Today’s little spends{todaysExpenses.length > 0 && <span className="text-muted-foreground text-xs font-normal">({todaysExpenses.length})</span>}</h2><Button variant="ghost" size="sm" className="text-muted-foreground text-[11px]" onClick={() => setTab('history')}>View history<ArrowRight /></Button></div>{expensesList(todaysExpenses.slice(0,3))}</section>
 </>}
 </>}
 {tab === 'vault' && <>{heading('Your money. Your freedom.', 'Small pauses today. More possibilities tomorrow.')}<SkipSummary wallet={wallet} /><VaultGoals wallet={wallet} setWallet={setWallet} openPlanner={() => setPlanOpen('goals')} /><WealthMetrics wallet={wallet} money={money} /><BehavioralTip wallet={wallet} money={money} /><TemptationTimers wallet={wallet} claim={setSkipId} dismiss={id => setWallet(s => ({ ...s, temptations: s.temptations.filter(t => t.id !== id || t.claimedAt !== null) }))} /><section className="rollover-section"><div><h2>Today’s potential save</h2><p><strong className="text-primary tabular-nums">{money(Math.max(0,available))}</strong> ready to roll over · +50 XP when under budget</p></div><Button variant="outline" onClick={midnight}><Moon />Simulate Midnight Rollover</Button></section><section className="activity-section"><div className="section-heading"><h2>Vault history</h2><span className="text-xs text-muted-foreground">{wallet.deposits.length + wallet.temptations.filter(t => t.claimedAt !== null).length} entries</span></div>{[...wallet.deposits.map(d => ({ id: d.id, time: d.day + 'T00:00:00', day: d.day, name: 'Daily pocket saved', display: '+' + money(d.amount), xp: d.spent <= d.allowance ? 50 : 0 })), ...wallet.temptations.filter(t => t.claimedAt !== null).map(t => ({ id: t.id, time: t.claimedAt ?? t.createdAt, day: (t.claimedAt ?? t.createdAt).slice(0, 10), name: `Skipped · ${t.itemName || t.category}`, display: `${t.currency ?? wallet.currency}${t.amount} avoided · ${t.setAside === undefined ? 'set-aside unrecorded' : (t.currency ?? wallet.currency) + t.setAside + ' set aside'}`, xp: 100 }))].sort((a,b) => b.time.localeCompare(a.time)).map(d => <div className="expense-row" key={d.id}><span className="icon-tile tone-mint"><ArrowDownLeft size={18} /></span><div className="expense-copy"><strong>{d.name}</strong><p>{new Date(`${d.day}T12:00:00`).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})}</p></div><span className="expense-amount text-primary">{d.display}</span><span className="text-xs text-gold">{d.xp ? `+${d.xp} XP` : 'Fresh start'}</span></div>)}{wallet.deposits.length === 0 && !wallet.temptations.some(t => t.claimedAt !== null) && <div className="empty-state"><LockKeyhole /><p>Your first deposit is just one mindful choice away.</p></div>}</section></>}
 {tab === 'streaks' && <>{heading('Good habits look good on you.', 'Keep your spark. Collect little wins. Make this vault yours.')}<div className="summary-grid"><div className="summary-item"><Flame size={20} className="text-gold" /><p>Current streak</p><strong>{wallet.streak}<span className="text-sm text-muted-foreground"> days</span></strong></div><div className="summary-item"><Sparkles size={20} className="text-gold" /><p>Best streak</p><strong>{wallet.bestStreak}<span className="text-sm text-muted-foreground"> days</span></strong></div><div className="summary-item"><Coins size={20} className="text-gold" /><p>XP coins to spend</p><strong className="text-gold">{wallet.coins}</strong></div></div><section className="mb-8"><div className="section-heading"><h2><Zap size={17} className="text-primary" />Level {level} · {rank}</h2><span className="text-xs text-muted-foreground">{wallet.xp} XP {level < 4 ? `/ ${level*250} XP` : '· Top rank'}</span></div><div className="xp-track"><motion.div className="xp-track-fill" animate={{scaleX:xpPercent/100}} /></div><p className="text-xs text-muted-foreground mt-3">{level < 4 ? `${level*250-wallet.xp} XP to ${ranks[level]}. Every under-budget day earns 50 XP.` : 'Wealth Architect. A little consistency goes a long way.'}</p></section><div className="section-heading"><h2>Vault skins & themes</h2><span className="text-[10px] text-muted-foreground">Earned. Never bought.</span></div><div className="theme-grid">{themes.map(t => { const unlocked = wallet.unlocked.includes(t.id); const equipped = wallet.theme === t.id; return <div className="theme-item" data-theme={t.id} data-equipped={equipped} key={t.id}><VaultArt /><h3>{t.name}</h3><p>{t.subtitle}</p><Button className="w-full text-xs" variant={equipped ? 'vault' : 'outline'} disabled={!unlocked && wallet.coins < t.cost} onClick={() => { setWallet(s => equipTheme(s,t.id)); setNotice(`${t.name} equipped. Nice choice.`); }}>{equipped ? <Check /> : unlocked ? <Sparkles /> : <Coins />}{equipped ? 'Equipped' : unlocked ? 'Equip theme' : `Unlock · ${t.cost} XP`}</Button></div>; })}</div></>}
 {tab === 'history' && <>{heading('Every little spend, in perspective.', 'A clearer picture of where your pocket goes.')}{wallet.expenses.length > 0 && <><IntentRatio wallet={wallet} money={money} /><section className="pb-5 border-b border-border"><div className="section-heading"><h2>Your top categories</h2><span className="text-xs text-muted-foreground">All time · {money(totalSpent)}</span></div>{topCategories.length ? topCategories.map(([name,amount]) => { const c = categoryFor(name); const share = amount/totalSpent; return <div className="insight-row" key={name}><span className={`icon-tile tone-${c.tone}`}><c.icon size={17} /></span><div className="flex-1"><div className="flex justify-between text-xs"><span>{name}</span><span className="tabular-nums">{money(amount)}<span className="text-muted-foreground ml-2">{Math.round(share*100)}%</span></span></div><div className="xp-track"><motion.div className="xp-track-fill" animate={{scaleX:share}} /></div></div></div>; }) : <div className="empty-state"><TrendingUp /><p>Your spending story starts with your first expense.</p></div>}</section></>}<section className="activity-section"><div className="section-heading"><h2>Spending history</h2><Button variant="outline" size="sm" onClick={() => { setNotice(''); setLogger({category:null}); }}><Plus />{wallet.expenses.length ? 'Log expense' : 'Log my first expense'}</Button></div>
 {wallet.expenses.length > 0 && <div className="grid gap-3 my-3 sm:grid-cols-2">
   <label className="form-label">Search category or note<input className="form-input" type="search" value={historyQuery} onChange={e => setHistoryQuery(e.target.value)} /></label>
   <label className="form-label">Filter by date<input className="form-input" type="date" value={historyDay} onChange={e => setHistoryDay(e.target.value)} /></label>
 </div>}
 {wallet.expenses.length && !visibleExpenses.length ? <p>No matching expenses. <Button variant="ghost" onClick={() => { setHistoryQuery(''); setHistoryDay(''); }}>Clear filters</Button></p> : expensesList(visibleExpenses)}</section></>}
 <div className="local-note"><ShieldCheck size={11} />{storageError ? 'Device storage is unavailable. Changes won’t survive a refresh.' : user ? status || 'Private account backup.' : 'Private by nature. Saved on your device.'}</div>
 </motion.main></AnimatePresence></div>
 <nav className="bottom-dock" aria-label="Main navigation">{([{id:'today',label:'Today',icon:LayoutDashboard},{id:'vault',label:'Vault',icon:LockKeyhole},{id:'streaks',label:'Streaks & skins',icon:Flame},{id:'history',label:'History',icon:History}] as const).map(item => <Button key={item.id} variant="dock" className="dock-button" data-active={tab === item.id} aria-current={tab === item.id ? 'page' : undefined} onClick={() => { setTab(item.id); window.scrollTo({top:0,behavior: reduced ? 'instant' : 'smooth'}); }}><item.icon />{item.label}</Button>)}</nav>
 {skipping && <SkipPurchase open={!planOpen} key={skipping.id} wallet={wallet} item={skipping}
   close={() => setSkipId(null)} save={saveSkip} createGoal={() => setPlanOpen('goals')} />}
 {paydayOpen && <PaydayDialog wallet={wallet} plan={wallet.payday} today={dayKey()} currency={wallet.currency} close={() => setPaydayOpen(false)} save={payday => { setWallet(current => ({ ...current, payday: confirmPayday(payday, current) })); setPaydayOpen(false); }} />}
 {planOpen && <MoneyPlan initialSection={typeof planOpen === 'string' ? planOpen : null} storage={user ? "account" : "guest"} wallet={wallet} setWallet={setWallet} close={() => setPlanOpen(false)} />}
 {logger && <ExpenseLogger {...logger} pauseOnly={logger.pauseOnly ?? false} wallet={wallet} initialCategory={logger.category} close={() => setLogger(null)} money={money} save={saveExpense} park={park} custom={name => setWallet(s => ({...s,customCategories:[...s.customCategories,name]}))} />}
 {account && <AccountDialog close={()=>setAccount(false)} />}
 {share && <ShareModal wallet={wallet} rank={rank ?? 'Penny Saver'} money={money} close={() => setShare(false)} notify={setNotice} />}
 {pro && <ProModal wallet={wallet} money={money} close={() => setPro(false)} notify={setNotice} onReferral={() => setWallet(s => claimReferral(s))} />}
 {changingFocus && <Welcome cancel={() => setChangingFocus(false)} choose={action => {
   setWallet(current => ({ ...current, focus: action }));
   setChangingFocus(false);
 }} />}
 {onboarding && !settings && <Welcome choose={startWith} />}
 {settings && <Settings accountEmail={user?.email??null} syncStatus={status} isPro={isPro} openAccount={()=>{setSettings(false);setAccount(true);}} signOut={()=>void signOut()} reconnect={reconnect} wallet={wallet} onboarding={!wallet.onboarded} skip={() => { setWallet(s => ({...s, onboarded:true, sampleBudget:true})); setOnboarding(false); setSettings(false); }} openPro={() => { setSettings(false); setPro(true); }} close={() => { setSettings(false); setOnboarding(false); }} save={(budget,currency,profile) => { setWallet(s => ({...s,budget,currency,profile,onboarded:true,sampleBudget:false,expenses: s.currency === currency ? s.expenses : s.expenses.map(e => ({...e, currency:e.currency ?? s.currency}))})); setOnboarding(false); setSettings(false); }} reset={() => { setWallet(initialWallet()); setSettings(false); setOnboarding(true); setTab('today'); setNotice('A clean slate. Make it a good one.'); }} />}
 <AnimatePresence>{notice && <motion.div role="status" className="toast-note" initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0}}><Check size={15} className="text-primary" />{notice}</motion.div>}</AnimatePresence>
 {celebrate && !reduced && <div className="coin-rain" aria-hidden="true">{Array.from({length:18},(_,i) => <motion.span key={i} className="falling-coin" initial={{x:`${(i*7+3)%100}vw`,y:-40,rotate:0}} animate={{y:'105vh',rotate:i%2 ? 360 : -360}} transition={{duration:1.4+(i%4)*.2,delay:(i%6)*.07}}><Coins size={20+i%3*6} /></motion.span>)}</div>}
 </div>;
}
