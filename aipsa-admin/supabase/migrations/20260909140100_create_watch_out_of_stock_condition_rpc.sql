create or replace function public.transition_watch_out_of_stock_condition(
    p_watch_id uuid,
    p_out_of_stock_active boolean
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
    previous_out_of_stock_active boolean;
begin

    /*
     * Serialize transitions for this watch.
     * This uses the same lock as the existing DEAL transition
     * so concurrent monitoring runs cannot both produce
     * a new OUT_OF_STOCK transition.
     */
    perform pg_advisory_xact_lock(
        hashtextextended(p_watch_id::text, 0)
    );

    select out_of_stock_active
    into previous_out_of_stock_active
    from public.watch_deal_condition_state
    where watch_id = p_watch_id;

    if not found then

        insert into public.watch_deal_condition_state (
            watch_id,
            deal_active,
            out_of_stock_active,
            updated_at
        )
        values (
            p_watch_id,
            false,
            p_out_of_stock_active,
            now()
        );

        return p_out_of_stock_active;
    end if;

    update public.watch_deal_condition_state
    set
        out_of_stock_active = p_out_of_stock_active,
        updated_at = now()
    where watch_id = p_watch_id;

    return (
        previous_out_of_stock_active = false
        and p_out_of_stock_active = true
    );
end;
$$;
