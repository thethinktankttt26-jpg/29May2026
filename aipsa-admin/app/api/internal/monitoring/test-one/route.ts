
import { NextResponse } from "next/server";
import { acquireProductPage } from "@/services/extraction/acquisition/acquireProductPage";

const TEST_PRODUCT_ID = "af671f33-1a0a-4df5-af96-8bc946e65690";
const TEST_PRODUCT_URL = "https://www.next.co.uk/style/sv244318/w28939";

export async function POST(request: Request) {
  const authorization = request.headers.get("authorization");
  const expectedSecret = process.env.MONITORING_INTERNAL_SECRET;

  if (!expectedSecret || authorization !== `Bearer ${expectedSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await acquireProductPage(TEST_PRODUCT_URL, {
      monitoringResourceBlocking: true,
      forceFresh: true,
      allowBrowserFallback: false,
      monitoringSelectiveEscalation: true,
    });

    return NextResponse.json({
      productId: TEST_PRODUCT_ID,
      productUrl: TEST_PRODUCT_URL,
      status: result.status,
      method: result.method,
      httpStatus: result.httpStatus,
      contentType: result.contentType,
      hasHtml: Boolean(result.html),
      htmlLength: result.html?.length ?? 0,
      error: result.error,
      acquiredAt: result.acquiredAt,
    });
  } catch (error) {
    return NextResponse.json({
      productId: TEST_PRODUCT_ID,
      status: "FAILED",
      error: error instanceof Error ? error.message : String(error),
    }, { status: 500 });
  }
}
