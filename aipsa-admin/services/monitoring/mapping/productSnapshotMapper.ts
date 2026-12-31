
import { RuntimeProduct } from "@/services/extraction/runtime/runtimeTypes";
import { ProductSnapshot } from "../contracts/productSnapshot";

export class ProductSnapshotMapper {

  map(
    product: RuntimeProduct,
    extractedAt: Date,
  ): ProductSnapshot {

    const stockValue =
      product.stockAvailability
        ?.trim()
        .toLowerCase() ?? "";

    const stockToken =
      stockValue
        .split(/[\/#]/)
        .pop()
        ?.replace(/[\s_-]/g, "") ?? "";

    const inStock =
      stockToken === "instock";

    const unavailable =
      stockToken === "soldout" ||
      stockToken === "outofstock";

    const currency =
      product.currency?.trim().toUpperCase() || null;

    return {
      price:
        product.currentPrice !== null
          ? Number(product.currentPrice)
          : null,

      currency,

      inStock,

      availableSizes:
        product.sizes,

      unavailable,

      extractedAt,
    };
  }

}
