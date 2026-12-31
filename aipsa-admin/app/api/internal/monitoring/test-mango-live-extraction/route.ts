
import { NextResponse } from "next/server";

import { RuntimeExtractionOrchestrator } from "@/services/extraction/execution/RuntimeExtractionOrchestrator";

export const runtime = "nodejs";

const MANGO_RETAILER_ID =
  "54318272-e0eb-4ede-88c2-8e54ab6471bd";

const MANGO_PRODUCT_URL =
  "https://shop.mango.com/gb/en/p/women/dresses-and-jumpsuits/black/double-breasted-blazer-style-dress/37049131/99/00";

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
        productUrl: MANGO_PRODUCT_URL,
        retailerId: MANGO_RETAILER_ID,
        category: "Clothing",
      },
      MANGO_RETAILER_ID,
    );

    return NextResponse.json({
      status: "extraction_passed",
      retailer: "Mango",
      category: "Clothing",
      blueprintId: "loaded",
      product: result.product,
      extractedAt: result.extractedAt,
      databaseWrites: false,
      alertsTriggered: false,
    });

  } catch (error) {
    console.error("Mango live extraction test failed:", error);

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
