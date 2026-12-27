-- Real numbers for the admin dashboard. Only admins may read them.
create or replace function public.admin_stats()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.admin_has_access() then
    raise exception 'admin access required' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'total_users', (select count(*) from public.profiles),
    'active_24h', (select count(distinct user_id) from public.user_progressions
                   where last_active_at > now() - interval '24 hours'),
    'modules_completed', (select count(*) from public.node_progress where completed_at is not null),
    'paid_subscriptions', (select count(*) from public.user_subscriptions
                           where status in ('active', 'trialing') and tier <> 'free')
  );
end;
$$;

revoke all on function public.admin_stats() from public, anon;
grant execute on function public.admin_stats() to authenticated, service_role;
