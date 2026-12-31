
import { NextResponse } from "next/server";

import { RuntimeExtractionOrchestrator } from "@/services/extraction/execution/RuntimeExtractionOrchestrator";

export const runtime = "nodejs";

const GUCCI_RETAILER_ID =
  "4bced563-9916-4785-9aca-d57f17e4a996";

const GUCCI_PRODUCT_URL =
  "https://www.gucci.com/uk/en_gb/pr/men/shoes-for-men/winter-shoes-for-men/mens-gucci-ace-sneaker-p-A00CRCAAHKK1060";

export async function POST(request: Request) {
  const authorization = request.headers.get("authorization");
  const expectedSecret = process.env.MONITORING_INTERNAL_SECRET;

  if (
    !expectedSecret ||
    authorization !== `Bearer ${expectedSecret}`
  ) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 },
    );
  }

  try {
    const orchestrator = new RuntimeExtractionOrchestrator();

    const result = await orchestrator.execute(
      {
        productUrl: GUCCI_PRODUCT_URL,
        retailerId: GUCCI_RETAILER_ID,
        category: "Footwear",
      },
      GUCCI_RETAILER_ID,
    );

    return NextResponse.json({
      status: "extraction_passed",
      retailer: "Gucci",
      category: "Footwear",
      blueprintId: result.product ? "loaded" : null,
      product: result.product,
      extractedAt: result.extractedAt,
      databaseWrites: false,
      alertsTriggered: false,
    });

  } catch (error) {
    console.error("Gucci live extraction test failed:", error);

    return NextResponse.json(
      {
        status: "extraction_failed",
        details:
          error instanceof Error
            ? error.message
            : "Unknown error",
        databaseWrites: false,
        alertsTriggered: false,
      },
      { status: 500 },
    );
  }
}
