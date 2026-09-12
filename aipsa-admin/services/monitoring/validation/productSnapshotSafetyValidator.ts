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

    if (snapshot.currency === null) {
      errors.push("Missing currency.");
    } else if (snapshot.currency !== "GBP") {
      errors.push("Unsupported currency.");
    }

    if (
      product.stockAvailability === null ||
      ![
        "http://schema.org/InStock",
        "http://schema.org/SoldOut",
      ].includes(product.stockAvailability)
    ) {
      errors.push("Malformed stock data.");
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}
