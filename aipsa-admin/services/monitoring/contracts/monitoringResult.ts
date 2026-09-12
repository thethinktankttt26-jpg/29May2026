import { DealAnalysisResult } from "@/services/deal-intelligence/contracts/dealAnalysisResult";
import { DetectedChanges } from "./detectedChanges";
import { MonitoringStatus } from "./monitoringStatus";
import { ProductSnapshot } from "./productSnapshot";

export interface MonitoringResult {
  status: MonitoringStatus;
  previousSnapshot: ProductSnapshot | null;
  currentSnapshot: ProductSnapshot;
  detectedChanges: DetectedChanges;
  dealIntelligence: DealAnalysisResult | null;
}