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
          product_id: entry.productId,
          price: entry.price,
          currency: entry.currency,
          captured_at: entry.capturedAt.toISOString(),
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
        .eq("product_id", productId)
        .order(
          "captured_at",
          {
            ascending: true,
          },
        );

    if (error) {
      throw error;
    }

    return (data ?? []).map(
      (row) => ({
        productId: row.product_id,
        price: row.price,
        currency: row.currency,
        capturedAt: new Date(row.captured_at),
      }),
    );

  }

}