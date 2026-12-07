-- ============================================================================
-- Add an administrator to the allow-list
-- ============================================================================
-- 1. Create the account in Supabase Dashboard → Authentication → Users.
--    Use "Add user" with an email and a strong password. If email confirmation
--    is enabled, either confirm the email or use "Auto Confirm User".
-- 2. Find the account UUID:
--
--      select id, email, email_confirmed_at
--      from auth.users
--      where email = 'admin@example.com';
--
-- 3. Replace the placeholders below and run this file in the SQL editor.
-- ============================================================================

insert into public.admin_users (user_id, email)
values (
  '00000000-0000-0000-0000-000000000000', -- replace with auth.users.id
  'admin@example.com'                      -- replace with the same email
)
on conflict (user_id) do update
  set email = excluded.email;

-- Verify:
--   select * from public.admin_users;
