import {
  ProductIdentityRepository,
} from "./ProductIdentityRepository";

import {
  ProductIdentity,
} from "../domain/ProductIdentity";

import {
  supabase,
} from "../../extraction/repository/supabaseClient";

export class SupabaseProductIdentityRepository
  implements ProductIdentityRepository {

  async findByFingerprint(
    retailerId: string,
    fingerprint: string
    
  ): Promise<ProductIdentity | null> {

    const { data, error } = await supabase
      .from("product_identities")
      .select("*")
      .eq("retailer_id", retailerId)
      .eq("fingerprint", fingerprint)
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return null;
    }

    return {
  id: data.id,
  retailerId: data.retailer_id,
  fingerprint: data.fingerprint,
  productName: data.product_name,
  brand: data.brand ?? undefined,
  colour: data.colour ?? undefined,
  gender: data.gender ?? undefined,
  category: data.category ?? undefined,
  productUrl: data.product_url ?? undefined,
  createdAt: new Date(data.created_at),
  updatedAt: new Date(data.updated_at),
};

  }

  async create(
    identity: ProductIdentity
  ): Promise<ProductIdentity> {

    const { error } = await supabase
      .from("product_identities")
      .insert({
  id: identity.id,
  retailer_id: identity.retailerId,
  fingerprint: identity.fingerprint,
  product_name: identity.productName,
  brand: identity.brand,
  colour: identity.colour,
  gender: identity.gender,
  category: identity.category,
  product_url: identity.productUrl,
  created_at: identity.createdAt,
  updated_at: identity.updatedAt,
});

    if (error) {
      throw error;
    }

    return identity;

  }

  async update(
    identity: ProductIdentity
  ): Promise<ProductIdentity> {

    const { error } = await supabase
      .from("product_identities")
      .update({
        product_name: identity.productName,
        brand: identity.brand,
        colour: identity.colour,
        gender: identity.gender,
        category: identity.category,
        product_url: identity.productUrl,
        updated_at: identity.updatedAt,
      })
      .eq("id", identity.id);

    if (error) {
      throw error;
    }

    return identity;

  }

}