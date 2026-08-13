import { NextResponse } from "next/server";
import {
  loadBlueprintForValidation,
} from "@/services/extraction/query/loadBlueprintForValidation";
import { validateBlueprint } from "../../../../../services/validation/validateBlueprint";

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
        "Category is required for blueprint validation.",
    },
    {
      status: 400,
    }
  );

}

    const blueprint =
  await loadBlueprintForValidation(
    retailerId,
    category
  );

if (!blueprint) {
  throw new Error(
    "Blueprint not found."
  );
}

    const validation = validateBlueprint(blueprint);

    return NextResponse.json({
      success: true,
      validation,
    });
  } catch (error) {
    console.error("BLUEPRINT VALIDATION ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to validate blueprint",
      },
      {
        status: 500,
      }
    );
  }
}