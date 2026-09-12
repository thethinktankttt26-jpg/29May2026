import { randomUUID } from "crypto";

import { ProductIdentity } from "../domain/ProductIdentity";
import { ProductIdentityRepository } from "../repository/ProductIdentityRepository";
import {
  ProductFingerprintInput,
  ProductFingerprintService,
} from "./ProductFingerprintService";

export class ProductIdentityService {
  constructor(
    private readonly repository: ProductIdentityRepository,
    private readonly fingerprintService: ProductFingerprintService
  ) {}

  async resolve(
    input: ProductFingerprintInput
  ): Promise<ProductIdentity> {
    const fingerprint = this.fingerprintService.generate(input);

        const existing = await this.repository.findByFingerprint(
      input.retailerId,
      fingerprint
    );

    if (existing) {
      if (
        input.productUrl &&
        existing.productUrl !== input.productUrl
      ) {
        return this.repository.update({
          ...existing,
          productUrl: input.productUrl,
          updatedAt: new Date(),
        });
      }

      return existing;
    }

    const now = new Date();

    const identity: ProductIdentity = {
      id: randomUUID(),
      retailerId: input.retailerId,
      fingerprint,
      productName: input.productName,
      brand: input.brand,
      colour: input.colour,
      gender: input.gender,
      category: input.category,
      productUrl: input.productUrl,
      createdAt: now,
      updatedAt: now,
    };

    return this.repository.create(identity);
  }
}