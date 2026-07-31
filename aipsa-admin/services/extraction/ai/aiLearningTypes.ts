import {
  ExtractionConfigV1,
} from "../contracts/extractionConfigV1";

import {
  RepresentativeProductSet,
} from "../representative-selection/representativeProductTypes";

export interface AiLearningRequest {

  retailer: string;

  category: string;

  reducedHtml: string;

  representatives?: RepresentativeProductSet;

}

export interface AiLearningResult {

  extractionConfig: ExtractionConfigV1;

  confidence: number;

  model: string;

}