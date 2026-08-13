import { NextResponse } from "next/server";

import {
  loadBlueprintHistory,
} from "@/services/extraction/query/loadBlueprintHistory";

import {
  mapBlueprintHistory,
} from "@/services/extraction/query/blueprintHistoryMapper";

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
        "Category is required for blueprint history.",
    },
    {
      status: 400,
    }
  );

}

    const history =
  await loadBlueprintHistory(
    retailerId,
    category
  );

    return NextResponse.json({

      success: true,

      history:
        mapBlueprintHistory(
          history
        ),

    });

  } catch (error) {

    console.error(error);

    return NextResponse.json(
      {
        success: false,
        error:
          "Failed to load history.",
      },
      {
        status: 500,
      }
    );

  }

}