-- Phase 6. Run after the earlier migrations in the same Supabase project.
begin;
create extension if not exists btree_gist with schema extensions;
set local search_path = public, extensions, pg_catalog;

create table if not exists public.devotees (
  id uuid primary key default gen_random_uuid(),
  name text not null check(length(trim(name)) between 2 and 100),
  phone text not null check(phone ~ '^[6-9][0-9]{9}$'),
  volunteer boolean not null default false,
  interest text not null default '' check(length(interest)<=160),
  active boolean not null default true,
  consent_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid not null default auth.uid()
);
create unique index if not exists devotees_person on public.devotees(phone,lower(trim(name)));

create table if not exists public.volunteer_duties (
  id uuid primary key default gen_random_uuid(),
  volunteer_id uuid not null references public.devotees(id) on delete restrict,
  duty text not null check(length(trim(duty)) between 2 and 120),
  location text not null check(length(trim(location)) between 2 and 160),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'assigned' check(status in ('assigned','completed','cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid not null default auth.uid(),
  check(ends_at > starts_at),
  constraint volunteer_available exclude using gist (
    volunteer_id with =, tstzrange(starts_at,ends_at,'[)') with &&
  ) where (status <> 'cancelled')
);
create index if not exists duties_by_start on public.volunteer_duties(starts_at);
create table if not exists public.admin_activity (
  id bigint generated always as identity primary key,
  occurred_at timestamptz not null default clock_timestamp(),
  actor uuid,
  entity text not null,
  record_id text not null,
  action text not null,
  previous_status text,
  next_status text
);
create index if not exists admin_activity_by_time on public.admin_activity(occurred_at desc);

alter table public.devotees enable row level security;
alter table public.volunteer_duties enable row level security;
alter table public.admin_activity enable row level security;
revoke all on public.devotees, public.volunteer_duties, public.admin_activity from public, anon, authenticated;
grant select on public.devotees, public.volunteer_duties, public.admin_activity to authenticated;
grant insert(name,phone,volunteer,interest,active),update(name,phone,volunteer,interest,active)
  on public.devotees to authenticated;
grant insert(volunteer_id,duty,location,starts_at,ends_at,status),update(volunteer_id,duty,location,starts_at,ends_at,status)
  on public.volunteer_duties to authenticated;

drop policy if exists manage_directory on public.devotees;
create policy manage_directory on public.devotees for all to authenticated
  using(public.can_manage_all()) with check(public.can_manage_all());
drop policy if exists manage_duties on public.volunteer_duties;
create policy manage_duties on public.volunteer_duties for all to authenticated
  using(public.can_manage_all()) with check(public.can_manage_all());
drop policy if exists read_activity on public.admin_activity;
create policy read_activity on public.admin_activity for select to authenticated using(public.can_manage_all());

create or replace function public.check_ashram_assignment() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_table_name = 'devotees' then
    if (not new.active or not new.volunteer) and exists(
      select 1 from public.volunteer_duties where volunteer_id=new.id and status='assigned'
    ) then raise exception 'Complete or cancel outstanding duties first.'; end if;
    if new.phone is distinct from old.phone or new.volunteer is distinct from old.volunteer
        or (new.active and not old.active) then new.consent_at := now(); end if;
  else
    if tg_op = 'UPDATE' and old.status <> 'assigned' then
      raise exception 'Closed duties cannot be edited.';
    end if;
    if new.status <> 'cancelled' then
      perform 1 from public.devotees where id=new.volunteer_id and active and volunteer for update;
      if not found then raise exception 'Choose an active volunteer.'; end if;
    end if;
    if new.status='completed' and new.starts_at > now() then
      raise exception 'This duty has not started yet.';
    end if;
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists validate_volunteer on public.devotees;
create trigger validate_volunteer before update on public.devotees
  for each row execute function public.check_ashram_assignment();
drop trigger if exists validate_duty on public.volunteer_duties;
create trigger validate_duty before insert or update on public.volunteer_duties
  for each row execute function public.check_ashram_assignment();

-- Record administrative writes only. Do not copy request bodies, contact details
-- or receipt lookup credentials into the log.
create or replace function public.record_ashram_activity() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  before_row jsonb;
  after_row jsonb;
begin
  if auth.uid() is null or not public.is_admin() then return null; end if;
  if tg_op <> 'INSERT' then before_row := to_jsonb(old); end if;
  if tg_op <> 'DELETE' then after_row := to_jsonb(new); end if;
  insert into public.admin_activity(actor,entity,record_id,action,previous_status,next_status)
    values(auth.uid(),tg_table_name,coalesce(after_row->>'id',before_row->>'id',after_row->>'user_id',before_row->>'user_id',''),
      tg_op,coalesce(before_row->>'status',before_row->>'role',before_row->>'active',before_row->>'published'),
      coalesce(after_row->>'status',after_row->>'role',after_row->>'active',after_row->>'published'));
  return null;
end $$;
revoke all on function public.record_ashram_activity() from public, anon, authenticated;
do $$
declare t text;
begin
  foreach t in array array['admin_users','devotees','volunteer_duties','events','news','gallery_items',
    'site_settings','contact_messages','homepage_content','mahant_profiles','temples','donations',
    'donation_inquiries','about_content','live_streams','daily_darshan','aarti_schedule',
    'event_registrations','seva_requests'] loop
    execute format('drop trigger if exists log_admin_write on public.%I', t);
    execute format('create trigger log_admin_write after insert or update or delete on public.%I
      for each row execute function public.record_ashram_activity()',t);
  end loop;
end $$;
commit;
