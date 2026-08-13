import { NextResponse } from "next/server";

import {
  loadLatestBlueprint,
} from "@/services/extraction/query/BlueprintQueryService";

import {
  mapBlueprintReview,
} from "@/services/extraction/query/blueprintReviewMapper";

export async function GET(
  request: Request,
  context: {
    params: Promise<{
      retailerId: string;
    }>;
  }
) {

  try {

    const {
      retailerId,
    } = await context.params;

    const { searchParams } =
      new URL(request.url);

    const category =
      searchParams.get("category");

    if (!category) {

      return NextResponse.json(
        {
          success: false,
          error:
            "Category is required for blueprint review.",
        },
        {
          status: 400,
        }
      );

    }

    const blueprint =
      await loadLatestBlueprint(
        retailerId,
        category
      );

    if (!blueprint) {

      return NextResponse.json(
        {
          success: false,
          error:
            "Blueprint not found for retailer and category.",
        },
        {
          status: 404,
        }
      );

    }

    return NextResponse.json({

      success: true,

      blueprint:
        mapBlueprintReview(
          blueprint
        ),

    });

  } catch (error) {

    console.error(error);

    return NextResponse.json(
      {
        success: false,
        error:
          "Failed to load blueprint review.",
      },
      {
        status: 500,
      }
    );

  }

}