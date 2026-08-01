import { NextResponse } from "next/server";

import {
  approveBlueprint,
} from "@/services/extraction/approval/BlueprintApprovalService";

export async function POST(
  request: Request
) {
  try {

    const {
      blueprintId,
    } = await request.json();

    console.log("APPROVE blueprintId:", blueprintId);

    const blueprint =
      await approveBlueprint(
        blueprintId
      );

    return NextResponse.json({

      success: true,

      blueprint,

    });

  } catch (error) {

    console.error(
      "APPROVE BLUEPRINT ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error:
          "Failed to approve blueprint.",
      },
      {
        status: 500,
      }
    );

  }

}