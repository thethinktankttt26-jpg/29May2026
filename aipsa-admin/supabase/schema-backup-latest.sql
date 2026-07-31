


SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;


CREATE SCHEMA IF NOT EXISTS "public";


ALTER SCHEMA "public" OWNER TO "pg_database_owner";


COMMENT ON SCHEMA "public" IS 'standard public schema';



CREATE TYPE "public"."retailer_status" AS ENUM (
    'NEW',
    'DISCOVERING',
    'SAMPLING',
    'GENERATING',
    'VALIDATING',
    'APPROVED',
    'REJECTED',
    'ARCHIVED'
);


ALTER TYPE "public"."retailer_status" OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."rls_auto_enable"() RETURNS "event_trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'pg_catalog'
    AS $$
DECLARE
  cmd record;
BEGIN
  FOR cmd IN
    SELECT *
    FROM pg_event_trigger_ddl_commands()
    WHERE command_tag IN ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
      AND object_type IN ('table','partitioned table')
  LOOP
     IF cmd.schema_name IS NOT NULL AND cmd.schema_name IN ('public') AND cmd.schema_name NOT IN ('pg_catalog','information_schema') AND cmd.schema_name NOT LIKE 'pg_toast%' AND cmd.schema_name NOT LIKE 'pg_temp%' THEN
      BEGIN
        EXECUTE format('alter table if exists %s enable row level security', cmd.object_identity);
        RAISE LOG 'rls_auto_enable: enabled RLS on %', cmd.object_identity;
      EXCEPTION
        WHEN OTHERS THEN
          RAISE LOG 'rls_auto_enable: failed to enable RLS on %', cmd.object_identity;
      END;
     ELSE
        RAISE LOG 'rls_auto_enable: skip % (either system schema or not in enforced list: %.)', cmd.object_identity, cmd.schema_name;
     END IF;
  END LOOP;
END;
$$;


ALTER FUNCTION "public"."rls_auto_enable"() OWNER TO "postgres";

SET default_tablespace = '';

SET default_table_access_method = "heap";


CREATE TABLE IF NOT EXISTS "public"."extraction_blueprints" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "retailer_id" "uuid" NOT NULL,
    "category" "text" NOT NULL,
    "version" integer NOT NULL,
    "status" "text" NOT NULL,
    "confidence" numeric(5,4) NOT NULL,
    "extraction_config" "jsonb" NOT NULL,
    "created_by" "text" NOT NULL,
    "notes" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "activated_at" timestamp with time zone,
    "archived_at" timestamp with time zone
);


ALTER TABLE "public"."extraction_blueprints" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."notifications" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "title" "text",
    "message" "text",
    "is_read" boolean DEFAULT false,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."notifications" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."price_history" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "product_id" "uuid",
    "price" numeric NOT NULL,
    "recorded_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."price_history" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."product_identities" (
    "id" "uuid" NOT NULL,
    "retailer_id" "text" NOT NULL,
    "fingerprint" "text" NOT NULL,
    "product_name" "text" NOT NULL,
    "brand" "text",
    "colour" "text",
    "gender" "text",
    "category" "text",
    "created_at" timestamp with time zone NOT NULL,
    "updated_at" timestamp with time zone NOT NULL
);


ALTER TABLE "public"."product_identities" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."product_snapshots" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "product_id" "uuid" NOT NULL,
    "price" numeric(10,2),
    "currency" "text",
    "in_stock" boolean NOT NULL,
    "available_sizes" "text"[] DEFAULT '{}'::"text"[] NOT NULL,
    "unavailable" boolean DEFAULT false NOT NULL,
    "captured_at" timestamp with time zone NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."product_snapshots" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."products" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "retailer" "text" NOT NULL,
    "product_name" "text" NOT NULL,
    "product_url" "text" NOT NULL,
    "image_url" "text",
    "current_price" numeric,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."products" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."retailer_blueprint_versions" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "retailer_id" "uuid" NOT NULL,
    "blueprint" "jsonb" NOT NULL,
    "version" integer NOT NULL,
    "confidence_score" integer DEFAULT 0 NOT NULL,
    "status" "text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."retailer_blueprint_versions" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."retailer_blueprints" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "retailer_id" "uuid" NOT NULL,
    "blueprint" "jsonb" NOT NULL,
    "version" integer DEFAULT 1,
    "confidence_score" integer DEFAULT 0,
    "status" "text" DEFAULT 'DRAFT'::"text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."retailer_blueprints" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."retailer_categories" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "retailer_id" "uuid" NOT NULL,
    "category" "text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."retailer_categories" OWNER TO "postgres";


