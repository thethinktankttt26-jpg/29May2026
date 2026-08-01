import {
  loadActiveBlueprint,
} from "@/services/extraction/query/BlueprintQueryService";

import {
  mapBlueprintReview,
} from "@/services/extraction/query/blueprintReviewMapper";

export async function getBlueprint(
  retailerId: string
) {
  const blueprint =
    await loadActiveBlueprint(
      retailerId,
      "Footwear"
    );

  if (!blueprint) {
    throw new Error(
      "Active blueprint not found."
    );
  }

  return mapBlueprintReview(
    blueprint
  );
}