import * as cheerio from "cheerio";

import {
  ProductMetadataRequest,
  ProductMetadataResult,
} from "./productMetadataTypes";

export function extractProductMetadata(
  request: ProductMetadataRequest
): ProductMetadataResult {

  const $ = cheerio.load(
    request.html
  );

const jsonLdScripts =
  $('script[type="application/ld+json"]')
    .toArray();

let jsonLd: any = null;

for (const script of jsonLdScripts) {

  try {

    const parsed =
      JSON.parse(
        $(script).html() ?? ""
      );

    const types = Array.isArray(parsed["@type"])
  ? parsed["@type"]
  : [parsed["@type"]];

if (
  types.includes("Product") ||
  types.includes("ProductGroup")
) {

  jsonLd = parsed;

  break;

}

  } catch {

    continue;

  }

}

const title =

  jsonLd?.name ??

  $('meta[property="og:title"]')
    .attr("content") ??

  $("title")
    .text()
    .trim();

const imageUrl =

  jsonLd?.image ??

  $('meta[property="og:image"]')
    .attr("content") ??

  null;

let availability = "";

const offers = [];

if (jsonLd?.offers) {
  offers.push(jsonLd.offers);
}

if (Array.isArray(jsonLd?.offers)) {
  offers.push(...jsonLd.offers);
}

if (Array.isArray(jsonLd?.hasVariant)) {
  for (const variant of jsonLd.hasVariant) {
    if (variant?.offers) {
      if (Array.isArray(variant.offers)) {
        offers.push(...variant.offers);
      } else {
        offers.push(variant.offers);
      }
    }
  }
}

availability =
  offers
    .map(
      (offer: any) =>
        offer?.availability ?? ""
    )
    .join(" ");
    
const pageText = $.text().toLowerCase();

const inStock =
  availability.includes("InStock") ||

  pageText.includes("add to bag") ||

  pageText.includes("add to basket") ||

  pageText.includes("add to cart") ||

  pageText.includes("buy now");

return {

  url:
    request.url,

  category:
    request.category,

  title,

  imageUrl,

  inStock,

  reducedHtml:
    request.reducedHtml,

};

}