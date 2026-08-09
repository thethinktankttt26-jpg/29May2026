import { parseHtml } from "../crawler/parseHtml";
import { detectProductLinks } from "./productLinkDetector";

import {
  acquireProductPage,
} from "../../extraction/acquisition/acquireProductPage";

export type ProductDiscoveryResult = {
  status: "SUCCESS" | "BLOCKED" | "FETCH_FAILED";
  httpStatus: number;
  products: string[];
};

export async function discoverProducts(
  categoryUrl: string
): Promise<ProductDiscoveryResult> {
  try {
    console.log("START PRODUCT DISCOVERY");
    console.log("CATEGORY URL:", categoryUrl);

    const page =
      await acquireProductPage(categoryUrl);

    console.log(
      "ACQUISITION STATUS:",
      page.status
    );

    console.log(
      "HTTP STATUS:",
      page.httpStatus
    );

    console.log(
      "FINAL URL:",
      page.finalUrl
    );

    console.log(
      "METHOD:",
      page.method
    );

    if (
      page.status !== "SUCCESS" ||
      !page.html
    ) {
      console.log(
        "PRODUCT DISCOVERY FAILED:",
        categoryUrl
      );

      return {
        status: "FETCH_FAILED",
        httpStatus:
          page.httpStatus ?? 0,
        products: [],
      };
    }

    const parsed =
      parseHtml(
        page.html,
        page.finalUrl ?? categoryUrl
      );

    const products =
      detectProductLinks(
        parsed.links
      );

    console.log(
      "PRODUCT DISCOVERY CATEGORY:",
      categoryUrl
    );

    console.log(
      "PRODUCT DISCOVERY TOTAL LINKS:",
      parsed.links.length
    );

    console.log(
      "PRODUCT LINKS FOUND:",
      products.length
    );

    return {
      status: "SUCCESS",
      httpStatus:
        page.httpStatus ?? 200,
      products,
    };
  } catch (error) {
    console.error(
      "PRODUCT DISCOVERY REQUEST ERROR:",
      categoryUrl,
      error
    );

    return {
      status: "FETCH_FAILED",
      httpStatus: 0,
      products: [],
    };
  }
}