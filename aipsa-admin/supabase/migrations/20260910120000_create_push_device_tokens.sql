create table if not exists public.push_device_tokens (

    id uuid primary key default gen_random_uuid(),

    user_id text not null,

    expo_push_token text not null,

    platform text not null,

    created_at timestamptz not null default now(),

    updated_at timestamptz not null default now(),

    constraint uq_push_device_tokens_token
        unique (expo_push_token)

);

create index if not exists idx_push_device_tokens_user
on public.push_device_tokens(user_id);

alter table public.push_device_tokens enable row level security;

create policy "Users can manage their own push device tokens"
on public.push_device_tokens
for all
to authenticated
using (
    user_id = auth.uid()::text
)
with check (
    user_id = auth.uid()::text
);
