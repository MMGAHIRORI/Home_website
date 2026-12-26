begin;
create table if not exists public.event_reminders (
  id uuid primary key default gen_random_uuid(),
  endpoint text unique not null check(length(endpoint)<=1800),
  auth text not null,
  p256dh text not null,
  lang text not null check(lang in ('hi','en')),
  subscribed_at timestamptz not null default now(),
  last_day date,
  claimed_until timestamptz
);
alter table public.event_reminders enable row level security;
revoke all on public.event_reminders from public,anon,authenticated;
grant select,insert,update,delete on public.event_reminders to service_role;

-- Lock a batch for five minutes to prevent concurrent jobs sending it twice.
create or replace function public.claim_event_reminders(target date)
returns setof public.event_reminders language sql set search_path='' as $$
  update public.event_reminders set claimed_until=now()+interval '5 minutes'
  where id in (
    select id from public.event_reminders
    where last_day is distinct from target
      and (claimed_until is null or claimed_until<now())
    order by claimed_until nulls first, id
    limit 40 for update skip locked
  ) returning *;
$$;
revoke all on function public.claim_event_reminders(date) from public,anon,authenticated;
grant execute on function public.claim_event_reminders(date) to service_role;
commit;
