create table if not exists public.fast_line_state (
    product_identity_id uuid primary key
        references public.product_identities(id)
        on delete cascade,

    signal_type text not null
        check (signal_type in ('ETAG', 'LAST_MODIFIED')),

    signal text not null,

    checked_at timestamptz not null default now()
);