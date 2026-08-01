import {
  OnboardingPipeline,
} from "./OnboardingPipeline";

import {
  OnboardingRequest,
  OnboardingResult,
} from "./onboardingTypes";

export class OnboardingService {

  private readonly pipeline =
    new OnboardingPipeline();

  async onboard(
    request: OnboardingRequest
  ): Promise<OnboardingResult> {

    return this.pipeline.execute(
      request
    );

  }

}