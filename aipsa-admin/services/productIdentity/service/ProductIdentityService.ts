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
      createdAt: now,
      updatedAt: now,
    };

    return this.repository.create(identity);
  }
}