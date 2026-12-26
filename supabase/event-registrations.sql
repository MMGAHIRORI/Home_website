-- Phase 4. Run after schema.sql. Registration is opt-in for each event.
begin;
alter table public.events add column if not exists registration_open boolean not null default false;

create table if not exists public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete restrict,
  event_day date not null,
  programme text not null,
  name text not null check (char_length(trim(name)) between 2 and 100),
  phone text not null check (phone ~ '^[6-9][0-9]{9}$'),
  guests integer not null check (guests between 1 and 10),
  language text not null check (language in ('hi','en')),
  status text not null default 'pending' check (status in ('pending','confirmed','cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(event_id,event_day,phone)
);
alter table public.event_registrations enable row level security;
revoke all on public.event_registrations from public, anon, authenticated;
grant select, update(status) on public.event_registrations to authenticated;
grant insert, select on public.event_registrations to service_role;
drop policy if exists review_registrations on public.event_registrations;
create policy review_registrations on public.event_registrations for select to authenticated using (public.can_manage_all());
drop policy if exists update_registrations on public.event_registrations;
create policy update_registrations on public.event_registrations for update to authenticated
  using (public.can_manage_all()) with check (public.can_manage_all());

create or replace function public.check_programme_date() returns trigger
language plpgsql security definer set search_path = '' as $$
declare item public.events%rowtype;
begin
  if tg_op = 'INSERT' or new.status = 'confirmed' then
    select * into item from public.events where id = new.event_id for share;
    if not found or not item.published or item.status <> 'upcoming'
      or item.date_iso is distinct from new.event_day
      or item.date_iso < (now() at time zone 'Asia/Kolkata')::date
      or (tg_op = 'INSERT' and not item.registration_open) then
      raise exception 'Programme unavailable' using errcode = 'P0001';
    end if;
    if tg_op = 'INSERT' then
      new.programme := item.title_en || ' / ' || item.title_hi;
      new.status := 'pending';
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;
revoke all on function public.check_programme_date() from public;
drop trigger if exists check_programme_date on public.event_registrations;
create trigger check_programme_date before insert or update on public.event_registrations
  for each row execute function public.check_programme_date();
commit;
