import { act,renderHook,waitFor,cleanup } from '@testing-library/react';
import { afterEach,beforeEach,describe,expect,it,vi } from 'vitest';
import { initialWallet,type Wallet } from '@/lib/pocketvault/model';
const mocks=vi.hoisted(()=>({account:{user:null as {id:string}|null,ready:true},load:vi.fn(),save:vi.fn()}));
vi.mock('@tanstack/react-start',()=>({useServerFn:(fn:unknown)=>fn}));
vi.mock('@/lib/pocketvault/account.functions',()=>({loadAccount:mocks.load,saveAccount:mocks.save}));
vi.mock('./account-provider',()=>({useAccount:()=>mocks.account}));
import { useWalletSync } from './use-wallet-sync';
const key='pocketvault:v1';
const expense=(wallet:Wallet,id:string,amount:number)=>({id,amount,category:'Coffee',day:wallet.day,time:'2026-12-05T09:00:00Z',intent:'want' as const});
beforeEach(()=>{localStorage.clear();mocks.account.user=null;mocks.account.ready=true;mocks.load.mockReset();mocks.save.mockReset();});
afterEach(()=>cleanup());
describe('device-to-account sync',()=>{
 it('hydrates the original guest storage key without making account requests',async()=>{
  const guest={...initialWallet(),onboarded:true,budget:600};localStorage.setItem(key,JSON.stringify(guest));const hook=renderHook(()=>useWalletSync());await waitFor(()=>expect(hook.result.current.loaded).toBe(true));expect(hook.result.current.wallet.budget).toBe(600);expect(mocks.load).not.toHaveBeenCalled();
 });
 it('imports guest expenses when signing into an existing account, and uploads them once',async()=>{
  const guest={...initialWallet(),onboarded:true};guest.expenses=[expense(guest,'guest',9)];const cloud={...initialWallet(),onboarded:true};cloud.expenses=[expense(cloud,'cloud',4)];localStorage.setItem(key,JSON.stringify(guest));mocks.load.mockResolvedValue({wallet_snapshot:cloud,revision:1,trial_start_date:cloud.trialStartDate,is_pro:false});mocks.save.mockResolvedValue(2);
  const hook=renderHook(()=>useWalletSync());await waitFor(()=>expect(hook.result.current.loaded).toBe(true));act(()=>{mocks.account.user={id:'owner'};hook.rerender();});await waitFor(()=>expect(hook.result.current.wallet.expenses).toHaveLength(2));await waitFor(()=>expect(mocks.save).toHaveBeenCalledTimes(1),{timeout:3000});const payload=mocks.save.mock.calls[0]?.[0];expect(payload.data.wallet.expenses.reduce((n:number,e:{amount:number})=>n+e.amount,0)).toBe(13);expect(payload.data.revision).toBe(1);
 });
 it('does not upload another account wallet when identity changes',async()=>{
  const first={...initialWallet(),onboarded:true};first.expenses=[expense(first,'private-first',99)];localStorage.setItem(key,JSON.stringify(first));localStorage.setItem(`${key}:owner`,'first');const second={...initialWallet(),onboarded:true};mocks.account.user={id:'second'};mocks.load.mockResolvedValue({wallet_snapshot:second,revision:3,trial_start_date:second.trialStartDate,is_pro:false});const hook=renderHook(()=>useWalletSync());await waitFor(()=>expect(hook.result.current.loaded).toBe(true));expect(hook.result.current.wallet.expenses).toEqual([]);expect(JSON.parse(localStorage.getItem(`${key}:account:first`)??'{}').expenses[0]?.amount).toBe(99);
 });
});
