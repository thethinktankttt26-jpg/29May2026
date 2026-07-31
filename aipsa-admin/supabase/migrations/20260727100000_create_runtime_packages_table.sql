create table public.runtime_packages (

    id uuid primary key
        default gen_random_uuid(),

    retailer_id text not null,

    runtime_version text not null,

    runtime_package jsonb not null,

    status text not null,

    published_at timestamptz not null,

    archived_at timestamptz

);

create index idx_runtime_packages_retailer
on public.runtime_packages(retailer_id);

create index idx_runtime_packages_version
on public.runtime_packages(
    retailer_id,
    runtime_version
);