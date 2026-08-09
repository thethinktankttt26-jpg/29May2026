create table retailer_category_knowledge (

    id uuid primary key default gen_random_uuid(),

    retailer_id uuid not null
        references retailers(id)
        on delete cascade,

    canonical_category text not null,

    representative_url text not null,

    discovered_category text,

    status text not null
        default 'ACTIVE',

    confidence numeric(5,2),

    ai_summary text,

    last_verified_at timestamptz,

    created_at timestamptz
        default now(),

    updated_at timestamptz
        default now()

);

create index
idx_retailer_category_knowledge_retailer
on retailer_category_knowledge(retailer_id);

create unique index
idx_retailer_category_unique
on retailer_category_knowledge(
    retailer_id,
    canonical_category
);