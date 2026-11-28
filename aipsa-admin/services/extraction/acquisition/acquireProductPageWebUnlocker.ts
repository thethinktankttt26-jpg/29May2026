
import {
  ProductPageAcquisitionResult,
} from "./acquisitionTypes";

import {
  validateProductPage,
} from "./productPageValidator";

export async function acquireProductPageWebUnlocker(
  requestedUrl: string,
): Promise<ProductPageAcquisitionResult> {
  const acquiredAt = new Date().toISOString();

  try {
    const apiKey = process.env.BRIGHTDATA_API_KEY;
    const zone = process.env.BRIGHTDATA_WEB_UNLOCKER_ZONE;

    if (!apiKey || !zone) {
      throw new Error(
        "Bright Data Web Unlocker credentials are not configured.",
      );
    }

    const response = await fetch(
      "https://api.brightdata.com/request",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          zone,
          url: requestedUrl,
          format: "raw",
        }),
        signal: AbortSignal.timeout(60000),
      },
    );

    const contentType =
      response.headers.get("content-type");

    if (!response.ok) {
      const errorBody = await response.text();

      return {
        requestedUrl,
        finalUrl: requestedUrl,
        html: null,
        method: "WEB_UNLOCKER",
        status: "FAILED",
        httpStatus: response.status,
        contentType,
        acquiredAt,
        error: `Web Unlocker request failed with status ${response.status}: ${errorBody.slice(0, 300)}`,
      };
    }

    const html = await response.text();

    if (!html.trim()) {
      throw new Error(
        "Web Unlocker returned an empty response.",
      );
    }

    const validation =
      validateProductPage(html);

    if (!validation.valid) {
      return {
        requestedUrl,
        finalUrl: requestedUrl,
        html: null,
        method: "WEB_UNLOCKER",
        status: "FAILED",
        httpStatus: response.status,
        contentType,
        acquiredAt,
        error: validation.reason,
      };
    }

    console.log("WEB UNLOCKER SUCCESS:", {
      requestedUrl,
      httpStatus: response.status,
      htmlLength: html.length,
    });

    return {
      requestedUrl,
      finalUrl: requestedUrl,
      html,
      method: "WEB_UNLOCKER",
      status: "SUCCESS",
      httpStatus: response.status,
      contentType,
      acquiredAt,
      error: null,
    };
  } catch (error) {
    return {
      requestedUrl,
      finalUrl: null,
      html: null,
      method: "WEB_UNLOCKER",
      status: "FAILED",
      httpStatus: null,
      contentType: null,
      acquiredAt,
      error:
        error instanceof Error
          ? error.message
          : "Unknown Web Unlocker acquisition error.",
    };
  }
}