COMMENT ON TABLE "public"."retailer_categories" IS 'Maps retailers to one or more supported AIPSA categories.';



CREATE TABLE IF NOT EXISTS "public"."retailer_discovery" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "retailer_id" "uuid",
    "page_type" "text" NOT NULL,
    "page_url" "text" NOT NULL,
    "status" "text" DEFAULT 'PENDING'::"text",
    "discovered_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."retailer_discovery" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."retailers" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "retailer_name" "text" NOT NULL,
    "base_url" "text" NOT NULL,
    "status" "public"."retailer_status" DEFAULT 'NEW'::"public"."retailer_status" NOT NULL,
    "is_active" boolean DEFAULT false NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "country" "text" DEFAULT 'United Kingdom'::"text" NOT NULL,
    "sale_url" "text"
);


ALTER TABLE "public"."retailers" OWNER TO "postgres";


COMMENT ON TABLE "public"."retailers" IS 'Master list of retailers supported by AIPSA Blueprint Factory.';



CREATE TABLE IF NOT EXISTS "public"."watches" (
    "id" "uuid" NOT NULL,
    "user_id" "text" NOT NULL,
    "product_identity_id" "uuid" NOT NULL,
    "selected_size" "text",
    "selected_colour" "text",
    "target_price" "text",
    "created_at" timestamp with time zone NOT NULL
);


ALTER TABLE "public"."watches" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."watchlist" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "product_id" "uuid",
    "target_price" numeric,
    "deal_score" integer DEFAULT 0,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."watchlist" OWNER TO "postgres";


ALTER TABLE ONLY "public"."extraction_blueprints"
    ADD CONSTRAINT "extraction_blueprints_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."notifications"
    ADD CONSTRAINT "notifications_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."price_history"
    ADD CONSTRAINT "price_history_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."product_identities"
    ADD CONSTRAINT "product_identities_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."product_snapshots"
    ADD CONSTRAINT "product_snapshots_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."products"
    ADD CONSTRAINT "products_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."retailer_blueprint_versions"
    ADD CONSTRAINT "retailer_blueprint_versions_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."retailer_blueprint_versions"
    ADD CONSTRAINT "retailer_blueprint_versions_retailer_id_version_key" UNIQUE ("retailer_id", "version");



ALTER TABLE ONLY "public"."retailer_blueprints"
    ADD CONSTRAINT "retailer_blueprints_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."retailer_blueprints"
    ADD CONSTRAINT "retailer_blueprints_retailer_id_key" UNIQUE ("retailer_id");



ALTER TABLE ONLY "public"."retailer_categories"
    ADD CONSTRAINT "retailer_categories_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."retailer_discovery"
    ADD CONSTRAINT "retailer_discovery_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."retailers"
    ADD CONSTRAINT "retailers_base_url_key" UNIQUE ("base_url");



ALTER TABLE ONLY "public"."retailers"
    ADD CONSTRAINT "retailers_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."retailers"
    ADD CONSTRAINT "retailers_retailer_name_unique" UNIQUE ("retailer_name");



ALTER TABLE ONLY "public"."watches"
    ADD CONSTRAINT "watches_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."watchlist"
    ADD CONSTRAINT "watchlist_pkey" PRIMARY KEY ("id");



CREATE UNIQUE INDEX "idx_blueprint_active" ON "public"."extraction_blueprints" USING "btree" ("retailer_id", "category") WHERE ("status" = 'ACTIVE'::"text");



CREATE UNIQUE INDEX "idx_blueprint_active_version" ON "public"."extraction_blueprints" USING "btree" ("retailer_id", "category", "version");



CREATE INDEX "idx_blueprint_category" ON "public"."extraction_blueprints" USING "btree" ("category");



CREATE INDEX "idx_blueprint_retailer" ON "public"."retailer_blueprints" USING "btree" ("retailer_id");



CREATE INDEX "idx_blueprint_status" ON "public"."extraction_blueprints" USING "btree" ("status");



CREATE UNIQUE INDEX "idx_blueprint_version" ON "public"."extraction_blueprints" USING "btree" ("retailer_id", "category", "version");



CREATE UNIQUE INDEX "idx_product_identity_retailer_fingerprint" ON "public"."product_identities" USING "btree" ("retailer_id", "fingerprint");



CREATE INDEX "idx_product_snapshots_captured_at" ON "public"."product_snapshots" USING "btree" ("captured_at" DESC);



