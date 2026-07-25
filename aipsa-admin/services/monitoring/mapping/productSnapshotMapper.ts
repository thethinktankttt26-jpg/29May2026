import { RuntimeProduct } from "@/services/extraction/runtime/runtimeTypes";
import { ProductSnapshot } from "../contracts/productSnapshot";

export class ProductSnapshotMapper {

  map(
    product: RuntimeProduct,
    extractedAt: Date,
  ): ProductSnapshot {

    return {
      price:
        product.currentPrice !== null
          ? Number(product.currentPrice)
          : null,

      currency: product.currency,

      inStock:
        product.stockAvailability !== null &&
        product.stockAvailability
          .toLowerCase()
          .includes("stock"),

      availableSizes: product.sizes,

      unavailable:
        product.stockAvailability !== null &&
        product.stockAvailability
          .toLowerCase()
          .includes("out"),

      extractedAt,
    };

  }

}