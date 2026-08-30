-- ============================================
-- Phase 5
-- Migration 006
-- Prevent Duplicate Retailers
-- ============================================

ALTER TABLE retailers

ADD CONSTRAINT retailers_retailer_name_unique

UNIQUE (retailer_name);