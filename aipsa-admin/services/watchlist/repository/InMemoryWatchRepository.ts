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

  private buildKey(
    userId: string,
    productIdentityId: string
  ): string {
    return `${userId}:${productIdentityId}`;
  }
}