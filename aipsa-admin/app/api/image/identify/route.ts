import {
  NextResponse,
} from "next/server";

import {
  GeminiFlashImageIdentityProvider,
  GeminiImageIdentityDiscoveryUnavailableError,
} from "../../../../services/identity/ai/GeminiImageIdentityProvider";

import {
  GeminiImageProductUrlProvider,
} from "../../../../services/identity/product/GeminiImageProductUrlProvider";

import {
  checkRetailerCategoryGate,
} from "../../../../services/identity/gate/retailerCategoryGate";

import {
  getRetailers,
} from "../../../../services/retailers/retailerQueries";

import {
  matchRetailer,
} from "../../../../services/retailers/retailerMatcher";


export async function POST(
  request: Request,
) {

  try {

    const body =
      await request.json();

    const base64 =
      typeof body?.base64 === "string"
        ? body.base64.trim()
        : "";

    const mimeType =
      typeof body?.mimeType === "string"
        ? body.mimeType.trim()
        : "";

    const retailerName =
      typeof body?.retailerName === "string"
        ? body.retailerName.trim()
        : "";


    if (
      !base64 ||
      !mimeType ||
      !retailerName
    ) {

      return NextResponse.json(
        {
          product: null,
          brand: null,
          retailer: null,
          category: null,
        },
        {
          status: 400,
        },
      );

    }


    const retailers =
      await getRetailers();

    const retailer =
      matchRetailer(
        retailers,
        retailerName,
      );

    if (
      !retailer ||
      retailer.is_active !== true ||
      retailer.status !== "APPROVED"
    ) {

      return NextResponse.json({

        status:
          "RETAILER_NOT_SUPPORTED",

        product:
          null,

        brand:
          null,

        retailer:
          retailerName,

        category:
          null,

        productUrl:
          null,

      });

    }


    const identityProvider =
      new GeminiFlashImageIdentityProvider();

    const imageGeminiStart = Date.now();

console.log(
  "CAMERA TIMING: IMAGE GEMINI START"
);

    const identity =
      await identityProvider.identifyImage({
        base64,
        mimeType,
        retailerName:
          retailer.retailer_name,
      });

      console.log(
  "CAMERA TIMING: IMAGE GEMINI END",
  `${((Date.now() - imageGeminiStart) / 1000).toFixed(1)}s`
);

    const gateStart = Date.now();

console.log(
  "CAMERA TIMING: CATEGORY GATE START"
);

    const gate =
      await checkRetailerCategoryGate({

        retailerName:
          retailer.retailer_name,

        category:
          identity.category ?? "",

      });

    console.log(
  "CAMERA TIMING: CATEGORY GATE END",
  `${((Date.now() - gateStart) / 1000).toFixed(1)}s`
);


    if (!gate.approved) {

      return NextResponse.json({

        status:
          "RETAILER_NOT_SUPPORTED",

        product:
          identity.product,

        brand:
          identity.brand,

        retailer:
          retailer.retailer_name,

        category:
          identity.category,

      });

    }


    const productUrlProvider =
      new GeminiImageProductUrlProvider();

    let productUrl:
      string | null =
        null;

    let catalogueProduct:
      string | null =
        identity.product;

    let catalogueProductCode:
      string | null =
        null;

    if (
      identity.product
    ) {

    const productUrlStart = Date.now();

console.log(
  "CAMERA TIMING: CATALOGUE SEARCH START"
);
    
      const productMatch =
        await productUrlProvider.findProductUrl(
          identity.product,
          retailer.retailer_name,
          identity.brand,
          identity.category,
        );

    console.log(
  "CAMERA TIMING: CATALOGUE SEARCH END",
  `${((Date.now() - productUrlStart) / 1000).toFixed(1)}s`
);

      if (
        productMatch
      ) {

        productUrl =
          productMatch.productUrl;

        catalogueProduct =
          productMatch.product;

        catalogueProductCode =
          productMatch.productCode;

      }

      console.log(
        "IMAGE PRODUCT URL DISCOVERY RESULT:",
        {
          product:
            identity.product,
          retailer:
            retailer.retailer_name,
          productUrl,
        },
      );

    }


    let status:
      "RESOLVED" | "PRODUCT_NOT_FOUND" =
        "PRODUCT_NOT_FOUND";

    if (
      identity.product &&
      productUrl
    ) {

      try {

        const resolvedProductUrl =
          new URL(
            productUrl,
          );

        const approvedRetailerUrl =
          new URL(
            retailer.base_url,
          );

        const productHostname =
          resolvedProductUrl.hostname
            .replace(
              /^www\./,
              "",
            )
            .toLowerCase();

        const retailerHostname =
          approvedRetailerUrl.hostname
            .replace(
              /^www\./,
              "",
            )
            .toLowerCase();

        if (
          productHostname ===
          retailerHostname
        ) {

          status =
            "RESOLVED";

        }

      } catch {

        status =
          "PRODUCT_NOT_FOUND";

      }

    }


    return NextResponse.json({

      status,

      product:
        catalogueProduct,

      brand:
        identity.brand,

      retailer:
        retailer.retailer_name,

      category:
        gate.category,

      productUrl:
        status === "RESOLVED"
          ? productUrl
          : null,

    });

  } catch (error) {

    if (
      error instanceof
        GeminiImageIdentityDiscoveryUnavailableError
    ) {

      return NextResponse.json(
        {
          product: null,
          brand: null,
          retailer: null,
          category: null,
        },
        {
          status: 503,
        },
      );

    }


    console.error(
      "IMAGE IDENTITY API ERROR:",
      error,
    );


    return NextResponse.json(
      {
        product: null,
        brand: null,
        retailer: null,
        category: null,
      },
      {
        status: 500,
      },
    );

  }

}
