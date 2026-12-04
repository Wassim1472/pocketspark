import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';
const AccountContext=createContext<{ user:User|null;ready:boolean;signOut:()=>Promise<void> }>({user:null,ready:false,signOut:async()=>{}});
export const useAccount=()=>useContext(AccountContext);
export function AccountProvider({children}:{children:ReactNode}) {
 const [user,setUser]=useState<User|null>(null);const [ready,setReady]=useState(false);const router=useRouter();const queries=useQueryClient();
 useEffect(()=>{
  let live=true;
  const {data:{subscription}}=supabase.auth.onAuthStateChange((event,session)=>{
   if(!['INITIAL_SESSION','SIGNED_IN','SIGNED_OUT','USER_UPDATED'].includes(event))return;
   if(live){setUser(session?.user??null);setReady(true);}
   if(event!=='INITIAL_SESSION'){void router.invalidate();if(event!=='SIGNED_OUT')void queries.invalidateQueries();}
  });
  void supabase.auth.getUser().then(({data})=>{if(live){setUser(data.user);setReady(true);}});
  return ()=>{live=false;subscription.unsubscribe();};
 },[router,queries]);
 async function signOut(){await queries.cancelQueries();queries.clear();await supabase.auth.signOut();await router.navigate({to:'/auth',replace:true});}
 return <AccountContext.Provider value={{user,ready,signOut}}>{children}</AccountContext.Provider>;
}
