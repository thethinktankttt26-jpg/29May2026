import {
  MonitoringRepository,
  FastLineState,
} from "./monitoringRepository";
import { MonitoringRequest } from "../contracts/monitoringRequest";
import { ProductSnapshot } from "../contracts/productSnapshot";
import { WatchAlert } from "../contracts/watchAlert";
import { supabase } from "../../extraction/repository/supabaseClient";

interface WatchRow {
  id: string;
  user_id: string;
  product_identity_id: string;
  selected_size: string | null;
  target_price: string | null;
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

interface FastLineStateRow {
  signal_type: "ETAG" | "LAST_MODIFIED";
  signal: string;
  micro_change_hash: string | null;
  checked_at: string;
}

export class SupabaseMonitoringRepository
  implements MonitoringRepository {

  async loadProductsForMonitoring(): Promise<MonitoringRequest[]> {

    const { data, error } = await supabase
      .from("watches")
      .select(`
        id,
        user_id,
        product_identity_id,
        selected_size,
        target_price,
        product_identities (
          retailer_id,
          product_url,
          category
        )
      `)
      .eq("active", true);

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
          userId: row.user_id,
          selectedSize: row.selected_size,
          targetPrice: row.target_price,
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

  async loadFastLineState(
    productId: string,
  ): Promise<FastLineState | null> {

    const { data, error } = await supabase
      .from("fast_line_state")
      .select(`
        signal_type,
        signal,
        micro_change_hash,
        checked_at
      `)
      .eq("product_identity_id", productId)
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return null;
    }

    const row = data as FastLineStateRow;

    return {
      signalType: row.signal_type,
      signal: row.signal,
      microChangeHash: row.micro_change_hash,
      checkedAt: new Date(row.checked_at),
    };
  }

  async transitionDealCondition(
    watchId: string,
    dealActive: boolean,
  ): Promise<boolean> {

    const { data, error } = await supabase.rpc(
      "transition_watch_deal_condition",
      {
        p_watch_id: watchId,
        p_deal_active: dealActive,
      },
    );

    if (error) {
      throw error;
    }

    return data === true;
  }

  async transitionOutOfStockCondition(
    watchId: string,
    outOfStockActive: boolean,
  ): Promise<boolean> {

    const { data, error } = await supabase.rpc(
      "transition_watch_out_of_stock_condition",
      {
        p_watch_id: watchId,
        p_out_of_stock_active: outOfStockActive,
      },
    );

    if (error) {
      throw error;
    }

    return data === true;
  }

  async saveAlert(
    alert: Omit<WatchAlert, "id" | "createdAt" | "readAt">,
  ): Promise<void> {

    const { error } = await supabase
      .from("watch_alerts")
      .insert({
        user_id: alert.userId,
        watch_id: alert.watchId,
        product_identity_id: alert.productIdentityId,
        alert_type: alert.alertType,
        old_price: alert.oldPrice,
        new_price: alert.newPrice,
        target_price: alert.targetPrice,
        currency: alert.currency,
        selected_size: alert.selectedSize,
        product_url: alert.productUrl,
      });

    if (error) {
      throw error;
    }
  }

  async saveFastLineState(
    productId: string,
    state: FastLineState,
  ): Promise<void> {

    const { error } = await supabase
      .from("fast_line_state")
      .upsert({
        product_identity_id: productId,
        signal_type: state.signalType,
        signal: state.signal,
        micro_change_hash: state.microChangeHash,
        checked_at: state.checkedAt.toISOString(),
      });

    if (error) {
      throw error;
    }
  }
}