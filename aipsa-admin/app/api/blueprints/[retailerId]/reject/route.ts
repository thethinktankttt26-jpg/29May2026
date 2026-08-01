import { NextResponse } from "next/server";
import {
  rejectBlueprint,
} from "@/services/extraction/approval/BlueprintRejectService";

export async function POST(
  request: Request
) {
  try {

    const {
      blueprintId,
    } = await request.json();

    const blueprint =
      await rejectBlueprint(
        blueprintId
      );

    return NextResponse.json({

      success: true,

      blueprint,

    });

  } catch (error) {

    console.error(
      "REJECT BLUEPRINT ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error:
          "Failed to reject blueprint.",
      },
      {
        status: 500,
      }
    );

  }

}