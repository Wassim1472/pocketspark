import { purchaseLabel } from '@/lib/pocketvault/model';
import { useEffect, useState } from 'react';
import { Check, Clock, Flame, Lightbulb, Snowflake, TrendingUp, ShieldCheck, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { VaultArt } from './vault-art';
import { allowance, coolOffMs, freedomRunway, futureValue, intentBreakdown, lifeMinutes, projectedDailySavings, vaultLevel, vaultLevels, vaultTotal, type Wallet } from '@/lib/pocketvault/model';

type Money = (value: number) => string;

export function DailyPulse({ wallet, answer }: { wallet: Wallet; answer: (value: string) => void }) {
  if (wallet.checkIns.some(c => c.day === wallet.day)) return null;
  const yesterday = new Date(`${wallet.day}T12:00:00`); yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
  const impulse = wallet.expenses.find(e => e.day === yesterdayKey && e.intent === 'want');
  return <section className="daily-pulse" aria-label="Daily Money Check-In"><div className="pulse-copy"><span className="pulse-eyebrow"><Flame size={13} />Daily Money Check-In <span>+25 XP</span></span><h2>{impulse ? `Did yesterday’s ${impulse.category.toLowerCase()} still bring joy today?` : 'No-spend day challenge today?'}</h2></div><div className="pulse-actions"><Button variant="vault" size="sm" onClick={() => answer(impulse ? 'Still brings joy' : 'Challenge accepted')}><Check />{impulse ? 'Still worth it' : 'I’m in'}</Button><Button variant="outline" size="sm" onClick={() => answer(impulse ? 'Joy has faded' : 'Mindful spending')} >{impulse ? 'Not really' : 'Not today'}</Button></div></section>;
}

export function WealthMetrics({ wallet, money }: { wallet: Wallet; money: Money }) {
  const total = vaultTotal(wallet); const runway = freedomRunway(wallet); const level = vaultLevel(total);
  const habitProjection = projectedDailySavings(allowance(wallet));
  const next = vaultLevels.find(l => l.threshold > total);
  const progress = next ? Math.min(100, (total - level.threshold) / (next.threshold - level.threshold) * 100) : 100;
  return <section className="wealth-section"><div className="vault-evolution"><VaultArt stage={level.id} /><div><span className="pulse-eyebrow text-gold">Your vault · {level.id === 'starter' ? 'First steps' : 'Level ' + vaultLevels.indexOf(level)}</span><h2>{level.name}</h2><p>{next ? `${money(Math.max(0, next.threshold - total))} to ${next.name}` : 'Sovereign status. Built one choice at a time.'}</p><progress className="evolution-progress" max={100} value={progress} aria-label="Progress to next vault level" /></div></div><div className="wealth-metrics"><div><span><ShieldCheck size={15} />Total Vault Cash</span><strong className="text-primary">{money(total)}</strong><p>Unspent pockets + resisted impulses</p></div><div><span><Clock size={15} />Freedom Runway Earned{runway.estimated && <small className="estimate-label">(Est.)</small>}</span><strong>{runway.days === null ? 'Set costs' : `+${runway.days.toLocaleString(undefined, { maximumFractionDigits: 1 })} days`}</strong><p>{runway.days === null ? 'Add essential fixed costs in settings' : runway.estimated ? 'Using 50% of your daily allowance as essential cost' : 'Of zero-work survival'}</p></div><div><span><TrendingUp size={15} />10-Year Invested Projection</span><strong className="text-gold">{money(futureValue(total))}</strong><p>At 8% annually · illustrative, not guaranteed</p><p className="projection-habit">Save 30% of your daily pocket every day: <b>{money(habitProjection)}</b> in 10 years.</p></div></div><p className="vault-disclaimer">Your savings record, not a bank balance. No money is moved or invested.</p></section>;
}

export function TemptationTimers({ wallet, money, claim, dismiss }: { wallet: Wallet; money: Money; claim: (id: string, resisted: boolean) => void; dismiss: (id: string) => void }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => { setNow(Date.now()); const timer = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(timer); }, []);
  const pending = wallet.temptations.filter(t => t.claimedAt === null);
  return <section className="activity-section"><div className="section-heading"><h2><Snowflake className="text-cool" size={17} />Temptation timers</h2><span className="text-xs text-muted-foreground">{pending.length} cooling off</span></div>{pending.length === 0 ? <div className="temptation-empty"><Snowflake size={16} /><span>No impulses on ice. A clear mind, a clear vault.</span></div> : pending.map(t => { const left = Math.max(0, Date.parse(t.createdAt) + coolOffMs - (now ?? Date.parse(t.createdAt))); const ready = now !== null && left === 0; const hours = Math.floor(left / 3600000); const mins = Math.floor(left % 3600000 / 60000); const seconds = Math.floor(left % 60000 / 1000); return <div className="temptation-item" key={t.id}><div className="temptation-copy"><span className="icon-tile tone-cool"><Snowflake size={17} /></span><div><strong>{purchaseLabel(t)}</strong><p>{ready ? '48 hours complete · ready to vault' : `${hours}h ${String(mins).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s remaining`}</p></div><strong className="tabular-nums">{money(t.amount)}</strong><Button variant="ghost" size="icon" aria-label={`Dismiss ${purchaseLabel(t)} timer`} title="Dismiss without saving" onClick={() => dismiss(t.id)}><X size={15} /></Button></div><div className="temptation-actions"><span className="text-gold text-xs">+100 XP when resisted</span><Button variant="vault" size="sm" onClick={() => claim(t.id, !ready)}><Check />{ready ? 'Claim savings' : 'I Resisted!'}</Button></div></div>; })}</section>;
}

