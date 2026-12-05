revoke all on public.profiles,public.user_roles,public.expenses,public.vault_deposits,public.temptations from public,anon;
revoke all on public.profiles,public.user_roles from authenticated;
grant select on public.profiles,public.user_roles to authenticated;
grant select,insert,update,delete on public.expenses,public.vault_deposits,public.temptations to authenticated;
grant all on public.profiles,public.user_roles,public.expenses,public.vault_deposits,public.temptations to service_role;