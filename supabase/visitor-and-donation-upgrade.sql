-- Run once after schema.sql, before deploying the website update.
begin;

alter table public.site_settings
  add column if not exists darshan_hi text,
  add column if not exists darshan_en text,
  add column if not exists aarti_hi text,
  add column if not exists aarti_en text,
  add column if not exists map_pin text;

alter table public.donation_inquiries
  add column if not exists amount integer check (amount between 1 and 100000000),
  add column if not exists payment_method text check (payment_method in ('upi','bank')),
  add column if not exists utr text,
  add column if not exists receipt_number text unique,
  add column if not exists verified_at timestamptz,
  add column if not exists verified_by uuid,
  drop constraint if exists donation_inquiries_status_check;

alter table public.donation_inquiries add constraint donation_inquiries_status_check
  check (status in ('new','read','archived','verified','rejected'));

-- Duplicate submissions are harmless. Only one claim per transfer can be verified.
create unique index if not exists donation_submission on public.donation_inquiries (utr, lower(email));
create unique index if not exists donation_verified_transfer on public.donation_inquiries (utr)
  where status = 'verified';

create or replace function public.review_donation() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    new.status := 'new';
  else
    if old.status = 'verified' then
      raise exception 'Verified donations cannot be edited';
    end if;
    if (new.amount,new.utr,new.payment_method,new.email,new.name,new.purpose,new.phone,new.id)
       is distinct from (old.amount,old.utr,old.payment_method,old.email,old.name,old.purpose,old.phone,old.id) then
      raise exception 'Payment details cannot be edited';
    end if;
  end if;

  new.receipt_number := null;
  new.verified_at := null;
  new.verified_by := null;
  if new.status = 'verified' then
    if auth.uid() is null or public.can_manage_all() is not true or new.amount is null
       or new.payment_method is null or new.utr is null or new.utr !~ '^[A-Z0-9]{8,35}$' then
      raise exception 'An administrator and complete payment details are required';
    end if;
    new.verified_at := now();
    new.verified_by := auth.uid();
    new.receipt_number := 'MMG-' || upper(replace(new.id::text,'-',''));
  end if;
  return new;
end;
$$;

drop trigger if exists review_donation on public.donation_inquiries;
create trigger review_donation before insert or update on public.donation_inquiries
  for each row execute function public.review_donation();
commit;