export function IntentRatio({ wallet, money }: { wallet: Wallet; money: Money }) {
  const split = intentBreakdown(wallet.expenses);
  const insight = split.wantPercent < 30 ? 'Healthy balance: Wants under 30%' : split.wantPercent >= 50 ? 'High impulse ratio — try the 48h Cool-Off button' : 'Intentional mix: keep every want aligned with joy';
  return <section className="intent-section" aria-label="Needs versus wants spending"><div className="section-heading"><h2>Needs vs. wants</h2><span className="text-xs text-muted-foreground">Based on your labels</span></div>{split.total === 0 ? <p className="intent-empty">Log an expense as a Need or Want to reveal your spending balance.</p> : <><div className="intent-labels"><div><span>Needs <small>(Utilitarian)</small></span><strong>{Math.round(split.needPercent)}% <small>{money(split.needs)}</small></strong></div><div><span>Wants <small>(Hedonic)</small></span><strong>{Math.round(split.wantPercent)}% <small>{money(split.wants)}</small></strong></div></div><div className="intent-bar" role="img" aria-label={`Needs ${Math.round(split.needPercent)} percent, wants ${Math.round(split.wantPercent)} percent`}><span className="intent-needs" style={{ width: `${split.needPercent}%` }} /><span className="intent-wants" style={{ width: `${split.wantPercent}%` }} /></div><div className="intent-badge" data-tone={split.wantPercent >= 50 ? 'high' : 'balanced'}><Lightbulb size={14} />{insight}</div></>}</section>;
}

export function BehavioralTip({ wallet, money }: { wallet: Wallet; money: Money }) {
  const total = vaultTotal(wallet); const daily = allowance(wallet); const mins = lifeMinutes(wallet, daily);
  const tips = [
    { name: 'Loss aversion', text: `Protect the ${money(total)} you’ve saved. A little win feels better when it stays yours.` },
    { name: 'Present bias', text: `Today’s ${money(daily)} pocket could become ${money(futureValue(daily))} in 10 years at 8%. Your future self counts, too.` },
    { name: 'Pain of paying', text: mins === null ? `Pause before spending your ${money(daily)} pocket. Make the cost visible, not invisible.` : `Your daily pocket costs ${mins.toLocaleString(undefined, { maximumFractionDigits: 1 })} minutes of work. Is today’s impulse worth that time?` },
    { name: 'Mental accounting', text: `Keep your ${money(total)} vault separate from today’s ${money(daily)} spending pocket.` },
    { name: 'Compounding', text: `${money(total)} could grow to ${money(futureValue(total))} over 10 years at 8% annually. Small starts matter.` },
  ];
  const index = Math.abs(Math.floor(Date.parse(`${wallet.day}T12:00:00Z`) / 86400000)) % tips.length;
  const tip = tips[index] ?? tips[0];
  if (!tip) return null;
  return <aside className="behavior-tip"><Lightbulb size={18} className="text-gold" /><div><span>Daily behavioral finance · {tip.name}</span><p>{tip.text}</p></div></aside>;
}