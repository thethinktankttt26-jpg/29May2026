import {
  acquireProductPage,
} from "../acquisition/acquireProductPage";

import {
  RepresentativeAcquisitionRequest,
  RepresentativeAcquisitionResult,
} from "./representativeAcquisitionTypes";

export async function acquireRepresentativePages(
  request: RepresentativeAcquisitionRequest
): Promise<RepresentativeAcquisitionResult> {

  const pages = [];

  for (const representative of request.representatives) {

    const page =
      await acquireProductPage(
        representative.url
      );

    if (
      page.status !== "SUCCESS" ||
      !page.html
    ) {
      continue;
    }

    pages.push({

      url:
        representative.url,

      html:
        page.html,

    });

  }

  return {

    pages,

  };

}