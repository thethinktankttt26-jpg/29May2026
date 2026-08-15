import {
  acquireProductPage,
} from "../acquisition/acquireProductPage";

import {
  reduceProductPage,
} from "../reduction/reduceProductPage";

import {
  RuntimeExecutor,
} from "./runtimeExecutor";

import {
  RuntimeEngine,
} from "./runtimeEngine";

import {
  RuntimePackageBlueprintLoader,
} from "./runtimeBlueprintLoader";

import {
  SupabaseRuntimePackageRepository,
} from "../../runtimePackage/repository/supabase/supabaseRuntimePackageRepository";

async function main() {

  const url =
    "https://www.next.co.uk/";

  const acquisition =
    await acquireProductPage(
      url
    );

  if (
    acquisition.status !== "SUCCESS" ||
    !acquisition.html
  ) {

    throw new Error(
      "Unable to acquire product page."
    );

  }

  const reduction =
    reduceProductPage(
      acquisition.html
    );

  const repository =
    new SupabaseRuntimePackageRepository();

  const loader =
    new RuntimePackageBlueprintLoader(
      repository
    );

  const runtime =
    new RuntimeEngine(

      loader,

      new RuntimeExecutor(),

    );

  const result =
    await runtime.execute({

      retailer:
        "1f7a7cfb-38f6-4ae7-975c-8c7d655f4609",

      category:
        "Clothing",

      html:
        reduction.html,

    });

  console.log();

  console.log(
    result.product
  );

  console.log();

  console.log(
    "RUNTIME END-TO-END PASSED"
  );

}

main();