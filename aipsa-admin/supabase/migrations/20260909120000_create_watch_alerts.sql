create table if not exists public.watch_alerts (

    id uuid primary key default gen_random_uuid(),

    user_id text not null,

    watch_id uuid not null
        references public.watches(id)
        on delete cascade,

    product_identity_id uuid not null
        references public.product_identities(id)
        on delete cascade,

    alert_type text not null,

    old_price numeric(10,2),

    new_price numeric(10,2) not null,

    target_price text,

    currency text not null,

    selected_size text,

    product_url text not null,

    created_at timestamptz not null default now(),

    read_at timestamptz

);

create index if not exists idx_watch_alerts_user_created
on public.watch_alerts(
    user_id,
    created_at desc
);

create index if not exists idx_watch_alerts_watch
on public.watch_alerts(watch_id);
