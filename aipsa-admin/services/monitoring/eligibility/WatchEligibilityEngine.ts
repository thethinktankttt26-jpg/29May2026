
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

    // Only confirmed out-of-stock status can
    // generate an OUT_OF_STOCK alert.
    if (snapshot.unavailable) {
      return {
        eligible: true,
        alertType: "OUT_OF_STOCK" as WatchAlertType,
        reasons: [
          "Product is confirmed out of stock.",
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

    // A missing size is not proof that it is
    // out of stock. It simply isn't confirmed.
    const sizeEligible =
      selectedSize !== null &&
      snapshot.availableSizes.includes(selectedSize);

    // Unknown stock must not qualify for a deal.
    const stockEligible =
      snapshot.inStock;

    if (!priceEligible) {
      reasons.push(
        "Current price does not meet target price.",
      );
    }

    if (!sizeEligible) {
      reasons.push(
        "Requested size availability is not confirmed.",
      );
    }

    if (!stockEligible) {
      reasons.push(
        "Product stock availability is not confirmed.",
      );
    }

    return {
      eligible:
        priceEligible &&
        sizeEligible &&
        stockEligible,

      alertType:
        priceEligible &&
        sizeEligible &&
        stockEligible
          ? "DEAL"
          : null,

      reasons,
    };
  }

}
