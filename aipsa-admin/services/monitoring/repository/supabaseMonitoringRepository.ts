import { supabase } from "../../extraction/repository/supabaseClient";
import { MonitoringRepository } from "./monitoringRepository";
import { MonitoringRequest } from "../contracts/monitoringRequest";
import { ProductSnapshot } from "../contracts/productSnapshot";

interface WatchRow {
  id: string;
  product_identity_id: string;
  product_identities: {
    retailer_id: string;
    product_url: string;
    category: string;
  }[];
}

interface SnapshotRow {
  price: number | null;
  currency: string | null;
  in_stock: boolean;
  available_sizes: string[] | null;
  unavailable: boolean;
  extracted_at: string;
}

export class SupabaseMonitoringRepository
  implements MonitoringRepository {

  async loadProductsForMonitoring(): Promise<MonitoringRequest[]> {

    const { data, error } = await supabase
      .from("watches")
      .select(`
        id,
        product_identity_id,
        product_identities (
  retailer_id,
  product_url,
  category
)
      `);

    if (error) {
      throw error;
    }

    return (data as WatchRow[])
  .filter(row => row.product_identities.length > 0)
  .map(row => {

    const product = row.product_identities[0];

    return {
      productId: row.product_identity_id,
      productUrl: product.product_url,
      retailerId: product.retailer_id,
      category: product.category,
      watchlistId: row.id,
    };

  });

  }

  async loadLatestSnapshot(
    productId: string,
  ): Promise<ProductSnapshot | null> {

    const { data, error } = await supabase
      .from("product_snapshots")
      .select(`
        price,
        currency,
        in_stock,
        available_sizes,
        unavailable,
        extracted_at
      `)
      .eq("product_identity_id", productId)
      .order("extracted_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return null;
    }

    const row = data as SnapshotRow;

    return {
      price: row.price,
      currency: row.currency,
      inStock: row.in_stock,
      availableSizes: row.available_sizes ?? [],
      unavailable: row.unavailable,
      extractedAt: new Date(row.extracted_at),
    };

  }

  async saveSnapshot(
    productId: string,
    snapshot: ProductSnapshot,
  ): Promise<void> {

    const { error } = await supabase
      .from("product_snapshots")
      .insert({
        product_identity_id: productId,
        price: snapshot.price,
        currency: snapshot.currency,
        in_stock: snapshot.inStock,
        available_sizes: snapshot.availableSizes,
        unavailable: snapshot.unavailable,
        extracted_at: snapshot.extractedAt.toISOString(),
      });

    if (error) {
      throw error;
    }

  }

}