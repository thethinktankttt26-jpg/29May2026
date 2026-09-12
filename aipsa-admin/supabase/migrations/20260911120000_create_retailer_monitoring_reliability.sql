create table if not exists public.retailer_monitoring_reliability (

    retailer_id uuid primary key
        references public.retailers(id)
        on delete cascade,

    active_group integer not null default 1,

    consecutive_failures integer not null default 0,

    last_failure_at timestamptz,

    last_failure_reason text,

    updated_at timestamptz not null default now(),

    constraint retailer_monitoring_reliability_group_check
        check (active_group in (1, 2)),

    constraint retailer_monitoring_reliability_failures_check
        check (consecutive_failures >= 0)
);

create index if not exists idx_retailer_monitoring_reliability_group
on public.retailer_monitoring_reliability(active_group);

alter table public.retailer_monitoring_reliability
enable row level security;
