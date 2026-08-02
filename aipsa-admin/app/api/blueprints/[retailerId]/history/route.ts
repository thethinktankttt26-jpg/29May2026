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

    const history =
      await loadBlueprintHistory(
        retailerId,
        "DEFAULT"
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