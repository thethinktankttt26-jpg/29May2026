import { NextResponse } from "next/server";

import {
  GeminiBarcodeIdentityProvider,
  GeminiIdentityDiscoveryUnavailableError,
} from "../../../../services/identity/ai/GeminiIdentityProvider";

import {
  checkRetailerCategoryGate,
} from "../../../../services/identity/gate/retailerCategoryGate";

import {
  getRetailers,
} from "../../../../services/retailers/retailerQueries";

import {
  SupabaseBarcodeLookupRepository,
} from "../../../../services/identity/barcode/SupabaseBarcodeLookupRepository";

import {
  matchRetailer,
} from "../../../../services/retailers/retailerMatcher";


export async function POST(
  request: Request,
) {

  try {

    const body =
      await request.json();

    const barcode =
      typeof body?.barcode === "string"
        ? body.barcode.trim()
        : "";

    const requestedRetailer =
  typeof body?.retailer === "string"
    ? body.retailer.trim()
    : "";

    if (!barcode) {

      return NextResponse.json(
        {
          status: "LOOKUP_FAILED",
          barcode,
          retailer: null,
          category: null,
          product: null,
          productUrl: null,
        },
        {
          status: 400,
        },
      );

    }

    /*
     * STEP 4.1
     * Barcode persistence lookup.
     */

    const barcodeLookupRepository =
      new SupabaseBarcodeLookupRepository();

    const existingLookup =
      await barcodeLookupRepository.findByBarcode(
        barcode,
      );

 if (
  existingLookup &&
  existingLookup.retailerName?.trim().toLowerCase() ===
    requestedRetailer.trim().toLowerCase()
) {

  return NextResponse.json({
    status:
      existingLookup.status,

    barcode:
      existingLookup.barcode,

    retailerId:
      existingLookup.retailerId,

    retailer:
      existingLookup.retailerName,

    category:
      existingLookup.category,

    product:
      existingLookup.product,

    productUrl:
      existingLookup.productUrl,
  });

}

    /*
     * STEP 1
     * Identify barcode.
     */

    const identityProvider =
      new GeminiBarcodeIdentityProvider();

    const identity =
  await identityProvider.identifyBarcode(
    barcode,
    requestedRetailer,
  );

    console.log(
      "BARCODE IDENTITY RESULT:",
      identity,
    );

    /*
     * STEP 2
     * Resolve retailer through
     * existing AIPSA retailer authority.
     */

    const retailers =
      await getRetailers();

    const retailer =
  matchRetailer(
    retailers,
    identity.retailer,
  );

    if (!retailer) {

      const now =
        new Date();

      const result = {
        barcode,

        status:
          "RETAILER_NOT_SUPPORTED" as const,

        retailerId:
          null,

        retailerName:
          identity.retailer,

        category:
          identity.category,

        product:
          identity.product,

        productUrl:
          null,

        createdAt:
          now,

        updatedAt:
          now,
      };

      await barcodeLookupRepository.save(
        result,
      );

      return NextResponse.json({
        status:
  result.status,

barcode:
  result.barcode,

retailerId:
  result.retailerId,

retailer:
  result.retailerName,

category:
  result.category,

        product:
          result.product,

        productUrl:
          result.productUrl,
      });

    }

    /*
     * STEP 3
     * Existing AIPSA approved
     * retailer/category gate.
     */

    const gate =
      await checkRetailerCategoryGate({

        retailerName:
  retailer.retailer_name,

        category:
          identity.category ?? "",

      });

    if (!gate.approved) {

      const now =
        new Date();

      const result = {
        barcode,

        status:
          "RETAILER_NOT_SUPPORTED" as const,

        retailerId:
          retailer.id,

        retailerName:
          retailer.retailer_name,

        category:
          identity.category,

        product:
          identity.product,

        productUrl:
          null,

        createdAt:
          now,

        updatedAt:
          now,
      };

      await barcodeLookupRepository.save(
        result,
      );

      return NextResponse.json({
        status:
          result.status,

        barcode:
          result.barcode,

        retailer:
          result.retailerName,

        category:
          result.category,

        product:
          result.product,

        productUrl:
          result.productUrl,
      });

    }

    /*
     * STEP 4
     * For an approved retailer/category,
     * discover a missing product URL.
     */

    let productUrl =
      identity.productUrl;

    if (
      identity.product &&
      !productUrl
    ) {

      productUrl =
        await identityProvider.findProductUrl(
          identity.product,
          retailer.retailer_name,
        );

    }

    /*
     * STEP 5
     * Use the product information already
     * discovered during identity discovery.
     */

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

    const now =
      new Date();

    const result = {
      barcode,

      status,

      retailerId:
        retailer.id,

      retailerName:
        retailer.retailer_name,

      category:
        identity.category,

      product:
        status === "RESOLVED"
          ? identity.product
          : null,

      productUrl:
        status === "RESOLVED"
          ? productUrl
          : null,

      createdAt:
        now,

      updatedAt:
        now,
    };

   if (
  result.status === "RESOLVED" &&
  result.productUrl
) {

  await barcodeLookupRepository.save(
    result,
  );

}

    return NextResponse.json({

      status:
        result.status,

      barcode:
        result.barcode,

      retailerId:
        result.retailerId,

      retailer:
        result.retailerName,

      category:
        result.category,

      product:
        result.product,

      productUrl:
        result.productUrl,

    });

  } catch (error) {

    if (
      error instanceof
        GeminiIdentityDiscoveryUnavailableError
    ) {

      return NextResponse.json(
        {
          status:
            "IDENTITY_DISCOVERY_TEMPORARILY_UNAVAILABLE",
          barcode: null,
          retailer: null,
          category: null,
          product: null,
          productUrl: null,
        },
        {
          status: 503,
        },
      );

    }

    console.error(
      "BARCODE RESOLUTION API ERROR:",
      error,
    );

    return NextResponse.json(
      {
        status:
          "LOOKUP_FAILED",
        barcode: null,
        retailer: null,
        category: null,
        product: null,
        productUrl: null,
      },
      {
        status: 500,
      },
    );

  }

}