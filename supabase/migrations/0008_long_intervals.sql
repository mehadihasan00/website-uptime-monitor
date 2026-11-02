-- 0008_long_intervals.sql : allow check intervals from 1 minute up to 30 days
-- (was 1440 minutes = 1 day).

alter table public.endpoints
  drop constraint if exists endpoints_interval_minutes_check;

alter table public.endpoints
  add constraint endpoints_interval_minutes_check
  check (interval_minutes between 1 and 43200);
