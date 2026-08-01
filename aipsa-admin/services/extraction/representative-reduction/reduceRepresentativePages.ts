import {
  reduceProductPage,
} from "../reduction/reduceProductPage";

import {
  RepresentativeAcquisitionResult,
} from "../representative-acquisition/representativeAcquisitionTypes";

import {
  RepresentativeReductionResult,
} from "./representativeReductionTypes";

export function reduceRepresentativePages(
  acquisition: RepresentativeAcquisitionResult
): RepresentativeReductionResult {

  return {

    pages:

      acquisition.pages.map(
        page => ({

          url:
            page.url,

          reducedHtml:

  reduceProductPage(
    page.html
  ).html,

        })
      ),

  };

}