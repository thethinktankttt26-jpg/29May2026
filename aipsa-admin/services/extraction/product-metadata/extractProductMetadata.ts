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

    if (
      parsed["@type"] === "Product"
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

const availability =

  jsonLd?.offers?.availability ??
  "";

const inStock =
  availability.includes(
    "InStock"
  );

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