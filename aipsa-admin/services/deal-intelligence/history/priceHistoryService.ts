import { PriceHistoryEntry } from "../domain/priceHistoryEntry";

export interface PriceHistoryService {

  record(
    entry: PriceHistoryEntry,
  ): Promise<void>;

  getHistory(
    productId: string,
  ): Promise<PriceHistoryEntry[]>;

}