import { ProductIdentity } from "../domain/ProductIdentity";
import { ProductIdentityRepository } from "./ProductIdentityRepository";

export class InMemoryProductIdentityRepository
  implements ProductIdentityRepository
{
  private readonly identities = new Map<string, ProductIdentity>();

  async findByFingerprint(
    retailerId: string,
    fingerprint: string
  ): Promise<ProductIdentity | null> {
    const key = this.buildKey(retailerId, fingerprint);

    return this.identities.get(key) ?? null;
  }

  async create(
    identity: ProductIdentity
  ): Promise<ProductIdentity> {
    const key = this.buildKey(
      identity.retailerId,
      identity.fingerprint
    );

    this.identities.set(key, identity);

    return identity;
  }

  async update(
    identity: ProductIdentity
  ): Promise<ProductIdentity> {
    const key = this.buildKey(
      identity.retailerId,
      identity.fingerprint
    );

    this.identities.set(key, identity);

    return identity;
  }

  private buildKey(
    retailerId: string,
    fingerprint: string
  ): string {
    return `${retailerId}:${fingerprint}`;
  }
}