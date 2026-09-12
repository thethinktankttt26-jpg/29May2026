import { createHash } from "crypto";

export interface ProductFingerprintInput {
  retailerId: string;
  productName: string;
  brand?: string;
  colour?: string;
  gender?: string;
  category?: string;
  productUrl?: string;

}

export class ProductFingerprintService {
  generate(input: ProductFingerprintInput): string {
    const canonical = [
      this.normalize(input.retailerId),
      this.normalize(input.brand),
      this.normalize(input.productName),
      this.normalize(input.colour),
      this.normalize(input.gender),
      this.normalize(input.category),
    ].join("|");

    return createHash("sha256")
      .update(canonical)
      .digest("hex");
  }

  private normalize(value?: string): string {
    if (!value) {
      return "";
    }

    return value
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ");
  }
}