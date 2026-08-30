-- ============================================
-- Phase 5
-- Migration 005
-- Development INSERT Policies
-- ============================================

------------------------------------------------
-- Retailers
------------------------------------------------

drop policy if exists
"Authenticated users can insert retailers"
on retailers;

create policy
"Development - Public can insert retailers"

on retailers

for insert

to public

with check (true);

------------------------------------------------
-- Retailer Categories
------------------------------------------------

drop policy if exists
"Authenticated users can insert retailer categories"
on retailer_categories;

create policy
"Development - Public can insert retailer categories"

on retailer_categories

for insert

to public

with check (true);