import { NextResponse } from "next/server";

import {
  createRuntimePackageOrchestrator,
} from "../../../../../services/runtimePackage";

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

    const body = await request.json();

    const { category } = body;

    if (!category) {
      return NextResponse.json(
        {
          success: false,
          error: "Category is required.",
        },
        {
          status: 400,
        }
      );
    }

    const orchestrator =
      createRuntimePackageOrchestrator();

    const runtimePackage =
      await orchestrator.publishActiveBlueprint(
        retailerId,
        category
      );

    return NextResponse.json({
      success: true,
      runtimePackage,
    });
  } catch (error) {
    console.error(
      "RUNTIME PACKAGE PUBLISH ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error: "Failed to publish runtime package.",
      },
      {
        status: 500,
      }
    );
  }
}