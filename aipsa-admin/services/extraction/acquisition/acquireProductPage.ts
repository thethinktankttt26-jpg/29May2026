import {
  ProductPageAcquisitionResult,
} from "./acquisitionTypes";

import {
  acquireProductPageDirect,
} from "./acquireProductPageDirect";

import {
  acquireProductPageBrowser,
} from "./acquireProductPageBrowser";

import {
  acquireProductPageControlledSample,
} from "./acquireProductPageControlledSample";

import {
  acquireProductPageBrightData,
} from "./acquireProductPageBrightData";

import {
  acquireProductPageWebUnlocker,
} from "./acquireProductPageWebUnlocker";

import {
  getCachedHtml,
  cacheHtml,
} from "./ProductAcquisitionCache";

import {
  validateProductPage,
} from "./productPageValidator";

export interface AcquireProductPageOptions {
  controlledSampleFilePath?: string;
  monitoringResourceBlocking?: boolean;
  forceFresh?: boolean;
  allowBrowserFallback?: boolean;
  monitoringSelectiveEscalation?: boolean;
  brightDataCaptchaDiagnostic?: boolean;
}

export async function acquireProductPage(
  requestedUrl: string,
  options: AcquireProductPageOptions = {}
): Promise<ProductPageAcquisitionResult> {

  const cachedHtml =
  options.forceFresh
    ? null
    : getCachedHtml(requestedUrl);

if (cachedHtml) {

  return {

    requestedUrl,

    finalUrl:
      requestedUrl,

    html:
      cachedHtml,

    method:
      "BRIGHT_DATA",

    status:
      "SUCCESS",

    httpStatus:
      200,

    contentType:
      "text/html",

    acquiredAt:
      new Date().toISOString(),

    error: null,

  };

}


    const directStartedAt = Date.now();

  const directResult =
    await acquireProductPageDirect(requestedUrl);

  console.log(
    `[ACQUISITION TIMING] Direct HTTP | ${Math.round(
      (Date.now() - directStartedAt) / 1000
    )}s | Status: ${directResult.status} | HTTP: ${directResult.httpStatus}`
  );

  if (options.monitoringSelectiveEscalation === true) {
    if (directResult.status === "SUCCESS") {
      if (!directResult.html) {
        return directResult;
      }

      const validation =
        validateProductPage(directResult.html);

      if (validation.valid) {
        cacheHtml(requestedUrl, directResult.html);
        return directResult;
      }

      const requiresBrightData =
        validation.reason === "Access Denied" ||
        validation.reason === "Security Challenge" ||
        validation.reason === "Akamai Challenge";

      if (!requiresBrightData) {
        return {
          ...directResult,
          status: "FAILED",
          error: validation.reason ?? "Invalid product page.",
        };
      }
    } else {
      const status = directResult.httpStatus;

      const requiresBrightData =
        status === 403 ||
        status === 429 ||
        (status !== null && status >= 500 && status <= 599);

      if (!requiresBrightData) {
        return directResult;
      }
    }

      } else {
    if (directResult.status === "SUCCESS") {
      if (directResult.html) {
        const validation =
          validateProductPage(directResult.html);

        if (!validation.valid) {
          // Continue to escalation for an invalid product page.
        } else {
          cacheHtml(requestedUrl, directResult.html);
          return directResult;
        }
      } else {
        return directResult;
      }
    } else {
      return directResult;
    }
  }

    const webUnlockerStartedAt = Date.now();

  const webUnlockerResult =
    await acquireProductPageWebUnlocker(requestedUrl);

  console.log(
    `[ACQUISITION TIMING] Web Unlocker | ${Math.round(
      (Date.now() - webUnlockerStartedAt) / 1000
    )}s | Status: ${webUnlockerResult.status} | HTTP: ${webUnlockerResult.httpStatus} | Error: ${webUnlockerResult.error}`
  );

  if (
    webUnlockerResult.status === "SUCCESS" &&
    webUnlockerResult.html
  ) {
    cacheHtml(
      requestedUrl,
      webUnlockerResult.html
    );

    return webUnlockerResult;
  }

    const brightDataStartedAt = Date.now();

  const brightDataResult =
    await acquireProductPageBrightData(
      requestedUrl,
      options
    );

  console.log(
    `[ACQUISITION TIMING] Bright Data | ${Math.round(
      (Date.now() - brightDataStartedAt) / 1000
    )}s | Status: ${brightDataResult.status}`
  );

if (
  brightDataResult.status === "SUCCESS"
) {

  if (brightDataResult.html) {

    cacheHtml(
      requestedUrl,
      brightDataResult.html
    );

  }

  return brightDataResult;

}

if (
  brightDataResult.error ===
    "Access Denied" ||
  brightDataResult.error ===
    "Security Challenge" ||
  brightDataResult.error ===
    "Akamai Challenge" ||
  brightDataResult.error ===
    "Missing HTML Title"
) {

  return brightDataResult;

}

if (options.allowBrowserFallback === false) {
  return brightDataResult;
}

const browserStartedAt = Date.now();

const browserResult =
  await acquireProductPageBrowser(
    requestedUrl,
    options
  );

console.log(
  `[ACQUISITION TIMING] Browser fallback | ${Math.round(
    (Date.now() - browserStartedAt) / 1000
  )}s | Status: ${browserResult.status}`
);

if (
  browserResult.status === "SUCCESS"
) {

  if (browserResult.html) {

    cacheHtml(
      requestedUrl,
      browserResult.html
    );

  }

  return browserResult;

}

  if (options.controlledSampleFilePath) {
    return await acquireProductPageControlledSample(
      requestedUrl,
      options.controlledSampleFilePath
    );
  }

  return browserResult;
}
