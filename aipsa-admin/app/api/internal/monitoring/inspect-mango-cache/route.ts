
import { NextResponse } from "next/server";
import { getCachedHtml } from "@/services/extraction/acquisition/ProductAcquisitionCache";
import { load } from "cheerio";

const MANGO_URL =
  "https://shop.mango.com/gb/en/p/women/dresses-and-jumpsuits/black/double-breasted-blazer-style-dress/37049131/99/00";

export async function GET(request: Request) {
  const secret = process.env.MONITORING_INTERNAL_SECRET;

  if (
    !secret ||
    request.headers.get("authorization") !== `Bearer ${secret}`
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const html = getCachedHtml(MANGO_URL);

  if (!html) {
    return NextResponse.json({
      status: "CACHE_MISS",
      message: "Mango HTML is no longer in memory. No retailer request was made.",
    });
  }

  const $ = load(html);
  const availability: string[] = [];

  function findAvailability(value: unknown) {
    if (Array.isArray(value)) {
      value.forEach(findAvailability);
      return;
    }

    if (!value || typeof value !== "object") return;

    for (const [key, child] of Object.entries(value)) {
      if (key.toLowerCase() === "availability") {
        availability.push(String(child));
      } else {
        findAvailability(child);
      }
    }
  }

  $('script[type="application/ld+json"]').each((_, element) => {
    try {
      const json = JSON.parse($(element).html() || "");
      findAvailability(json);
    } catch {
      // Ignore invalid JSON-LD.
    }
  });

  const buttons = $('button[class*="addToBag"]').map((_, element) => ({
    className: $(element).attr("class") ?? null,
    text: $(element).text().trim(),
    disabled: $(element).is("[disabled]"),
    ariaLabel: $(element).attr("aria-label") ?? null,
  })).get();

  const stockSnippets = [...html.matchAll(
    /.{0,100}(?:availability|in stock|out of stock|sold out|add to bag|add to cart).{0,150}/gi
  )].slice(0, 15).map(match => match[0]);

  return NextResponse.json({
    status: "CACHE_FOUND",
    htmlLength: html.length,
    availability,
    buttons,
    stockSnippets,
  });
}
