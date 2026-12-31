
import { randomUUID } from "crypto";

import { ProductIdentity } from "../domain/ProductIdentity";
import { ProductIdentityRepository } from "../repository/ProductIdentityRepository";
import {
  ProductFingerprintInput,
  ProductFingerprintService,
} from "./ProductFingerprintService";

const CANONICAL_CATEGORIES = [
  "Clothing",
  "Footwear",
  "Accessories",
  "Home",
] as const;

export class ProductIdentityService {
  constructor(
    private readonly repository: ProductIdentityRepository,
    private readonly fingerprintService: ProductFingerprintService
  ) {}

  async resolve(
    input: ProductFingerprintInput
  ): Promise<ProductIdentity> {

    const fingerprint =
      this.fingerprintService.generate(input);

    // First: preserve the existing exact fingerprint lookup.
    let existing =
      await this.repository.findByFingerprint(
        input.retailerId,
        fingerprint
      );

    // Second: if category was supplied, look for the
    // same identity previously registered without category.
    if (!existing && input.category) {
      const categorylessFingerprint =
        this.fingerprintService.generate({
          ...input,
          category: undefined,
        });

      existing =
        await this.repository.findByFingerprint(
          input.retailerId,
          categorylessFingerprint
        );
    }

    // Third: if category is missing, search existing
    // identities registered with a canonical category.
    if (!existing && !input.category) {
      const matches: ProductIdentity[] = [];

      for (const category of CANONICAL_CATEGORIES) {
        const categoryFingerprint =
          this.fingerprintService.generate({
            ...input,
            category,
          });

        const match =
          await this.repository.findByFingerprint(
            input.retailerId,
            categoryFingerprint
          );

        if (match) {
          matches.push(match);
        }
      }

            // Prefer a unique exact URL match.
      // If matching remains ambiguous, leave existing null
      // and create an uncategorised identity rather than
      // blocking watch registration.
      if (matches.length > 1) {
        const exactUrlMatches = matches.filter(
          match =>
            input.productUrl &&
            match.productUrl === input.productUrl
        );

        if (exactUrlMatches.length === 1) {
          existing = exactUrlMatches[0];
        }
      } else {
        existing = matches[0] ?? null;
      }

      }

    // Fourth: preserve and update an existing identity.
    if (existing) {
      const categoryChanged =
        Boolean(input.category) &&
        existing.category !== input.category;

      const productUrlChanged =
        Boolean(input.productUrl) &&
        existing.productUrl !== input.productUrl;

      if (categoryChanged || productUrlChanged) {
        return this.repository.update({
          ...existing,
          category: input.category ?? existing.category,
          productUrl: input.productUrl ?? existing.productUrl,
          updatedAt: new Date(),
        });
      }

      return existing;
    }

    // Finally: create a new identity when no match exists.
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