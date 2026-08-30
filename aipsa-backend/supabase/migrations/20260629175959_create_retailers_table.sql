-- =====================================================
-- AIPSA
-- Phase 5
-- Migration 001
-- Create Retailers Table
-- =====================================================

create extension if not exists "pgcrypto";

-- =====================================================
-- Retailer Status
-- =====================================================

create type retailer_status as enum (

    'NEW',

    'DISCOVERING',

    'SAMPLING',

    'GENERATING',

    'VALIDATING',

    'APPROVED',

    'REJECTED',

    'ARCHIVED'

);

-- =====================================================
-- Retailers
-- =====================================================

create table retailers (

    id uuid
        primary key
        default gen_random_uuid(),

    retailer_name text
        not null,

    base_url text
        not null
        unique,

    status retailer_status
        not null
        default 'NEW',

    is_active boolean
        not null
        default false,

    created_at timestamptz
        not null
        default now(),

    updated_at timestamptz
        not null
        default now()

);

-- =====================================================
-- Indexes
-- =====================================================

create index idx_retailers_name
on retailers(retailer_name);

create index idx_retailers_status
on retailers(status);

create index idx_retailers_active
on retailers(is_active);

-- =====================================================
-- Comments
-- =====================================================

comment on table retailers is
'Master list of retailers supported by AIPSA Blueprint Factory.';

-- =====================================================
-- Row Level Security
-- =====================================================

alter table retailers
enable row level security;

create policy "Authenticated users can read retailers"

on retailers

for select

to authenticated

using (true);