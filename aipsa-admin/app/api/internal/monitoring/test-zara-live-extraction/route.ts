
import { NextResponse } from "next/server";

import { RuntimeExtractionOrchestrator } from "@/services/extraction/execution/RuntimeExtractionOrchestrator";

export const runtime = "nodejs";

const ZARA_RETAILER_ID =
  "4a7eb5b2-830a-4bb0-a8ba-3a6b4e9cd30f";

const ZARA_PRODUCT_URL =
  "https://www.zara.com/uk/en/studded-shoulder-bag-p16013910.html?v1=605254286&v2=2417728";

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
        productUrl: ZARA_PRODUCT_URL,
        retailerId: ZARA_RETAILER_ID,
        category: "Accessories",
      },
      ZARA_RETAILER_ID,
    );

    return NextResponse.json({
      status: "extraction_passed",
      retailer: "Zara",
      category: "Accessories",
      blueprintId: "loaded",
      product: result.product,
      extractedAt: result.extractedAt,
      databaseWrites: false,
      alertsTriggered: false,
    });

  } catch (error) {
    console.error("Zara live extraction test failed:", error);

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
