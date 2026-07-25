import { PriceHistoryEntry } from "../domain/priceHistoryEntry";
import { PriceHistoryRepository } from "../repository/priceHistoryRepository";
import { PriceHistoryService } from "./priceHistoryService";

export class PriceHistoryServiceImpl
  implements PriceHistoryService {

  constructor(
    private readonly repository: PriceHistoryRepository,
  ) {}

  async record(
    entry: PriceHistoryEntry,
  ): Promise<void> {

    await this.repository.save(entry);

  }

  async getHistory(
    productId: string,
  ): Promise<PriceHistoryEntry[]> {

    return this.repository.loadHistory(
      productId,
    );

  }

}