
import { NextResponse } from "next/server";
import { MetaExecutor } from "@/services/extraction/runtime/metaExecutor";
import { CompiledStage } from "@/services/extraction/runtime/runtimeCompilerTypes";

export async function GET(request: Request) {
  const secret = process.env.MONITORING_INTERNAL_SECRET;

  if (
    !secret ||
    request.headers.get("authorization") !== `Bearer ${secret}`
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const stage: CompiledStage = {
    source: "META",
    fields: {
      currentPrice: {
        source: "META",
        multiple: false,
        required: true,
        selectors: [
          {
            selector: 'meta[itemprop="price"]',
            attribute: "content",
          },
        ],
        transforms: [],
      },
      primaryImage: {
        source: "META",
        multiple: false,
        required: true,
        selectors: [
          {
            selector: 'meta[property="og:image"]',
            attribute: "content",
          },
          {
            selector: 'link[itemprop="image"]',
            attribute: "href",
          },
        ],
        transforms: [],
      },
      additionalImages: {
        source: "META",
        multiple: true,
        required: false,
        selectors: [
          {
            selector: 'ul[class*="ImageGrid"] img',
            attribute: "src",
          },
        ],
        transforms: [],
      },
    },
  };

  const html = `
    <html>
      <head>
        <meta itemprop="price" content="59.99">
        <link itemprop="image" href="https://example.com/product.jpg">
      </head>
      <body>
        <ul class="ImageGrid">
          <li><img src="https://example.com/image1.jpg"></li>
          <li><img src="https://example.com/image2.jpg"></li>
        </ul>
      </body>
    </html>
  `;

  const result = new MetaExecutor().execute(stage, html);

  const passed =
    result.values.currentPrice === "59.99" &&
    result.values.primaryImage === "https://example.com/product.jpg" &&
    Array.isArray(result.values.additionalImages) &&
    result.values.additionalImages.length === 2;

  return NextResponse.json({
    status: passed ? "PASSED" : "FAILED",
    extractedValues: result.values,
  });
}
