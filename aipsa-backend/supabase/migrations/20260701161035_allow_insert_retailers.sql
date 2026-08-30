-- ============================================
-- Phase 5
-- Migration 004
-- Allow authenticated users to INSERT
-- ============================================

-- Retailers

create policy "Authenticated users can insert retailers"

on retailers

for insert

to authenticated

with check (true);

-- Retailer Categories

create policy "Authenticated users can insert retailer categories"

on retailer_categories

for insert

to authenticated

with check (true);