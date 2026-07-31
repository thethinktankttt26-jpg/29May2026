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

  const title =
    $("title")
      .text()
      .trim();

  const imageUrl =
    $('meta[property="og:image"]')
      .attr("content") ??
    null;

return {

  url:
    request.url,

  category:
    request.category,

  title,

  imageUrl,

  inStock: true,

  reducedHtml:
    request.reducedHtml,

};

}