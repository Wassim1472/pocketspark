import { mergePlan } from './planner';
import { catchUp, dayKey, type Wallet } from './model';
export function mergeGuest(remote: Wallet, guest: Wallet): Wallet {
 const unique = <T extends { id:string }>(a:T[],b:T[]) => [...new Map([...b,...a].map(x=>[x.id,x])).values()];
 return catchUp({ ...remote, todayView:remote.todayView ?? guest.todayView, focus:remote.focus ?? guest.focus, payday:remote.payday ?? guest.payday, plan:mergePlan(remote.plan,guest.plan), planNext:!remote.plan.length && remote.planNext === "income" ? guest.planNext : remote.planNext, expenses:unique(remote.expenses,guest.currency === remote.currency ? guest.expenses : guest.expenses.map(e => ({...e, currency:e.currency ?? guest.currency}))),deposits:unique(remote.deposits,guest.deposits),temptations:unique(remote.temptations,guest.temptations),checkIns:[...new Map([...guest.checkIns,...remote.checkIns].map(x=>[x.day,x])).values()],streak:Math.max(remote.streak,guest.streak),bestStreak:Math.max(remote.bestStreak,guest.bestStreak),xp:Math.max(remote.xp,guest.xp),coins:Math.max(remote.coins,guest.coins),unlocked:[...new Set([...remote.unlocked,...guest.unlocked])] },dayKey());
}
export function crmMetrics(rows: { streak:number;is_pro:boolean;last_active_at:string|null;trial_start_date:string;referral_days?:number }[],now=new Date()) {
 const start=new Date(now);start.setUTCHours(0,0,0,0);
 return { total:rows.length,active:rows.filter(r=>r.last_active_at && Date.parse(r.last_active_at)>=start.getTime()).length,average:rows.length?rows.reduce((sum,r)=>sum+r.streak,0)/rows.length:0,expiring:rows.filter(r=>{const ms=Date.parse(r.trial_start_date)+(7+(r.referral_days??0))*86400000-now.getTime();return !r.is_pro && ms>0 && ms<=48*3600000;}).length,pro:rows.filter(r=>r.is_pro).length };
}

export function reconcileWallet(remote:Wallet,local:Wallet,guest:boolean,cachedRevision:number,remoteRevision:number,pending:boolean):Wallet {
 if(guest && local.onboarded)return mergeGuest(remote,local);
 if(cachedRevision===remoteRevision && local.onboarded)return local;
 if(cachedRevision>=0 && pending && local.onboarded)return mergeGuest(remote,local);
 return remote;
}
