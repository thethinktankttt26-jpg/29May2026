import {
  RepresentativeProductSet,
} from "../representative-selection/representativeProductTypes";

import {
  RepresentativeReductionResult,
} from "./representativeReductionTypes";

import {
  buildRepresentativePages,
} from "../representative-acquisition/buildRepresentativePages";

import {
  reduceRepresentativePages,
} from "./reduceRepresentativePages";

export async function buildReducedRepresentativePages(
  representatives: RepresentativeProductSet
): Promise<RepresentativeReductionResult> {

  const acquisition =
    await buildRepresentativePages(
      representatives
    );

  const reduction =
    reduceRepresentativePages(
      acquisition
    );

  reduction.pages.forEach(
    (page, index) => {

      if (
        representatives.products[index]
      ) {
        representatives.products[
          index
        ].reducedHtml =
          page.reducedHtml;
      }

    }
  );

  return reduction;

}