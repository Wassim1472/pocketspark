import { useState, type FormEvent } from 'react';
import { CloudUpload, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog,DialogContent,DialogDescription,DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
export function AccountDialog({close}:{close:()=>void}) {
 const [mode,setMode]=useState<'signup'|'login'|'magic'>('signup');const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [busy,setBusy]=useState(false);const [message,setMessage]=useState('');
 async function submit(e:FormEvent){e.preventDefault();setBusy(true);setMessage('');try{
  const redirect=window.location.origin;
  const result=mode==='magic'?await supabase.auth.signInWithOtp({email,options:{emailRedirectTo:redirect}}):mode==='signup'?await supabase.auth.signUp({email,password,options:{emailRedirectTo:redirect}}):await supabase.auth.signInWithPassword({email,password});
  if(result.error)throw result.error;
  if(mode==='magic')setMessage('Check your email for your secure sign-in link.');else if(mode==='signup' && !('session' in result.data && result.data.session))setMessage('Check your email to confirm your account. Your guest vault stays safe here.');else close();
 }catch(error){setMessage(error instanceof Error?error.message:'Unable to sign in. Please try again.');}finally{setBusy(false);}}
 return <Dialog open onOpenChange={open=>{if(!open)close();}}><DialogContent className="modal-content"><CloudUpload className="text-primary"/><DialogTitle>Back Up Vault & Sync Account</DialogTitle><DialogDescription>Your little wins, safe across your devices.</DialogDescription><div className="flex gap-2 flex-wrap">{(['signup','login','magic'] as const).map(m=><Button key={m} variant={mode===m?'vault':'outline'} size="sm" onClick={()=>{setMode(m);setMessage('');}}>{m==='signup'?'Create account':m==='login'?'Sign in':'Magic link'}</Button>)}</div><form className="space-y-4" onSubmit={submit}><div><label htmlFor="account-email" className="form-label">Email</label><input id="account-email" className="form-input" type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/></div>{mode!=='magic'&&<div><label htmlFor="account-password" className="form-label">Password</label><input id="account-password" className="form-input" type="password" required minLength={8} autoComplete={mode==='login'?'current-password':'new-password'} value={password} onChange={e=>setPassword(e.target.value)}/></div>}<Button variant="vault" className="w-full" disabled={busy}><Mail/>{busy?'Please wait…':mode==='magic'?'Send magic link':mode==='login'?'Sign in':'Create account'}</Button></form>{message&&<p role="status" className="text-sm text-muted-foreground">{message}</p>}</DialogContent></Dialog>;
}
