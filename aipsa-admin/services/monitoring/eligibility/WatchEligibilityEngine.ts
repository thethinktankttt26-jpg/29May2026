import { ProductSnapshot } from "../contracts/productSnapshot";
import {
  WatchAlertType,
  WatchEligibilityResult,
} from "./WatchEligibilityResult";

export class WatchEligibilityEngine {

  evaluate(
    snapshot: ProductSnapshot,
    targetPrice: string | null,
    selectedSize: string | null,
  ): WatchEligibilityResult {

    const reasons: string[] = [];

    if (
      selectedSize !== null &&
      !snapshot.availableSizes.includes(selectedSize)
    ) {
      return {
        eligible: true,
        alertType: "OUT_OF_STOCK" as WatchAlertType,
        reasons: [
          "Requested size is not in stock.",
        ],
      };
    }

    const numericTargetPrice =
      targetPrice !== null
        ? Number(targetPrice)
        : NaN;

    const priceEligible =
      snapshot.price !== null &&
      Number.isFinite(numericTargetPrice) &&
      snapshot.price <= numericTargetPrice;

    const sizeEligible =
      selectedSize !== null &&
      snapshot.availableSizes.includes(selectedSize);

    if (!priceEligible) {
      reasons.push(
        "Current price does not meet target price.",
      );
    }

    if (!sizeEligible) {
      reasons.push(
        "Requested size is not available.",
      );
    }

    return {
      eligible: priceEligible && sizeEligible,
      alertType: priceEligible && sizeEligible
        ? "DEAL"
        : null,
      reasons,
    };
  }

}
