import {
  ExtractionConfigV1,
} from "../contracts/extractionConfigV1";

import {
  RepresentativeProductSet,
} from "../representative-selection/representativeProductTypes";

export interface OnboardingRequest {

  retailerId: string;

  category: string;

  representatives:
    RepresentativeProductSet;

}

export interface OnboardingResult {

  blueprint:
    ExtractionConfigV1;

  confidence: number;

}