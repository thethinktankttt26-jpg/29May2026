alter table public.watch_deal_condition_state
add column if not exists out_of_stock_active boolean not null default false;
