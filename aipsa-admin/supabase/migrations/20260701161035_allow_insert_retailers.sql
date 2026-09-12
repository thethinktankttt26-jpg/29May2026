-- ============================================
-- Phase 5
-- Allow authenticated users to insert retailers
-- ============================================

create policy "Authenticated users can insert retailers"

on retailers

for insert

to authenticated

with check (true);