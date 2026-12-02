import { useEffect, useState } from 'react';
import { Check, Clock, Copy, Eye, EyeOff, Flame, LockKeyhole, Share2, ShieldCheck, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { VaultArt } from './vault-art';
import { freedomRunway, vaultLevel, vaultTotal, type Wallet } from '@/lib/pocketvault/model';

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* Use the selection fallback below. */ }
  try {
    const field = document.createElement('textarea');
    field.value = text;
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.appendChild(field);
    field.select();
    const copied = document.execCommand('copy');
    field.remove();
    return copied;
  } catch { return false; }
}

export function ShareModal({ wallet, rank, money, close, notify }: { wallet: Wallet; rank: string; money: (value: number) => string; close: () => void; notify: (message: string) => void }) {
  const [hideAmounts, setHideAmounts] = useState(true);
  const [canShare, setCanShare] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(() => { setCanShare(typeof navigator.share === 'function'); }, []);
  const total = vaultTotal(wallet);
  const stage = vaultLevel(total);
  const runway = freedomRunway(wallet);
  const runwayText = runway.days === null ? 'Add essential costs to calculate' : `${runway.days.toLocaleString(undefined, { maximumFractionDigits: 1 })} days${runway.estimated ? ' (est.)' : ''}`;
  const flexText = `My PocketSpark progress: ${wallet.streak}-day streak · ${rank} · ${stage.name} · ${runwayText} of freedom runway · ${hideAmounts ? 'Vault amount kept private' : `${money(total)} saved in my Vault`}. Small choices, real momentum.`;

  async function copyFlex() {
    const success = await copyText(flexText);
    if (!success) { notify('Copying is unavailable in this browser. You can select the preview details instead.'); return; }
    setCopied(true);
    notify('Flex text copied. Your privacy choice was kept.');
    window.setTimeout(() => setCopied(false), 1800);
  }
  async function share() {
    try {
      await navigator.share({ title: 'My PocketSpark progress', text: flexText });
      notify('Progress shared. Nice momentum.');
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      notify('Sharing is unavailable here. Copy Flex Text instead.');
    }
  }

  return <Dialog open onOpenChange={open => { if (!open) close(); }}><DialogContent className="modal-content share-modal">
    <div className="modal-icon"><Share2 size={23} /></div>
    <DialogTitle className="font-display text-2xl">A little progress worth sharing.</DialogTitle>
    <DialogDescription>Your money story, with exactly as much detail as you choose.</DialogDescription>
    <div className="share-card">
      <div className="share-card-brand"><span>Pocket<span>Spark</span></span><span className="share-private"><ShieldCheck size={12} />Privacy-safe</span></div>
      <div className="share-stage"><VaultArt stage={stage.id} /><div><span>Current vault stage</span><strong>{stage.name}</strong><p>{hideAmounts ? 'Vault amount hidden' : `${money(total)} saved`}</p></div></div>
      <div className="share-stats">
        <div><Flame size={16} /><span>Streak</span><strong>{wallet.streak} days</strong></div>
        <div><Trophy size={16} /><span>Rank</span><strong>{rank}</strong></div>
        <div><Clock size={16} /><span>Freedom runway</span><strong>{runwayText}</strong></div>
        <div><LockKeyhole size={16} /><span>Vault saved</span><strong>{hideAmounts ? 'Private' : money(total)}</strong></div>
      </div>
    </div>
    <div className="privacy-toggle"><div>{hideAmounts ? <EyeOff size={17} /> : <Eye size={17} />}<div><strong>Hide exact amounts</strong><p>Share your habits without sharing your balance.</p></div></div><button type="button" role="switch" aria-checked={hideAmounts} aria-label="Hide exact amounts" className="privacy-switch" onClick={() => setHideAmounts(value => !value)}><span /></button></div>
    <div className="share-actions"><Button variant="outline" onClick={copyFlex}>{copied ? <Check /> : <Copy />}{copied ? 'Copied!' : 'Copy Flex Text'}</Button>{canShare && <Button variant="vault" onClick={share}><Share2 />Share progress</Button>}</div>
  </DialogContent></Dialog>;
}
