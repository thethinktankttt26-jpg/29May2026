
import { randomUUID } from "crypto";

import { Watch } from "../domain/Watch";
import { WatchDecision } from "../domain/WatchDecision";
import { WatchRepository } from "../repository/WatchRepository";

export class WatchlistIntelligenceService {
  constructor(
    private readonly repository: WatchRepository
  ) {}

  async resolve(
    userId: string,
    productIdentityId: string,
    selectedSize?: string,
    selectedColour?: string,
    targetPrice?: string
  ): Promise<WatchDecision> {
    const existing = await this.repository.find(
      userId,
      productIdentityId
    );

    if (existing?.active) {
      return {
        watch: existing,
        alreadyWatching: true,
      };
    }

    if (existing && !existing.active) {
      const watch = await this.repository.reactivate(
        userId,
        productIdentityId,
        selectedSize,
        selectedColour,
        targetPrice
      );

      return {
        watch,
        alreadyWatching: false,
      };
    }

    const watch: Watch = {
      id: randomUUID(),
      userId,
      productIdentityId,
      selectedSize,
      selectedColour,
      targetPrice,
      active: true,
      createdAt: new Date(),
    };

    await this.repository.create(watch);

    return {
      watch,
      alreadyWatching: false,
    };
  }
}
