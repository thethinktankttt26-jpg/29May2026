create or replace function public.record_retailer_monitoring_success(
    p_retailer_id uuid
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin

    perform pg_advisory_xact_lock(
        hashtextextended(p_retailer_id::text, 0)
    );

    insert into public.retailer_monitoring_reliability (
        retailer_id,
        active_group,
        consecutive_failures,
        last_failure_at,
        last_failure_reason,
        updated_at
    )
    values (
        p_retailer_id,
        1,
        0,
        null,
        null,
        now()
    )
    on conflict (retailer_id)
    do update
    set
        active_group = 1,
        consecutive_failures = 0,
        updated_at = now();

end;
$$;
