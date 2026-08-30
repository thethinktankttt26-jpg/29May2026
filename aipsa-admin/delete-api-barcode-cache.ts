import {
  supabase,
} from "./services/extraction/repository/supabaseClient";

async function main() {

  const barcode =
    "8447542968924";

  const { error } =
    await supabase
      .from("barcode_lookup_results")
      .delete()
      .eq(
        "barcode",
        barcode,
      );

  if (error) {

    console.error(error);
    process.exit(1);

  }

  console.log(
    "STALE BARCODE CACHE ROW DELETED",
  );

}

main();
