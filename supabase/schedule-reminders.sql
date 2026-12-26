-- Optional activation after deploying event-reminders and testing on a staging device.
-- Enable Supabase Cron, pg_net and Vault. Add the three secrets described in README.
-- This job sends real notifications to opted-in devices. Run only for the intended project.
do $$
begin
  if (select count(distinct name) from vault.decrypted_secrets
      where name in ('mmg_function_url','mmg_anon_jwt','mmg_job_secret')
      and length(trim(decrypted_secret))>0) <> 3 then
    raise exception 'Set the three reminder secrets in Supabase Vault first.';
  end if;
end $$;

-- Every five minutes from 09:30 to 12:25 IST. Up to 40 devices per batch.
select cron.schedule('mmg-tomorrow-events','*/5 4-6 * * *',$job$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name='mmg_function_url'),
    headers := jsonb_build_object(
      'Content-Type','application/json',
      'Authorization','Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name='mmg_anon_jwt'),
      'x-job-secret',(select decrypted_secret from vault.decrypted_secrets where name='mmg_job_secret')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 55000
  );
$job$);
