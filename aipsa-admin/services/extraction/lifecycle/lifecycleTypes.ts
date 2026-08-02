export type BlueprintLifecycleState =
  | "UNDER_REVIEW"
  | "ACTIVE"
  | "ARCHIVED"
  | "REJECTED";

export interface LifecycleDecision {

  retailerId: string;

  category: string;

  version: number;

  state: BlueprintLifecycleState;

  reason: string;

}