create or replace function public.record_retailer_monitoring_failure(
    p_retailer_id uuid,
    p_failure_reason text
)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
    current_failures integer;
    next_failures integer;
begin

    perform pg_advisory_xact_lock(
        hashtextextended(p_retailer_id::text, 0)
    );

    select consecutive_failures
    into current_failures
    from public.retailer_monitoring_reliability
    where retailer_id = p_retailer_id;

    if not found then

        next_failures := 1;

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
            next_failures,
            now(),
            p_failure_reason,
            now()
        );

        return next_failures;
    end if;

    next_failures := current_failures + 1;

    update public.retailer_monitoring_reliability
    set
        active_group =
            case
                when next_failures >= 3 then 2
                else active_group
            end,
        consecutive_failures = next_failures,
        last_failure_at = now(),
        last_failure_reason = p_failure_reason,
        updated_at = now()
    where retailer_id = p_retailer_id;

    return next_failures;
end;
$$;
