create table if not exists public.product_snapshots (
    id uuid primary key default gen_random_uuid(),

    product_identity_id uuid not null
        references public.product_identities(id)
        on delete cascade,

    price numeric(10,2),

    currency text,

    in_stock boolean not null,

    available_sizes text[] not null default '{}',

    unavailable boolean not null default false,

    captured_at timestamptz not null,

    created_at timestamptz not null default now()
);

create index if not exists idx_product_snapshots_product_identity
on public.product_snapshots(product_identity_id);

create index if not exists idx_product_snapshots_captured_at
on public.product_snapshots(captured_at desc);

create index if not exists idx_product_snapshots_latest
on public.product_snapshots(
    product_identity_id,
    captured_at desc
);