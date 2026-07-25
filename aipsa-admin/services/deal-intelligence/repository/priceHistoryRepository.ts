import { PriceHistoryEntry } from "../domain/priceHistoryEntry";

export interface PriceHistoryRepository {

  save(
    entry: PriceHistoryEntry,
  ): Promise<void>;

  loadHistory(
    productId: string,
  ): Promise<PriceHistoryEntry[]>;

}