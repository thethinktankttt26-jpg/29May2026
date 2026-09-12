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
  requestedUrl: string,
  options: { monitoringResourceBlocking?: boolean } = {},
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

    if (options.monitoringResourceBlocking) {
      await page.route("**/*", async (route) => {
        const request = route.request();
        const resourceType = request.resourceType();
        const url = request.url().toLowerCase();

        const blockedResourceType =
          resourceType === "image" ||
          resourceType === "media" ||
          resourceType === "font";

        const blockedTrackingRequest =
          /google-analytics|googletagmanager|doubleclick|googleadservices|facebook\.net|connect\.facebook|hotjar|fullstory|segment\.io|amplitude|mixpanel|clarity\.ms|adservice/.test(
            url,
          );

        if (blockedResourceType || blockedTrackingRequest) {
          await route.abort();
          return;
        }

        await route.continue();
      });
    }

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
  requestedUrl: string,
  options: { monitoringResourceBlocking?: boolean } = {},
): Promise<ProductPageAcquisitionResult> {

const firstAttempt =
  await acquireProductPageBrightDataInternal(
    requestedUrl,
    options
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

await sessionManager.reset();

return acquireProductPageBrightDataInternal(
  requestedUrl,
  options
);

}