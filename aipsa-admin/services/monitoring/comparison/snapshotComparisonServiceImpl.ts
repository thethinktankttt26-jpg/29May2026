import { DetectedChanges } from "../contracts/detectedChanges";
import { ProductSnapshot } from "../contracts/productSnapshot";
import { SnapshotComparisonService } from "./snapshotComparisonService";

export class SnapshotComparisonServiceImpl
  implements SnapshotComparisonService {

  compare(
    previous: ProductSnapshot | null,
    current: ProductSnapshot,
  ): DetectedChanges {

    if (!previous) {
      return {
        priceChanged: false,
        stockChanged: false,
        sizesChanged: false,
        unavailableChanged: false,
      };
    }

    const previousSizes = [...previous.availableSizes].sort();
    const currentSizes = [...current.availableSizes].sort();

    return {
      priceChanged:
        previous.price !== current.price,

      stockChanged:
        previous.inStock !== current.inStock,

      sizesChanged:
        JSON.stringify(previousSizes) !==
        JSON.stringify(currentSizes),

      unavailableChanged:
        previous.unavailable !== current.unavailable,
    };
  }

}