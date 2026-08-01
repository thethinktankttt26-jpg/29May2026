import {
  BlueprintRecord,
} from "../repository/blueprintRepositoryTypes";

import {
  BlueprintReview,
} from "./blueprintReviewTypes";

export function mapBlueprintReview(
  blueprint: BlueprintRecord
): BlueprintReview {

  return {

    id:
    blueprint.id,

    status:
      blueprint.status,

    version:
      blueprint.version,

    confidence_score:
      blueprint.confidence,

    blueprint:
      blueprint.blueprint,

    evidence:
      blueprint.evidence,

  };

}