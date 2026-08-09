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

  console.log(
    "BUILD ONBOARDING INPUT:",
    {
      category,
      representativeCount:
        representatives.products.length,
      representatives,
    }
  );

  if (
    representatives.products.length === 0
  ) {
    throw new Error(
      "No representative products were discovered. Blueprint generation aborted."
    );
  }

  const reduction =
    await buildReducedRepresentativePages(
      representatives
    );

  console.log(
    "AFTER REDUCTION:",
    {
      representativeCount:
        representatives.products.length,
    }
  );

  const reducedHtml =
    reduction.pages
      .map(
        page => page.reducedHtml
      )
      .join("\n\n");

  return {

    retailerId,

    category,

    reducedHtml,

    representatives,

  };

}