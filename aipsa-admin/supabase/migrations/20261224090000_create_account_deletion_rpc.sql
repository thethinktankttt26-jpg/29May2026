
create or replace function public.delete_user_account_data(
    p_user_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    deleted_push_tokens integer := 0;
    deleted_watches integer := 0;
    deleted_products integer := 0;
    deleted_notifications integer := 0;
    deleted_watchlist integer := 0;
begin
    if p_user_id is null then
        raise exception 'User ID is required';
    end if;

    delete from public.push_device_tokens
    where user_id = p_user_id::text;

    get diagnostics deleted_push_tokens = row_count;

    delete from public.watches
    where user_id = p_user_id::text;

    get diagnostics deleted_watches = row_count;

    delete from public.products
    where user_id = p_user_id;

    get diagnostics deleted_products = row_count;

    delete from public.notifications
    where user_id = p_user_id;

    get diagnostics deleted_notifications = row_count;

    delete from public.watchlist
    where user_id = p_user_id;

    get diagnostics deleted_watchlist = row_count;

    return jsonb_build_object(
        'push_device_tokens', deleted_push_tokens,
        'watches', deleted_watches,
        'products', deleted_products,
        'notifications', deleted_notifications,
        'watchlist', deleted_watchlist
    );
end;
$$;

revoke all on function public.delete_user_account_data(uuid)
from public, anon, authenticated;

grant execute on function public.delete_user_account_data(uuid)
to service_role;
