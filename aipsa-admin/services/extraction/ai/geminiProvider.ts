import {
  GoogleGenAI,
} from "@google/genai";

import {
  AiProvider,
} from "./aiProvider";

import {
  AiLearningRequest,
  AiLearningResult,
} from "./aiLearningTypes";

import {
  buildLearningPrompt,
} from "./buildLearningPrompt";

import {
  parseExtractionConfig,
} from "./parseExtractionConfig";

export class GeminiProvider
  implements AiProvider {

  private readonly ai =
    new GoogleGenAI({

      apiKey:
        process.env.GEMINI_API_KEY,

    });

 async learn(
  request: AiLearningRequest,
): Promise<AiLearningResult> {

  const prompt =
    buildLearningPrompt(
      request,
    );

let response: Awaited<
  ReturnType<
    typeof this.ai.models.generateContent
  >
> | null = null;

for (let attempt = 1; attempt <= 3; attempt++) {

  try {

    response =
      await this.ai.models.generateContent({

        model:
          "gemini-3.6-flash",

        contents:
          prompt,

      });

    break;

  } catch (error) {

    if (attempt === 3) {
      throw error;
    }

    const delay =
      attempt * 2000;

    console.log(
      `GEMINI RETRY ${attempt}/2 after ${delay}ms`
    );

    await new Promise(
      resolve =>
        setTimeout(
          resolve,
          delay
        )
    );

  }

}

if (!response) {
  throw new Error(
    "Gemini generation failed after 3 attempts."
  );
}

const extractionConfig =
  parseExtractionConfig(
    response.text ?? "",
  );
  return {

    extractionConfig,

    confidence: 1,

    model:
      "gemini-3.6-flash",

  };
}

}