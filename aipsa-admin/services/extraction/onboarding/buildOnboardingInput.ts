import {
  RepresentativeProductSet,
} from "../representative-selection/representativeProductTypes";

import {
  buildReducedRepresentativePages,
} from "../representative-reduction/buildReducedRepresentativePages";

import {
  BlueprintGenerationRequest,
} from "../blueprint-generation/blueprintGenerationTypes";

export async function buildOnboardingInput(
  retailerId: string,
  category: string,
  representatives: RepresentativeProductSet
): Promise<BlueprintGenerationRequest> {

  const reduction =
    await buildReducedRepresentativePages(
      representatives
    );

  const reducedHtml =
    reduction.pages
      .map(page => page.reducedHtml)
      .join("\n\n");

  return {

    retailerId,

    category,

    reducedHtml,

    representatives,

  };

}