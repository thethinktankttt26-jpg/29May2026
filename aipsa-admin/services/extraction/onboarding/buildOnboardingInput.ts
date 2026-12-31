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

  const MAX_REDUCED_HTML_LENGTH = 1_000_000;

let reducedHtml = "";

for (const page of reduction.pages) {

  if (
    reducedHtml.length +
      page.reducedHtml.length >
    MAX_REDUCED_HTML_LENGTH
  ) {
    break;
  }

  reducedHtml +=
    (reducedHtml ? "\n\n" : "") +
    page.reducedHtml;
}

  return {

    retailerId,

    category,

    reducedHtml,

    representatives,

  };

}