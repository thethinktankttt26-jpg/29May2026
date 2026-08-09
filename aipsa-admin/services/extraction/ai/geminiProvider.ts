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

    const response =
      await this.ai.models.generateContent({

        model:
          "gemini-3.6-flash",

        contents:
          prompt,

      });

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