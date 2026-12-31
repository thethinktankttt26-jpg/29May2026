import {
  ExtractionConfigV1,
} from "../contracts/extractionConfigV1";

export function parseExtractionConfig(
  response: string,
): ExtractionConfigV1 {

  try {

    const trimmed =
      response.trim();

    const jsonStart =
      trimmed.indexOf("{");

    const jsonEnd =
      trimmed.lastIndexOf("}");

    if (
      jsonStart === -1 ||
      jsonEnd === -1 ||
      jsonEnd <= jsonStart
    ) {
      throw new Error();
    }

    return JSON.parse(
      trimmed.slice(
        jsonStart,
        jsonEnd + 1
      )
    ) as ExtractionConfigV1;

  } catch {

    throw new Error(
      "AI returned invalid ExtractionConfigV1 JSON."
    );

  }

}