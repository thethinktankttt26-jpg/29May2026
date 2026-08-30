-- AIPSA
-- Fix runtime package retailer relationship
-- retailer_id must reference retailers.id

alter table public.runtime_packages
alter column retailer_id type uuid
using retailer_id::uuid;

alter table public.runtime_packages
add constraint runtime_packages_retailer_id_fkey
foreign key (retailer_id)
references public.retailers(id)
on delete cascade;
