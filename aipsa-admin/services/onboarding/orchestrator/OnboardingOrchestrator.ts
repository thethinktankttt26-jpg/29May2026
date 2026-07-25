import {
  WorkflowEngine,
  WorkflowState,
} from "../engine";

import {
  OnboardingRequest,
} from "./OnboardingRequest";

import {
  OnboardingResult,
} from "./OnboardingResult";

import {
  OnboardingEligibilityEngine,
} from "../eligibility";

import {
  OnboardingSessionService,
} from "../session";

import {
  RuntimeConfigurationService,
} from "../runtime";

import {
  RuntimeValidationService,
} from "../runtime";

import {
  RuntimeActivationService,
} from "../runtime";

export class OnboardingOrchestrator {

constructor(

  private readonly workflow =
    new WorkflowEngine(),

  private readonly eligibility =
    new OnboardingEligibilityEngine(),

  private readonly onboardingSession =
    new OnboardingSessionService(),

private readonly runtimeConfiguration =
  new RuntimeConfigurationService(),

private readonly runtimeValidation =
  new RuntimeValidationService(),

private readonly runtimeActivation =
  new RuntimeActivationService(),

) {}

  async onboard(
    request: OnboardingRequest
  ): Promise<OnboardingResult> {

    /*
      Phase 6

      Operational onboarding workflow.

      Business services will be connected
      incrementally as Phase 6 progresses.
    */

    let current =
  WorkflowState.ELIGIBILITY;

let runtimeConfiguration;

    while (
      !this.workflow.isCompleted(current)
    ) {

      switch (current) {

        case WorkflowState.ELIGIBILITY: {

          const eligibility =
            await this.eligibility.evaluate(
              request.retailerId
            );

          /*
            Phase 6.1.3

            We'll use the eligibility
            result to determine whether
            onboarding continues or stops.
          */

          void eligibility;

          break;

        }

        case WorkflowState.ONBOARDING_SESSION: {

  const session =
    await this.onboardingSession.start(
      request.retailerId
    );

  /*
    Future milestones will
    persist this session.
  */

  void session;

  break;

}

  case WorkflowState.RUNTIME_CONFIGURATION: {

  runtimeConfiguration =
    await this.runtimeConfiguration.generate(
      request.retailerId,
      request.category,
    );

  break;

}

        case WorkflowState.RUNTIME_VALIDATION: {

  if (!runtimeConfiguration) {
    throw new Error(
      "Runtime configuration has not been generated.",
    );
  }

  const validation =
    this.runtimeValidation.validate(
      runtimeConfiguration,
    );

  if (!validation.valid) {
    throw new Error(
      validation.errors.join("\n"),
    );
  }

  break;

}

        case WorkflowState.ACTIVATION: {

  if (!runtimeConfiguration) {
    throw new Error(
      "Runtime configuration has not been generated.",
    );
  }

  const runtimeSession =
    this.runtimeActivation.activate(
      runtimeConfiguration,
    );

  /*
    Future phases will persist the
    runtime session.
  */

  void runtimeSession;

  break;

}

      }

      const next =
        this.workflow.next(current);

      if (!next) {
        break;
      }

      current = next;

    }

    return {

      success: true,

      currentStep:
        WorkflowState.COMPLETED,

      message:
        "Retailer onboarding workflow completed.",

    };

  }

}