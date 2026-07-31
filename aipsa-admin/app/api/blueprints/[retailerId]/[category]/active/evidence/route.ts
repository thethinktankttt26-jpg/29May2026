import { NextResponse } from "next/server";

import {
  SupabaseBlueprintRepository,
} from "@/services/extraction/repository/supabaseBlueprintRepository";

export async function GET(
  request: Request,
  context: {
    params: Promise<{
      retailerId: string;
      category: string;
    }>;
  }
) {
  try {

    const {
      retailerId,
      category,
    } = await context.params;

    const repository =
      new SupabaseBlueprintRepository();

    const blueprint =
      await repository.getActive(
  retailerId,
  category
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
      blueprint,
    });

  } catch (error) {

    console.error(error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to load active blueprint.",
      },
      {
        status: 500,
      }
    );

  }
}