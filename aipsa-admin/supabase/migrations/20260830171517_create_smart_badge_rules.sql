CREATE TABLE IF NOT EXISTS public.smart_badge_rules (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    retailer_id uuid NOT NULL,
    category text NOT NULL,

    mid_season_min numeric NOT NULL,
    mid_season_max numeric NOT NULL,

    season_end_min numeric NOT NULL,
    season_end_max numeric NOT NULL,

    clearance_min numeric NOT NULL,
    clearance_max numeric NOT NULL,

    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,

    CONSTRAINT smart_badge_rules_pkey
        PRIMARY KEY (id),

    CONSTRAINT smart_badge_rules_retailer_category_key
        UNIQUE (retailer_id, category),

    CONSTRAINT smart_badge_rules_retailer_id_fkey
        FOREIGN KEY (retailer_id)
        REFERENCES public.retailers(id)
);