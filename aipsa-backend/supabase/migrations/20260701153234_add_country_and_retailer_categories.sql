-- =====================================================
-- AIPSA
-- Phase 5
-- Migration 002
-- Add Country + Retailer Categories
-- =====================================================

-- =====================================================
-- Add Country to Retailers
-- =====================================================

alter table retailers

add column country text not null
default 'United Kingdom';

-- =====================================================
-- Retailer Categories
-- =====================================================

create table retailer_categories (

    id uuid
        primary key
        default gen_random_uuid(),

    retailer_id uuid
        not null
        references retailers(id)
        on delete cascade,

    category text
        not null,

    created_at timestamptz
        not null
        default now()

);

-- =====================================================
-- Indexes
-- =====================================================

create index idx_retailer_categories_retailer
on retailer_categories(retailer_id);

create index idx_retailer_categories_category
on retailer_categories(category);

-- =====================================================
-- Row Level Security
-- =====================================================

alter table retailer_categories
enable row level security;

create policy "Authenticated users can read retailer categories"

on retailer_categories

for select

to authenticated

using (true);

-- =====================================================
-- Comments
-- =====================================================

comment on table retailer_categories is
'Maps retailers to one or more supported AIPSA categories.';