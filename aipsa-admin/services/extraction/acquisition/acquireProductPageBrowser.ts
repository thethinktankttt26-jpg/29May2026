import { chromium } from "playwright";

import {
  ProductPageAcquisitionResult,
} from "./acquisitionTypes";


function detectInterstitialPage(
  title: string,
  bodyText: string,
  html: string,
): string | null {
  const content = `${title}\n${bodyText}\n${html}`.toLowerCase();

  const protectionPatterns = [
    /powered and protected by privacy/,
    /access denied/,
    /you don't have permission to access/,
    /verify you are human/,
    /checking your browser/,
    /security verification/,
    /captcha/,
    /unusual traffic/,
    /request blocked/,
  ];

  if (protectionPatterns.some((pattern) => pattern.test(content))) {
    return "Browser returned a protection or access-denied page.";
  }

  if (!title.trim() && bodyText.trim().length < 100) {
    return "Browser returned an empty or incomplete page.";
  }

  return null;
}


export async function acquireProductPageBrowser(
  requestedUrl: string,
  options: { monitoringResourceBlocking?: boolean } = {},
): Promise<ProductPageAcquisitionResult> {
  const acquiredAt = new Date().toISOString();

  let browser;

  try {
    const browserEndpoint =
  process.env.BRIGHTDATA_BROWSER_WSS;

if (!browserEndpoint) {
  throw new Error(
    "BRIGHTDATA_BROWSER_WSS is not configured."
  );
}

browser =
  await chromium.connectOverCDP(
    browserEndpoint
  );

    const context =
  browser.contexts()[0] ??
  await browser.newContext();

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

    const response = await page.goto(requestedUrl, {
      waitUntil: "domcontentloaded",
      timeout: 30000,
    });

    if (!response) {
      return {
        requestedUrl,
        finalUrl: page.url() || null,
        html: null,
        method: "BROWSER",
        status: "FAILED",
        httpStatus: null,
        contentType: null,
        acquiredAt,
        error: "Browser navigation returned no HTTP response.",
      };
    }

    const httpStatus = response.status();

    const contentType =
      response.headers()["content-type"] ?? null;

    if (!response.ok()) {
      return {
        requestedUrl,
        finalUrl: page.url() || requestedUrl,
        html: null,
        method: "BROWSER",
        status: "FAILED",
        httpStatus,
        contentType,
        acquiredAt,
        error: `Browser request failed with status ${httpStatus}.`,
      };
    }

  const html = await page.content();

const title = await page.title().catch(() => "");
const bodyText = await page
  .locator("body")
  .innerText()
  .catch(() => "");

console.log("BROWSER FALLBACK DIAGNOSTIC:", {
  httpStatus,
  finalUrl: page.url(),
  title,
  htmlLength: html.length,
  bodyPreview: bodyText.slice(0, 500),
});

const interstitialError = detectInterstitialPage(
  title,
  bodyText,
  html,
);

if (interstitialError) {
  return {
    requestedUrl,
    finalUrl: page.url() || requestedUrl,
    html: null,
    method: "BROWSER",
    status: "FAILED",
    httpStatus,
    contentType,
    acquiredAt,
    error: interstitialError,
  };
}

return {
  requestedUrl,
  finalUrl: page.url() || requestedUrl,
  html,
  method: "BROWSER",
  status: "SUCCESS",
  httpStatus,
  contentType,
  acquiredAt,
  error: null,
};

  } catch (error) {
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
        error instanceof Error
          ? error.message
          : "Unknown browser acquisition error.",
    };
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}
