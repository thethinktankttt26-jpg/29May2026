
-- AIPSA daily monitoring: align snapshots and price history
-- Preserve legacy products relationships.

-- 1. PRODUCT SNAPSHOTS

ALTER TABLE public.product_snapshots
ADD COLUMN IF NOT EXISTS product_identity_id uuid;

ALTER TABLE public.product_snapshots
ALTER COLUMN product_id DROP NOT NULL;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'product_snapshots_product_identity_id_fkey'
          AND conrelid = 'public.product_snapshots'::regclass
    ) THEN
        ALTER TABLE public.product_snapshots
        ADD CONSTRAINT product_snapshots_product_identity_id_fkey
        FOREIGN KEY (product_identity_id)
        REFERENCES public.product_identities(id);
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_product_snapshots_identity_latest
ON public.product_snapshots
(product_identity_id, captured_at DESC);


-- 2. PRICE HISTORY

ALTER TABLE public.price_history
ADD COLUMN IF NOT EXISTS product_identity_id uuid;

ALTER TABLE public.price_history
ADD COLUMN IF NOT EXISTS currency text;

ALTER TABLE public.price_history
ALTER COLUMN product_id DROP NOT NULL;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'price_history_product_identity_id_fkey'
          AND conrelid = 'public.price_history'::regclass
    ) THEN
        ALTER TABLE public.price_history
        ADD CONSTRAINT price_history_product_identity_id_fkey
        FOREIGN KEY (product_identity_id)
        REFERENCES public.product_identities(id);
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_price_history_identity_recorded
ON public.price_history
(product_identity_id, recorded_at DESC);

