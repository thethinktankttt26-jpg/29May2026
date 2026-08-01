import {
  BlueprintGenerationPipeline,
} from "../blueprint-generation/blueprintGenerationPipeline";

import {
  AiLearningEngine,
} from "../ai/aiLearningEngine";

import {
  MockAiProvider,
} from "../ai/mockAiProvider";

import {
  SupabaseBlueprintRepository,
} from "../repository/supabaseBlueprintRepository";

import {
  OnboardingRequest,
  OnboardingResult,
} from "./onboardingTypes";

import {
  buildOnboardingInput,
} from "./buildOnboardingInput";    

export class OnboardingPipeline {

  private readonly pipeline =
    new BlueprintGenerationPipeline(

      new AiLearningEngine(

        new MockAiProvider(),

        new SupabaseBlueprintRepository(),

      ),

    );

  async execute(
    request: OnboardingRequest
  ): Promise<OnboardingResult> {

  const input =
  await buildOnboardingInput(

    request.retailerId,

    request.category,

    request.representatives,

  );

const result =
  await this.pipeline.generate(
    input
  );

    return {

      blueprint:
        result.blueprint,

      confidence:
        result.confidence,

    };

  }

}