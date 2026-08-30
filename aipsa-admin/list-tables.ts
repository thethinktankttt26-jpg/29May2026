import dotenv from "dotenv";

dotenv.config({
  path: ".env.local",
});

console.log(
  "SUPABASE URL:",
  process.env.NEXT_PUBLIC_SUPABASE_URL
);

console.log(
  "SUPABASE KEY PRESENT:",
  Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )
);

async function main() {

  const {
    supabase,
  } = await import(
    "./services/supabase/client"
  );

  const { data, error } =
    await supabase.rpc(
      "get_public_table_names"
    );

  console.log({
    data,
    error,
  });

}

main();