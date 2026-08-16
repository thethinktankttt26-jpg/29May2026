import {
  getBrowser,
} from "./BrightDataBrowser";

import {
  ProductPageAcquisitionResult,
} from "./acquisitionTypes";

import {
  validateProductPage,
} from "./productPageValidator";

import {
  RetailerBrowserSessionManager,
} from "./RetailerBrowserSessionManager";

const sessionManager =
  new RetailerBrowserSessionManager();


async function acquireProductPageBrightDataInternal(
  requestedUrl: string
): Promise<ProductPageAcquisitionResult> {

  const acquiredAt =
    new Date().toISOString();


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


    const context =
  await sessionManager.getContext();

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

      console.log(
  "PAGE TITLE:",
  await page.title()
);

console.log(
  "CURRENT URL:",
  page.url()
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

const httpStatus =
  response.status();

if (
  httpStatus < 200 ||
  httpStatus >= 300
) {

  return {

    requestedUrl,

    finalUrl:
      page.url(),

    html: null,

    method: "BRIGHT_DATA",

    status: "FAILED",

    httpStatus,

    contentType:
      response.headers()["content-type"] ??
      null,

    acquiredAt,

    error:
      `Bright Data request failed with status ${httpStatus}.`,

  };

}

    const html =
  await page.content();

  const validation =
  validateProductPage(
    html
  );

if (!validation.valid) {

  console.log(
    "INVALID PRODUCT PAGE:",
    validation.reason,
    "- resetting browser session."
  );

  await sessionManager.reset();

  return {

    requestedUrl,

    finalUrl:
      page.url(),

    html,

    method: "BROWSER",

    status: "FAILED",

    httpStatus:
      response.status(),

    contentType:
      response.headers()["content-type"] ??
      null,

    acquiredAt,

    error:
      validation.reason,

  };

}

console.log(
  "FIRST 500 HTML CHARS:"
);

console.log(
  html.substring(0, 500)
);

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

  }

}

export async function acquireProductPageBrightData(
  requestedUrl: string
): Promise<ProductPageAcquisitionResult> {

const firstAttempt =
  await acquireProductPageBrightDataInternal(
    requestedUrl
  );

if (
  firstAttempt.status === "SUCCESS"
) {

  return firstAttempt;
}

if (
  firstAttempt.error === "Access Denied" ||
  firstAttempt.error === "Security Challenge" ||
  firstAttempt.error === "Akamai Challenge" ||
  firstAttempt.error === "Missing HTML Title"
) {

  return firstAttempt;
}

console.log(
  "BRIGHT DATA FIRST ATTEMPT FAILED:",
  firstAttempt.error
);

console.log(
  "Retrying Bright Data with a fresh browser session..."
);

await sessionManager.reset();

return acquireProductPageBrightDataInternal(
  requestedUrl
);

}