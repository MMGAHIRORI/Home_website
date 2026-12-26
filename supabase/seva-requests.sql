-- Phase 5. Requires the role helpers in schema.sql.
begin;
create table if not exists public.seva_requests (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null unique,
  category text not null check (category in ('puja','rudrabhishek','bhandara','volunteer')),
  interest text not null check (length(interest) between 1 and 60),
  name text not null check (length(trim(name)) between 2 and 100),
  phone text not null check (phone ~ '^[6-9][0-9]{9}$'),
  language text not null check (language in ('hi','en')),
  preferred_day date not null,
  preferred_period text not null check (preferred_period in ('flexible','morning','afternoon','evening')),
  sankalp_name text check (length(sankalp_name) <= 150),
  gotra text check (length(gotra) <= 80),
  sankalp text check (length(sankalp) <= 400),
  details text not null default '' check (length(details) <= 600),
  consent_at timestamptz not null default now(),
  status text not null default 'pending' check (status in ('pending','scheduled','completed','declined','cancelled')),
  scheduled_at timestamptz,
  visitor_note text not null default '' check (length(visitor_note) <= 400),
  reviewed_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (category in ('puja','rudrabhishek') or (sankalp_name is null and gotra is null and sankalp is null)),
  check ((status in ('scheduled','completed')) = (scheduled_at is not null))
);
create index if not exists seva_schedule_idx on public.seva_requests (status,scheduled_at);
alter table public.seva_requests enable row level security;
revoke all on public.seva_requests from public, anon, authenticated;
grant select, update(status,scheduled_at,visitor_note) on public.seva_requests to authenticated;
grant select, insert on public.seva_requests to service_role;
drop policy if exists seva_read on public.seva_requests;
create policy seva_read on public.seva_requests for select to authenticated using (public.can_manage_all());
drop policy if exists seva_review on public.seva_requests;
create policy seva_review on public.seva_requests for update to authenticated
  using (public.can_manage_all()) with check (public.can_manage_all());

create or replace function public.guard_seva_review() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    if new.preferred_day < (now() at time zone 'Asia/Kolkata')::date then
      raise exception 'Choose today or a later date in India';
    end if;
    new.status := 'pending';
    new.scheduled_at := null;
    new.visitor_note := '';
    new.reviewed_by := null;
  else
    if old.status = 'completed' and (new.status <> old.status or new.scheduled_at is distinct from old.scheduled_at) then
      raise exception 'A completed service cannot be rescheduled';
    end if;
    if new.status = 'completed' and (old.status not in ('scheduled','completed') or new.scheduled_at is distinct from old.scheduled_at or old.scheduled_at > now()) then
      raise exception 'Complete only an existing scheduled service after its start';
    end if;
    if new.status = 'scheduled' and (new.scheduled_at is null or
       (new.scheduled_at is distinct from old.scheduled_at and new.scheduled_at <= now())) then
      raise exception 'Choose a future appointment in IST';
    end if;
    if new.status not in ('scheduled','completed') then new.scheduled_at := null; end if;
    new.reviewed_by := auth.uid();
  end if;
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists guard_seva_review on public.seva_requests;
create trigger guard_seva_review before insert or update on public.seva_requests
  for each row execute function public.guard_seva_review();
commit;
