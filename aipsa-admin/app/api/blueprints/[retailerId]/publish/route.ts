import { NextResponse } from "next/server";

import {
  createRuntimePackageOrchestrator,
} from "../../../../../services/runtimePackage";

import {
  SupabaseRuntimePackageRepository,
} from "../../../../../services/runtimePackage/repository/supabase/supabaseRuntimePackageRepository";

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

export async function GET(
  request: Request,
  context: {
    params: Promise<{
      retailerId: string;
    }>;
  }
) {
  try {

    const { retailerId } =
      await context.params;

    const url =
      new URL(request.url);

    const category =
      url.searchParams.get("category");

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

    const repository =
      new SupabaseRuntimePackageRepository();

    const packages =
      await repository.list(
        retailerId
      );

    const published =
      packages.some(
        runtimePackage =>
          runtimePackage.status === "ACTIVE" &&
          runtimePackage.runtimePackage.payload.category ===
            category
      );

    return NextResponse.json({
      success: true,
      published,
    });

  } catch (error) {

    console.error(
      "RUNTIME PACKAGE STATUS ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error:
          "Failed to check runtime package status.",
      },
      {
        status: 500,
      }
    );

  }
}