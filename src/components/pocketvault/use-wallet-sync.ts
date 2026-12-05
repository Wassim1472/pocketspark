import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { loadAccount, saveAccount } from "@/lib/pocketvault/account.functions";
import { mergeGuest, reconcileWallet } from "@/lib/pocketvault/account-model";
import { initialWallet, readWallet, type Wallet } from "@/lib/pocketvault/model";
import { useAccount } from "./account-provider";

const key = "pocketvault:v1";
const accountKey = (id: string) => key + ":account:" + id;
const importKey = (id: string) => key + ":import:" + id;

// A claimed guest copy belongs to one account even if its first backup needs a retry.
function stageGuest(id: string, raw: string) {
  const guest = readWallet(raw);
  if (!guest.onboarded) return;
  const prior = localStorage.getItem(importKey(id));
  localStorage.setItem(
    importKey(id),
    prior ? JSON.stringify(mergeGuest(readWallet(prior), guest)) : raw,
  );
}
function readDevice(id: string | null) {
  const owner = localStorage.getItem(key + ":owner");
  const active = localStorage.getItem(key);
  const legacyGuest = localStorage.getItem(key + ":guest");
  if (owner) {
    if (active) localStorage.setItem(accountKey(owner), active);
    if (legacyGuest) stageGuest(owner, legacyGuest);
    localStorage.removeItem(key + ":guest");
    localStorage.removeItem(key);
    localStorage.removeItem(key + ":owner");
  } else if (legacyGuest) {
    if (!active) localStorage.setItem(key, legacyGuest);
    localStorage.removeItem(key + ":guest");
  }
  if (!id) return { local: readWallet(localStorage.getItem(key)), guest: null };
  const rawGuest = localStorage.getItem(key);
  if (rawGuest) {
    stageGuest(id, rawGuest);
    localStorage.removeItem(key);
  }
  const staged = localStorage.getItem(importKey(id));
  return {
    local: readWallet(localStorage.getItem(accountKey(id))),
    guest: staged ? readWallet(staged) : null,
  };
}

export function useWalletSync() {
  const { user, ready } = useAccount();
  const id = user?.id ?? null;
  const load = useServerFn(loadAccount),
    save = useServerFn(saveAccount);
  const [wallet, setWallet] = useState<Wallet>(initialWallet);
  const [loadedFor, setLoadedFor] = useState<string | null | undefined>(undefined);
  const [storageError, setStorageError] = useState(false);
  const [status, setStatus] = useState("");
  const [retry, setRetry] = useState(0);
  const [isPro, setIsPro] = useState(false);
  const latest = useRef(wallet),
    revision = useRef(0),
    acknowledged = useRef("");
  const connected = useRef(false);
  const loaded = ready && loadedFor === id;

  useEffect(() => {
    if (!ready) return;
    let active = true;
    connected.current = false;
    setLoadedFor(undefined);
    setIsPro(false);
    setStatus(id ? "Connecting…" : "");
    async function hydrate() {
      let local = initialWallet();
      let guest: Wallet | null = null;
      let cachedRevision = -1,
        lastBackup: string | null = null;
      try {
        ({ local, guest } = readDevice(id));
        if (id) {
          cachedRevision = Number(localStorage.getItem(key + ":revision:" + id) ?? -1);
          lastBackup = localStorage.getItem(key + ":synced:" + id);
        }
      } catch {
        setStorageError(true);
      }
      let serverTrial: string | null = null;
      if (id) {
        try {
          const remote = await load();
          if (!active) return;
          if (remote.id && remote.id !== id)
            throw new Error("Account changed. Reconnect your wallet.");
          revision.current = remote.revision;
          if (remote.wallet_snapshot) {
            const cloud = readWallet(JSON.stringify(remote.wallet_snapshot));
            const pending = JSON.stringify(local) !== lastBackup;
            local =
              cachedRevision < 0 && local.onboarded && pending
                ? mergeGuest(cloud, local)
                : reconcileWallet(cloud, local, false, cachedRevision, remote.revision, pending);
          }
          if (remote.revision) serverTrial = remote.trial_start_date;
          setIsPro(remote.is_pro);
          connected.current = true;
          acknowledged.current = "";
          setStatus("Syncing…");
        } catch (error) {
          if (!active) return;
          setStatus(
            "Backup paused: " + (error instanceof Error ? error.message : "connection unavailable"),
          );
        }
      }
      if (guest) local = local.onboarded ? mergeGuest(local, guest) : guest;
      if (serverTrial) local = { ...local, trialStartDate: serverTrial };
      if (active) {
        latest.current = local;
        setWallet(local);
        setLoadedFor(id);
      }
    }
    void hydrate();
    return () => {
      active = false;
      connected.current = false;
    };
  }, [ready, id, load, retry]);

  useEffect(() => {
    if (!loaded) return;
    latest.current = wallet;
    try {
      localStorage.setItem(id ? accountKey(id) : key, JSON.stringify(wallet));
    } catch {
      setStorageError(true);
    }
  }, [wallet, loaded, id]);

  useEffect(() => {
    if (!loaded || !id || !connected.current) return;
    let active = true,
      busy = false,
      refreshed = Date.now();
    const timer = window.setInterval(async () => {
      if (busy || !connected.current) return;
      const payload = JSON.stringify(latest.current);
      const refreshing = payload === acknowledged.current;
      if (refreshing && Date.now() - refreshed < 15000) return;
      busy = true;
      try {
        if (refreshing) {
          refreshed = Date.now();
          const remote = await load();
          if (!active || JSON.stringify(latest.current) !== payload) return;
          if (remote.id && remote.id !== id)
            throw new Error("Account changed. Reconnect your wallet.");
          setIsPro(remote.is_pro);
          if (remote.wallet_snapshot && remote.revision !== revision.current) {
            revision.current = remote.revision;
            const next = {
              ...readWallet(JSON.stringify(remote.wallet_snapshot)),
              trialStartDate: remote.trial_start_date,
            };
            acknowledged.current = JSON.stringify(next);
            latest.current = next;
            setWallet(next);
            localStorage.setItem(key + ":revision:" + id, String(remote.revision));
            localStorage.setItem(key + ":synced:" + id, acknowledged.current);
          } else if (latest.current.trialStartDate !== remote.trial_start_date) {
            setWallet((s) => ({ ...s, trialStartDate: remote.trial_start_date }));
          }
        } else {
          setStatus("Syncing…");
          const rev = await save({
            data: {
              ownerId: id,
              wallet: JSON.parse(payload) as Record<string, unknown>,
              revision: revision.current,
            },
          });
          if (!active) return;
          revision.current = rev;
          acknowledged.current = payload;
          localStorage.setItem(key + ":revision:" + id, String(rev));
          localStorage.setItem(key + ":synced:" + id, payload);
          localStorage.removeItem(importKey(id));
          setStatus("Vault backed up");
        }
      } catch (error) {
        if (!active) return;
        setStatus(
          "Backup paused: " + (error instanceof Error ? error.message : "connection unavailable"),
        );
        if (!refreshing) connected.current = false;
      } finally {
        busy = false;
      }
    }, 1200);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [loaded, id, save, load]);
  return {
    wallet,
    setWallet,
    loaded,
    storageError,
    status,
    isPro,
    reconnect: () => setRetry((n) => n + 1),
  };
}
