create table if not exists product_identities (

    id uuid primary key,

    retailer_id text not null,

    fingerprint text not null,

    product_name text not null,

    brand text,

    colour text,

    gender text,

    category text,

    created_at timestamptz not null,

    updated_at timestamptz not null

);

create unique index if not exists
idx_product_identity_retailer_fingerprint
on product_identities (
    retailer_id,
    fingerprint
);create table if not exists watches (

    id uuid primary key,

    user_id text not null,

    product_identity_id uuid not null,

    selected_size text,

    selected_colour text,

    target_price text,

    created_at timestamptz not null,

    constraint fk_watch_product_identity
        foreign key (product_identity_id)
        references product_identities(id)
        on delete cascade

);

create unique index if not exists
idx_watch_user_product
on watches (
    user_id,
    product_identity_id
);