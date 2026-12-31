
import { Watch } from "../domain/Watch";
import { WatchRepository } from "./WatchRepository";

export class InMemoryWatchRepository
  implements WatchRepository
{
  private readonly watches = new Map<string, Watch>();

  async find(
    userId: string,
    productIdentityId: string
  ): Promise<Watch | null> {
    return (
      this.watches.get(
        this.buildKey(userId, productIdentityId)
      ) ?? null
    );
  }

  async create(
    watch: Watch
  ): Promise<Watch> {
    this.watches.set(
      this.buildKey(
        watch.userId,
        watch.productIdentityId
      ),
      watch
    );

    return watch;
  }

  async deactivate(
    userId: string,
    watchId: string
  ): Promise<void> {
    for (const [key, watch] of this.watches.entries()) {
      if (watch.userId === userId && watch.id === watchId) {
        this.watches.set(key, {
          ...watch,
          active: false,
        });
        return;
      }
    }
  }

  async reactivate(
    userId: string,
    productIdentityId: string,
    selectedSize?: string,
    selectedColour?: string,
    targetPrice?: string
  ): Promise<Watch> {
    const key = this.buildKey(userId, productIdentityId);
    const existing = this.watches.get(key);

    if (!existing) {
      throw new Error("Watch not found for reactivation");
    }

    const updated: Watch = {
      ...existing,
      selectedSize,
      selectedColour,
      targetPrice,
      active: true,
    };

    this.watches.set(key, updated);

    return updated;
  }

  private buildKey(
    userId: string,
    productIdentityId: string
  ): string {
    return `${userId}:${productIdentityId}`;
  }
}
