import { useEffect,useRef,useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { loadAccount,saveAccount } from '@/lib/pocketvault/account.functions';
import { reconcileWallet } from '@/lib/pocketvault/account-model';
import { initialWallet,readWallet,type Wallet } from '@/lib/pocketvault/model';
import { useAccount } from './account-provider';
const key='pocketvault:v1';
export function useWalletSync(){
 const {user,ready}=useAccount();const load=useServerFn(loadAccount);const save=useServerFn(saveAccount);
 const [wallet,setWallet]=useState<Wallet>(initialWallet);const [loaded,setLoaded]=useState(false);const [storageError,setStorageError]=useState(false);const [status,setStatus]=useState('');
 const [retry,setRetry]=useState(0);const [isPro,setIsPro]=useState(false);const revision=useRef(0);const cloudReady=useRef(false);const syncing=useRef(false);const hydrating=useRef(true);const latest=useRef(wallet);const saved=useRef('');const identity=useRef<string|null>(null);const lastRefresh=useRef(0);
 useEffect(()=>{if(!ready)return;let live=true;hydrating.current=true;cloudReady.current=false;setLoaded(false);identity.current=user?.id??null;
  async function hydrate(){
   let local=initialWallet();let owner:string|null=null;
   try{owner=localStorage.getItem(`${key}:owner`);const raw=localStorage.getItem(key);if(owner!==identity.current){if(raw)localStorage.setItem(owner?`${key}:account:${owner}`:`${key}:guest`,raw);local=owner===null&&identity.current?readWallet(raw):readWallet(localStorage.getItem(identity.current?`${key}:account:${identity.current}`:`${key}:guest`));}else local=readWallet(raw);
   }catch{setStorageError(true);}
   if(user){setStatus('Connecting…');try{const remote=await load();if(!live)return;revision.current=remote.revision;
    if(remote.wallet_snapshot){const cloud=readWallet(JSON.stringify(remote.wallet_snapshot));const cachedRevision=Number(localStorage.getItem(`${key}:revision:${user.id}`)??-1);const ack=localStorage.getItem(`${key}:synced:${user.id}`);local=reconcileWallet(cloud,local,owner===null,cachedRevision,remote.revision,ack!==JSON.stringify(local));}
    // Trial and paid status are authoritative server fields, never copied back from the device.
    local={...local,trialStartDate:remote.revision?remote.trial_start_date:local.trialStartDate};setIsPro(remote.is_pro);cloudReady.current=true;saved.current='';setStatus('Syncing…');
   }catch(e){if(live)setStatus(`Backup paused: ${e instanceof Error?e.message:'connection unavailable'}`);}}
   else {setStatus('');setIsPro(false);}
   if(live){hydrating.current=false;latest.current=local;setWallet(local);setLoaded(true);}
  }void hydrate();return ()=>{live=false;hydrating.current=true;};
 },[user?.id,ready,retry,load]);
 useEffect(()=>{latest.current=wallet;if(!loaded||hydrating.current)return;try{localStorage.setItem(key,JSON.stringify(wallet));if(user)localStorage.setItem(`${key}:owner`,user.id);else localStorage.removeItem(`${key}:owner`);}catch{setStorageError(true);}},[wallet,loaded,user]);
 useEffect(()=>{if(!loaded||!user||!cloudReady.current)return;const id=user.id;
  const timer=window.setInterval(async()=>{if(!cloudReady.current||syncing.current||identity.current!==id)return;const payload=JSON.stringify(latest.current);if(payload===saved.current){
    if(Date.now()-lastRefresh.current<15000)return;lastRefresh.current=Date.now();
    try{const remote=await load();if(identity.current!==id||syncing.current||JSON.stringify(latest.current)!==saved.current)return;
     setIsPro(remote.is_pro);if(remote.wallet_snapshot && remote.revision!==revision.current){revision.current=remote.revision;const next={...readWallet(JSON.stringify(remote.wallet_snapshot)),trialStartDate:remote.trial_start_date};latest.current=next;setWallet(next);localStorage.setItem(`${key}:revision:${id}`,String(remote.revision));}else if(latest.current.trialStartDate!==remote.trial_start_date){setWallet(w=>({...w,trialStartDate:remote.trial_start_date}));}
    }catch{setStatus('Backup connection unavailable. Your device copy is safe.');}return;
   }syncing.current=true;setStatus('Syncing…');try{const rev=await save({data:{wallet:JSON.parse(payload) as Record<string,unknown>,revision:revision.current}});if(identity.current===id){revision.current=rev;saved.current=payload;localStorage.setItem(`${key}:revision:${id}`,String(rev));localStorage.setItem(`${key}:synced:${id}`,payload);setStatus('Vault backed up');}}
   catch(e){if(identity.current===id){setStatus(`Backup paused: ${e instanceof Error?e.message:'connection unavailable'}`);cloudReady.current=false;}}
   finally{syncing.current=false;}
  },1200);return ()=>window.clearInterval(timer);
 },[loaded,user?.id,save,load]);
 return {wallet,setWallet,loaded,storageError,status,isPro,reconnect:()=>setRetry(n=>n+1)};
}