CREATE INDEX "idx_product_snapshots_latest" ON "public"."product_snapshots" USING "btree" ("product_id", "captured_at" DESC);



CREATE INDEX "idx_product_snapshots_product" ON "public"."product_snapshots" USING "btree" ("product_id");



CREATE INDEX "idx_retailer_categories_category" ON "public"."retailer_categories" USING "btree" ("category");



CREATE INDEX "idx_retailer_categories_retailer" ON "public"."retailer_categories" USING "btree" ("retailer_id");



CREATE INDEX "idx_retailers_active" ON "public"."retailers" USING "btree" ("is_active");



CREATE INDEX "idx_retailers_name" ON "public"."retailers" USING "btree" ("retailer_name");



CREATE INDEX "idx_retailers_status" ON "public"."retailers" USING "btree" ("status");



CREATE UNIQUE INDEX "idx_watch_user_product" ON "public"."watches" USING "btree" ("user_id", "product_identity_id");



CREATE INDEX "retailer_blueprint_versions_retailer_id_idx" ON "public"."retailer_blueprint_versions" USING "btree" ("retailer_id");



ALTER TABLE ONLY "public"."extraction_blueprints"
    ADD CONSTRAINT "extraction_blueprints_retailer_id_fkey" FOREIGN KEY ("retailer_id") REFERENCES "public"."retailers"("id");



ALTER TABLE ONLY "public"."watches"
    ADD CONSTRAINT "fk_watch_product_identity" FOREIGN KEY ("product_identity_id") REFERENCES "public"."product_identities"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."price_history"
    ADD CONSTRAINT "price_history_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."product_snapshots"
    ADD CONSTRAINT "product_snapshots_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."retailer_blueprint_versions"
    ADD CONSTRAINT "retailer_blueprint_versions_retailer_id_fkey" FOREIGN KEY ("retailer_id") REFERENCES "public"."retailers"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."retailer_blueprints"
    ADD CONSTRAINT "retailer_blueprints_retailer_id_fkey" FOREIGN KEY ("retailer_id") REFERENCES "public"."retailers"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."retailer_categories"
    ADD CONSTRAINT "retailer_categories_retailer_id_fkey" FOREIGN KEY ("retailer_id") REFERENCES "public"."retailers"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."retailer_discovery"
    ADD CONSTRAINT "retailer_discovery_retailer_id_fkey" FOREIGN KEY ("retailer_id") REFERENCES "public"."retailers"("id");



ALTER TABLE ONLY "public"."watchlist"
    ADD CONSTRAINT "watchlist_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE CASCADE;



CREATE POLICY "Allow authenticated insert" ON "public"."extraction_blueprints" FOR INSERT TO "authenticated" WITH CHECK (true);



CREATE POLICY "Allow authenticated select" ON "public"."extraction_blueprints" FOR SELECT TO "authenticated" USING (true);



CREATE POLICY "Allow authenticated update" ON "public"."extraction_blueprints" FOR UPDATE TO "authenticated" USING (true) WITH CHECK (true);



CREATE POLICY "Authenticated users can delete retailer categories" ON "public"."retailer_categories" FOR DELETE TO "authenticated" USING (true);



CREATE POLICY "Authenticated users can read retailer categories" ON "public"."retailer_categories" FOR SELECT TO "authenticated" USING (true);



CREATE POLICY "Authenticated users can update retailer categories" ON "public"."retailer_categories" FOR UPDATE TO "authenticated" USING (true) WITH CHECK (true);



CREATE POLICY "Authenticated users can update retailers" ON "public"."retailers" FOR UPDATE TO "authenticated" USING (true) WITH CHECK (true);



CREATE POLICY "Development - Public can insert blueprint versions" ON "public"."retailer_blueprint_versions" FOR INSERT WITH CHECK (true);



CREATE POLICY "Development - Public can insert discovery" ON "public"."retailer_discovery" FOR INSERT WITH CHECK (true);



CREATE POLICY "Development - Public can insert retailer blueprints" ON "public"."retailer_blueprints" FOR INSERT WITH CHECK (true);



CREATE POLICY "Development - Public can insert retailer categories" ON "public"."retailer_categories" FOR INSERT WITH CHECK (true);



CREATE POLICY "Development - Public can insert retailers" ON "public"."retailers" FOR INSERT WITH CHECK (true);



CREATE POLICY "Development - Public can read blueprint versions" ON "public"."retailer_blueprint_versions" FOR SELECT USING (true);



CREATE POLICY "Development - Public can read discovery" ON "public"."retailer_discovery" FOR SELECT USING (true);



