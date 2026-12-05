import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import type { Json } from '@/integrations/supabase/types';

export const loadAccount = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
 const { data, error } = await context.supabase.from('profiles').select('id,wallet_snapshot,revision,trial_start_date,is_pro').eq('id', context.userId).single();
 if (error) throw new Error(error.message); return data;
});
export const saveAccount = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ ownerId: z.uuid().optional(), wallet: z.record(z.string(), z.unknown()), revision: z.number().int().nonnegative() })).handler(async ({ data, context }) => {
 if (data.ownerId && data.ownerId !== context.userId) throw new Error('Account changed. Reconnect to back up this wallet.');
 const result = await context.supabase.rpc('sync_wallet', { w: data.wallet as Json, expected_revision: data.revision });
 if (result.error) throw new Error(result.error.message); return result.data;
});
export const founderAccess = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
 const result = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
 if(result.error) throw new Error(result.error.message); return result.data;
});
const crmRow = z.object({ id:z.string(),email:z.string().nullable(),created_at:z.string(),trial_start_date:z.string(),is_pro:z.boolean(),streak:z.number(),last_active_at:z.string().nullable(),vault_total:z.number(),currency:z.string(),referral_days:z.number() });
export type CrmRow = z.infer<typeof crmRow>;
export const loadCrm = createServerFn({ method:'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
 const result = await context.supabase.rpc('founder_crm'); if(result.error) throw new Error(result.error.message); return z.array(crmRow).parse(result.data);
});
export const updateCrm = createServerFn({ method:'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id:z.uuid(),action:z.enum(['gift','pro']) })).handler(async ({ data,context }) => {
 const result = await context.supabase.rpc('founder_update',{ target:data.id,action:data.action }); if(result.error) throw new Error(result.error.message);
});
