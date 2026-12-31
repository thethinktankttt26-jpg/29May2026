
import type { Page } from "playwright";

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
  options: {
    monitoringResourceBlocking?: boolean;
    brightDataCaptchaDiagnostic?: boolean;
  } = {},
): Promise<ProductPageAcquisitionResult> {

  const acquiredAt =
    new Date().toISOString();

  let page: Page | null = null;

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
        error: "BRIGHTDATA_BROWSER_WSS is not configured.",
      };

    }

    const contextStartedAt = Date.now();

    const context =
      await sessionManager.getContext(requestedUrl);

    console.log(
      `[BRIGHT DATA TIMING] Browser connection + context | ${Math.round(
        (Date.now() - contextStartedAt) / 1000
      )}s`
    );

    const newPageStartedAt = Date.now();

    const activePage =
      await context.newPage();

    page = activePage;

    console.log(
      `[BRIGHT DATA TIMING] New page | ${Math.round(
        (Date.now() - newPageStartedAt) / 1000
      )}s`
    );

    if (options.monitoringResourceBlocking) {

      await activePage.route("**/*", async (route) => {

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

    const navigationStartedAt = Date.now();

    let response;

    try {

      response = await activePage.goto(
        requestedUrl,
        {
          waitUntil: "domcontentloaded",
          timeout: 60000,
        }
      );

    } finally {

      console.log(
        `[BRIGHT DATA TIMING] Page navigation | ${Math.round(
          (Date.now() - navigationStartedAt) / 1000
        )}s`
      );

    }

    if (!response) {

      return {
        requestedUrl,
        finalUrl: activePage.url(),
        html: null,
        method: "BRIGHT_DATA",
        status: "FAILED",
        httpStatus: null,
        contentType: null,
        acquiredAt,
        error: "Bright Data returned no response.",
      };

    }

    const httpStatus =
      response.status();

    if (
      httpStatus < 200 ||
      httpStatus >= 300
    ) {

      const headers = response.headers();

const errorBody = await activePage
  .locator("body")
  .innerText({ timeout: 3000 })
  .catch(() => "");

console.log("BRIGHT DATA HTTP ERROR DETAILS:", {
  status: httpStatus,
  finalUrl: activePage.url(),
  server: headers["server"] ?? null,
  via: headers["via"] ?? null,
  location: headers["location"] ?? null,
  contentType: headers["content-type"] ?? null,
  cfRay: headers["cf-ray"] ?? null,
  bodyPreview: errorBody.slice(0, 800),
});

      return {

        requestedUrl,

        finalUrl:
          activePage.url(),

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


    // TEMPORARY: Opt-in Bright Data CAPTCHA diagnostic
    if (
      options.brightDataCaptchaDiagnostic === true &&
      new URL(requestedUrl).hostname === "www.next.co.uk"
    ) {
      const cdpSession =
        await activePage.context().newCDPSession(activePage);

      try {
        const sendBrightDataCommand =
  cdpSession.send.bind(cdpSession) as unknown as (
    method: string,
    params?: Record<string, unknown>,
  ) => Promise<unknown>;

        console.log("BRIGHT DATA CAPTCHA: Starting manual diagnostic");

        const rawResult = await sendBrightDataCommand(
          "Captcha.solve",
          { detectTimeout: 30000 },
        );

        const response =
          typeof rawResult === "object" && rawResult !== null
            ? rawResult as Record<string, unknown>
            : {};

        const nested =
          typeof response.result === "object" &&
          response.result !== null
            ? response.result as Record<string, unknown>
            : response;

        console.log("BRIGHT DATA CAPTCHA SOLVE RESULT:", {
          status: nested.status ?? null,
          errorMessage: nested.errorMessage ?? null,
        });
      } catch (error) {
        console.error(
          "BRIGHT DATA CAPTCHA DIAGNOSTIC ERROR:",
          error instanceof Error ? error.message : String(error),
        );
      } finally {
        await cdpSession.detach();
      }
    }


    const htmlStartedAt = Date.now();

    let html: string;

    try {

      html = await activePage.content();

    } finally {

      console.log(
        `[BRIGHT DATA TIMING] HTML retrieval | ${Math.round(
          (Date.now() - htmlStartedAt) / 1000
        )}s`
      );

    }

    const validation =
      validateProductPage(html);

    if (!validation.valid) {

      console.log("BRIGHT DATA VALIDATION DIAGNOSTIC:", {
  reason: validation.reason,
  title: html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? null,
  challengeMarker: [
    "sec-if-cpt-container",
    "/u3me-",
    "bm-verify",
    "/interstitial/",
    "triggerinterstitialchallenge",
  ].filter(marker => html.toLowerCase().includes(marker)),
  htmlPreview: html.slice(0, 1500),
});

      await sessionManager.reset();

      return {

        requestedUrl,

        finalUrl:
          activePage.url(),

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
        activePage.url(),

      html,

      method: "BRIGHT_DATA",

      status: "SUCCESS",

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

    if (page && !page.isClosed()) {

      try {

        await page.close();

      } catch (closeError) {

        console.warn(
          "BRIGHT DATA: Failed to close page:",
          closeError
        );

      }

    }

  }

}


export async function acquireProductPageBrightData(
  requestedUrl: string,
  options: { monitoringResourceBlocking?: boolean } = {},
): Promise<ProductPageAcquisitionResult> {

  console.log("BRIGHT DATA: Attempt 1:", requestedUrl);

  const firstAttempt =
    await acquireProductPageBrightDataInternal(requestedUrl, options);

  if (firstAttempt.status === "SUCCESS") {
    console.log("BRIGHT DATA: Attempt 1 succeeded");
    return firstAttempt;
  }

  if (firstAttempt.httpStatus === 403) {
    console.log("BRIGHT DATA: HTTP 403. Retry skipped.");
    return firstAttempt;
  }

  if (
    firstAttempt.error === "Access Denied" ||
    firstAttempt.error === "Security Challenge" ||
    firstAttempt.error === "Akamai Challenge" ||
    firstAttempt.error === "Missing HTML Title"
  ) {
    console.log("BRIGHT DATA: Challenge detected. Retry skipped.");
    return firstAttempt;
  }

  const isProxyPeerError =
    /no_peer|no_peers|no_free_workers|proxy_timeout/i.test(
      firstAttempt.error ?? ""
    );

  console.log("BRIGHT DATA: Resetting session before retry");

  try {
    await sessionManager.reset();
  } catch (error) {
    console.error("BRIGHT DATA: Reset failed:", error);
  }

  if (isProxyPeerError) {
    console.log("BRIGHT DATA: Waiting 5 seconds before retry");
    await new Promise<void>((resolve) => setTimeout(resolve, 5000));
  }

  console.log("BRIGHT DATA: Attempt 2:", requestedUrl);

  const secondAttempt =
    await acquireProductPageBrightDataInternal(requestedUrl, options);

  if (secondAttempt.status === "SUCCESS") {
    console.log("BRIGHT DATA: Attempt 2 succeeded");
  } else {
    console.error(
      "BRIGHT DATA: Attempt 2 failed:",
      secondAttempt.error,
      "HTTP:",
      secondAttempt.httpStatus
    );
  }

  return secondAttempt;
}
