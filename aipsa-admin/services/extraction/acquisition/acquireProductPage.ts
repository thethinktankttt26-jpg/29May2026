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
  getCachedHtml,
  cacheHtml,
} from "./ProductAcquisitionCache";

import {
  validateProductPage,
} from "./productPageValidator";

export interface AcquireProductPageOptions {
  controlledSampleFilePath?: string;
  monitoringResourceBlocking?: boolean;
}

export async function acquireProductPage(
  requestedUrl: string,
  options: AcquireProductPageOptions = {}
): Promise<ProductPageAcquisitionResult> {

  const cachedHtml =
  getCachedHtml(
    requestedUrl
  );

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
  const directResult =
    await acquireProductPageDirect(requestedUrl);

 if (
  directResult.status === "SUCCESS"
) {

  if (directResult.html) {

    const validation =
      validateProductPage(
        directResult.html
      );

    if (!validation.valid) {

    } else {

      cacheHtml(
        requestedUrl,
        directResult.html
      );

      return directResult;

    }

  } else {

    return directResult;

  }

}

  const brightDataResult =
  await acquireProductPageBrightData(
    requestedUrl,
    options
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

const browserResult =
  await acquireProductPageBrowser(
    requestedUrl,
    options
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
