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

  return reduceRepresentativePages(
    acquisition
  );

}