CREATE POLICY "Development - Public can read retailer blueprints" ON "public"."retailer_blueprints" FOR SELECT USING (true);



CREATE POLICY "Development - Public can read retailer categories" ON "public"."retailer_categories" FOR SELECT USING (true);



CREATE POLICY "Development - Public can read retailers" ON "public"."retailers" FOR SELECT USING (true);



CREATE POLICY "Development - Public can update retailer blueprints" ON "public"."retailer_blueprints" FOR UPDATE USING (true) WITH CHECK (true);



ALTER TABLE "public"."extraction_blueprints" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."notifications" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."price_history" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."product_identities" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."product_snapshots" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."retailer_blueprint_versions" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."retailer_blueprints" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."retailer_categories" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."retailer_discovery" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."retailers" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "retailers_select_authenticated" ON "public"."retailers" FOR SELECT TO "authenticated" USING (true);



ALTER TABLE "public"."watches" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."watchlist" ENABLE ROW LEVEL SECURITY;


GRANT USAGE ON SCHEMA "public" TO "postgres";
GRANT USAGE ON SCHEMA "public" TO "anon";
GRANT USAGE ON SCHEMA "public" TO "authenticated";
GRANT USAGE ON SCHEMA "public" TO "service_role";



GRANT ALL ON FUNCTION "public"."rls_auto_enable"() TO "anon";
GRANT ALL ON FUNCTION "public"."rls_auto_enable"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."rls_auto_enable"() TO "service_role";



GRANT ALL ON TABLE "public"."extraction_blueprints" TO "anon";
GRANT ALL ON TABLE "public"."extraction_blueprints" TO "authenticated";
GRANT ALL ON TABLE "public"."extraction_blueprints" TO "service_role";



GRANT ALL ON TABLE "public"."notifications" TO "anon";
GRANT ALL ON TABLE "public"."notifications" TO "authenticated";
GRANT ALL ON TABLE "public"."notifications" TO "service_role";



GRANT ALL ON TABLE "public"."price_history" TO "anon";
GRANT ALL ON TABLE "public"."price_history" TO "authenticated";
GRANT ALL ON TABLE "public"."price_history" TO "service_role";



GRANT ALL ON TABLE "public"."product_identities" TO "anon";
GRANT ALL ON TABLE "public"."product_identities" TO "authenticated";
GRANT ALL ON TABLE "public"."product_identities" TO "service_role";



GRANT ALL ON TABLE "public"."product_snapshots" TO "anon";
GRANT ALL ON TABLE "public"."product_snapshots" TO "authenticated";
GRANT ALL ON TABLE "public"."product_snapshots" TO "service_role";



GRANT ALL ON TABLE "public"."products" TO "anon";
GRANT ALL ON TABLE "public"."products" TO "authenticated";
GRANT ALL ON TABLE "public"."products" TO "service_role";



GRANT ALL ON TABLE "public"."retailer_blueprint_versions" TO "anon";
GRANT ALL ON TABLE "public"."retailer_blueprint_versions" TO "authenticated";
GRANT ALL ON TABLE "public"."retailer_blueprint_versions" TO "service_role";



GRANT ALL ON TABLE "public"."retailer_blueprints" TO "anon";
GRANT ALL ON TABLE "public"."retailer_blueprints" TO "authenticated";
GRANT ALL ON TABLE "public"."retailer_blueprints" TO "service_role";



GRANT ALL ON TABLE "public"."retailer_categories" TO "anon";
GRANT ALL ON TABLE "public"."retailer_categories" TO "authenticated";
GRANT ALL ON TABLE "public"."retailer_categories" TO "service_role";



GRANT ALL ON TABLE "public"."retailer_discovery" TO "anon";
GRANT ALL ON TABLE "public"."retailer_discovery" TO "authenticated";
GRANT ALL ON TABLE "public"."retailer_discovery" TO "service_role";



GRANT ALL ON TABLE "public"."retailers" TO "anon";
GRANT ALL ON TABLE "public"."retailers" TO "authenticated";
GRANT ALL ON TABLE "public"."retailers" TO "service_role";



GRANT ALL ON TABLE "public"."watches" TO "anon";
GRANT ALL ON TABLE "public"."watches" TO "authenticated";
GRANT ALL ON TABLE "public"."watches" TO "service_role";



GRANT ALL ON TABLE "public"."watchlist" TO "anon";
GRANT ALL ON TABLE "public"."watchlist" TO "authenticated";
GRANT ALL ON TABLE "public"."watchlist" TO "service_role";



ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "service_role";







