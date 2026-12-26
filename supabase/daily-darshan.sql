-- Phase 3. Apply after schema.sql and visitor-and-donation-upgrade.sql.
begin;
create table if not exists public.daily_darshan (
  id uuid primary key default gen_random_uuid(),
  day date not null,
  session text not null check (session in ('morning','evening')),
  src text not null check (src ~ '^(/images/|https://)'),
  caption_hi text not null default '',
  caption_en text not null default '',
  published boolean not null default false,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(day, session)
);

create table if not exists public.aarti_schedule (
  id uuid primary key default gen_random_uuid(),
  day date unique,
  weekday text not null default 'date' check (weekday in ('date','0','1','2','3','4','5','6')),
  morning text not null default '' check (morning = '' or morning ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  evening text not null default '' check (evening = '' or evening ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  cancelled boolean not null default false,
  note_hi text not null default '',
  note_en text not null default '',
  published boolean not null default false,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((weekday = 'date') = (day is not null)),
  check (case when cancelled then morning = '' and evening = ''
    else morning <> '' or evening <> '' end),
  check (morning = '' or evening = '' or morning < evening)
);
create unique index if not exists aarti_one_per_weekday on public.aarti_schedule(weekday) where day is null;

do $$
declare t text;
begin
  foreach t in array array['daily_darshan','aarti_schedule'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant insert, update, delete on public.%I to authenticated', t);
    execute format('drop policy if exists manage_daily on public.%I', t);
    execute format('create policy manage_daily on public.%I for all to authenticated
      using (public.is_admin() and (public.can_manage_all() or created_by = auth.uid()))
      with check (public.is_admin() and (public.can_manage_all() or created_by = auth.uid()))', t);
    execute format('drop trigger if exists update_timestamp on public.%I', t);
    execute format('create trigger update_timestamp before update on public.%I
      for each row execute function public.set_updated_at()', t);
  end loop;
end $$;
drop policy if exists public_darshan on public.daily_darshan;
create policy public_darshan on public.daily_darshan for select to anon, authenticated
  using (published and day <= (now() at time zone 'Asia/Kolkata')::date);
drop policy if exists public_schedule on public.aarti_schedule;
create policy public_schedule on public.aarti_schedule for select to anon, authenticated using (published);
commit;
