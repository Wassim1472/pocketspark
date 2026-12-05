import { describe,it,expect } from 'vitest';
import { initialWallet } from './model';
import { mergeGuest,crmMetrics,reconcileWallet } from './account-model';
describe('account merge',()=>{
 it('preserves guest expenses and existing account expenses without duplicate IDs',()=>{
  const remote=initialWallet();const guest=initialWallet();const a={id:'a',category:'Coffee',amount:7,day:remote.day,time:'2026-12-04T10:00:00Z',intent:'want' as const};const b={...a,id:'b',amount:12};remote.expenses=[a];guest.expenses=[a,b];const merged=mergeGuest(remote,guest);expect(merged.expenses).toHaveLength(2);expect(merged.expenses.reduce((n,e)=>n+e.amount,0)).toBe(19);
 });
 it('preserves deposits, claims, and check-ins without duplicated savings',()=>{
  const remote=initialWallet();const guest=initialWallet();const d={id:'2026-12-03',day:'2026-12-03',amount:42,spent:8,allowance:50};remote.deposits=[d];guest.deposits=[d];guest.temptations=[{id:'t',category:'Shopping',amount:10,createdAt:'2026-12-01T10:00:00Z',claimedAt:'2026-12-04T10:00:00Z'}];guest.checkIns=[{day:guest.day,answer:'Great'}];const m=mergeGuest(remote,guest);expect(m.deposits.map(d=>d.amount)).toEqual([42]);expect(m.temptations[0]?.amount).toBe(10);expect(m.checkIns).toHaveLength(1);
 });
});
describe('Founder metrics',()=>{
 const now=new Date('2026-12-04T12:00:00Z');
 it('counts only unpaid trials that expire within the next 48 hours',()=>{
  const base={streak:4,is_pro:false,last_active_at:null};const rows=[{...base,trial_start_date:'2026-11-29T12:00:00Z'},{...base,trial_start_date:'2026-11-27T11:59:00Z'},{...base,trial_start_date:'2026-12-01T12:00:00Z'},{...base,is_pro:true,trial_start_date:'2026-11-29T12:00:00Z'}];expect(crmMetrics(rows,now).expiring).toBe(1);
 });
 it('computes average streak and paid subscribers across every registered account',()=>{
  const rows=[{streak:2,is_pro:false,last_active_at:null,trial_start_date:now.toISOString()},{streak:8,is_pro:true,last_active_at:now.toISOString(),trial_start_date:now.toISOString()}];expect(crmMetrics(rows,now)).toMatchObject({total:2,active:1,average:5,pro:1});
 });
});

describe('wallet reconciliation',()=>{
 it('never imports a previous account cache without ownership or a pending revision',()=>{const remote=initialWallet();const previous={...initialWallet(),onboarded:true,budget:9999};expect(reconcileWallet(remote,previous,false,-1,4,false)).toEqual(remote);});
 it('preserves offline expenses when another device has advanced the account revision',()=>{const remote=initialWallet();const local={...initialWallet(),onboarded:true,expenses:[{id:'offline',category:'Coffee',amount:15,day:remote.day,time:'2026-12-04T10:00:00Z'}]};expect(reconcileWallet(remote,local,false,2,3,true).expenses[0]?.amount).toBe(15);});
 it('preserves the one-time seven-day referral when counting expiring trials',()=>{expect(crmMetrics([{streak:0,is_pro:false,last_active_at:null,trial_start_date:'2026-11-22T12:00:00Z',referral_days:7}],new Date('2026-12-04T12:00:00Z')).expiring).toBe(1);});
});
