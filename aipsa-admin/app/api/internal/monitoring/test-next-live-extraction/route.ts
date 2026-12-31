
import { NextResponse } from "next/server";

import { RuntimeExtractionOrchestrator } from "@/services/extraction/execution/RuntimeExtractionOrchestrator";
import { acquireProductPage } from "@/services/extraction/acquisition/acquireProductPage";

export const runtime = "nodejs";

const NEXT_RETAILER_ID =
  "1f7a7cfb-38f6-4ae7-975c-8c7d655f4609";

const NEXT_PRODUCTS = [
  {
    category: "Clothing",
    productUrl: "https://www.next.co.uk/style/sv353442/827319",
  },
  {
    category: "Home",
    productUrl: "https://www.next.co.uk/style/sv244318/w28939",
  },
];

function inspectHtml(html: string) {
  const title =
    html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]
      ?.replace(/<[^>]+>/g, "")
      .trim() ?? null;

  const bodyText = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, " ")
    .trim();

  const lowerHtml = html.toLowerCase();

  return {
    title,
    htmlLength: html.length,
    securityChallenge:
      lowerHtml.includes("security challenge"),
    captcha:
      lowerHtml.includes("captcha"),
    accessDenied:
      lowerHtml.includes("access denied"),
    productJsonLd:
      lowerHtml.includes('"@type":"product"') ||
      lowerHtml.includes('"@type": "product"'),
    bodyTextPreview: bodyText.slice(0, 2500),
  };
}


function inspectJsonLd(html: string) {
  const scripts =
    html.match(/<script[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi) ?? [];

  const documents: unknown[] = [];

  for (const script of scripts) {
    const content = script
      .replace(/^<script[^>]*>/i, "")
      .replace(/<\/script>$/i, "")
      .trim();

    try {
      documents.push(JSON.parse(content));
    } catch {
      // Ignore invalid JSON-LD.
    }
  }

  const summaries: object[] = [];

  function inspect(node: unknown) {
    if (Array.isArray(node)) {
      node.forEach(inspect);
      return;
    }

    if (!node || typeof node !== "object") return;

    const item = node as Record<string, unknown>;

    summaries.push({
      type: item["@type"] ?? null,
      keys: Object.keys(item),
      name: item.name ?? null,
      brand: item.brand ?? null,
      productGroupID: item.productGroupID ?? null,
      image: item.image ?? null,
      offers: item.offers ?? null,
    });

    if (item["@graph"]) inspect(item["@graph"]);
    if (item["@included"]) inspect(item["@included"]);
  }

  documents.forEach(inspect);

  return {
    scriptCount: scripts.length,
    documentCount: documents.length,
    summaries,
  };
}


export async function POST(request: Request) {
  const authorization =
    request.headers.get("authorization");

  const expectedSecret =
    process.env.MONITORING_INTERNAL_SECRET;

  if (
    !expectedSecret ||
    authorization !== `Bearer ${expectedSecret}`
  ) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 },
    );
  }

  const orchestrator =
    new RuntimeExtractionOrchestrator();

  const results = [];

  for (const item of NEXT_PRODUCTS) {
    try {
      const page = await acquireProductPage(
  item.productUrl,
  {
  forceFresh: true,
  monitoringSelectiveEscalation: true,
  brightDataCaptchaDiagnostic: true,
}
);

      // Inspect HTML before checking acquisition status.
      // This allows us to inspect challenge pages too.
      const htmlDiagnostics = page.html
  ? {
      ...inspectHtml(page.html),
      jsonLd: inspectJsonLd(page.html),
    }
  : null;

      if (!page.html) {
        results.push({
          category: item.category,
          productUrl: item.productUrl,
          status: "acquisition_failed",
          acquisitionError: page.error,
          httpStatus: page.httpStatus,
          diagnostics: null,
        });

        continue;
      }

      if (page.status !== "SUCCESS") {
        results.push({
          category: item.category,
          productUrl: item.productUrl,
          status: "acquisition_failed",
          acquisitionError: page.error,
          httpStatus: page.httpStatus,
          diagnostics: htmlDiagnostics,
        });

        continue;
      }

      try {
        const result = await orchestrator.execute(
          {
            productUrl: item.productUrl,
            retailerId: NEXT_RETAILER_ID,
            category: item.category,
          },
          NEXT_RETAILER_ID,
          page,
        );

        results.push({
          category: item.category,
          productUrl: item.productUrl,
          status: "extraction_passed",
          diagnostics: htmlDiagnostics,
          product: result.product,
        });
      } catch (extractionError) {
        results.push({
          category: item.category,
          productUrl: item.productUrl,
          status: "extraction_failed",
          diagnostics: htmlDiagnostics,
          details:
            extractionError instanceof Error
              ? extractionError.message
              : String(extractionError),
        });
      }
    } catch (acquisitionError) {
      results.push({
        category: item.category,
        productUrl: item.productUrl,
        status: "acquisition_failed",
        details:
          acquisitionError instanceof Error
            ? acquisitionError.message
            : String(acquisitionError),
      });
    }
  }

  return NextResponse.json({
    retailer: "Next",
    results,
    databaseWrites: false,
    alertsTriggered: false,
  });
}
