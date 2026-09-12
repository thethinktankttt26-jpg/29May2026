create table if not exists watches (

    id uuid primary key,

    user_id text not null,

    product_identity_id uuid not null,

    selected_size text,

    selected_colour text,

    target_price text,

    active boolean not null default true,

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