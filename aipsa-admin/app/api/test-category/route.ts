
import { NextResponse } from "next/server";
import { ProductCategoryResolver } from "@/services/productIdentity/service/ProductCategoryResolver";

export const runtime = "nodejs";

export async function GET() {
  const retailerId = "1f7a7cfb-38f6-4ae7-975c-8c7d655f4609";
  const productUrl =
    "https://www.next.co.uk/style/sv353442/827319";

  const startedAt = performance.now();

  try {
    const resolver = new ProductCategoryResolver();

    const category = await resolver.resolve({
      retailerId,
      productUrl,
      productName: "Wide leg jeans with rhinestones",
    });

    const elapsedMs = Math.round(performance.now() - startedAt);

    console.log("NEXT CATEGORY TEST:", {
      category,
      elapsedMs,
    });

    return NextResponse.json({
      success: true,
      retailer: "Next",
      detectedCategory: category,
      elapsedMs,
      brightDataAcquisition: false,
      identityModified: false,
      watchCreated: false,
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : String(error),
    }, { status: 500 });
  }
}
