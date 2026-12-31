
import { Watch } from "../domain/Watch";

export interface WatchRepository {
  find(
    userId: string,
    productIdentityId: string
  ): Promise<Watch | null>;

  create(
    watch: Watch
  ): Promise<Watch>;

  deactivate(
    userId: string,
    watchId: string
  ): Promise<void>;

  reactivate(
    userId: string,
    productIdentityId: string,
    selectedSize?: string,
    selectedColour?: string,
    targetPrice?: string
  ): Promise<Watch>;
}
