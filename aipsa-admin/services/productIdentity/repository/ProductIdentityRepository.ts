import { ProductIdentity } from "../domain/ProductIdentity";

export interface ProductIdentityRepository {
  findByFingerprint(
    retailerId: string,
    fingerprint: string
  ): Promise<ProductIdentity | null>;

  create(
    identity: ProductIdentity
  ): Promise<ProductIdentity>;

  update(
    identity: ProductIdentity
  ): Promise<ProductIdentity>;
}