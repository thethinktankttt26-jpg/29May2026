import {
  BlueprintEvidence,
} from "../repository/blueprintEvidence";

import {
  ExtractionConfigV1,
} from "../contracts/extractionConfigV1";

export interface BlueprintReview {

  status: string;

  version: number;

  confidence_score: number;

  blueprint: ExtractionConfigV1;

  evidence?: BlueprintEvidence;

}