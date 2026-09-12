export type WatchAlertType =
  | "DEAL"
  | "OUT_OF_STOCK";

export interface WatchEligibilityResult {
  eligible: boolean;
  alertType: WatchAlertType | null;
  reasons: string[];
}
