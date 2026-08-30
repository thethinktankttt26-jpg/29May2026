import dotenv from "dotenv";

dotenv.config({
  path: ".env.local",
});

import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL!;

const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const supabase = createClient(
  supabaseUrl,
  supabaseKey,
);

async function main() {
  const barcode = "8447542968924";

  const { data, error } = await supabase
    .from("barcode_lookup_results")
    .select("*")
    .eq("barcode", barcode)
    .maybeSingle();

  console.log(
    JSON.stringify(
      { data, error },
      null,
      2,
    ),
  );
}

main();
