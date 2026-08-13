import { NextResponse } from "next/server";
import { supabase } from "../../../../../services/supabase/client";
import {
  prepareBlueprintRegeneration,
} from "@/services/extraction/regeneration/BlueprintRegenerationService";

export async function POST(
  request: Request,
  context: {
    params: Promise<{
      retailerId: string;
    }>;
  }
) {
  try {
    const { retailerId } = await context.params;

    const { searchParams } =
  new URL(request.url);

const category =
  searchParams.get("category");

if (!category) {

  return NextResponse.json(
    {
      success: false,
      error:
        "Category is required for blueprint regeneration.",
    },
    {
      status: 400,
    }
  );

}

    // 1. Get retailer base URL

    const { data: retailer, error: retailerError } =
      await supabase
        .from("retailers")
        .select("base_url")
        .eq("id", retailerId)
        .single();

    console.log("REGENERATE RETAILER:", retailer);
    console.log(
      "REGENERATE RETAILER ERROR:",
      retailerError
    );

    if (retailerError) {
      throw retailerError;
    }

    // 2. Calculate next blueprint version

      const nextVersion =
  await prepareBlueprintRegeneration(
    retailerId,
    category
  );

    console.log(
      "REGENERATE NEXT VERSION:",
      nextVersion
    );

    // 3. Call existing Discovery API

    const discoveryResponse = await fetch(
      new URL("/api/discovery", request.url),
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          retailerId,
          url: retailer.base_url,
          version: nextVersion,
        }),
      }
    );

    const discoveryResult =
      await discoveryResponse.json();

    console.log(
      "REGENERATE DISCOVERY RESULT:",
      discoveryResult
    );

    if (!discoveryResponse.ok) {
      throw new Error(
        discoveryResult.error ||
          "Discovery failed during regeneration"
      );
    }

    // 4. Load regenerated blueprint

   const reviewResponse =
  await fetch(
    new URL(
      `/api/blueprints/${retailerId}/review`,
      request.url
    )
  );

const reviewResult =
  await reviewResponse.json();

if (!reviewResponse.ok) {
  throw new Error(
    reviewResult.error ??
      "Failed to load regenerated blueprint."
  );
}

return NextResponse.json({
  success: true,
  blueprint:
    reviewResult.blueprint,
});
  } catch (error) {
    console.error(
      "REGENERATE BLUEPRINT ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error: "Failed to regenerate blueprint",
      },
      {
        status: 500,
      }
    );
  }
}