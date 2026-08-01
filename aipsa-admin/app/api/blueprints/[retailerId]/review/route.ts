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

    const blueprint =
  await loadLatestBlueprint(
    retailerId
  );

    if (!blueprint) {

      return NextResponse.json(
        {
          success: false,
          error: "Active blueprint not found.",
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