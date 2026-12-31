import { supabase } from "@/services/extraction/repository/supabaseClient";

import { PriceHistoryEntry } from "../domain/priceHistoryEntry";
import { PriceHistoryRepository } from "./priceHistoryRepository";

export class SupabasePriceHistoryRepository
  implements PriceHistoryRepository {

  async save(
    entry: PriceHistoryEntry,
  ): Promise<void> {

    const { error } =
      await supabase
        .from("price_history")
        .insert({
          product_identity_id: entry.productId,
          price: entry.price,
          currency: entry.currency,
          recorded_at: entry.capturedAt.toISOString(),
        });

    if (error) {
      throw error;
    }

  }

  async loadHistory(
    productId: string,
  ): Promise<PriceHistoryEntry[]> {

    const { data, error } =
      await supabase
        .from("price_history")
        .select("*")
        .eq("product_identity_id", productId)
        .order(
          "recorded_at",
          {
            ascending: true,
          },
        );

    if (error) {
      throw error;
    }

    return (data ?? []).map(
      (row) => ({
        productId: row.product_identity_id,
        price: row.price,
        currency: row.currency,
        capturedAt: new Date(row.recorded_at),
      }),
    );

  }

}