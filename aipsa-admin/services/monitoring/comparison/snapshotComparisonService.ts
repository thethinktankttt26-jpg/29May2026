import { DetectedChanges } from "../contracts/detectedChanges";
import { ProductSnapshot } from "../contracts/productSnapshot";

export interface SnapshotComparisonService {

  compare(
    previous: ProductSnapshot | null,
    current: ProductSnapshot,
  ): DetectedChanges;

}