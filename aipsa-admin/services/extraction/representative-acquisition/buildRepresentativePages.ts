import {
  RepresentativeProductSet,
} from "../representative-selection/representativeProductTypes";

import {
  RepresentativeAcquisitionResult,
} from "./representativeAcquisitionTypes";

import {
  acquireRepresentativePages,
} from "./acquireRepresentativePages";

export async function buildRepresentativePages(
  representatives: RepresentativeProductSet
): Promise<RepresentativeAcquisitionResult> {

  return acquireRepresentativePages({

    representatives:
      representatives.products,

  });

}