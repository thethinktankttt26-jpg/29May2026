import { createHash } from "crypto";

export interface MicroChangeHashInput {
  price: number | null;
  requestedSize: string | null;
  requestedSizeStock:
    | "IN_STOCK"
    | "OUT_OF_STOCK";
}

export class MicroChangeHashService {

  generate(
    input: MicroChangeHashInput,
  ): string {

    const canonical = [
      this.normalizePrice(input.price),
      input.requestedSizeStock,
      this.normalizeSize(input.requestedSize),
    ].join("|");

    return createHash("sha256")
      .update(canonical)
      .digest("hex");
  }

  private normalizePrice(
    price: number | null,
  ): string {

    if (price === null) {
      return "";
    }

    return price.toFixed(2);
  }

  private normalizeSize(
    size: string | null,
  ): string {

    if (!size) {
      return "";
    }

    return size
      .trim()
      .toUpperCase()
      .replace(/\s+/g, " ");
  }
}
