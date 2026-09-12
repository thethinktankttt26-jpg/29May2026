import { RetailerReliabilityState } from "./RetailerReliabilityState";

export interface RetailerReliabilityRepository {

  loadState(
    retailerId: string,
  ): Promise<RetailerReliabilityState | null>;

  recordFailure(
    retailerId: string,
    failureReason: string,
  ): Promise<number>;

  recordSuccess(
    retailerId: string,
  ): Promise<void>;

}
