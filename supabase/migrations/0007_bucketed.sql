-- 0007_bucketed.sql : per-endpoint check counts grouped into N-minute buckets.
-- One row per endpoint (buckets as a jsonb array), so the API row limit
-- is never hit no matter how many bars are shown.
-- security invoker => RLS applies, each user only sees their own data.

create or replace function public.endpoints_bucketed_results(
  p_since          timestamptz,
  p_bucket_minutes integer
)
returns table (
  endpoint_id uuid,
  buckets     jsonb
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    b.endpoint_id,
    jsonb_agg(
      jsonb_build_object('t', b.bucket, 'c', b.checks, 'f', b.failures)
      order by b.bucket
    )
  from (
    select
      r.endpoint_id,
      -- buckets are aligned to the unix epoch, the app computes the same grid
      date_bin(
        make_interval(mins => greatest(p_bucket_minutes, 1)),
        r.checked_at,
        timestamptz '1970-01-01 00:00:00+00'
      ) as bucket,
      count(*)                         as checks,
      count(*) filter (where not r.ok) as failures
    from public.check_results r
    where r.checked_at >= p_since
    group by r.endpoint_id, 2
  ) b
  group by b.endpoint_id;
$$;

revoke execute on function public.endpoints_bucketed_results(timestamptz, integer) from public, anon;
grant  execute on function public.endpoints_bucketed_results(timestamptz, integer) to authenticated, service_role;
