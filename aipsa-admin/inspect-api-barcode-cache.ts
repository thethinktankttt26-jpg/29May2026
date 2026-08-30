import {
  supabase,
} from "./services/extraction/repository/supabaseClient";

async function main() {

  const barcode =
    "8447542968924";

  const { data, error } =
    await supabase
      .from("barcode_lookup_results")
      .select("*")
      .eq("barcode", barcode)
      .maybeSingle();

  console.log(
    JSON.stringify(
      {
        data,
        error,
      },
      null,
      2,
    ),
  );

}

main();
