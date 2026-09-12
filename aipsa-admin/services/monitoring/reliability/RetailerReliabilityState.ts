export interface RetailerReliabilityState {
  retailerId: string;
  activeGroup: 1 | 2;
  consecutiveFailures: number;
  lastFailureAt: Date | null;
  lastFailureReason: string | null;
}
