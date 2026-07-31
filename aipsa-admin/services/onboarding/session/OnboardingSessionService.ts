import {
  OnboardingSession,
} from "./OnboardingSession";

export class OnboardingSessionService {

  async start(
    retailerId: string
  ): Promise<OnboardingSession> {

    return {

      retailerId,

      status: "RUNNING",

      startedAt: new Date(),

      completedAt: null,

    };

  }

  async complete(
    session: OnboardingSession
  ): Promise<OnboardingSession> {

    return {

      ...session,

      status: "COMPLETED",

      completedAt: new Date(),

    };

  }

  async fail(
    session: OnboardingSession
  ): Promise<OnboardingSession> {

    return {

      ...session,

      status: "FAILED",

      completedAt: new Date(),

    };

  }

}