import { chromium } from "playwright";

import {
  ProductPageAcquisitionResult,
} from "./acquisitionTypes";

export async function acquireProductPageBrightData(
  requestedUrl: string
): Promise<ProductPageAcquisitionResult> {

  const acquiredAt =
    new Date().toISOString();

  let browser;

  try {

    const browserEndpoint =
      process.env.BRIGHTDATA_BROWSER_WSS;

    if (!browserEndpoint) {

      return {

        requestedUrl,

        finalUrl: null,

        html: null,

        method: "BROWSER",

        status: "FAILED",

        httpStatus: null,

        contentType: null,

        acquiredAt,

        error:
          "BRIGHTDATA_BROWSER_WSS is not configured.",

      };

    }

    console.log(
  "BRIGHT DATA: Connecting..."
);
    browser =
      await chromium.connectOverCDP(
        browserEndpoint
      );

      console.log(
  "BRIGHT DATA: Connected"
);

    const context =
      browser.contexts()[0] ??
      await browser.newContext();

    const page =
      await context.newPage();

console.log(
  "BRIGHT DATA: Navigating:",
  requestedUrl
);

    const response =
      await page.goto(
        requestedUrl,
        {
          waitUntil: "domcontentloaded",
          timeout: 60000,
        }
      );

    if (!response) {


      return {

        requestedUrl,

        finalUrl: page.url(),

        html: null,

        method: "BRIGHT_DATA",

        status: "FAILED",

        httpStatus: null,

        contentType: null,

        acquiredAt,

        error:
          "Bright Data returned no response.",

      };

    }

    const html =
      await page.content();

      console.log(
  "BRIGHT DATA SUCCESS:",
  response.status(),
  page.url()
);

    return {

      requestedUrl,

      finalUrl:
        page.url(),

      html,

      method: "BRIGHT_DATA",

      status:
        "SUCCESS",

      httpStatus:
        response.status(),

      contentType:
        response.headers()["content-type"] ??
        null,

      acquiredAt,

      error: null,

    };

  } catch (error) {

    
    return {

      requestedUrl,

      finalUrl: null,

      html: null,

      method: "BRIGHT_DATA",

      status: "FAILED",

      httpStatus: null,

      contentType: null,

      acquiredAt,

      error:
        error instanceof Error
          ? error.message
          : "Unknown Bright Data error.",

    };

  } finally {

    if (browser) {

      await browser.close();

    }

  }

}