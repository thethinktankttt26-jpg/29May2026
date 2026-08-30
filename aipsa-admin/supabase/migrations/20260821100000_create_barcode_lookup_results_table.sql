create table if not exists barcode_lookup_results (

    barcode text primary key,

    status text not null,

    retailer_id text,

    retailer_name text,

    category text,

    product text,

    product_url text,

    created_at timestamptz not null default now(),

    updated_at timestamptz not null default now()

);