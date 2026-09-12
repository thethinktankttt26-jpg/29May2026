create policy "Users can read their own watch alerts"
on public.watch_alerts
for select
to authenticated
using (
    user_id = auth.uid()::text
);
