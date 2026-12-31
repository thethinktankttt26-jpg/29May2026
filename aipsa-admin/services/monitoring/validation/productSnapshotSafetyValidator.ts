
import { RuntimeProduct } from "@/services/extraction/runtime/runtimeTypes";
import { ProductSnapshot } from "../contracts/productSnapshot";

export interface ProductSnapshotSafetyValidationResult {
  valid: boolean;
  errors: string[];
}

export class ProductSnapshotSafetyValidator {

  validate(
    product: RuntimeProduct,
    snapshot: ProductSnapshot,
  ): ProductSnapshotSafetyValidationResult {

    const errors: string[] = [];

    if (snapshot.price === null) {
      errors.push("Missing price.");
    } else if (
      !Number.isFinite(snapshot.price) ||
      snapshot.price <= 0
    ) {
      errors.push("Invalid price.");
    }

    if (
      snapshot.currency === null ||
      snapshot.currency.trim() === ""
    ) {
      errors.push("Missing currency.");
    } else if (
      snapshot.currency.trim().toUpperCase() !== "GBP"
    ) {
      errors.push("Unsupported currency.");
    }

    // Unknown stock is permitted.
    // The mapper represents unknown stock as:
    // inStock = false, unavailable = false.
    //
    // Do not reject an otherwise valid price snapshot
    // because the retailer does not expose stock data.

    if (
      snapshot.inStock &&
      snapshot.unavailable
    ) {
      errors.push("Conflicting stock data.");
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

}
