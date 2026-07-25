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
);