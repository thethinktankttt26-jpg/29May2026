import {
  ExtractionConfigV1,
} from "../contracts/extractionConfigV1";

export function parseExtractionConfig(
  response: string,
): ExtractionConfigV1 {

  try {

    return JSON.parse(
      response,
    ) as ExtractionConfigV1;

  } catch {

    throw new Error(
      "AI returned invalid ExtractionConfigV1 JSON."
    );

  }

}