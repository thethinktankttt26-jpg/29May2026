create table if not exists public.watch_deal_condition_state (
    watch_id uuid primary key
        references public.watches(id)
        on delete cascade,

    deal_active boolean not null default false,

    updated_at timestamptz not null default now()
);

create or replace function public.transition_watch_deal_condition(
    p_watch_id uuid,
    p_deal_active boolean
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
    previous_deal_active boolean;
begin

    /*
     * Serialize transitions for this watch.
     * This prevents two concurrent monitoring runs
     * from both observing RESET and both producing
     * a new DEAL transition.
     */
    perform pg_advisory_xact_lock(
        hashtextextended(p_watch_id::text, 0)
    );

    select deal_active
    into previous_deal_active
    from public.watch_deal_condition_state
    where watch_id = p_watch_id;

    if not found then

        insert into public.watch_deal_condition_state (
            watch_id,
            deal_active,
            updated_at
        )
        values (
            p_watch_id,
            p_deal_active,
            now()
        );

        return p_deal_active;
    end if;

    update public.watch_deal_condition_state
    set
        deal_active = p_deal_active,
        updated_at = now()
    where watch_id = p_watch_id;

    return (
        previous_deal_active = false
        and p_deal_active = true
    );
end;
$$;
