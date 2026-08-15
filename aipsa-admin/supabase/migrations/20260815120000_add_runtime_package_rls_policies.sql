create policy "Allow authenticated insert"
on public.runtime_packages
for insert
to authenticated
with check (true);

create policy "Allow authenticated select"
on public.runtime_packages
for select
to authenticated
using (true);
