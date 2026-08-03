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

export interface AcquireProductPageOptions {
  controlledSampleFilePath?: string;
}

export async function acquireProductPage(
  requestedUrl: string,
  options: AcquireProductPageOptions = {}
): Promise<ProductPageAcquisitionResult> {
  const directResult =
    await acquireProductPageDirect(requestedUrl);

  console.log(
  "DIRECT ACQUISITION:",
  directResult.status,
  directResult.httpStatus,
  directResult.error
);

  if (directResult.status === "SUCCESS") {
    return directResult;
  }

  const brightDataResult =
  await acquireProductPageBrightData(
    requestedUrl
  );

if (
  brightDataResult.status === "SUCCESS"
) {
  return brightDataResult;
}

const browserResult =
  await acquireProductPageBrowser(
    requestedUrl
  );

if (
  browserResult.status === "SUCCESS"
) {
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
